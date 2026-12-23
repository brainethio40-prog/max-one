"use client";

import { useState } from "react";
import { useMaxOne } from "@/lib/store";
import { t } from "@/lib/i18n";
import { Btn, Card, Field, Modal, Pill, inputClass } from "@/components/ui";
import { HeaderBar } from "@/components/HeaderBar";
import { can } from "@/lib/rbac";
import { visibleCompanyIds } from "@/lib/scope";
import { downloadText, toCsv } from "@/lib/csv";
import type { TxType } from "@/lib/types";

export default function FinancePage() {
  const s = useMaxOne();
  const lang = s.lang;
  const user = s.users.find((u) => u.id === s.session?.userId);
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const [form, setForm] = useState({
    companyId: "",
    type: "income" as TxType,
    category: "",
    amount: 0,
    date: "",
    description: "",
  });
  if (!user) return null;
  if (user.role === "employee") {
    return (
      <Card>
        <h1 className="font-display text-3xl">{t(lang, "finance")}</h1>
        <p className="mt-2">{t(lang, "noAccess")}</p>
      </Card>
    );
  }
  const ids = visibleCompanyIds(
    user.role,
    user.companyId,
    s.companies.map((c) => c.id)
  );
  const rows = s.transactions.filter(
    (x) => ids.includes(x.companyId) && (x.category + x.description).toLowerCase().includes(q.toLowerCase())
  );
  const income = rows.filter((x) => x.type === "income").reduce((a, b) => a + b.amount, 0);
  const expenses = rows.filter((x) => x.type === "expense").reduce((a, b) => a + b.amount, 0);
  const money = (n: number) =>
    new Intl.NumberFormat(lang === "pl" ? "pl-PL" : "en-GB", { style: "currency", currency: "EUR" }).format(n);

  return (
    <div className="space-y-4">
      <HeaderBar
        title={t(lang, "finance")}
        query={q}
        setQuery={setQ}
        searchLabel={t(lang, "search")}
        createLabel={t(lang, "addTx")}
        onCreate={
          can(user.role, "finance.write")
            ? () => {
                setForm({
                  companyId: ids[0] ?? "",
                  type: "income",
                  category: "",
                  amount: 0,
                  date: new Date().toISOString().slice(0, 10),
                  description: "",
                });
                setOpen(true);
              }
            : undefined
        }
        onExport={() => downloadText("max-one-finance.csv", toCsv(rows as unknown as Record<string, unknown>[]))}
        exportLabel={t(lang, "exportCsv")}
      />
      <div className="grid gap-3 md:grid-cols-3">
        <Card>
          <p className="muted text-xs">{t(lang, "income")}</p>
          <p className="font-display text-3xl">{money(income)}</p>
        </Card>
        <Card>
          <p className="muted text-xs">{t(lang, "expenses")}</p>
          <p className="font-display text-3xl">{money(expenses)}</p>
        </Card>
        <Card>
          <p className="muted text-xs">{t(lang, "net")}</p>
          <p className="font-display text-3xl">{money(income - expenses)}</p>
        </Card>
      </div>
      <div className="space-y-2">
        {rows.map((x) => (
          <Card key={x.id} className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="font-semibold">{x.category}</p>
              <p className="muted text-xs">
                {s.companies.find((c) => c.id === x.companyId)?.name} · {x.date}
              </p>
            </div>
            <div className="flex items-center gap-3">
              <Pill>{t(lang, x.type)}</Pill>
              <span className={x.type === "income" ? "text-emerald-400" : "text-rose-400"}>{money(x.amount)}</span>
              {can(user.role, "finance.write") && (
                <Btn variant="danger" onClick={() => s.deleteTx(x.id)}>
                  {t(lang, "delete")}
                </Btn>
              )}
            </div>
          </Card>
        ))}
      </div>
      <Modal open={open} title={t(lang, "addTx")} onClose={() => setOpen(false)}>
        <form
          className="space-y-3"
          onSubmit={(e) => {
            e.preventDefault();
            s.upsertTx(form);
            setOpen(false);
          }}
        >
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
          <Field label={t(lang, "status")}>
            <select className={inputClass} value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value as TxType })}>
              <option value="income">{t(lang, "income")}</option>
              <option value="expense">{t(lang, "expenses")}</option>
            </select>
          </Field>
          <Field label={t(lang, "category")}>
            <input className={inputClass} value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} />
          </Field>
          <Field label={t(lang, "amount")}>
            <input
              type="number"
              className={inputClass}
              value={form.amount}
              onChange={(e) => setForm({ ...form, amount: Number(e.target.value) })}
            />
          </Field>
          <Field label={t(lang, "date")}>
            <input type="date" className={inputClass} value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
          </Field>
          <Btn type="submit">{t(lang, "save")}</Btn>
        </form>
      </Modal>
    </div>
  );
}
