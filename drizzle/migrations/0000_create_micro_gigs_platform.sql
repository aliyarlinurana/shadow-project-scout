CREATE TYPE public.app_role AS ENUM ('student', 'company');
CREATE TYPE public.gig_status AS ENUM ('open', 'claimed', 'pending_approval', 'verified');
CREATE TYPE public.submission_status AS ENUM ('needs_revision', 'pending_company_approval', 'verified');
CREATE TYPE public.ai_verdict AS ENUM ('passed', 'needs_revision');

CREATE TABLE public.profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name text NOT NULL DEFAULT '',
  university text NOT NULL DEFAULT '',
  field_of_study text NOT NULL DEFAULT '',
  level text NOT NULL DEFAULT '',
  major text NOT NULL DEFAULT '',
  graduation_year text NOT NULL DEFAULT '',
  skills text[] NOT NULL DEFAULT '{}',
  github_url text NOT NULL DEFAULT '',
  linkedin_url text NOT NULL DEFAULT '',
  bio text NOT NULL DEFAULT '',
  username text,
  company_name text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX profiles_username_key ON public.profiles (username) WHERE username IS NOT NULL;
GRANT SELECT ON public.profiles TO anon, authenticated;
GRANT UPDATE ON public.profiles TO authenticated;
GRANT ALL ON public.profiles TO service_role;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can read public profile fields" ON public.profiles FOR SELECT TO anon USING (true);
CREATE POLICY "Signed-in users can read public profile fields" ON public.profiles FOR SELECT TO authenticated USING (true);
CREATE POLICY "Users can update their own profile" ON public.profiles FOR UPDATE TO authenticated USING (id = (select auth.uid())) WITH CHECK (id = (select auth.uid()));

CREATE TABLE public.user_roles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role public.app_role NOT NULL,
  UNIQUE (user_id, role)
);
CREATE INDEX user_roles_user_id_idx ON public.user_roles (user_id);
GRANT SELECT ON public.user_roles TO authenticated;
GRANT ALL ON public.user_roles TO service_role;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can read their own roles" ON public.user_roles FOR SELECT TO authenticated USING (user_id = (select auth.uid()));

CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role public.app_role)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.user_roles WHERE user_id = _user_id AND role = _role
  )
$$;
REVOKE EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) TO authenticated, service_role;

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  metadata jsonb := coalesce(NEW.raw_user_meta_data, '{}'::jsonb);
  display_name text := coalesce(nullif(metadata->>'fullName', ''), nullif(metadata->>'full_name', ''), nullif(metadata->>'name', ''), split_part(coalesce(NEW.email, 'student'), '@', 1));
  base_username text := substring(regexp_replace(lower(split_part(coalesce(NEW.email, 'student'), '@', 1)), '[^a-z0-9]+', '-', 'g') from 1 for 24);
BEGIN
  INSERT INTO public.profiles (
    id, full_name, university, field_of_study, level, username, company_name
  ) VALUES (
    NEW.id,
    display_name,
    coalesce(metadata->>'university', ''),
    coalesce(metadata->>'fieldOfStudy', ''),
    coalesce(metadata->>'level', ''),
    nullif(base_username, '') || '-' || substring(NEW.id::text from 1 for 8),
    coalesce(nullif(metadata->>'companyName', ''), CASE WHEN metadata->>'accountType' = 'company' THEN display_name ELSE '' END)
  );
  INSERT INTO public.user_roles (user_id, role) VALUES (
    NEW.id,
    CASE WHEN metadata->>'accountType' = 'company' THEN 'company'::public.app_role ELSE 'student'::public.app_role END
  );
  RETURN NEW;
END;
$$;
CREATE TRIGGER on_auth_user_created AFTER INSERT ON auth.users FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

CREATE TABLE public.gigs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE,
  company_id uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  company_name text NOT NULL,
  title text NOT NULL,
  description text NOT NULL DEFAULT '',
  tech_stack text[] NOT NULL DEFAULT '{}',
  estimated_minutes integer NOT NULL,
  acceptance_criteria text[] NOT NULL,
  status public.gig_status NOT NULL DEFAULT 'open',
  claimed_by uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  claim_deadline timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT gigs_three_criteria CHECK (cardinality(acceptance_criteria) = 3),
  CONSTRAINT gigs_positive_estimate CHECK (estimated_minutes > 0)
);
CREATE INDEX gigs_company_id_idx ON public.gigs (company_id);
CREATE INDEX gigs_claimed_by_idx ON public.gigs (claimed_by);
CREATE INDEX gigs_status_created_idx ON public.gigs (status, created_at DESC);
GRANT SELECT ON public.gigs TO anon, authenticated;
GRANT INSERT ON public.gigs TO authenticated;
GRANT ALL ON public.gigs TO service_role;
ALTER TABLE public.gigs ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can read verified gig details" ON public.gigs FOR SELECT TO anon USING (status = 'verified');
CREATE POLICY "Signed-in users can read the gig board" ON public.gigs FOR SELECT TO authenticated USING (true);
CREATE POLICY "Companies can post their own gigs" ON public.gigs FOR INSERT TO authenticated WITH CHECK (
  company_id = (select auth.uid()) AND (select public.has_role((select auth.uid()), 'company'))
);

CREATE TABLE public.submissions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  gig_id uuid NOT NULL REFERENCES public.gigs(id) ON DELETE CASCADE,
  student_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  repo_url text NOT NULL,
  snippet text NOT NULL,
  criteria_confirmed boolean[] NOT NULL,
  ai_status public.ai_verdict NOT NULL,
  ai_feedback text NOT NULL,
  ai_criteria jsonb NOT NULL,
  status public.submission_status NOT NULL,
  reviewed_by uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  reviewed_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT submissions_three_confirmations CHECK (cardinality(criteria_confirmed) = 3)
);
CREATE INDEX submissions_gig_id_idx ON public.submissions (gig_id, created_at DESC);
CREATE INDEX submissions_student_id_idx ON public.submissions (student_id, created_at DESC);
CREATE INDEX submissions_status_idx ON public.submissions (status, created_at DESC);
CREATE INDEX submissions_reviewed_by_idx ON public.submissions (reviewed_by);
GRANT SELECT ON public.submissions TO anon, authenticated;
GRANT ALL ON public.submissions TO service_role;
ALTER TABLE public.submissions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can read verified submissions" ON public.submissions FOR SELECT TO anon USING (status = 'verified');
CREATE POLICY "Students read their own and verified submissions" ON public.submissions FOR SELECT TO authenticated USING (
  student_id = (select auth.uid()) OR status = 'verified'
);

CREATE OR REPLACE FUNCTION public.claim_gig(p_gig_id uuid)
RETURNS public.gigs
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  claimed public.gigs;
BEGIN
  IF NOT public.has_role(auth.uid(), 'student') THEN
    RAISE EXCEPTION 'Only student accounts can claim gigs';
  END IF;
  UPDATE public.gigs
  SET status = 'claimed', claimed_by = auth.uid(), claim_deadline = now() + interval '6 hours'
  WHERE id = p_gig_id
    AND (status = 'open' OR (status = 'claimed' AND claim_deadline < now()))
  RETURNING * INTO claimed;
  IF claimed.id IS NULL THEN
    RAISE EXCEPTION 'This gig is already locked by another student';
  END IF;
  RETURN claimed;
END;
$$;
REVOKE EXECUTE ON FUNCTION public.claim_gig(uuid) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.claim_gig(uuid) TO authenticated, service_role;

CREATE OR REPLACE FUNCTION public.finalize_submission(
  p_gig_id uuid,
  p_repo_url text,
  p_snippet text,
  p_criteria_confirmed boolean[],
  p_ai_status public.ai_verdict,
  p_ai_feedback text,
  p_ai_criteria jsonb
)
RETURNS public.submissions
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  saved public.submissions;
  next_status public.submission_status;
BEGIN
  IF NOT public.has_role(auth.uid(), 'student') THEN
    RAISE EXCEPTION 'Only student accounts can submit work';
  END IF;
  IF p_ai_status = 'passed' THEN
    PERFORM 1 FROM public.gigs
      WHERE id = p_gig_id AND claimed_by = auth.uid() AND status = 'claimed' AND claim_deadline > now();
    IF NOT FOUND THEN
      RAISE EXCEPTION 'The active claim expired or belongs to another student';
    END IF;
  ELSE
    PERFORM 1 FROM public.gigs
      WHERE id = p_gig_id AND claimed_by = auth.uid() AND status = 'claimed' AND claim_deadline > now();
    IF NOT FOUND THEN
      RAISE EXCEPTION 'The active claim expired or belongs to another student';
    END IF;
  END IF;
  next_status := CASE WHEN p_ai_status = 'passed' THEN 'pending_company_approval'::public.submission_status ELSE 'needs_revision'::public.submission_status END;
  INSERT INTO public.submissions (
    gig_id, student_id, repo_url, snippet, criteria_confirmed, ai_status, ai_feedback, ai_criteria, status
  ) VALUES (
    p_gig_id, auth.uid(), p_repo_url, p_snippet, p_criteria_confirmed, p_ai_status, p_ai_feedback, p_ai_criteria, next_status
  ) RETURNING * INTO saved;
  IF p_ai_status = 'passed' THEN
    UPDATE public.gigs SET status = 'pending_approval' WHERE id = p_gig_id;
  END IF;
  RETURN saved;
END;
$$;
REVOKE EXECUTE ON FUNCTION public.finalize_submission(uuid, text, text, boolean[], public.ai_verdict, text, jsonb) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.finalize_submission(uuid, text, text, boolean[], public.ai_verdict, text, jsonb) TO authenticated, service_role;

CREATE OR REPLACE FUNCTION public.company_review_queue()
RETURNS TABLE (
  submission_id uuid,
  gig_id uuid,
  gig_title text,
  company_name text,
  snippet text,
  criteria_confirmed boolean[],
  ai_status public.ai_verdict,
  ai_feedback text,
  ai_criteria jsonb,
  status public.submission_status,
  submitted_at timestamptz,
  reviewed_at timestamptz,
  repo_url text,
  student_name text
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NOT public.has_role(auth.uid(), 'company') THEN
    RAISE EXCEPTION 'Only company accounts can review submissions';
  END IF;
  RETURN QUERY
    SELECT
      s.id, g.id, g.title, g.company_name, s.snippet, s.criteria_confirmed,
      s.ai_status, s.ai_feedback, s.ai_criteria, s.status, s.created_at, s.reviewed_at,
      CASE WHEN s.status = 'verified' THEN s.repo_url ELSE NULL END,
      CASE WHEN s.status = 'verified' THEN p.full_name ELSE 'Anonymous student' END
    FROM public.submissions s
    JOIN public.gigs g ON g.id = s.gig_id
    JOIN public.profiles p ON p.id = s.student_id
    WHERE s.status IN ('pending_company_approval', 'verified')
    ORDER BY s.created_at DESC;
END;
$$;
REVOKE EXECUTE ON FUNCTION public.company_review_queue() FROM public, anon;
GRANT EXECUTE ON FUNCTION public.company_review_queue() TO authenticated, service_role;

CREATE OR REPLACE FUNCTION public.approve_submission(p_submission_id uuid)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  saved public.submissions;
  student text;
BEGIN
  IF NOT public.has_role(auth.uid(), 'company') THEN
    RAISE EXCEPTION 'Only company accounts can approve submissions';
  END IF;
  UPDATE public.submissions
  SET status = 'verified', reviewed_by = auth.uid(), reviewed_at = now()
  WHERE id = p_submission_id AND status = 'pending_company_approval'
  RETURNING * INTO saved;
  IF saved.id IS NULL THEN
    RAISE EXCEPTION 'This submission is not awaiting company approval';
  END IF;
  UPDATE public.gigs SET status = 'verified' WHERE id = saved.gig_id;
  SELECT full_name INTO student FROM public.profiles WHERE id = saved.student_id;
  RETURN jsonb_build_object(
    'submission_id', saved.id,
    'gig_id', saved.gig_id,
    'repo_url', saved.repo_url,
    'student_name', student,
    'status', saved.status,
    'reviewed_at', saved.reviewed_at
  );
END;
$$;
REVOKE EXECUTE ON FUNCTION public.approve_submission(uuid) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.approve_submission(uuid) TO authenticated, service_role;

INSERT INTO public.gigs (slug, company_name, title, description, tech_stack, estimated_minutes, acceptance_criteria) VALUES
  ('clean-student-phone-csv', 'Baku Code Academy', 'Clean & Deduplicate 300-Row Student Phone CSV', 'Clean a 300-row student contact export and return a safe, consistently formatted CSV ready for import.', ARRAY['Python'], 90, ARRAY['All phone numbers are formatted to +994.', 'The output contains zero duplicate rows.', 'The delivered file is a valid, readable CSV.']),
  ('fix-pricing-mobile-overflow', 'CaspianTech', 'Fix Mobile Viewport Overflow on Pricing Page', 'Repair the pricing page on narrow phones without changing its desktop layout or visual hierarchy.', ARRAY['HTML', 'CSS', 'React'], 60, ARRAY['There is no horizontal scroll at 375px viewport width.', 'The primary CTA remains visible and usable.', 'The CSS changes are clean, scoped and maintainable.']),
  ('discount-edge-case-tests', 'FinPay AZ', 'Write 6 Edge-Case Unit Tests for Discount Function', 'Add six focused unit tests that document and protect discount behaviour at difficult boundaries.', ARRAY['JavaScript', 'QA'], 90, ARRAY['Negative input behaviour is covered.', 'Expired coupon behaviour is covered.', 'All six new tests pass.']),
  ('b2b-package-calculator', 'CloudBaku', 'Build a 1-Page B2B Package Calculator Widget', 'Build a compact calculator that lets business customers compare monthly and annual package costs.', ARRAY['React', 'JavaScript'], 120, ARRAY['The monthly and annual billing toggle works.', 'All displayed calculations are accurate.', 'The widget is responsive on phone and desktop screens.']);