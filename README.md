# Cozy Corner

A furniture shop built with Next.js 16 (App Router) and Neon: build your own corner, watch stock change live, download invoices.

## Quick start

```powershell
npm install
neon login          # once, to sign in to Neon
neon link           # choose your Neon project
neon deploy         # creates the services in neon.ts and writes .env.local
# add NEON_AUTH_COOKIE_SECRET to .env.local (see docs/SETUP.md)
npm run db:migrate  # create the tables
npm run db:seed     # 12 products and their pictures
npm run dev -- -p 3100
```

Open http://localhost:3100.

## Documentation

| File | What it covers |
| --- | --- |
| [docs/SETUP.md](docs/SETUP.md) | Running, testing, going live, troubleshooting |
| [docs/DATABASE.md](docs/DATABASE.md) | How data is stored in Neon, changing the schema, looking at data |
| [docs/API.md](docs/API.md) | Every API route and its types |
| [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) | What each Neon service does and where its code is |
| [docs/PRODUCTION.md](docs/PRODUCTION.md) | Putting the shop online: environment variables and checklist |
