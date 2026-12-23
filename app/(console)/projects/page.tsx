"use client";

import Link from "next/link";
import { useState } from "react";
import { useMaxOne } from "@/lib/store";
import { t } from "@/lib/i18n";
import { Btn, Card, Field, Modal, Pill, inputClass } from "@/components/ui";
import { HeaderBar } from "@/components/HeaderBar";
import { can } from "@/lib/rbac";
import { visibleCompanyIds } from "@/lib/scope";
import { downloadText, toCsv } from "@/lib/csv";
import type { ProjectStatus } from "@/lib/types";

export default function ProjectsPage() {
  const lang = useMaxOne((s) => s.lang);
  const s = useMaxOne();
  const user = s.users.find((u) => u.id === s.session?.userId);
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const [form, setForm] = useState({
    name: "",
    companyId: "",
    deadline: "",
    budget: 0,
    description: "",
  });
  if (!user) return null;
  const ids = visibleCompanyIds(
    user.role,
    user.companyId,
    s.companies.map((c) => c.id)
  );
  const rows = s.projects
    .filter((p) => ids.includes(p.companyId))
    .filter((p) => p.name.toLowerCase().includes(q.toLowerCase()));

  return (
    <div className="space-y-4">
      <HeaderBar
        title={t(lang, "projects")}
        onCreate={
          can(user.role, "project.write")
            ? () => {
                setForm({
                  name: "",
                  companyId: ids[0] ?? "",
                  deadline: "",
                  budget: 0,
                  description: "",
                });
                setOpen(true);
              }
            : undefined
        }
        createLabel={t(lang, "addProject")}
        query={q}
        setQuery={setQ}
        searchLabel={t(lang, "search")}
        onExport={() =>
          downloadText(
            "max-one-projects.csv",
            toCsv(rows as unknown as Record<string, unknown>[])
          )
        }
        exportLabel={t(lang, "exportCsv")}
      />
      <div className="grid gap-3 md:grid-cols-2">
        {rows.map((p) => (
          <Card key={p.id}>
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="muted text-xs">
                  {t(lang, "section")} {p.section} · {s.companies.find((c) => c.id === p.companyId)?.name}
                </p>
                <h2 className="font-display text-2xl">{p.name}</h2>
              </div>
              <Pill>{t(lang, p.status)}</Pill>
            </div>
            <p className="muted mt-2 text-sm">{p.description}</p>
            <div className="mt-4 h-2 overflow-hidden rounded-full bg-white/10">
              <div className="h-full bg-brass-400" style={{ width: `${p.progress}%` }} />
            </div>
            <div className="mt-4 flex items-center justify-between text-sm">
              <span>
                {t(lang, "deadline")}: {p.deadline}
              </span>
              <Link className="gold" href={`/projects/${p.id}`}>
                {t(lang, "open")}
              </Link>
            </div>
          </Card>
        ))}
      </div>
      <Modal open={open} title={t(lang, "addProject")} onClose={() => setOpen(false)}>
        <form
          className="space-y-3"
          onSubmit={(e) => {
            e.preventDefault();
            s.upsertProject({ ...form, status: "planning" as ProjectStatus, ownerId: user.id });
            setOpen(false);
          }}
        >
          <Field label={t(lang, "name")}>
            <input className={inputClass} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          </Field>
          <Field label={t(lang, "company")}>
            <select
              className={inputClass}
              value={form.companyId}
              onChange={(e) => setForm({ ...form, companyId: e.target.value })}
            >
              {s.companies
                .filter((c) => ids.includes(c.id))
                .map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
            </select>
          </Field>
          <Field label={t(lang, "deadline")}>
            <input
              type="date"
              className={inputClass}
              value={form.deadline}
              onChange={(e) => setForm({ ...form, deadline: e.target.value })}
            />
          </Field>
          <Field label={t(lang, "budget")}>
            <input
              type="number"
              className={inputClass}
              value={form.budget}
              onChange={(e) => setForm({ ...form, budget: Number(e.target.value) })}
            />
          </Field>
          <Field label={t(lang, "description")}>
            <textarea
              className={inputClass}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
            />
          </Field>
          <Btn type="submit">{t(lang, "save")}</Btn>
        </form>
      </Modal>
    </div>
  );
}
