# NexGeneratie Platform Dashboard

Intern dashboard om sites/tenants te beheren en te publiceren (custom domains via www), met focus op SEO/GEO en een strakke workflow.

## Stack

- Next.js 15 (App Router)
- Upstash Redis (KV REST)
- Tailwind v4 + shadcn/ui
- Vercel REST API (domains; deployments voorbereid voor ZIP module)

## Env vars

Maak `.env.local`:

```
KV_REST_API_URL=...
KV_REST_API_TOKEN=...
NEXT_PUBLIC_ROOT_DOMAIN=localhost:3000

VERCEL_TOKEN=...
VERCEL_PROJECT_ID=... # id of project name
VERCEL_TEAM_ID=...    # optioneel
```

## Lokaal testen

1. Dependencies + dev server:

```bash
pnpm install
pnpm dev
```

2. Dashboard: http://localhost:3000/admin

3. Tenant routing (subdomain):
   - Maak een site aan met slug `klant`.
   - Open: http://klant.localhost:3000

4. “Mock” custom domains (host header):
   - Voeg in het dashboard een custom domain toe (bijv. `www.klant.nl`) en publish.
   - Map lokaal het domain naar 127.0.0.1 (bijv. `/etc/hosts`) zodat je browser het naar je dev server stuurt.
   - Middleware doet lookup via Redis key `domain:{domain} -> slug`.

## Routing

- Root domain (`NEXT_PUBLIC_ROOT_DOMAIN`) serveert het dashboard (`/admin`).
- Tenant domain (subdomain of custom domain) wordt herschreven naar `/s/{slug}{pathname}` via [middleware.ts](file:///workspace/middleware.ts).

## Redis schema

- `tenant:{slug}` → tenant record (inclusief SEO/GEO velden + domain status)
- `domain:{domain}` → `{slug}`
- `deploy:{tenantSlug}:{timestamp}` → publish log
- `tasks:{tenantSlug}` → checklist taken array

## DNS checklist (klant)

- Klant koopt zelf het domein.
- Klant zet voor www:
  - `CNAME` record: `www` → `cname.vercel-dns.com`
- Geen conflicterende records op `www` (A/AAAA/CNAME dubbel).
- Wacht op propagation, klik daarna “Refresh” in het dashboard bij de site.
