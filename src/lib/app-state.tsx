import { useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import type { User as AuthUser } from "@supabase/supabase-js";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import { lovable } from "@/integrations/lovable";
import { supabase } from "@/integrations/supabase/client";

import * as journey from "./journey";
import type { AppState, User } from "./journey";
import type { AccountRole } from "./micro-gigs";

type SignUpDetails = {
  user: User;
  password: string;
  accountType: AccountRole;
  companyName?: string;
};

type Actions = {
  signUp: (details: SignUpDetails) => Promise<{ confirmationRequired: boolean }>;
  logIn: (email: string, password: string) => Promise<void>;
  socialLogIn: (provider: "google" | "lovable") => Promise<void>;
  signOut: () => Promise<void>;
  updateProfile: (user: User) => Promise<void>;
  toggleInterest: (id: string) => void;
};

type AppContext = Actions & {
  state: AppState;
  role: AccountRole | null;
  userId: string | null;
  /** False until the Cloud account and profile have been read in the browser. */
  ready: boolean;
  refreshAccount: () => Promise<void>;
};

const Ctx = createContext<AppContext | null>(null);

function authError(error: { message: string } | null, fallback: string): never {
  throw new Error(error?.message ?? fallback);
}

export function AppStateProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AppState>(journey.emptyState);
  const [role, setRole] = useState<AccountRole | null>(null);
  const [userId, setUserId] = useState<string | null>(null);
  const [ready, setReady] = useState(false);
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  const loadAccount = useCallback(async (authUser: AuthUser) => {
    const [{ data: profile, error: profileError }, { data: roleRow, error: roleError }] =
      await Promise.all([
        supabase.from("profiles").select("*").eq("id", authUser.id).maybeSingle(),
        supabase.from("user_roles").select("role").eq("user_id", authUser.id).maybeSingle(),
      ]);
    if (profileError || roleError) throw new Error("Your ShadowDev profile could not be loaded.");
    const metadata = authUser.user_metadata;
    const user: User = {
      fullName:
        profile?.full_name || metadata["fullName"] || metadata["full_name"] || metadata["name"] ||
        journey.nameFromEmail(authUser.email ?? ""),
      email: authUser.email ?? "",
      university: profile?.university ?? "",
      fieldOfStudy: profile?.field_of_study ?? "",
      level: profile?.level ?? "",
      major: profile?.major ?? "",
      graduationYear: profile?.graduation_year ?? "",
      skills: profile?.skills ?? [],
      githubUrl: profile?.github_url ?? "",
      linkedinUrl: profile?.linkedin_url ?? "",
      bio: profile?.bio ?? "",
      username: profile?.username ?? journey.usernameFromName(authUser.email ?? "student"),
    };
    setUserId(authUser.id);
    setRole(roleRow?.role ?? null);
    setState({ ...journey.emptyState(), user, signedIn: true });
  }, []);

  const refreshAccount = useCallback(async () => {
    const { data, error } = await supabase.auth.getUser();
    if (error || !data.user) {
      setState(journey.emptyState());
      setRole(null);
      setUserId(null);
      return;
    }
    await loadAccount(data.user);
  }, [loadAccount]);

  useEffect(() => {
    let active = true;
    void supabase.auth.getUser().then(async ({ data }) => {
      if (!active) return;
      if (data.user) await loadAccount(data.user);
      if (active) setReady(true);
    });
    const { data } = supabase.auth.onAuthStateChange((event, session) => {
      if (event !== "SIGNED_IN" && event !== "SIGNED_OUT" && event !== "USER_UPDATED") return;
      if (!session?.user) {
        setState(journey.emptyState());
        setRole(null);
        setUserId(null);
        setReady(true);
        return;
      }
      void loadAccount(session.user).then(() => setReady(true));
    });
    return () => {
      active = false;
      data.subscription.unsubscribe();
    };
  }, [loadAccount]);

  const actions = useMemo<Actions>(
    () => ({
      signUp: async ({ user, password, accountType, companyName }) => {
        const { data, error } = await supabase.auth.signUp({
          email: user.email.trim(),
          password,
          options: {
            data: {
              fullName: user.fullName.trim(),
              university: user.university.trim(),
              fieldOfStudy: user.fieldOfStudy,
              level: user.level,
              accountType,
              companyName: companyName?.trim() ?? "",
            },
          },
        });
        if (error) authError(error, "Your account could not be created.");
        if (data.user && data.session) await loadAccount(data.user);
        return { confirmationRequired: !data.session };
      },
      logIn: async (email, password) => {
        const { data, error } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });
        if (error) authError(error, "Login failed.");
        if (data.user) await loadAccount(data.user);
      },
      socialLogIn: async (provider) => {
        const result = await lovable.auth.signInWithOAuth(provider, {
          redirect_uri: window.location.origin,
        });
        if (result.error) throw result.error;
        if (!result.redirected) {
          await refreshAccount();
          await navigate({ to: "/dashboard" });
        }
      },
      signOut: async () => {
        await queryClient.cancelQueries();
        queryClient.clear();
        const { error } = await supabase.auth.signOut();
        if (error) authError(error, "Logout failed.");
        setState(journey.emptyState());
        setRole(null);
        setUserId(null);
        await navigate({ to: "/login", replace: true });
      },
      updateProfile: async (user) => {
        const { data: authData, error: authError } = await supabase.auth.getUser();
        if (authError || !authData.user) throw new Error("Log in again to save your profile.");
        const username = journey.portfolioUsername(user);
        const { error } = await supabase
          .from("profiles")
          .update({
            full_name: user.fullName.trim(),
            university: user.university.trim(),
            field_of_study: user.fieldOfStudy,
            level: user.level,
            major: user.major?.trim() ?? "",
            graduation_year: user.graduationYear?.trim() ?? "",
            skills: user.skills ?? [],
            github_url: user.githubUrl?.trim() ?? "",
            linkedin_url: user.linkedinUrl?.trim() ?? "",
            bio: user.bio?.trim() ?? "",
            username,
            updated_at: new Date().toISOString(),
          })
          .eq("id", authData.user.id);
        if (error) {
          if (error.code === "23505") throw new Error("That public username is already taken.");
          throw new Error(error.message);
        }
        setState((current) => ({
          ...current,
          user: { ...user, email: authData.user.email ?? user.email, username },
          signedIn: true,
        }));
      },
      toggleInterest: (id) => setState((current) => journey.toggleInterest(current, id)),
    }),
    [loadAccount, navigate, queryClient, refreshAccount],
  );

  const value = useMemo(
    () => ({ state, role, userId, ready, refreshAccount, ...actions }),
    [state, role, userId, ready, refreshAccount, actions],
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useApp(): AppContext {
  const value = useContext(Ctx);
  if (!value) throw new Error("useApp must be used inside AppStateProvider");
  return value;
}
