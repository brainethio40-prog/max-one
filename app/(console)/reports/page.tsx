"use client";

import { useState } from "react";
import { useMaxOne } from "@/lib/store";
import { t } from "@/lib/i18n";
import { Btn, Card, Field, Modal, Pill, inputClass } from "@/components/ui";
import { HeaderBar } from "@/components/HeaderBar";
import { visibleCompanyIds } from "@/lib/scope";
import { downloadText, toCsv } from "@/lib/csv";

export default function ReportsPage() {
  const s = useMaxOne();
  const lang = s.lang;
  const user = s.users.find((u) => u.id === s.session?.userId);
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const [form, setForm] = useState({ title: "", body: "", period: "daily" as "daily" | "weekly", companyId: "" });
  if (!user) return null;
  const ids = visibleCompanyIds(
    user.role,
    user.companyId,
    s.companies.map((c) => c.id)
  );
  const rows = s.reports.filter((r) => ids.includes(r.companyId) && r.title.toLowerCase().includes(q.toLowerCase()));

  return (
    <div className="space-y-4">
      <HeaderBar
        title={t(lang, "reports")}
        query={q}
        setQuery={setQ}
        searchLabel={t(lang, "search")}
        createLabel={t(lang, "addReport")}
        onCreate={() => {
          setForm({ title: "", body: "", period: "daily", companyId: ids[0] ?? "" });
          setOpen(true);
        }}
        onExport={() => downloadText("max-one-reports.csv", toCsv(rows as unknown as Record<string, unknown>[]))}
        exportLabel={t(lang, "exportCsv")}
      />
      {rows.map((r) => (
        <Card key={r.id}>
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="font-display text-2xl">{r.title}</h2>
              <p className="muted text-xs">
                {s.users.find((u) => u.id === r.authorId)?.name} · {r.date}
              </p>
            </div>
            <Pill>{t(lang, r.period)}</Pill>
          </div>
          <p className="mt-3 whitespace-pre-wrap text-sm">{r.body}</p>
        </Card>
      ))}
      <Modal open={open} title={t(lang, "addReport")} onClose={() => setOpen(false)}>
        <form
          className="space-y-3"
          onSubmit={(e) => {
            e.preventDefault();
            s.upsertReport({ ...form, authorId: user.id });
            setOpen(false);
          }}
        >
          <Field label={t(lang, "title")}>
            <input className={inputClass} value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
          </Field>
          <Field label={t(lang, "period")}>
            <select
              className={inputClass}
              value={form.period}
              onChange={(e) => setForm({ ...form, period: e.target.value as "daily" | "weekly" })}
            >
              <option value="daily">{t(lang, "daily")}</option>
              <option value="weekly">{t(lang, "weekly")}</option>
            </select>
          </Field>
          <Field label={t(lang, "company")}>
            <select className={inputClass} value={form.companyId} onChange={(e) => setForm({ ...form, companyId: e.target.value })}>
              {s.companies
                .filter((c) => ids.includes(c.id))
                .map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
            </select>
          </Field>
          <Field label={t(lang, "body")}>
            <textarea className={inputClass} rows={5} value={form.body} onChange={(e) => setForm({ ...form, body: e.target.value })} />
          </Field>
          <Btn type="submit">{t(lang, "save")}</Btn>
        </form>
      </Modal>
    </div>
  );
}
