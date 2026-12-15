import { Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { ArrowRight, Clock } from "lucide-react";

import type { Project } from "@/lib/content";

import { btn, card, infoTag, tag } from "./ui";

export function ProjectCard({ project }: { project: Project }) {
  return (
    <motion.article
      whileHover={{ y: -4 }}
      transition={{ duration: 0.2 }}
      className={`${card} flex h-full flex-col p-6`}
    >
      <div className="flex items-center justify-between gap-3">
        <span className={infoTag}>{project.category}</span>
        <span className="font-mono text-xs text-muted-foreground">{project.difficulty}</span>
      </div>
      <h3 className="mt-5 text-xl font-semibold text-foreground">{project.title}</h3>
      <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{project.summary}</p>
      <ul className="mt-5 flex flex-wrap gap-1.5">
        {project.stack.map((s) => (
          <li key={s} className={tag}>
            {s}
          </li>
        ))}
      </ul>
      <div className="mt-auto pt-6">
        <div className="flex items-center justify-between gap-3 border-t border-border pt-5">
          <span className="flex items-center gap-1.5 font-mono text-xs text-muted-foreground">
            <Clock className="size-3.5" aria-hidden="true" />
            {project.duration}
          </span>
          <Link
            to="/projects/$slug"
            params={{ slug: project.slug }}
            className={`${btn.secondary} h-9 px-3`}
            aria-label={`View Project: ${project.title}`}
          >
            View Project
            <ArrowRight className="size-3.5" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </motion.article>
  );
}
