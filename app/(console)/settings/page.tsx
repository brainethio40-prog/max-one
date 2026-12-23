"use client";

import { useRef } from "react";
import { useMaxOne } from "@/lib/store";
import { t } from "@/lib/i18n";
import { Btn, Card } from "@/components/ui";
import { downloadText } from "@/lib/csv";

export default function SettingsPage() {
  const s = useMaxOne();
  const lang = s.lang;
  const fileRef = useRef<HTMLInputElement>(null);

  return (
    <div className="space-y-4">
      <h1 className="font-display text-4xl">{t(lang, "settings")}</h1>
      <Card>
        <h2 className="font-display text-2xl">{t(lang, "language")}</h2>
        <div className="mt-3 flex gap-2">
          <Btn variant={lang === "en" ? "gold" : "ghost"} onClick={() => s.setLang("en")}>
            English
          </Btn>
          <Btn variant={lang === "pl" ? "gold" : "ghost"} onClick={() => s.setLang("pl")}>
            Polski
          </Btn>
        </div>
      </Card>
      <Card>
        <h2 className="font-display text-2xl">{t(lang, "theme")}</h2>
        <div className="mt-3 flex gap-2">
          <Btn variant={s.theme === "dark" ? "gold" : "ghost"} onClick={() => s.setTheme("dark")}>
            {t(lang, "dark")}
          </Btn>
          <Btn variant={s.theme === "light" ? "gold" : "ghost"} onClick={() => s.setTheme("light")}>
            {t(lang, "light")}
          </Btn>
        </div>
      </Card>
      <Card>
        <h2 className="font-display text-2xl">{t(lang, "sync")}</h2>
        <p className="muted mt-2 text-sm">{s.online ? t(lang, "online") : t(lang, "offline")}</p>
        <p className="mt-3 max-w-2xl text-sm">{t(lang, "cloudNote")}</p>
        <p className="muted mt-2 text-sm">{t(lang, "pwa")}</p>
      </Card>
      <Card>
        <h2 className="font-display text-2xl">{t(lang, "security")}</h2>
        <p className="muted mt-2 max-w-2xl text-sm">
          HTTPS on Vercel, role-based screens, session stored on-device, and JSON backups for recovery. Passwords in the
          demo workspace are local only — replace with Supabase Auth before production handover.
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          <Btn onClick={() => downloadText(`max-one-backup-${new Date().toISOString().slice(0, 10)}.json`, s.exportBackup(), "application/json")}>
            {t(lang, "backup")}
          </Btn>
          <Btn variant="ghost" onClick={() => fileRef.current?.click()}>
            {t(lang, "restore")}
          </Btn>
          <Btn variant="danger" onClick={() => s.resetDemo()}>
            Reset demo
          </Btn>
        </div>
        <input
          ref={fileRef}
          type="file"
          accept="application/json"
          className="hidden"
          onChange={async (e) => {
            const file = e.target.files?.[0];
            if (!file) return;
            s.importBackup(await file.text());
          }}
        />
      </Card>
    </div>
  );
}
