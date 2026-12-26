# Put the shop online

These steps use Vercel. Any Node.js host that runs `npm run build` and `npm run start` also works.

## 1. Where the variables live

| Where | File or place |
| --- | --- |
| Your computer | `.env.local` (Neon writes it). `.env` also works. `.env.local` wins if both set a value. |
| Production | the host's **Environment Variables** settings. Never commit these files. |

If `.env` exists, `neon deploy` and `neon env pull` write into it.

| Variable | Comes from |
| --- | --- |
| `DATABASE_URL` | Neon (Postgres, pooled) |
| `NEON_AUTH_BASE_URL` | Neon Auth |
| `NEON_DATA_API_URL` | Neon Data API |
| `NEON_AUTH_COOKIE_SECRET` | **you**: a new random value for production, 32+ characters |
| `NEON_BRANCH_ID`, `NEON_FUNCTION_HOST_SUFFIX` | Neon (used to find the Function) |
| `NEON_REALTIME_URL`, `NEON_REALTIME_SECRET` | Neon Realtime |
| `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, `AWS_ENDPOINT_URL_S3`, `AWS_REGION` | Neon Object Storage |
| `NEON_AI_GATEWAY_BASE_URL`, `NEON_AI_GATEWAY_TOKEN` | Neon AI Gateway |

Make a cookie secret:

    node -e "console.log(require('crypto').randomBytes(32).toString('base64url'))"

`npm run check:env` reports anything missing without printing values.

## 2. Deploy

1. On Vercel, import the GitHub repository.
2. Paste the variables above into the project's Environment Variables, then deploy.
3. Put your site address in `.env.local` as `APP_URL=https://your-site.vercel.app`, then run
   `neon deploy --env .env.local --update-existing`. This allows live stock from your site.
   Keep `APP_URL` set for later deploys, or the address is removed again.
4. `neon neon-auth domain add https://your-site.vercel.app`
5. Sign up on the live site, then `npm run make-admin -- you@example.com`.

## 3. Before real customers

- Your computer and the live site both use the `production` branch right now. Develop on a copy:
  `neon checkout dev --create` (switch back with `neon checkout production`).
- Turn on email verification and set up your own email sender in Neon Auth.
- Add rate limiting to sign-in, checkout and the assistant.
- There is no online payment; orders are cash on delivery.
- Enable Neon AI Gateway if you want AI answers; without it the assistant matches by type and budget.
