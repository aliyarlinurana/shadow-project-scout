import { UploadCloud, X } from "lucide-react";
import { useState, type DragEvent, type FormEvent } from "react";

import { Field, inputClass } from "@/components/site/Field";
import { btn } from "@/components/site/ui";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { useApp } from "@/lib/app-state";
import { findProject, validateSubmission, type SubmissionErrors, type SubmissionValues } from "@/lib/journey";
import { cn } from "@/lib/utils";

export type SubmitTarget = { slug: string; index: number };

const empty: SubmissionValues = { repoUrl: "", demoUrl: "", description: "", comments: "", files: [] };
const areaClass = cn(inputClass, "h-auto min-h-24 py-2 leading-relaxed");

export function SubmitTaskSheet({ target, onClose }: { target: SubmitTarget | null; onClose: () => void }) {
  return (
    <Sheet open={target !== null} onOpenChange={(open) => !open && onClose()}>
      <SheetContent side="right" className="w-full overflow-y-auto border-border bg-card sm:max-w-lg">
        {target && <SubmitForm key={`${target.slug}-${target.index}`} target={target} onClose={onClose} />}
      </SheetContent>
    </Sheet>
  );
}

function SubmitForm({ target, onClose }: { target: SubmitTarget; onClose: () => void }) {
  const { state, submitTask } = useApp();
  const project = findProject(target.slug);
  const previous = state.enrollments.find((e) => e.slug === target.slug)?.tasks[target.index]?.submission;
  const [values, setValues] = useState<SubmissionValues>(
    previous
      ? { repoUrl: previous.repoUrl, demoUrl: previous.demoUrl, description: previous.description, comments: "", files: [] }
      : empty,
  );
  const [errors, setErrors] = useState<SubmissionErrors>({});
  const [dragging, setDragging] = useState(false);

  const set = (key: "repoUrl" | "demoUrl" | "description" | "comments") => (e: { target: { value: string } }) =>
    setValues((v) => ({ ...v, [key]: e.target.value }));
  const addFiles = (list: FileList | null) => {
    if (!list) return;
    const names = Array.from(list, (f) => f.name);
    setValues((v) => ({ ...v, files: [...new Set([...v.files, ...names])] }));
  };
  const onDrop = (e: DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    setDragging(false);
    addFiles(e.dataTransfer.files);
  };
  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const next = validateSubmission(values);
    setErrors(next);
    if (Object.keys(next).length > 0) return;
    submitTask(target.slug, target.index, values);
    onClose();
  };

  return (
    <>
      <SheetHeader className="text-left">
        <SheetTitle>Submit Task</SheetTitle>
        <SheetDescription>
          {project?.title} · Task {target.index + 1}: {project?.tasks[target.index]?.title}
        </SheetDescription>
      </SheetHeader>
      <form onSubmit={onSubmit} noValidate className="mt-6 space-y-5">
        <Field id="repoUrl" label="GitHub Repository URL" error={errors.repoUrl}>
          <input id="repoUrl" type="url" inputMode="url" className={inputClass} placeholder="https://github.com/you/project" value={values.repoUrl} onChange={set("repoUrl")} />
        </Field>
        <Field id="demoUrl" label="Live Demo URL" hint="optional" error={errors.demoUrl}>
          <input id="demoUrl" type="url" inputMode="url" className={inputClass} placeholder="https://" value={values.demoUrl} onChange={set("demoUrl")} />
        </Field>
        <Field id="description" label="Project Description" error={errors.description}>
          <textarea id="description" className={areaClass} placeholder="What you built for this task and how you tested it." value={values.description} onChange={set("description")} />
        </Field>
        <Field id="comments" label="Additional Comments" hint="optional">
          <textarea id="comments" className={areaClass} placeholder="Anything your mentor should know." value={values.comments} onChange={set("comments")} />
        </Field>
        <div>
          <p className="mb-1.5 text-sm font-medium text-foreground">File Upload</p>
          <label
            htmlFor="files"
            onDragOver={(e) => {
              e.preventDefault();
              setDragging(true);
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={onDrop}
            className={cn(
              "flex cursor-pointer flex-col items-center gap-2 rounded-lg border border-dashed px-4 py-7 text-center transition-colors focus-within:border-primary hover:border-border-strong",
              dragging ? "border-primary bg-primary/5" : "border-border",
            )}
          >
            <UploadCloud className="size-5 text-muted-foreground" aria-hidden="true" />
            <span className="text-sm text-foreground">Drop files here or click to browse</span>
            <span className="font-mono text-xs text-muted-foreground">screenshots, docs, zip</span>
            <input id="files" type="file" multiple className="sr-only" onChange={(e) => addFiles(e.target.files)} />
          </label>
          {values.files.length > 0 && (
            <ul className="mt-3 space-y-1.5">
              {values.files.map((name) => (
                <li key={name} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2 rounded-md border border-border bg-background px-3 py-1.5">
                  <span className="truncate font-mono text-xs text-foreground">{name}</span>
                  <button
                    type="button"
                    aria-label={`Remove ${name}`}
                    className="text-muted-foreground transition-colors hover:text-foreground"
                    onClick={() => setValues((v) => ({ ...v, files: v.files.filter((f) => f !== name) }))}
                  >
                    <X className="size-3.5" aria-hidden="true" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
        <div className="grid grid-cols-2 gap-3 pt-2">
          <button type="button" className={btn.secondary} onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className={btn.primary}>
            Submit for review
          </button>
        </div>
      </form>
    </>
  );
}
