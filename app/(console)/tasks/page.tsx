"use client";

import { useState } from "react";
import { useMaxOne } from "@/lib/store";
import { t } from "@/lib/i18n";
import { Btn, Card, Field, Modal, Pill, inputClass } from "@/components/ui";
import { HeaderBar } from "@/components/HeaderBar";
import { can } from "@/lib/rbac";
import { visibleCompanyIds } from "@/lib/scope";
import { downloadText, toCsv } from "@/lib/csv";
import type { Priority, TaskStatus } from "@/lib/types";

export default function TasksPage() {
  const s = useMaxOne();
  const lang = s.lang;
  const user = s.users.find((u) => u.id === s.session?.userId);
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const [form, setForm] = useState({
    title: "",
    projectId: "",
    companyId: "",
    assigneeId: "",
    priority: "medium" as Priority,
    dueDate: "",
    notes: "",
  });
  if (!user) return null;
  const ids = visibleCompanyIds(
    user.role,
    user.companyId,
    s.companies.map((c) => c.id)
  );
  let rows = s.tasks.filter((tk) => ids.includes(tk.companyId));
  if (user.role === "employee") rows = rows.filter((tk) => tk.assigneeId === user.id);
  rows = rows.filter((tk) => tk.title.toLowerCase().includes(q.toLowerCase()));
  const write = can(user.role, "project.write") || can(user.role, "task.write") || can(user.role, "task.own");

  return (
    <div className="space-y-4">
      <HeaderBar
        title={t(lang, "tasks")}
        query={q}
        setQuery={setQ}
        searchLabel={t(lang, "search")}
        createLabel={t(lang, "addTask")}
        onCreate={
          write
            ? () => {
                setForm({
                  title: "",
                  projectId: s.projects.find((p) => ids.includes(p.companyId))?.id ?? "",
                  companyId: ids[0] ?? "",
                  assigneeId: user.id,
                  priority: "medium",
                  dueDate: "",
                  notes: "",
                });
                setOpen(true);
              }
            : undefined
        }
        onExport={() => downloadText("max-one-tasks.csv", toCsv(rows as unknown as Record<string, unknown>[]))}
        exportLabel={t(lang, "exportCsv")}
      />
      <div className="space-y-2">
        {rows.map((tk) => (
          <Card key={tk.id} className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="font-semibold">{tk.title}</p>
              <p className="muted text-xs">
                {s.projects.find((p) => p.id === tk.projectId)?.name} · {s.users.find((u) => u.id === tk.assigneeId)?.name} ·{" "}
                {tk.dueDate}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Pill>{t(lang, tk.priority)}</Pill>
              <select
                className={inputClass + " w-auto"}
                value={tk.status}
                onChange={(e) => s.upsertTask({ ...tk, status: e.target.value as TaskStatus })}
              >
                {["todo", "in_progress", "review", "done"].map((st) => (
                  <option key={st} value={st}>
                    {t(lang, st as "todo")}
                  </option>
                ))}
              </select>
              {can(user.role, "task.write") && (
                <Btn variant="danger" onClick={() => s.deleteTask(tk.id)}>
                  {t(lang, "delete")}
                </Btn>
              )}
            </div>
          </Card>
        ))}
      </div>
      <Modal open={open} title={t(lang, "addTask")} onClose={() => setOpen(false)}>
        <form
          className="space-y-3"
          onSubmit={(e) => {
            e.preventDefault();
            s.upsertTask({ ...form, status: "todo" });
            setOpen(false);
          }}
        >
          <Field label={t(lang, "title")}>
            <input className={inputClass} value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
          </Field>
          <Field label={t(lang, "projects")}>
            <select
              className={inputClass}
              value={form.projectId}
              onChange={(e) => {
                const project = s.projects.find((p) => p.id === e.target.value);
                setForm({ ...form, projectId: e.target.value, companyId: project?.companyId ?? form.companyId });
              }}
            >
              {s.projects
                .filter((p) => ids.includes(p.companyId))
                .map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
            </select>
          </Field>
          <Field label={t(lang, "assignee")}>
            <select
              className={inputClass}
              value={form.assigneeId}
              onChange={(e) => setForm({ ...form, assigneeId: e.target.value })}
            >
              {s.users
                .filter((u) => ids.includes(u.companyId) || user.role === "president")
                .map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.name}
                  </option>
                ))}
            </select>
          </Field>
          <Field label={t(lang, "priority")}>
            <select
              className={inputClass}
              value={form.priority}
              onChange={(e) => setForm({ ...form, priority: e.target.value as Priority })}
            >
              {["low", "medium", "high", "critical"].map((p) => (
                <option key={p} value={p}>
                  {t(lang, p as "low")}
                </option>
              ))}
            </select>
          </Field>
          <Field label={t(lang, "deadline")}>
            <input
              type="date"
              className={inputClass}
              value={form.dueDate}
              onChange={(e) => setForm({ ...form, dueDate: e.target.value })}
            />
          </Field>
          <Field label={t(lang, "notes")}>
            <textarea className={inputClass} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
          </Field>
          <Btn type="submit">{t(lang, "save")}</Btn>
        </form>
      </Modal>
    </div>
  );
}
