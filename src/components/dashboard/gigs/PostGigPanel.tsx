import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { LoaderCircle, Plus, Sparkles } from "lucide-react";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";

import { Field, inputClass } from "@/components/site/Field";
import { btn, card } from "@/components/site/ui";
import { generateGigCriteria, postMicroGig } from "@/lib/micro-gigs.functions";
import { cn } from "@/lib/utils";

const areaClass = cn(inputClass, "h-auto min-h-24 py-2.5 leading-relaxed");

export function PostGigPanel({ onPosted }: { onPosted: () => void }) {
  const generate = useServerFn(generateGigCriteria);
  const post = useServerFn(postMicroGig);
  const queryClient = useQueryClient();
  const [request, setRequest] = useState("");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [techStack, setTechStack] = useState("");
  const [hours, setHours] = useState("1.5");
  const [criteria, setCriteria] = useState(["", "", ""]);
  const [error, setError] = useState("");

  const generateMutation = useMutation({
    mutationFn: generate,
    onSuccess: (result) => {
      setCriteria(result.criteria);
      setError("");
      toast.success("Three acceptance criteria generated", { description: "Review and edit them before posting." });
    },
  });
  const postMutation = useMutation({
    mutationFn: post,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["gig-board"] });
      toast.success("Micro-gig posted", { description: "Students can now claim it for six hours." });
      onPosted();
    },
  });

  const generateCriteria = () => {
    setError("");
    if (request.trim().length < 10) {
      setError("Describe the requested work in at least one full sentence.");
      return;
    }
    generateMutation.mutate({ data: { request } });
  };

  const submit = (event: FormEvent) => {
    event.preventDefault();
    setError("");
    const stack = techStack.split(",").map((item) => item.trim()).filter(Boolean);
    const estimatedMinutes = Math.round(Number(hours) * 60);
    if (!title.trim() || !description.trim() || stack.length === 0 || criteria.some((item) => item.trim().length < 5)) {
      setError("Complete the title, description, tech stack and all three criteria.");
      return;
    }
    if (!Number.isFinite(estimatedMinutes) || estimatedMinutes < 30 || estimatedMinutes > 240) {
      setError("Estimated time must be between 0.5 and 4 hours.");
      return;
    }
    postMutation.mutate({
      data: {
        title,
        description,
        techStack: stack,
        estimatedMinutes,
        acceptanceCriteria: criteria,
      },
    });
  };

  return (
    <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]">
      <section className={`${card} p-6`} aria-labelledby="ai-criteria-title">
        <div className="flex size-10 items-center justify-center rounded-lg border border-primary/30 bg-primary/10">
          <Sparkles className="size-5 text-primary" aria-hidden="true" />
        </div>
        <h2 id="ai-criteria-title" className="mt-4 text-lg font-semibold text-foreground">Generate criteria with Lovable AI</h2>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">Describe the work in one sentence. The AI will draft three objective Yes/No acceptance criteria for you to review.</p>
        <div className="mt-5">
          <Field id="criteria-request" label="One-sentence request">
            <textarea id="criteria-request" className={areaClass} placeholder="Clean a customer CSV and standardise every international phone number." value={request} onChange={(event) => setRequest(event.target.value)} />
          </Field>
          <button type="button" className={`${btn.secondary} mt-4 w-full`} disabled={generateMutation.isPending} onClick={generateCriteria}>
            {generateMutation.isPending ? <LoaderCircle className="size-4 animate-spin" aria-hidden="true" /> : <Sparkles className="size-4" aria-hidden="true" />}
            {generateMutation.isPending ? "Generating with Lovable AI…" : "Generate 3 Acceptance Criteria"}
          </button>
          {generateMutation.error && <p role="alert" className="mt-3 text-sm text-destructive">{generateMutation.error.message}</p>}
        </div>
      </section>

      <form onSubmit={submit} className={`${card} space-y-5 p-6`}>
        <div>
          <h2 className="text-lg font-semibold text-foreground">Micro-gig details</h2>
          <p className="mt-1 text-sm text-muted-foreground">Post focused work a student can finish in one sitting.</p>
        </div>
        <Field id="post-title" label="Gig Title">
          <input id="post-title" className={inputClass} value={title} onChange={(event) => setTitle(event.target.value)} />
        </Field>
        <Field id="post-description" label="Description">
          <textarea id="post-description" className={areaClass} value={description} onChange={(event) => setDescription(event.target.value)} />
        </Field>
        <div className="grid gap-5 sm:grid-cols-[minmax(0,1fr)_140px]">
          <Field id="post-stack" label="Tech Stack" hint="comma separated">
            <input id="post-stack" className={inputClass} placeholder="React, TypeScript" value={techStack} onChange={(event) => setTechStack(event.target.value)} />
          </Field>
          <Field id="post-hours" label="Est. Hours">
            <input id="post-hours" type="number" min="0.5" max="4" step="0.5" className={inputClass} value={hours} onChange={(event) => setHours(event.target.value)} />
          </Field>
        </div>
        <div className="space-y-4">
          {criteria.map((criterion, index) => (
            <Field key={index} id={`criterion-${index + 1}`} label={`Acceptance Criterion ${index + 1}`} hint="Yes / No">
              <textarea
                id={`criterion-${index + 1}`}
                className={cn(areaClass, "min-h-20")}
                value={criterion}
                onChange={(event) => setCriteria((current) => current.map((item, i) => i === index ? event.target.value : item))}
              />
            </Field>
          ))}
        </div>
        {(error || postMutation.error) && <p role="alert" className="text-sm text-destructive">{error || postMutation.error?.message}</p>}
        <button type="submit" className={`${btn.primary} w-full`} disabled={postMutation.isPending}>
          <Plus className="size-4" aria-hidden="true" />
          {postMutation.isPending ? "Posting…" : "Post Micro-Gig"}
        </button>
      </form>
    </div>
  );
}
