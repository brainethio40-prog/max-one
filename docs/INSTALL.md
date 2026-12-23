# Installation and maintenance

## Requirements

- Node.js 20+
- npm 10+
- GitHub account (client ownership after handover)
- Vercel Hobby or Pro (HTTPS, preview deploys)

## First install

```bash
git clone <repo-url>
cd maxone
npm install
npm run build
npm start
```

## Vercel

1. Import the GitHub repository in Vercel.
2. Framework preset: Next.js.
3. Root directory: repository root.
4. Deploy. HTTPS is automatic.

Connect the Vercel GitHub App to **all repositories** so later MAX ONE updates deploy on every push to `main`.

## Recurring costs (typical)

| Item | Cost |
| --- | --- |
| Vercel Hobby | €0 for this MVP traffic |
| GitHub private repo | €0 |
| Supabase Free | €0 (then Pro ~€25/mo if you outgrow free) |
| Custom domain | client’s registrar |

No MAX ONE licence fee. Hosting stays with the client.

## Backups

Until Supabase is connected:

- Settings → Download backup (JSON) weekly
- Export CSV from Projects, Tasks, Finance, People, Reports

With Supabase: enable Point-in-Time Recovery on Pro, plus a weekly `pg_dump`.

## Support window

30 days of post-delivery bug-fixing as specified in the contract. Feature work is a separate paid phase.

## Handover

Transfer GitHub repo ownership, Vercel team, and any Supabase project to the client company. This workspace is custom IP for the client after payment.
