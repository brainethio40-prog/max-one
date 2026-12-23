# MAX ONE

Private business management workspace for multiple companies, projects, finance, people and daily operations.

Live demo: see the Vercel URL after deploy.  
GitHub: this repository.

## Stack

- Next.js 15 (App Router) + TypeScript
- Tailwind CSS
- Zustand + IndexedDB (offline-first workspace)
- PWA (installable, cached shell)
- English / Polish
- Optional PostgreSQL / Supabase schema in `supabase/schema.sql`

## Demo login

Password for all demo users: `MaxOne#2026`

| Role | Email |
| --- | --- |
| President / Admin | president@maxone.app |
| Manager | manager@maxone.app |
| Employee | employee@maxone.app |

## Features in this MVP (€500 / 14–21 day slice)

Delivered:

- Dashboard with eight independent project sections, KPIs, deadlines, quick access
- Dark / light mode, EN / PL
- Projects, tasks, companies, finance, people, daily/weekly reports, documents, decisions/approvals
- Role-based access (president, manager, employee)
- Responsive + PWA + offline workspace on the device
- CSV export, JSON backup / restore
- HTTPS deploy on Vercel

Needs a paid follow-up (or client Supabase keys) for full production:

- Multi-device realtime sync (schema included; wire Supabase Auth + RLS)
- Server-side password hashing and MFA
- Automatic cloud backups (pg_dump / Vercel + Supabase PITR)
- Transfer of GitHub + Vercel ownership to the client company

## Local run

```bash
npm install
npm run dev
```

Open http://localhost:3000

## Docs

- [Installation and maintenance](docs/INSTALL.md)
- [Database structure](docs/DATABASE.md)
