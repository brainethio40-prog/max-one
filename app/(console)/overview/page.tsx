"use client";

import Link from "next/link";
import { useMaxOne } from "@/lib/store";
import { t } from "@/lib/i18n";
import { Card, Pill } from "@/components/ui";
import { visibleCompanyIds } from "@/lib/scope";

export default function OverviewPage() {
  const lang = useMaxOne((s) => s.lang);
  const users = useMaxOne((s) => s.users);
  const session = useMaxOne((s) => s.session);
  const companies = useMaxOne((s) => s.companies);
  const projects = useMaxOne((s) => s.projects);
  const tasks = useMaxOne((s) => s.tasks);
  const txs = useMaxOne((s) => s.transactions);
  const user = users.find((u) => u.id === session?.userId);
  if (!user) return null;

  const ids = visibleCompanyIds(
    user.role,
    user.companyId,
    companies.map((c) => c.id)
  );
  const scopedProjects = projects.filter((p) => ids.includes(p.companyId));
  const scopedTasks = tasks.filter((tk) => ids.includes(tk.companyId));
  const scopedTx = txs.filter((x) => ids.includes(x.companyId));
  const income = scopedTx.filter((x) => x.type === "income").reduce((a, b) => a + b.amount, 0);
  const expenses = scopedTx.filter((x) => x.type === "expense").reduce((a, b) => a + b.amount, 0);
  const upcoming = [...scopedTasks]
    .filter((tk) => tk.status !== "done")
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate))
    .slice(0, 6);

  const money = (n: number) =>
    new Intl.NumberFormat(lang === "pl" ? "pl-PL" : "en-GB", {
      style: "currency",
      currency: "EUR",
      maximumFractionDigits: 0,
    }).format(n);

  return (
    <div className="space-y-5">
      <div>
        <p className="muted text-sm">
          {t(lang, "welcome")}, {user.name}
        </p>
        <h1 className="font-display text-4xl">{t(lang, "overview")}</h1>
      </div>
      <div className="grid gap-4 md:grid-cols-4">
        <Stat label={t(lang, "income")} value={money(income)} />
        <Stat label={t(lang, "expenses")} value={money(expenses)} />
        <Stat label={t(lang, "net")} value={money(income - expenses)} />
        <Stat
          label={t(lang, "projects")}
          value={`${scopedProjects.filter((p) => p.status === "active").length} active`}
        />
      </div>
      <Card>
        <h2 className="mb-4 font-display text-2xl">{t(lang, "sections")}</h2>
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {scopedProjects
            .slice()
            .sort((a, b) => a.section - b.section)
            .slice(0, 8)
            .map((p) => (
              <Link
                key={p.id}
                href={`/projects/${p.id}`}
                className="rounded-2xl border border-[var(--line)] p-4 hover:border-brass-400"
              >
                <p className="muted text-xs">
                  {t(lang, "section")} {p.section}
                </p>
                <p className="mt-1 font-semibold">{p.name}</p>
                <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-white/10">
                  <div className="h-full bg-brass-400" style={{ width: `${p.progress}%` }} />
                </div>
                <p className="muted mt-2 text-xs">
                  {p.progress}% · {t(lang, p.status)}
                </p>
              </Link>
            ))}
        </div>
      </Card>
      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <h2 className="mb-3 font-display text-2xl">{t(lang, "upcoming")}</h2>
          <ul className="space-y-3">
            {upcoming.map((tk) => (
              <li key={tk.id} className="flex items-center justify-between gap-3 text-sm">
                <span>{tk.title}</span>
                <span className="flex items-center gap-2">
                  <Pill>{t(lang, tk.priority)}</Pill>
                  <span className="muted">{tk.dueDate}</span>
                </span>
              </li>
            ))}
          </ul>
        </Card>
        <Card>
          <h2 className="mb-3 font-display text-2xl">{t(lang, "quickAccess")}</h2>
          <div className="grid grid-cols-2 gap-2 text-sm">
            {[
              ["/projects", "projects"],
              ["/finance", "finance"],
              ["/people", "people"],
              ["/documents", "documents"],
              ["/reports", "reports"],
              ["/decisions", "decisions"],
            ].map(([href, key]) => (
              <Link key={href} href={href} className="rounded-2xl border border-[var(--line)] px-3 py-3">
                {t(lang, key as "projects")}
              </Link>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <Card>
      <p className="muted text-xs uppercase tracking-wider">{label}</p>
      <p className="mt-2 font-display text-2xl">{value}</p>
    </Card>
  );
}
