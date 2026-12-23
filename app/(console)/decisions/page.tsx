"use client";

import { useState } from "react";
import { useMaxOne } from "@/lib/store";
import { t } from "@/lib/i18n";
import { Btn, Card, Field, Modal, Pill, inputClass } from "@/components/ui";
import { HeaderBar } from "@/components/HeaderBar";
import { can } from "@/lib/rbac";
import { visibleCompanyIds } from "@/lib/scope";

export default function DecisionsPage() {
  const s = useMaxOne();
  const lang = s.lang;
  const user = s.users.find((u) => u.id === s.session?.userId);
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const [form, setForm] = useState({ title: "", notes: "", projectId: "", companyId: "" });
  if (!user) return null;
  const ids = visibleCompanyIds(
    user.role,
    user.companyId,
    s.companies.map((c) => c.id)
  );
  const rows = s.decisions.filter((d) => ids.includes(d.companyId) && d.title.toLowerCase().includes(q.toLowerCase()));
  const approve = can(user.role, "decision.approve") || user.role === "president";

  return (
    <div className="space-y-4">
      <HeaderBar
        title={t(lang, "decisions")}
        query={q}
        setQuery={setQ}
        searchLabel={t(lang, "search")}
        createLabel={t(lang, "addDecision")}
        onCreate={() => {
          const project = s.projects.find((p) => ids.includes(p.companyId));
          setForm({ title: "", notes: "", projectId: project?.id ?? "", companyId: project?.companyId ?? ids[0] });
          setOpen(true);
        }}
      />
      {rows.map((d) => (
        <Card key={d.id}>
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="font-display text-2xl">{d.title}</h2>
              <p className="muted text-xs">
                {s.projects.find((p) => p.id === d.projectId)?.name} · {t(lang, "requestedBy")}{" "}
                {s.users.find((u) => u.id === d.requestedBy)?.name}
              </p>
            </div>
            <Pill>{t(lang, d.status)}</Pill>
          </div>
          <p className="mt-3 text-sm">{d.notes}</p>
          {approve && d.status === "pending" && (
            <div className="mt-4 flex gap-2">
              <Btn onClick={() => s.setDecisionStatus(d.id, "approved", user.id)}>{t(lang, "approved")}</Btn>
              <Btn variant="danger" onClick={() => s.setDecisionStatus(d.id, "rejected", user.id)}>
                {t(lang, "rejected")}
              </Btn>
            </div>
          )}
        </Card>
      ))}
      <Modal open={open} title={t(lang, "addDecision")} onClose={() => setOpen(false)}>
        <form
          className="space-y-3"
          onSubmit={(e) => {
            e.preventDefault();
            s.upsertDecision({ ...form, requestedBy: user.id, status: "pending" });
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
          <Field label={t(lang, "notes")}>
            <textarea className={inputClass} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
          </Field>
          <Btn type="submit">{t(lang, "save")}</Btn>
        </form>
      </Modal>
    </div>
  );
}
