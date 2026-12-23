-- MAX ONE PostgreSQL / Supabase schema (production follow-up)

create type user_role as enum ('president', 'manager', 'employee');
create type project_status as enum ('planning', 'active', 'on_hold', 'completed');
create type task_status as enum ('todo', 'in_progress', 'review', 'done');
create type priority as enum ('low', 'medium', 'high', 'critical');
create type tx_type as enum ('income', 'expense');
create type report_period as enum ('daily', 'weekly');
create type decision_status as enum ('draft', 'pending', 'approved', 'rejected');
create type doc_kind as enum ('contract', 'invoice', 'policy', 'other');

create table companies (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  industry text,
  city text,
  country text,
  nip text,
  currency text default 'EUR',
  created_at timestamptz default now()
);

create table users (
  id uuid primary key default gen_random_uuid(),
  auth_id uuid unique,
  name text not null,
  email text unique not null,
  role user_role not null default 'employee',
  company_id uuid references companies(id) on delete set null,
  title text,
  active boolean default true,
  created_at timestamptz default now()
);

create table projects (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references companies(id) on delete cascade,
  owner_id uuid references users(id),
  name text not null,
  description text,
  status project_status default 'planning',
  progress int default 0,
  budget numeric default 0,
  spent numeric default 0,
  start_date date,
  deadline date,
  section int,
  created_at timestamptz default now()
);

create table tasks (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references projects(id) on delete cascade,
  company_id uuid not null references companies(id) on delete cascade,
  assignee_id uuid references users(id),
  title text not null,
  notes text,
  priority priority default 'medium',
  status task_status default 'todo',
  due_date date
);

create table transactions (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references companies(id) on delete cascade,
  type tx_type not null,
  category text,
  amount numeric not null,
  date date not null,
  description text
);

create table reports (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references companies(id) on delete cascade,
  author_id uuid references users(id),
  period report_period not null,
  title text not null,
  body text,
  date date not null
);

create table documents (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references companies(id) on delete cascade,
  uploaded_by uuid references users(id),
  name text not null,
  kind doc_kind default 'other',
  storage_path text not null,
  size int,
  uploaded_at timestamptz default now()
);

create table decisions (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references companies(id) on delete cascade,
  project_id uuid references projects(id) on delete set null,
  title text not null,
  notes text,
  status decision_status default 'pending',
  requested_by uuid references users(id),
  decided_by uuid references users(id),
  created_at date default current_date
);

alter table companies enable row level security;
alter table users enable row level security;
alter table projects enable row level security;
alter table tasks enable row level security;
alter table transactions enable row level security;
alter table reports enable row level security;
alter table documents enable row level security;
alter table decisions enable row level security;
