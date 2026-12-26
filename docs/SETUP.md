# Run the shop

You need Node.js 22 or newer and the Neon CLI (`npm i -g neon@latest`).

## First-time setup

1. `npm install`
2. `neon login`, then `neon link` to connect the folder to your Neon project.
3. `neon deploy`. This provisions everything in `neon.ts` and writes `.env.local`.
4. Add a cookie secret to `.env.local`. It must be at least 32 characters. Print one with:

       node -e "console.log(require('crypto').randomBytes(32).toString('base64url'))"

   Then add the line `NEON_AUTH_COOKIE_SECRET=<that value>`.
5. `npm run db:migrate`, then `npm run db:seed`.

`.env.example` lists every variable. **Never commit `.env.local`**: it holds the database password and keys.

## Every day

| Command | Does |
| --- | --- |
| `npm run dev -- -p 3100` | Development server |
| `npm run build` then `npm run start -- -p 3100` | Production build and server |
| `npm run typecheck` | Check the TypeScript types |
| `npm run test:e2e` | Test every service against the running app |

Use port 3100 or 3000. Live stock only connects from the origins listed in `neon.ts`.

## Make yourself the shop admin

Sign up in the app, then:

    npm run make-admin -- you@example.com

Sign out and in again, then open `/admin` (an Admin link appears in the header):

- **Dashboard**: order value, orders to fulfil, recent orders and low stock.
- **Products**: add, edit, restock or delete. Photos are JPEG, PNG or WebP, up to 4 MB.
- **Orders**: placed → confirmed → shipped → delivered. Cancelling returns the items to stock.
- **Customers**: accounts with their order count and spend.

## The end-to-end test

With the app running, `npm run test:e2e` creates a temporary account, order and product, checks each
service, and removes them. If the AI Gateway is unavailable, it says the assistant answered from the catalogue.
Set `APP_URL` if the app is not on http://localhost:3100.

It writes to whichever branch `.env.local` points at. Once the shop has real customers, test on a copy:

    neon checkout test --create     # new branch, .env.local now points at it
    neon checkout production        # switch back afterwards

## Going live

1. Host the Next.js app (for example on Vercel) and set the variables from `.env.local` there.
2. Add your site address to `preview.realtime.allowedOrigins` in `neon.ts`, then `neon deploy --update-existing`.
3. `neon neon-auth domain add https://your-site.example`
4. Before real customers: set up your own email sender for sign-in emails, require email verification,
   and add rate limiting. This version has none of these.

## Troubleshooting

| Problem | Fix |
| --- | --- |
| Assistant gives short "quick match" lists | The AI model is unavailable, so it answers from the catalogue. Enable AI Gateway on your Neon organization's **Billing** page. No code change is needed. |
| Build fails with `cookies.secret` | `NEON_AUTH_COOKIE_SECRET` is missing from `.env.local` |
| No "live" badge on a product | Your site address is not in `allowedOrigins` |
| `neon` commands say credentials were rejected | `neon login` again |
| First page load is slow | The database sleeps when idle and takes a moment to wake |

## Shop assistant

"Ask us" tries Claude first, then Neon AI Gateway, then a simple catalogue match by type and budget.
To use Claude, create a key in the Claude Console, add `ANTHROPIC_API_KEY=...` to `.env.local` and restart.
On your own computer `ant auth login` works instead. Each question is billed to your Claude Console account.
The default model is `claude-opus-5-6`; set `CLAUDE_MODEL=claude-haiku-5-5` for a much cheaper one.
