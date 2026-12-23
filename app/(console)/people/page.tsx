"use client";

import { useState } from "react";
import { useMaxOne } from "@/lib/store";
import { t } from "@/lib/i18n";
import { Btn, Card, Field, Modal, Pill, inputClass } from "@/components/ui";
import { HeaderBar } from "@/components/HeaderBar";
import { visibleCompanyIds } from "@/lib/scope";
import { downloadText, toCsv } from "@/lib/csv";
import type { Role } from "@/lib/types";

export default function PeoplePage() {
  const s = useMaxOne();
  const lang = s.lang;
  const user = s.users.find((u) => u.id === s.session?.userId);
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const [form, setForm] = useState({
    name: "",
    email: "",
    title: "",
    role: "employee" as Role,
    companyId: "",
    password: "MaxOne#2026",
  });
  if (!user) return null;
  const ids = visibleCompanyIds(
    user.role,
    user.companyId,
    s.companies.map((c) => c.id)
  );
  const rows = s.users.filter((u) => ids.includes(u.companyId) && u.name.toLowerCase().includes(q.toLowerCase()));
  const admin = user.role === "president";

  return (
    <div className="space-y-4">
      <HeaderBar
        title={t(lang, "people")}
        query={q}
        setQuery={setQ}
        searchLabel={t(lang, "search")}
        createLabel={t(lang, "addPerson")}
        onCreate={
          admin
            ? () => {
                setForm({
                  name: "",
                  email: "",
                  title: "",
                  role: "employee",
                  companyId: ids[0] ?? "",
                  password: "MaxOne#2026",
                });
                setOpen(true);
              }
            : undefined
        }
        onExport={() =>
          downloadText(
            "max-one-people.csv",
            toCsv(rows.map(({ password: _p, ...rest }) => rest) as unknown as Record<string, unknown>[])
          )
        }
        exportLabel={t(lang, "exportCsv")}
      />
      <div className="grid gap-3 md:grid-cols-2">
        {rows.map((u) => (
          <Card key={u.id}>
            <div className="flex items-start justify-between">
              <div>
                <h2 className="font-display text-2xl">{u.name}</h2>
                <p className="muted text-sm">
                  {u.title} · {s.companies.find((c) => c.id === u.companyId)?.name}
                </p>
                <p className="mt-1 text-sm">{u.email}</p>
              </div>
              <Pill>{t(lang, u.role)}</Pill>
            </div>
            {admin && u.id !== user.id && (
              <div className="mt-4">
                <Btn variant="danger" onClick={() => s.deleteUser(u.id)}>
                  {t(lang, "delete")}
                </Btn>
              </div>
            )}
          </Card>
        ))}
      </div>
      <Modal open={open} title={t(lang, "addPerson")} onClose={() => setOpen(false)}>
        <form
          className="space-y-3"
          onSubmit={(e) => {
            e.preventDefault();
            s.upsertUser({ ...form, active: true });
            setOpen(false);
          }}
        >
          <Field label={t(lang, "name")}>
            <input className={inputClass} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          </Field>
          <Field label={t(lang, "email")}>
            <input className={inputClass} value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          </Field>
          <Field label={t(lang, "title")}>
            <input className={inputClass} value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
          </Field>
          <Field label={t(lang, "role")}>
            <select className={inputClass} value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value as Role })}>
              <option value="president">{t(lang, "president")}</option>
              <option value="manager">{t(lang, "manager")}</option>
              <option value="employee">{t(lang, "employee")}</option>
            </select>
          </Field>
          <Field label={t(lang, "company")}>
            <select className={inputClass} value={form.companyId} onChange={(e) => setForm({ ...form, companyId: e.target.value })}>
              {s.companies.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </Field>
          <Btn type="submit">{t(lang, "save")}</Btn>
        </form>
      </Modal>
    </div>
  );
}
