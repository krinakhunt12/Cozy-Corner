import { defineConfig } from "@neon/config/v1";

export default defineConfig({
  preview: {
    // Browser origins allowed to open live-query connections.
    realtime: {
      // APP_URL is the live site address; set it in .env.local before deploying.
      allowedOrigins: ["http://localhost:3000", "http://localhost:3100", ...(process.env.APP_URL ? [process.env.APP_URL] : [])],
    },
  },
  auth: true,
  // REST access to Postgres. What it may read is set by grants in drizzle/ migrations.
  dataApi: true,
  aiGateway: true,
  functions: {
    shopapi: { name: "Shop API", source: "./functions/shop-api.ts" },
  },
  buckets: {
    // Product photos are public catalogue assets; writes still need credentials.
    "product-images": { access: "public_read" },
    // Private files such as invoices, shared only through short-lived signed links.
    assets: {},
  },
  branch: (branch) => {
    if (branch.isDefault) return {};
    if (!branch.exists) return { ttl: "7d" };
    return {};
  },
});
