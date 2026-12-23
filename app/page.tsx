"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useMaxOne } from "@/lib/store";
import { t } from "@/lib/i18n";
import { DEMO_PASSWORD } from "@/lib/seed";
import { Btn, Field, inputClass } from "@/components/ui";

export default function LoginPage() {
  const router = useRouter();
  const login = useMaxOne((s) => s.login);
  const session = useMaxOne((s) => s.session);
  const hydrated = useMaxOne((s) => s.hydrated);
  const lang = useMaxOne((s) => s.lang);
  const setLang = useMaxOne((s) => s.setLang);
  const [email, setEmail] = useState("president@maxone.app");
  const [password, setPassword] = useState(DEMO_PASSWORD);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (hydrated && session) router.replace("/overview");
  }, [hydrated, session, router]);

  return (
    <div className="relative z-10 mx-auto grid min-h-screen max-w-6xl items-center gap-10 px-6 py-12 lg:grid-cols-2">
      <div>
        <p className="gold text-sm tracking-[0.35em]">PRIVATE OS</p>
        <h1 className="font-display mt-3 text-5xl leading-tight md:text-6xl">{t(lang, "brand")}</h1>
        <p className="muted mt-4 max-w-md text-lg">{t(lang, "tagline")}</p>
        <div className="mt-8 grid max-w-md gap-2 text-sm">
          <p className="muted">{t(lang, "demoHint")}</p>
          <button className="text-left hover:text-brass-400" onClick={() => setEmail("president@maxone.app")}>
            president@maxone.app — {t(lang, "president")}
          </button>
          <button className="text-left hover:text-brass-400" onClick={() => setEmail("manager@maxone.app")}>
            manager@maxone.app — {t(lang, "manager")}
          </button>
          <button className="text-left hover:text-brass-400" onClick={() => setEmail("employee@maxone.app")}>
            employee@maxone.app — {t(lang, "employee")}
          </button>
        </div>
      </div>
      <form
        className="panel rounded-[32px] p-8"
        onSubmit={(e) => {
          e.preventDefault();
          const err = login(email, password);
          setError(err);
          if (!err) router.push("/overview");
        }}
      >
        <div className="mb-6 flex justify-end">
          <button type="button" className="text-xs font-semibold" onClick={() => setLang(lang === "en" ? "pl" : "en")}>
            {lang === "en" ? "Polski" : "English"}
          </button>
        </div>
        <Field label={t(lang, "email")}>
          <input className={inputClass} value={email} onChange={(e) => setEmail(e.target.value)} />
        </Field>
        <div className="mt-4">
          <Field label={t(lang, "password")}>
            <input
              type="password"
              className={inputClass}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </Field>
        </div>
        {error && <p className="mt-3 text-sm text-rose-400">{error}</p>}
        <div className="mt-6">
          <Btn type="submit">{t(lang, "login")}</Btn>
        </div>
      </form>
    </div>
  );
}
