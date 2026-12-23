"use client";

import { useParams, useRouter } from "next/navigation";
import { useMaxOne } from "@/lib/store";
import { t } from "@/lib/i18n";
import { Btn, Card, Field, inputClass } from "@/components/ui";
import { can } from "@/lib/rbac";
import type { ProjectStatus } from "@/lib/types";

export default function ProjectDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const s = useMaxOne();
  const lang = s.lang;
  const user = s.users.find((u) => u.id === s.session?.userId);
  const project = s.projects.find((p) => p.id === id);
  if (!user || !project) return <p className="muted">{t(lang, "empty")}</p>;
  const write = can(user.role, "project.write");
  const relatedTasks = s.tasks.filter((tk) => tk.projectId === project.id);
  const relatedDecisions = s.decisions.filter((d) => d.projectId === project.id);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="muted text-sm">
            {t(lang, "section")} {project.section}
          </p>
          <h1 className="font-display text-4xl">{project.name}</h1>
        </div>
        {write && (
          <Btn
            variant="danger"
            onClick={() => {
              s.deleteProject(project.id);
              router.push("/projects");
            }}
          >
            {t(lang, "delete")}
          </Btn>
        )}
      </div>
      <Card className="grid gap-4 md:grid-cols-2">
        <Field label={t(lang, "name")}>
          <input
            className={inputClass}
            disabled={!write}
            value={project.name}
            onChange={(e) => s.upsertProject({ ...project, name: e.target.value })}
          />
        </Field>
        <Field label={t(lang, "status")}>
          <select
            className={inputClass}
            disabled={!write}
            value={project.status}
            onChange={(e) => s.upsertProject({ ...project, status: e.target.value as ProjectStatus })}
          >
            {["planning", "active", "on_hold", "completed"].map((st) => (
              <option key={st} value={st}>
                {t(lang, st as "active")}
              </option>
            ))}
          </select>
        </Field>
        <Field label={t(lang, "deadline")}>
          <input
            type="date"
            className={inputClass}
            disabled={!write}
            value={project.deadline}
            onChange={(e) => s.upsertProject({ ...project, deadline: e.target.value })}
          />
        </Field>
        <Field label={`${t(lang, "progress")} (${project.progress}%)`}>
          <input
            type="range"
            disabled={!write}
            min={0}
            max={100}
            value={project.progress}
            onChange={(e) => s.upsertProject({ ...project, progress: Number(e.target.value) })}
          />
        </Field>
        <Field label={t(lang, "budget")}>
          <input
            type="number"
            className={inputClass}
            disabled={!write}
            value={project.budget}
            onChange={(e) => s.upsertProject({ ...project, budget: Number(e.target.value) })}
          />
        </Field>
        <Field label={t(lang, "spent")}>
          <input
            type="number"
            className={inputClass}
            disabled={!write}
            value={project.spent}
            onChange={(e) => s.upsertProject({ ...project, spent: Number(e.target.value) })}
          />
        </Field>
        <div className="md:col-span-2">
          <Field label={t(lang, "notes")}>
            <textarea
              className={inputClass}
              disabled={!write}
              value={project.description}
              onChange={(e) => s.upsertProject({ ...project, description: e.target.value })}
            />
          </Field>
        </div>
      </Card>
      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <h2 className="mb-3 font-display text-2xl">{t(lang, "tasks")}</h2>
          <ul className="space-y-2 text-sm">
            {relatedTasks.map((tk) => (
              <li key={tk.id} className="flex justify-between gap-2">
                <span>{tk.title}</span>
                <span className="muted">{t(lang, tk.status)}</span>
              </li>
            ))}
          </ul>
        </Card>
        <Card>
          <h2 className="mb-3 font-display text-2xl">{t(lang, "decisions")}</h2>
          <ul className="space-y-2 text-sm">
            {relatedDecisions.map((d) => (
              <li key={d.id} className="flex justify-between gap-2">
                <span>{d.title}</span>
                <span className="muted">{t(lang, d.status)}</span>
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </div>
  );
}
