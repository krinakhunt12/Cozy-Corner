// End-to-end check of every Neon service against a running app:  npm run start -- -p 3100  then  npm run test:e2e
// Creates a throwaway account, order and product on the branch in .env.local, and removes them afterwards.
import assert from "node:assert/strict";
import { execSync } from "node:child_process";
import { DeleteObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { functionBaseUrl } from "@neon/env";
import { createRealtimeClient, type SealedLiveQuery } from "@neon/realtime/client";
import type { StockRow } from "../src/types/catalog";
import { Pool } from "pg";

const BASE = process.env.APP_URL || "http://localhost:3100";
const email = `e2e-${Date.now()}@example.com`;
const password = `Pw!${crypto.randomUUID()}`;
const jar = new Map<string, string>();
const db = new Pool({ connectionString: process.env.DATABASE_URL_UNPOOLED });
const s3 = new S3Client({ forcePathStyle: true });

async function call(path: string, init: RequestInit = {}): Promise<{ status: number; body: any }> { // eslint-disable-line @typescript-eslint/no-explicit-any
  const headers = new Headers(init.headers);
  headers.set("origin", BASE);
  if (jar.size) headers.set("cookie", [...jar].map(([k, v]) => `${k}=${v}`).join("; "));
  const res = await fetch(BASE + path, { ...init, headers, redirect: "manual" });
  for (const cookie of res.headers.getSetCookie()) {
    const [pair] = cookie.split(";");
    const i = pair.indexOf("=");
    jar.set(pair.slice(0, i), pair.slice(i + 1));
  }
  const text = await res.text();
  let body: unknown = text;
  try {
    body = JSON.parse(text);
  } catch {}
  return { status: res.status, body };
}
const send = (method: string, data: unknown): RequestInit => ({
  method,
  headers: { "content-type": "application/json" },
  body: JSON.stringify(data),
});
const pass = (label: string, detail: string) => console.log(`PASS  ${label.padEnd(16)} ${detail}`);

let userId = "";
let productId = 0;
let originalStock = 0;
let addedKey = "";
let invoiceKey = "";
const realtime = createRealtimeClient({ url: process.env.NEON_REALTIME_URL! });

try {
  // Postgres + pages
  const { body: catalogue } = await call("/api/products");
  assert.ok(catalogue.length >= 12, "catalogue is seeded");
  assert.ok((await call("/shop")).body.includes(catalogue[0].name), "shop page renders products");
  for (const path of ["/", "/about", "/contact", "/delivery", "/assistant", "/wishlist"]) assert.equal((await call(path)).status, 200, path);
  const product = catalogue.find((p: { stock: number }) => p.stock >= 2);
  productId = product.id;
  originalStock = product.stock;
  assert.equal((await call(`/products/${product.slug}`)).status, 200);
  pass("Postgres", `${catalogue.length} products read through /api/products and rendered on /shop`);

  // Data API: the catalogue is readable, everything else is refused
  const viaDataApi = await call("/api/catalogue");
  assert.equal(viaDataApi.status, 200, JSON.stringify(viaDataApi.body));
  assert.equal(viaDataApi.body.length, catalogue.length);
  const { token } = await (await fetch(`${process.env.NEON_AUTH_BASE_URL}/token/anonymous`)).json();
  const rest = (path: string, init: RequestInit = {}) =>
    fetch(`${process.env.NEON_DATA_API_URL}/${path}`, { ...init, headers: { authorization: `Bearer ${token}`, "content-type": "application/json" } });
  for (const table of ["orders", "order_items", "cart_items"]) assert.ok([401, 403].includes((await rest(table)).status), `${table} is closed`);
  const write = await rest(`products?id=eq.${productId}`, { method: "PATCH", body: JSON.stringify({ price: 1 }) });
  assert.ok([401, 403].includes(write.status), "products are read-only");
  pass("Data API", `${viaDataApi.body.length} products read; orders, carts and product writes refused`);

  // Neon Function
  const fn = functionBaseUrl("shopapi");
  const health = await (await fetch(`${fn}/health`)).json();
  assert.equal(health.ok, true);
  const quote = await call("/api/delivery?subtotal=10000&pincode=395007");
  assert.equal(quote.status, 200);
  assert.ok(quote.body.fee > 0);
  pass("Functions", `/health ${JSON.stringify(health)}; quote via app ${JSON.stringify(quote.body)}`);

  // Neon Auth
  assert.equal((await call("/api/cart")).status, 401);
  const signUp = await call("/api/auth/sign-up/email", send("POST", { email, password, name: "E2E Tester" }));
  assert.equal(signUp.status, 200, `sign-up: ${JSON.stringify(signUp.body)}`);
  jar.clear();
  assert.equal((await call("/api/auth/sign-in/email", send("POST", { email, password }))).status, 200);
  const session = await call("/api/auth/get-session");
  userId = session.body?.user?.id;
  assert.ok(userId, "session has a user");
  pass("Auth", `signed-out cart 401; sign-up, sign-in and get-session 200`);

  // Realtime: subscribe before buying
  const sealed = await call(`/api/stock/${productId}`);
  assert.equal(sealed.status, 200, JSON.stringify(sealed.body));
  const subscription = await realtime.subscribe(sealed.body.query as SealedLiveQuery<StockRow>, { mode: "eager" });
  await subscription.awaitRows((rows) => rows[0]?.stock === originalStock, 20_000);

  // Cart and checkout
  const cart = await call("/api/cart", send("PUT", { productId, quantity: 1 }));
  assert.equal(cart.status, 200, JSON.stringify(cart.body));
  assert.equal(cart.body.subtotal, product.price);
  assert.equal((await call("/api/cart", send("PUT", { productId, quantity: 20 }))).status, originalStock < 20 ? 409 : 200);
  await call("/api/cart", send("PUT", { productId, quantity: 1 }));
  const details = { fullName: "E2E Tester", phone: "9999999999", address: "1 Test Street, Test City", pincode: "395007" };
  const order = await call("/api/orders", send("POST", details));
  assert.equal(order.status, 201, JSON.stringify(order.body));
  assert.equal((await call("/api/orders", send("POST", details))).status, 400, "cart is emptied");
  const { rows } = await db.query(
    "select o.total, i.quantity, p.stock from orders o join order_items i on i.order_id=o.id join products p on p.id=i.product_id where o.id=$1",
    [order.body.orderId],
  );
  assert.deepEqual(rows[0], { total: order.body.total, quantity: 1, stock: originalStock - 1 });
  assert.equal((await call("/api/orders")).body[0].id, order.body.orderId);
  pass("Orders", `order #${order.body.orderId} stored: total ${rows[0].total}, stock ${originalStock} -> ${rows[0].stock}`);

  const invoice = await call(`/api/orders/${order.body.orderId}/invoice`);
  assert.equal(invoice.status, 303);
  const location = (await fetch(BASE + `/api/orders/${order.body.orderId}/invoice`, { redirect: "manual", headers: { cookie: [...jar].map(([k, v]) => `${k}=${v}`).join("; ") } })).headers.get("location")!;
  const file = await fetch(location);
  assert.ok((await file.text()).includes(`order #${order.body.orderId}`), "signed link returns the invoice");
  assert.equal((await fetch(location.split("?")[0])).ok, false, "bucket is private without the signature");
  assert.equal((await fetch(BASE + `/api/orders/${order.body.orderId}/invoice`, { redirect: "manual" })).status, 401);
  invoiceKey = `invoices/${order.body.orderId}.html`;
  pass("Invoice", "signed link 200; unsigned link refused; signed-out 401");

  await subscription.awaitRows((r) => r[0]?.stock === originalStock - 1, 20_000);
  pass("Realtime", `subscriber received stock ${originalStock} then ${originalStock - 1} without refetching`);
  subscription.unsubscribe();

  // Object Storage through the admin upload
  const png = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M/wHwAF/gL+XxFh1wAAAABJRU5ErkJggg==", "base64");
  const form = () => {
    const f = new FormData();
    for (const [k, v] of Object.entries({ name: "E2E Stool", category: "Chairs", description: "Temporary test product.", price: "100", stock: "1" })) f.set(k, v);
    f.set("image", new File([png], "p.png", { type: "image/png" }));
    return f;
  };
  assert.equal((await call("/api/products", { method: "POST", body: form() })).status, 403, "non-admin refused");
  const adminOnly = [
    await call(`/api/admin/products/${productId}`, { method: "DELETE" }),
    await call(`/api/admin/orders/${order.body.orderId}`, send("PATCH", { status: "delivered" })),
  ];
  assert.deepEqual(adminOnly.map((r) => r.status), [403, 403], "admin routes refuse customers");
  for (const path of ["/admin", "/admin/orders", "/admin/customers"]) {
    assert.ok(!(await call(path)).body.includes(email), `${path} shows a customer nothing`);
  }
  execSync(`npm run make-admin -- ${email}`, { stdio: "ignore" });
  const added = await call("/api/products", { method: "POST", body: form() });
  assert.equal(added.status, 201, JSON.stringify(added.body));
  addedKey = new URL(added.body.imageUrl).pathname.split("/product-images/")[1];
  const image = await fetch(added.body.imageUrl);
  assert.equal(image.status, 200);
  assert.ok(png.equals(Buffer.from(await image.arrayBuffer())), "downloaded bytes match upload");
  pass("Object Storage", `non-admin 403; admin upload 201; public GET returned the same ${png.length} bytes`);

  // Admin panel: pages, product editing and order statuses
  for (const [path, text] of [["/admin", "Order value"], ["/admin/products", "E2E Stool"], ["/admin/orders", "E2E Tester"], ["/admin/customers", email]]) {
    const page = await call(path);
    assert.ok(page.status === 200 && page.body.includes(text), `${path} shows ${text}`);
  }
  const edit = (stockWas: string) => {
    const f = form();
    f.delete("image");
    f.set("price", "150");
    f.set("stock", "7");
    f.set("stockWas", stockWas);
    return call(`/api/admin/products/${added.body.id}`, { method: "PATCH", body: f });
  };
  assert.equal((await edit("99")).status, 409, "stale edit refused");
  const edited = await edit("1");
  assert.deepEqual([edited.status, edited.body.price, edited.body.stock], [200, 150, 7], JSON.stringify(edited.body));
  assert.equal((await call(`/api/admin/products/${added.body.id}`, { method: "DELETE" })).status, 200);
  assert.equal((await fetch(added.body.imageUrl, { cache: "no-store" })).ok, false, "photo removed with the product");
  pass("Admin products", "customer 403; stale edit 409; edit 200; delete removes product and photo");

  const stockNow = async () => (await db.query("select stock from products where id=$1", [productId])).rows[0].stock;
  const move = (id: number, status: string) => call(`/api/admin/orders/${id}`, send("PATCH", { status }));
  const first = order.body.orderId;
  assert.equal((await move(first, "delivered")).status, 409, "steps cannot be skipped");
  assert.equal((await move(first, "confirmed")).status, 200);
  assert.equal((await call(`/api/orders/${first}`, { method: "DELETE" })).status, 409, "confirmed orders cannot be self-cancelled");
  assert.equal((await move(first, "cancelled")).status, 200);
  assert.equal((await move(first, "cancelled")).status, 409, "cannot cancel twice");
  assert.equal(await stockNow(), originalStock, "admin cancel restocks once");

  await call("/api/cart", send("PUT", { productId, quantity: 1 }));
  const second = (await call("/api/orders", send("POST", details))).body.orderId;
  assert.equal(await stockNow(), originalStock - 1);
  assert.equal((await call(`/api/orders/${second}`, { method: "DELETE" })).status, 200);
  assert.equal((await call(`/api/orders/${second}`, { method: "DELETE" })).status, 409);
  assert.equal(await stockNow(), originalStock, "customer cancel restocks once");
  pass("Admin orders", "skip 409; confirm and cancel 200; customer cancel 200; stock restored once each");

  // Wishlist, verified-buyer reviews and the contact form
  const wish = (saved: boolean) => call("/api/wishlist", send("PUT", { productId, saved }));
  assert.equal((await wish(true)).status, 200);
  assert.equal((await wish(true)).status, 200, "saving twice is harmless");
  assert.deepEqual((await call("/api/wishlist")).body.map((p: { id: number }) => p.id), [productId]);
  await wish(false);
  assert.equal((await call("/api/wishlist")).body.length, 0);
  const review = () => call("/api/reviews", send("POST", { productId, rating: 4, body: "Automated test review." }));
  assert.equal((await review()).status, 403, "no review before delivery");
  await call("/api/cart", send("PUT", { productId, quantity: 1 }));
  const third = (await call("/api/orders", send("POST", details))).body.orderId;
  for (const status of ["confirmed", "shipped", "delivered"]) assert.equal((await move(third, status)).status, 200, status);
  assert.equal((await review()).status, 201, "buyer may review once delivered");
  assert.ok((await call(`/products/${product.slug}`)).body.includes("Automated test review."));
  const message = { name: "E2E Tester", email, message: "An automated test enquiry." };
  assert.equal((await call("/api/enquiries", send("POST", message))).status, 201);
  const enquiry = (await db.query("select id from enquiries where email=$1", [email])).rows[0].id;
  assert.ok((await call("/admin/enquiries")).body.includes(email));
  assert.equal((await call(`/api/admin/enquiries/${enquiry}`, { method: "PATCH" })).status, 200);
  const posted = (await db.query("select id from reviews where user_id=$1", [userId])).rows[0].id;
  assert.ok((await call("/admin/reviews")).body.includes("Automated test review."));
  assert.equal((await call(`/api/admin/reviews/${posted}`, { method: "DELETE" })).status, 200);
  await db.query("update products set stock = stock + 1 where id=$1", [productId]); // the delivered test piece
  pass("Extras", "wishlist save and remove; review only after delivery; enquiry reaches admin");

  // Assistant: answers with the AI model, or from the catalogue when the model is unavailable
  const ai = await call("/api/assistant", send("POST", { messages: [{ role: "user", content: "Which chair is cheapest?" }] }));
  assert.equal(ai.status, 200, JSON.stringify(ai.body));
  assert.match(ai.body.answer, /chair/i);
  pass("Assistant", `answered by ${ai.body.model === "catalogue" ? "the catalogue fallback (AI Gateway unavailable)" : ai.body.model}`);
} finally {
  realtime.close();
  if (userId) {
    await db.query("delete from orders where user_id=$1", [userId]);
    await db.query("delete from cart_items where user_id=$1", [userId]);
    await db.query("delete from wishlist_items where user_id=$1", [userId]);
    await db.query("delete from reviews where user_id=$1", [userId]);
    await db.query("delete from enquiries where email=$1", [email]);
    await db.query("delete from products where name='E2E Stool'");
    await db.query(`delete from neon_auth."user" where id=$1 and email=$2`, [userId, email]);
    if (originalStock) await db.query("update products set stock=$1 where id=$2", [originalStock, productId]);
    if (addedKey) await s3.send(new DeleteObjectCommand({ Bucket: "product-images", Key: addedKey }));
    if (invoiceKey) await s3.send(new DeleteObjectCommand({ Bucket: "assets", Key: invoiceKey }));
    console.log("Test data removed.");
  }
  await db.end();
}
