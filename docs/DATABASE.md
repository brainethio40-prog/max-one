# Database structure

The MVP persists the workspace in IndexedDB (`max-one-workspace`) so the app works offline and on Vercel without secrets.

For production multi-device sync, apply `supabase/schema.sql` to PostgreSQL / Supabase, then set:

```
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
```

A follow-up sprint wires the Zustand store to those tables with Row Level Security.

## Entities

- **companies** — independent firms
- **users** — president / manager / employee, scoped to a company
- **projects** — eight operating sections plus extra projects
- **tasks** — assignees, priority, deadline, status
- **transactions** — income / expense
- **reports** — daily / weekly
- **documents** — contracts and files (MVP stores data URLs; production should use object storage)
- **decisions** — notes and approvals

See `lib/types.ts` for the TypeScript model used in the app.
