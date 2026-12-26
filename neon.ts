import { defineConfig } from "@neon/config/v1";

export default defineConfig({
  preview: {
    // Browser origins allowed to open live-query connections. Add your production URL here.
    realtime: { allowedOrigins: ["http://localhost:3000", "http://localhost:3100"] },
  },
  auth: true,
  aiGateway: true,
  functions: {
    shopapi: { name: "Shop API", source: "./functions/shop-api.ts" },
  },
  buckets: {
    // Product photos are public catalogue assets; writes still need credentials.
    "product-images": { access: "public_read" },
  },
  branch: (branch) => {
    if (branch.isDefault) return {};
    if (!branch.exists) return { ttl: "7d" };
    return {};
  },
});
