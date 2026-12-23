export type Role = "president" | "manager" | "employee";
export type Priority = "low" | "medium" | "high" | "critical";
export type ProjectStatus = "planning" | "active" | "on_hold" | "completed";
export type TaskStatus = "todo" | "in_progress" | "review" | "done";
export type DecisionStatus = "draft" | "pending" | "approved" | "rejected";
export type TxType = "income" | "expense";
export type Lang = "en" | "pl";
export type Theme = "dark" | "light";

export type User = {
  id: string;
  name: string;
  email: string;
  password: string;
  role: Role;
  companyId: string;
  title: string;
  active: boolean;
};

export type Company = {
  id: string;
  name: string;
  industry: string;
  city: string;
  country: string;
  nip: string;
  currency: string;
};

export type Project = {
  id: string;
  companyId: string;
  name: string;
  description: string;
  status: ProjectStatus;
  progress: number;
  budget: number;
  spent: number;
  startDate: string;
  deadline: string;
  ownerId: string;
  section: number;
};

export type Task = {
  id: string;
  projectId: string;
  companyId: string;
  title: string;
  notes: string;
  assigneeId: string;
  priority: Priority;
  status: TaskStatus;
  dueDate: string;
};

export type Transaction = {
  id: string;
  companyId: string;
  type: TxType;
  category: string;
  amount: number;
  date: string;
  description: string;
};

export type Report = {
  id: string;
  companyId: string;
  authorId: string;
  period: "daily" | "weekly";
  title: string;
  body: string;
  date: string;
};

export type DocumentFile = {
  id: string;
  companyId: string;
  name: string;
  kind: "contract" | "invoice" | "policy" | "other";
  uploadedAt: string;
  uploadedBy: string;
  dataUrl: string;
  size: number;
};

export type Decision = {
  id: string;
  companyId: string;
  projectId: string;
  title: string;
  notes: string;
  status: DecisionStatus;
  requestedBy: string;
  decidedBy?: string;
  createdAt: string;
};

export type AppState = {
  users: User[];
  companies: Company[];
  projects: Project[];
  tasks: Task[];
  transactions: Transaction[];
  reports: Report[];
  documents: DocumentFile[];
  decisions: Decision[];
};
