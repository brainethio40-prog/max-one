"use client";

import { useState } from "react";
import { useMaxOne } from "@/lib/store";
import { t } from "@/lib/i18n";
import { Btn, Card, Field, inputClass } from "@/components/ui";
import { HeaderBar } from "@/components/HeaderBar";
import { can } from "@/lib/rbac";
import { visibleCompanyIds } from "@/lib/scope";
import type { DocumentFile } from "@/lib/types";

export default function DocumentsPage() {
  const s = useMaxOne();
  const lang = s.lang;
  const user = s.users.find((u) => u.id === s.session?.userId);
  const [kind, setKind] = useState<DocumentFile["kind"]>("contract");
  const [companyId, setCompanyId] = useState("");
  const [q, setQ] = useState("");
  if (!user) return null;
  const ids = visibleCompanyIds(
    user.role,
    user.companyId,
    s.companies.map((c) => c.id)
  );
  const rows = s.documents.filter((d) => ids.includes(d.companyId) && d.name.toLowerCase().includes(q.toLowerCase()));
  const write = can(user.role, "document.write") || user.role === "president";

  return (
    <div className="space-y-4">
      <HeaderBar title={t(lang, "documents")} query={q} setQuery={setQ} searchLabel={t(lang, "search")} />
      {write && (
        <Card className="grid gap-3 md:grid-cols-3">
          <Field label={t(lang, "company")}>
            <select
              className={inputClass}
              value={companyId || ids[0]}
              onChange={(e) => setCompanyId(e.target.value)}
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
          <Field label={t(lang, "kind")}>
            <select className={inputClass} value={kind} onChange={(e) => setKind(e.target.value as DocumentFile["kind"])}>
              {["contract", "invoice", "policy", "other"].map((k) => (
                <option key={k} value={k}>
                  {t(lang, k as "contract")}
                </option>
              ))}
            </select>
          </Field>
          <Field label={t(lang, "upload")}>
            <input
              type="file"
              className="text-sm"
              onChange={async (e) => {
                const file = e.target.files?.[0];
                if (!file) return;
                if (file.size > 2_000_000) {
                  alert("Max 2 MB in the MVP");
                  return;
                }
                const dataUrl = await fileToDataUrl(file);
                s.addDocument({
                  companyId: companyId || ids[0],
                  name: file.name,
                  kind,
                  uploadedBy: user.id,
                  dataUrl,
                  size: file.size,
                });
                e.target.value = "";
              }}
            />
          </Field>
        </Card>
      )}
      {rows.map((d) => (
        <Card key={d.id} className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="font-semibold">{d.name}</p>
            <p className="muted text-xs">
              {t(lang, d.kind)} · {(d.size / 1024).toFixed(1)} KB · {d.uploadedAt.slice(0, 10)}
            </p>
          </div>
          <div className="flex gap-2">
            <a className="rounded-full border border-[var(--line)] px-4 py-2 text-sm" href={d.dataUrl} download={d.name}>
              {t(lang, "open")}
            </a>
            {write && (
              <Btn variant="danger" onClick={() => s.deleteDocument(d.id)}>
                {t(lang, "delete")}
              </Btn>
            )}
          </div>
        </Card>
      ))}
      {!rows.length && <p className="muted">{t(lang, "empty")}</p>}
    </div>
  );
}

function fileToDataUrl(file: File) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}
