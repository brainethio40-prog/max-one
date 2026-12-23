"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  Building2,
  ClipboardList,
  FileText,
  LayoutDashboard,
  Landmark,
  LogOut,
  Menu,
  Scale,
  Settings,
  SquareKanban,
  Users,
  X,
} from "lucide-react";
import { useMaxOne } from "@/lib/store";
import { t as tr, type DictKey } from "@/lib/i18n";

const NAV: { href: string; key: DictKey; icon: typeof LayoutDashboard }[] = [
  { href: "/overview", key: "overview", icon: LayoutDashboard },
  { href: "/projects", key: "projects", icon: SquareKanban },
  { href: "/tasks", key: "tasks", icon: ClipboardList },
  { href: "/companies", key: "companies", icon: Building2 },
  { href: "/finance", key: "finance", icon: Landmark },
  { href: "/people", key: "people", icon: Users },
  { href: "/reports", key: "reports", icon: FileText },
  { href: "/documents", key: "documents", icon: FileText },
  { href: "/decisions", key: "decisions", icon: Scale },
  { href: "/settings", key: "settings", icon: Settings },
];

export function Shell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const session = useMaxOne((s) => s.session);
  const hydrated = useMaxOne((s) => s.hydrated);
  const lang = useMaxOne((s) => s.lang);
  const theme = useMaxOne((s) => s.theme);
  const online = useMaxOne((s) => s.online);
  const logout = useMaxOne((s) => s.logout);
  const setOnline = useMaxOne((s) => s.setOnline);
  const currentUser = useMaxOne((s) => s.currentUser);
  const users = useMaxOne((s) => s.users);
  const [open, setOpen] = useState(false);

  const user = users.find((u) => u.id === session?.userId) ?? currentUser();

  useEffect(() => {
    const on = () => setOnline(true);
    const off = () => setOnline(false);
    window.addEventListener("online", on);
    window.addEventListener("offline", off);
    setOnline(navigator.onLine);
    return () => {
      window.removeEventListener("online", on);
      window.removeEventListener("offline", off);
    };
  }, [setOnline]);

  useEffect(() => {
    if (!hydrated) return;
    if (!session) router.replace("/");
  }, [hydrated, session, router]);

  if (!hydrated || !session || !user) {
    return (
      <div className="grid min-h-screen place-items-center">
        <p className="muted">MAX ONE</p>
      </div>
    );
  }

  return (
    <div className="relative z-10 mx-auto flex min-h-screen max-w-[1600px]">
      <aside
        className={`fixed inset-y-0 left-0 z-40 w-72 p-4 transition md:static md:translate-x-0 ${
          open ? "translate-x-0" : "-translate-x-full md:translate-x-0"
        }`}
      >
        <div className="panel flex h-full flex-col rounded-[28px] p-4">
          <div className="mb-6 flex items-center justify-between px-2">
            <div>
              <p className="font-display text-2xl tracking-tight">{tr(lang, "brand")}</p>
              <p className="muted text-xs">{tr(lang, "mvpNote")}</p>
            </div>
            <button className="md:hidden" onClick={() => setOpen(false)}>
              <X size={18} />
            </button>
          </div>
          <nav className="flex-1 space-y-1 overflow-y-auto">
            {NAV.map((item) => {
              const Icon = item.icon;
              const active = pathname === item.href || pathname.startsWith(item.href + "/");
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className={`flex items-center gap-3 rounded-2xl px-3 py-2.5 text-sm ${
                    active ? "bg-brass-400/15 text-brass-400" : "hover:bg-white/5"
                  }`}
                >
                  <Icon size={16} />
                  {tr(lang, item.key)}
                </Link>
              );
            })}
          </nav>
          <div className="mt-4 rounded-2xl border border-[var(--line)] p-3 text-sm">
            <p className="font-semibold">{user.name}</p>
            <p className="muted capitalize">{tr(lang, user.role)}</p>
            <button
              onClick={() => {
                logout();
                router.replace("/");
              }}
              className="mt-3 flex items-center gap-2 text-xs"
            >
              <LogOut size={14} /> {tr(lang, "signOut")}
            </button>
          </div>
        </div>
      </aside>
      <main className="min-w-0 flex-1 p-4 md:p-6">
        <header className="mb-5 flex items-center justify-between gap-3">
          <button className="panel rounded-2xl p-2 md:hidden" onClick={() => setOpen(true)}>
            <Menu size={18} />
          </button>
          <p className="muted text-sm">
            {online ? tr(lang, "online") : tr(lang, "offline")} · {theme === "dark" ? tr(lang, "dark") : tr(lang, "light")}
          </p>
          <div className="flex gap-2">
            <LangToggle />
            <ThemeToggle />
          </div>
        </header>
        {children}
      </main>
    </div>
  );
}

function LangToggle() {
  const lang = useMaxOne((s) => s.lang);
  const setLang = useMaxOne((s) => s.setLang);
  return (
    <button
      className="panel rounded-full px-3 py-1.5 text-xs font-semibold"
      onClick={() => setLang(lang === "en" ? "pl" : "en")}
    >
      {lang === "en" ? "PL" : "EN"}
    </button>
  );
}

function ThemeToggle() {
  const theme = useMaxOne((s) => s.theme);
  const setTheme = useMaxOne((s) => s.setTheme);
  return (
    <button
      className="panel rounded-full px-3 py-1.5 text-xs font-semibold"
      onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
    >
      {theme === "dark" ? "Light" : "Dark"}
    </button>
  );
}
