"use client";

import { useState } from "react";
import { useMaxOne } from "@/lib/store";
import { t } from "@/lib/i18n";
import { Btn, Card, Field, Modal, inputClass } from "@/components/ui";
import { HeaderBar } from "@/components/HeaderBar";
import { can } from "@/lib/rbac";
import { visibleCompanyIds } from "@/lib/scope";

export default function CompaniesPage() {
  const s = useMaxOne();
  const lang = s.lang;
  const user = s.users.find((u) => u.id === s.session?.userId);
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const [form, setForm] = useState({ name: "", industry: "", city: "", nip: "", currency: "EUR" });
  if (!user) return null;
  const ids = visibleCompanyIds(
    user.role,
    user.companyId,
    s.companies.map((c) => c.id)
  );
  const rows = s.companies.filter((c) => ids.includes(c.id) && c.name.toLowerCase().includes(q.toLowerCase()));
  const admin = user.role === "president";

  return (
    <div className="space-y-4">
      <HeaderBar
        title={t(lang, "companies")}
        query={q}
        setQuery={setQ}
        searchLabel={t(lang, "search")}
        createLabel={t(lang, "addCompany")}
        onCreate={admin ? () => setOpen(true) : undefined}
      />
      <div className="grid gap-3 md:grid-cols-2">
        {rows.map((c) => (
          <Card key={c.id}>
            <h2 className="font-display text-2xl">{c.name}</h2>
            <p className="muted mt-1 text-sm">
              {c.industry} · {c.city}, {c.country}
            </p>
            <p className="mt-3 text-sm">NIP {c.nip}</p>
            <p className="muted text-sm">
              {t(lang, "currency")}: {c.currency}
            </p>
            {admin && (
              <div className="mt-4">
                <Btn variant="danger" onClick={() => s.deleteCompany(c.id)}>
                  {t(lang, "delete")}
                </Btn>
              </div>
            )}
          </Card>
        ))}
      </div>
      <Modal open={open} title={t(lang, "addCompany")} onClose={() => setOpen(false)}>
        <form
          className="space-y-3"
          onSubmit={(e) => {
            e.preventDefault();
            s.upsertCompany(form);
            setOpen(false);
          }}
        >
          {(["name", "industry", "city", "nip", "currency"] as const).map((key) => (
            <Field key={key} label={t(lang, key === "name" ? "name" : key === "industry" ? "industry" : key === "city" ? "city" : key === "currency" ? "currency" : "name")}>
              <input className={inputClass} value={form[key]} onChange={(e) => setForm({ ...form, [key]: e.target.value })} />
            </Field>
          ))}
          <Btn type="submit">{t(lang, "save")}</Btn>
        </form>
      </Modal>
      {!can(user.role, "company.read") && !admin && <p>{t(lang, "noAccess")}</p>}
    </div>
  );
}
