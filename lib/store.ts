"use client";

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import { get, set, del } from "idb-keyval";
import { v4 as uuid } from "uuid";
import { seedState } from "./seed";
import type {
  AppState,
  Company,
  Decision,
  DecisionStatus,
  DocumentFile,
  Lang,
  Project,
  Report,
  Task,
  Theme,
  Transaction,
  User,
} from "./types";

type Session = { userId: string } | null;

type Actions = {
  hydrated: boolean;
  session: Session;
  lang: Lang;
  theme: Theme;
  online: boolean;
  setLang: (lang: Lang) => void;
  setTheme: (theme: Theme) => void;
  setOnline: (online: boolean) => void;
  login: (email: string, password: string) => string | null;
  logout: () => void;
  currentUser: () => User | undefined;
  upsertCompany: (c: Partial<Company> & { id?: string }) => void;
  deleteCompany: (id: string) => void;
  upsertProject: (p: Partial<Project> & { id?: string }) => void;
  deleteProject: (id: string) => void;
  upsertTask: (t: Partial<Task> & { id?: string }) => void;
  deleteTask: (id: string) => void;
  upsertUser: (u: Partial<User> & { id?: string }) => void;
  deleteUser: (id: string) => void;
  upsertTx: (t: Partial<Transaction> & { id?: string }) => void;
  deleteTx: (id: string) => void;
  upsertReport: (r: Partial<Report> & { id?: string }) => void;
  upsertDecision: (d: Partial<Decision> & { id?: string }) => void;
  setDecisionStatus: (id: string, status: DecisionStatus, decidedBy: string) => void;
  addDocument: (d: Omit<DocumentFile, "id" | "uploadedAt">) => void;
  deleteDocument: (id: string) => void;
  exportBackup: () => string;
  importBackup: (json: string) => void;
  resetDemo: () => void;
};

const idbStorage = createJSONStorage(() => ({
  getItem: async (name: string) => (await get(name)) ?? null,
  setItem: async (name: string, value: string) => {
    await set(name, value);
  },
  removeItem: async (name: string) => {
    await del(name);
  },
}));

const empty = seedState();

export const useMaxOne = create<AppState & Actions>()(
  persist(
    (set, get) => ({
      ...empty,
      hydrated: false,
      session: null,
      lang: "en",
      theme: "dark",
      online: true,
      setLang: (lang) => set({ lang }),
      setTheme: (theme) => {
        set({ theme });
        if (typeof document !== "undefined") {
          document.documentElement.classList.toggle("dark", theme === "dark");
        }
      },
      setOnline: (online) => set({ online }),
      login: (email, password) => {
        const user = get().users.find(
          (u) => u.email.toLowerCase() === email.toLowerCase() && u.password === password && u.active
        );
        if (!user) return "Invalid credentials";
        set({ session: { userId: user.id } });
        return null;
      },
      logout: () => set({ session: null }),
      currentUser: () => get().users.find((u) => u.id === get().session?.userId),
      upsertCompany: (c) =>
        set((s) => {
          const id = c.id ?? uuid();
          const next: Company = {
            id,
            name: c.name ?? "New company",
            industry: c.industry ?? "",
            city: c.city ?? "",
            country: c.country ?? "Poland",
            nip: c.nip ?? "",
            currency: c.currency ?? "EUR",
          };
          const i = s.companies.findIndex((x) => x.id === id);
          const companies = [...s.companies];
          if (i >= 0) companies[i] = { ...companies[i], ...next };
          else companies.push(next);
          return { companies };
        }),
      deleteCompany: (id) =>
        set((s) => ({
          companies: s.companies.filter((x) => x.id !== id),
        })),
      upsertProject: (p) =>
        set((s) => {
          const id = p.id ?? uuid();
          const base = s.projects.find((x) => x.id === id);
          const next: Project = {
            id,
            companyId: p.companyId ?? base?.companyId ?? s.companies[0]?.id ?? "",
            name: p.name ?? base?.name ?? "New project",
            description: p.description ?? base?.description ?? "",
            status: p.status ?? base?.status ?? "planning",
            progress: p.progress ?? base?.progress ?? 0,
            budget: p.budget ?? base?.budget ?? 0,
            spent: p.spent ?? base?.spent ?? 0,
            startDate: p.startDate ?? base?.startDate ?? new Date().toISOString().slice(0, 10),
            deadline: p.deadline ?? base?.deadline ?? "",
            ownerId: p.ownerId ?? base?.ownerId ?? get().session?.userId ?? "",
            section: p.section ?? base?.section ?? s.projects.length + 1,
          };
          const i = s.projects.findIndex((x) => x.id === id);
          const projects = [...s.projects];
          if (i >= 0) projects[i] = next;
          else projects.push(next);
          return { projects };
        }),
      deleteProject: (id) =>
        set((s) => ({
          projects: s.projects.filter((x) => x.id !== id),
          tasks: s.tasks.filter((x) => x.projectId !== id),
        })),
      upsertTask: (t) =>
        set((s) => {
          const id = t.id ?? uuid();
          const base = s.tasks.find((x) => x.id === id);
          const next: Task = {
            id,
            projectId: t.projectId ?? base?.projectId ?? s.projects[0]?.id ?? "",
            companyId: t.companyId ?? base?.companyId ?? s.companies[0]?.id ?? "",
            title: t.title ?? base?.title ?? "New task",
            notes: t.notes ?? base?.notes ?? "",
            assigneeId: t.assigneeId ?? base?.assigneeId ?? get().session?.userId ?? "",
            priority: t.priority ?? base?.priority ?? "medium",
            status: t.status ?? base?.status ?? "todo",
            dueDate: t.dueDate ?? base?.dueDate ?? "",
          };
          const i = s.tasks.findIndex((x) => x.id === id);
          const tasks = [...s.tasks];
          if (i >= 0) tasks[i] = next;
          else tasks.push(next);
          return { tasks };
        }),
      deleteTask: (id) => set((s) => ({ tasks: s.tasks.filter((x) => x.id !== id) })),
      upsertUser: (u) =>
        set((s) => {
          const id = u.id ?? uuid();
          const base = s.users.find((x) => x.id === id);
          const next: User = {
            id,
            name: u.name ?? base?.name ?? "New person",
            email: u.email ?? base?.email ?? "",
            password: u.password ?? base?.password ?? "MaxOne#2026",
            role: u.role ?? base?.role ?? "employee",
            companyId: u.companyId ?? base?.companyId ?? s.companies[0]?.id ?? "",
            title: u.title ?? base?.title ?? "",
            active: u.active ?? base?.active ?? true,
          };
          const i = s.users.findIndex((x) => x.id === id);
          const users = [...s.users];
          if (i >= 0) users[i] = next;
          else users.push(next);
          return { users };
        }),
      deleteUser: (id) => set((s) => ({ users: s.users.filter((x) => x.id !== id) })),
      upsertTx: (t) =>
        set((s) => {
          const id = t.id ?? uuid();
          const base = s.transactions.find((x) => x.id === id);
          const next: Transaction = {
            id,
            companyId: t.companyId ?? base?.companyId ?? s.companies[0]?.id ?? "",
            type: t.type ?? base?.type ?? "expense",
            category: t.category ?? base?.category ?? "General",
            amount: t.amount ?? base?.amount ?? 0,
            date: t.date ?? base?.date ?? new Date().toISOString().slice(0, 10),
            description: t.description ?? base?.description ?? "",
          };
          const i = s.transactions.findIndex((x) => x.id === id);
          const transactions = [...s.transactions];
          if (i >= 0) transactions[i] = next;
          else transactions.push(next);
          return { transactions };
        }),
      deleteTx: (id) => set((s) => ({ transactions: s.transactions.filter((x) => x.id !== id) })),
      upsertReport: (r) =>
        set((s) => {
          const id = r.id ?? uuid();
          const next: Report = {
            id,
            companyId: r.companyId ?? s.companies[0]?.id ?? "",
            authorId: r.authorId ?? get().session?.userId ?? "",
            period: r.period ?? "daily",
            title: r.title ?? "Report",
            body: r.body ?? "",
            date: r.date ?? new Date().toISOString().slice(0, 10),
          };
          const i = s.reports.findIndex((x) => x.id === id);
          const reports = [...s.reports];
          if (i >= 0) reports[i] = next;
          else reports.push(next);
          return { reports };
        }),
      upsertDecision: (d) =>
        set((s) => {
          const id = d.id ?? uuid();
          const base = s.decisions.find((x) => x.id === id);
          const next: Decision = {
            id,
            companyId: d.companyId ?? base?.companyId ?? s.companies[0]?.id ?? "",
            projectId: d.projectId ?? base?.projectId ?? s.projects[0]?.id ?? "",
            title: d.title ?? base?.title ?? "Decision",
            notes: d.notes ?? base?.notes ?? "",
            status: d.status ?? base?.status ?? "pending",
            requestedBy: d.requestedBy ?? base?.requestedBy ?? get().session?.userId ?? "",
            decidedBy: d.decidedBy ?? base?.decidedBy,
            createdAt: d.createdAt ?? base?.createdAt ?? new Date().toISOString().slice(0, 10),
          };
          const i = s.decisions.findIndex((x) => x.id === id);
          const decisions = [...s.decisions];
          if (i >= 0) decisions[i] = next;
          else decisions.push(next);
          return { decisions };
        }),
      setDecisionStatus: (id, status, decidedBy) =>
        set((s) => ({
          decisions: s.decisions.map((d) => (d.id === id ? { ...d, status, decidedBy } : d)),
        })),
      addDocument: (d) =>
        set((s) => ({
          documents: [
            ...s.documents,
            {
              ...d,
              id: uuid(),
              uploadedAt: new Date().toISOString(),
            },
          ],
        })),
      deleteDocument: (id) => set((s) => ({ documents: s.documents.filter((x) => x.id !== id) })),
      exportBackup: () => {
        const s = get();
        return JSON.stringify(
          {
            exportedAt: new Date().toISOString(),
            users: s.users,
            companies: s.companies,
            projects: s.projects,
            tasks: s.tasks,
            transactions: s.transactions,
            reports: s.reports,
            documents: s.documents,
            decisions: s.decisions,
          },
          null,
          2
        );
      },
      importBackup: (json) => {
        const data = JSON.parse(json) as AppState;
        set({
          users: data.users ?? [],
          companies: data.companies ?? [],
          projects: data.projects ?? [],
          tasks: data.tasks ?? [],
          transactions: data.transactions ?? [],
          reports: data.reports ?? [],
          documents: data.documents ?? [],
          decisions: data.decisions ?? [],
        });
      },
      resetDemo: () => set({ ...seedState() }),
    }),
    {
      name: "max-one-workspace",
      storage: idbStorage,
      partialize: (s) => ({
        users: s.users,
        companies: s.companies,
        projects: s.projects,
        tasks: s.tasks,
        transactions: s.transactions,
        reports: s.reports,
        documents: s.documents,
        decisions: s.decisions,
        session: s.session,
        lang: s.lang,
        theme: s.theme,
      }),
      onRehydrateStorage: () => (state) => {
        if (state) {
          state.hydrated = true;
          if (typeof document !== "undefined") {
            document.documentElement.classList.toggle("dark", state.theme === "dark");
          }
        }
      },
    }
  )
);
