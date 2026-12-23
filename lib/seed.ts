import type { AppState } from "./types";

const C1 = "co-holdings";
const C2 = "co-baltic";
const C3 = "co-logistics";
const U1 = "u-president";
const U2 = "u-manager";
const U3 = "u-employee";
const U4 = "u-anna";

export const DEMO_PASSWORD = "MaxOne#2026";

export function seedState(): AppState {
  return {
    companies: [
      {
        id: C1,
        name: "MAX ONE Holdings",
        industry: "Holding / operations",
        city: "Warsaw",
        country: "Poland",
        nip: "525-000-00-01",
        currency: "EUR",
      },
      {
        id: C2,
        name: "Baltic Construction Sp. z o.o.",
        industry: "Construction",
        city: "Gdańsk",
        country: "Poland",
        nip: "583-000-00-02",
        currency: "PLN",
      },
      {
        id: C3,
        name: "Warsaw Logistics",
        industry: "Logistics",
        city: "Warsaw",
        country: "Poland",
        nip: "525-000-00-03",
        currency: "PLN",
      },
    ],
    users: [
      {
        id: U1,
        name: "Marek Nowak",
        email: "president@maxone.app",
        password: DEMO_PASSWORD,
        role: "president",
        companyId: C1,
        title: "President",
        active: true,
      },
      {
        id: U2,
        name: "Karolina Wiśniewska",
        email: "manager@maxone.app",
        password: DEMO_PASSWORD,
        role: "manager",
        companyId: C2,
        title: "Operations Manager",
        active: true,
      },
      {
        id: U3,
        name: "Tomasz Lewandowski",
        email: "employee@maxone.app",
        password: DEMO_PASSWORD,
        role: "employee",
        companyId: C2,
        title: "Project Coordinator",
        active: true,
      },
      {
        id: U4,
        name: "Anna Kowalska",
        email: "anna@maxone.app",
        password: DEMO_PASSWORD,
        role: "manager",
        companyId: C3,
        title: "Logistics Manager",
        active: true,
      },
    ],
    projects: [
      p(1, C1, "HQ Digital Transformation", U1, "active", 62, 180000, 94000, "2026-03-15"),
      p(2, C2, "Warehouse Expansion Gdańsk", U2, "active", 41, 920000, 388000, "2026-06-30"),
      p(3, C1, "Client Portal Rebuild", U1, "planning", 18, 64000, 8200, "2026-04-20"),
      p(4, C3, "Fleet Optimization", U4, "active", 55, 210000, 99000, "2026-05-12"),
      p(5, C1, "Q1 Financial Close", U1, "active", 74, 18000, 9100, "2026-03-31"),
      p(6, C1, "ISO 27001 Readiness", U1, "on_hold", 33, 45000, 12000, "2026-08-01"),
      p(7, C2, "New Hire Onboarding Track", U2, "completed", 100, 12000, 11800, "2026-01-15"),
      p(8, C3, "Vendor Contract Refresh", U4, "active", 27, 28000, 6400, "2026-04-08"),
    ],
    tasks: [
      t("p-1", C1, "Map current finance workflows", U2, "high", "in_progress", "2026-01-10"),
      t("p-1", C1, "Approve dashboard IA", U1, "critical", "review", "2026-01-06"),
      t("p-2", C2, "Permit package for hall B", U3, "high", "todo", "2026-01-18"),
      t("p-2", C2, "Supplier bid comparison", U2, "medium", "in_progress", "2026-01-12"),
      t("p-4", C3, "Telematics vendor shortlist", U4, "high", "todo", "2026-01-09"),
      t("p-5", C1, "Collect December invoices", U3, "medium", "done", "2025-12-28"),
      t("p-8", C3, "Legal review of carrier SLA", U4, "critical", "review", "2026-01-07"),
      t("p-3", C1, "Write portal user stories", U3, "low", "todo", "2026-01-22"),
    ],
    transactions: [
      tx(C1, "income", "Advisory retainers", 42000, "2026-01-02"),
      tx(C1, "expense", "Software licences", 3800, "2026-01-03"),
      tx(C2, "income", "Construction milestone 2", 186000, "2025-12-20"),
      tx(C2, "expense", "Steel delivery", 54000, "2025-12-22"),
      tx(C2, "expense", "Payroll", 41000, "2026-01-01"),
      tx(C3, "income", "Freight contracts", 67500, "2026-01-04"),
      tx(C3, "expense", "Fuel & tolls", 12800, "2026-01-05"),
      tx(C1, "expense", "Legal counsel", 6200, "2026-01-04"),
    ],
    reports: [
      {
        id: "r-1",
        companyId: C2,
        authorId: U3,
        period: "daily",
        title: "Site diary — 22 Dec",
        body: "Hall B foundations poured. Delay risk: weather Thursday. Crane booked for Friday 07:00.",
        date: "2025-12-22",
      },
      {
        id: "r-2",
        companyId: C1,
        authorId: U2,
        period: "weekly",
        title: "Week 51 operations",
        body: "Two companies closed the week on budget. Portal rebuild still waiting on legal copy. Recommend unblocking ISO work in February.",
        date: "2025-12-19",
      },
    ],
    documents: [],
    decisions: [
      {
        id: "d-1",
        companyId: C2,
        projectId: "p-2",
        title: "Approve extra 180k PLN for hall B roof",
        notes: "Quote from NordStal. Required to keep June opening.",
        status: "pending",
        requestedBy: U2,
        createdAt: "2026-01-03",
      },
      {
        id: "d-2",
        companyId: C1,
        projectId: "p-1",
        title: "Standardise MAX ONE as group OS",
        notes: "Roll out to all three companies after MVP.",
        status: "approved",
        requestedBy: U1,
        decidedBy: U1,
        createdAt: "2025-12-10",
      },
    ],
  };
}

function p(
  n: number,
  companyId: string,
  name: string,
  ownerId: string,
  status: AppState["projects"][0]["status"],
  progress: number,
  budget: number,
  spent: number,
  deadline: string
) {
  return {
    id: `p-${n}`,
    companyId,
    name,
    description: `${name} — tracked as independent operating section ${n} of 8.`,
    status,
    progress,
    budget,
    spent,
    startDate: "2025-10-01",
    deadline,
    ownerId,
    section: n,
  };
}

function t(
  projectId: string,
  companyId: string,
  title: string,
  assigneeId: string,
  priority: AppState["tasks"][0]["priority"],
  status: AppState["tasks"][0]["status"],
  dueDate: string
) {
  return {
    id: crypto.randomUUID(),
    projectId,
    companyId,
    title,
    notes: "",
    assigneeId,
    priority,
    status,
    dueDate,
  };
}

function tx(
  companyId: string,
  type: AppState["transactions"][0]["type"],
  category: string,
  amount: number,
  date: string
) {
  return {
    id: crypto.randomUUID(),
    companyId,
    type,
    category,
    amount,
    date,
    description: category,
  };
}
