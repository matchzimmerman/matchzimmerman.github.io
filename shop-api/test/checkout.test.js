// Offline QA for shop-api/api/checkout.js. No network: Stripe and Printful are mocked.
// Run: node --test shop-api/test/
var test = require("node:test");
var assert = require("node:assert");
var crypto = require("crypto");
var path = require("path");

var MODULE = path.join(__dirname, "..", "api", "checkout.js");

function load(env) {
  Object.keys(require.cache).forEach(function (k) { if (k.indexOf("shop-api") >= 0) delete require.cache[k]; });
  process.env.STRIPE_SECRET_KEY = "sk_test_offline";
  process.env.PRINTFUL_TOKEN = "pf_offline";
  process.env.STRIPE_WEBHOOK_SECRET = "whsec_offline";
  process.env.STRIPE_AUTOMATIC_TAX = env.tax || "true";
  process.env.MZ_SHOP_CONFIRM_PRINTFUL = env.confirm || "false";
  return require(MODULE);
}

// Mock fetch: records calls; responds per route.
function mockFetch(opts) {
  opts = opts || {};
  var calls = [];
  global.fetch = async function (url, init) {
    init = init || {};
    var method = init.method || "GET";
    calls.push({ url: url, method: method, body: init.body });
    function ok(obj) { return { ok: true, status: 200, json: async function () { return obj; }, text: async function () { return JSON.stringify(obj); } }; }
    function fail(obj, s) { return { ok: false, status: s, json: async function () { return obj; }, text: async function () { return JSON.stringify(obj); } }; }
    if (url.indexOf("api.printful.com/sync/products/") >= 0) {
      return ok({ result: { sync_variants: [{ id: 111, name: "MZBRDZ Tee / M", retail_price: "30.00", synced: true, availability_status: "active" }] } });
    }
    if (url.endsWith("api.printful.com/orders") && method === "POST") return ok({ result: { id: 9001, status: "draft", costs: { shipping: "4.75" } } });
    if (url.indexOf("api.printful.com/orders/9001/confirm") >= 0) return ok({ result: { id: 9001, status: "pending" } });
    if (url.indexOf("api.printful.com/orders/9001") >= 0 && method === "DELETE") return ok({ result: { id: 9001, status: "canceled" } });
    if (url.indexOf("api.printful.com/orders/9001") >= 0) return ok({ result: { id: 9001, status: opts.printfulStatus || "draft" } });
    if (url.indexOf("api.stripe.com/v1/customers") >= 0) {
      if (opts.customerFails) return fail({ error: { message: "Permission denied. The provided key 'rk_live_...' does not have customer_write on account 'acct_X'" } }, 403);
      return ok({ id: "cus_offline" });
    }
    if (url.indexOf("api.stripe.com/v1/checkout/sessions/") >= 0) {
      return ok({ id: "cs_offline", payment_status: opts.paid === false ? "unpaid" : "paid", livemode: !!opts.livemode, metadata: { printful_order_id: "9001", order_ref: "MZ-T" } });
    }
    if (url.indexOf("api.stripe.com/v1/checkout/sessions") >= 0) {
      if (opts.stripeFails) return fail({ error: { message: "Stripe down" } }, 500);
      return ok({ id: "cs_offline", url: "https://checkout.stripe.com/c/pay/cs_offline" });
    }
    throw new Error("Unmocked fetch: " + method + " " + url);
  };
  return calls;
}

function res() {
  var r = { statusCode: 0, headers: {}, body: "" };
  r.setHeader = function (k, v) { r.headers[k] = v; };
  r.end = function (b) { r.body = b || ""; };
  return r;
}

function checkoutReq(recipient) {
  return {
    method: "POST", query: {}, headers: { origin: "https://www.matchzimmerman.com" },
    body: { recipient: recipient, items: [{ productId: "400000001", variantId: "111", qty: 2 }] }
  };
}

var MD = { name: "Test MD", email: "t@example.com", address1: "1 Test St", city: "Baltimore", state_code: "MD", country_code: "US", zip: "21201" };
var CA = { name: "Test CA", email: "t@example.com", address1: "1 Test St", city: "Los Angeles", state_code: "CA", country_code: "US", zip: "90012" };

function bodyOf(calls, needle) {
  var c = calls.filter(function (x) { return x.url.indexOf(needle) >= 0 && x.method === "POST"; })[0];
  return c ? new URLSearchParams(c.body) : null;
}

test("Maryland address: tax basis is the shipping address; shipping taxed via its own code", async function () {
  var mod = load({ tax: "true" });
  var calls = mockFetch();
  var r = res();
  await mod(checkoutReq(MD), r);
  assert.strictEqual(r.statusCode, 200, r.body);
  var cust = bodyOf(calls, "/v1/customers");
  assert.ok(cust, "customer created");
  assert.strictEqual(cust.get("shipping[address][state]"), "MD");
  assert.strictEqual(cust.get("shipping[address][postal_code]"), "21201");
  var s = bodyOf(calls, "/v1/checkout/sessions");
  assert.strictEqual(s.get("customer"), "cus_offline");
  assert.strictEqual(s.get("customer_email"), null);
  assert.strictEqual(s.get("automatic_tax[enabled]"), "true");
  assert.strictEqual(s.get("line_items[0][price_data][tax_behavior]"), "exclusive");
  assert.strictEqual(s.get("line_items[0][price_data][product_data][tax_code]"), "txcd_99999999");
  assert.strictEqual(s.get("line_items[0][price_data][unit_amount]"), "3000");
  assert.strictEqual(s.get("line_items[0][quantity]"), "2");
  assert.strictEqual(s.get("line_items[1][price_data][product_data][name]"), null, "shipping no longer a product line");
  assert.strictEqual(s.get("shipping_options[0][shipping_rate_data][fixed_amount][amount]"), "475");
  assert.strictEqual(s.get("shipping_options[0][shipping_rate_data][tax_code]"), "txcd_92010001");
  assert.strictEqual(s.get("metadata[printful_order_id]"), "9001");
});

test("Out-of-state address: customer shipping state follows destination", async function () {
  var mod = load({ tax: "true" });
  var calls = mockFetch();
  var r = res();
  await mod(checkoutReq(CA), r);
  assert.strictEqual(r.statusCode, 200, r.body);
  assert.strictEqual(bodyOf(calls, "/v1/customers").get("shipping[address][state]"), "CA");
});

test("Automatic tax off: no customer, no automatic_tax param", async function () {
  var mod = load({ tax: "false" });
  var calls = mockFetch();
  var r = res();
  await mod(checkoutReq(MD), r);
  assert.strictEqual(r.statusCode, 200, r.body);
  assert.strictEqual(bodyOf(calls, "/v1/customers"), null);
  var s = bodyOf(calls, "/v1/checkout/sessions");
  assert.strictEqual(s.get("automatic_tax[enabled]"), null);
  assert.strictEqual(s.get("customer_email"), "t@example.com");
});

test("Stripe failure cancels the Printful draft", async function () {
  var mod = load({});
  var calls = mockFetch({ stripeFails: true });
  var r = res();
  await mod(checkoutReq(MD), r);
  assert.notStrictEqual(r.statusCode, 200);
  assert.ok(calls.some(function (c) { return c.method === "DELETE" && c.url.indexOf("/orders/9001") >= 0; }), "draft cancelled");
});

test("Invalid input never reaches Printful", async function () {
  var mod = load({});
  var calls = mockFetch();
  var r = res();
  await mod(checkoutReq({ name: "x" }), r);
  assert.strictEqual(r.statusCode, 400);
  assert.strictEqual(calls.length, 0);
});

test("Webhook signature: valid, tampered, stale", function () {
  var mod = load({});
  var v = mod._internal.verifyStripeSignature;
  var raw = Buffer.from('{"id":"evt_1"}');
  var t = Math.floor(Date.now() / 1000);
  var sig = crypto.createHmac("sha256", "whsec_offline").update(t + "." + raw.toString()).digest("hex");
  assert.strictEqual(v(raw, "t=" + t + ",v1=" + sig, "whsec_offline"), true);
  assert.strictEqual(v(Buffer.from('{"id":"evt_2"}'), "t=" + t + ",v1=" + sig, "whsec_offline"), false);
  var old = t - 600;
  var oldSig = crypto.createHmac("sha256", "whsec_offline").update(old + "." + raw.toString()).digest("hex");
  assert.strictEqual(v(raw, "t=" + old + ",v1=" + oldSig, "whsec_offline"), false);
});

test("Webhook with bad signature is rejected before any fulfillment", async function () {
  var mod = load({ confirm: "true" });
  var calls = mockFetch({ livemode: true });
  var r = res();
  await mod({ method: "POST", query: { action: "webhook" }, headers: { "stripe-signature": "t=1,v1=bad" }, body: Buffer.from('{"type":"checkout.session.completed","data":{"object":{"id":"cs_offline"}}}') }, r);
  assert.strictEqual(r.statusCode, 400);
  assert.strictEqual(calls.length, 0);
});

function confirms(calls) { return calls.filter(function (c) { return c.url.indexOf("/confirm") >= 0; }).length; }

test("Fulfillment gate: test-mode paid session is held, never confirmed", async function () {
  var mod = load({ confirm: "true" });
  var calls = mockFetch({ livemode: false });
  var out = await mod._internal.fulfillSession("cs_offline");
  assert.strictEqual(out.fulfillmentHeld, true);
  assert.strictEqual(out.fulfillmentStatus, "test-paid-not-submitted");
  assert.strictEqual(confirms(calls), 0);
});

test("Fulfillment gate: live paid session held when MZ_SHOP_CONFIRM_PRINTFUL=false", async function () {
  var mod = load({ confirm: "false" });
  var calls = mockFetch({ livemode: true });
  var out = await mod._internal.fulfillSession("cs_offline");
  assert.strictEqual(out.fulfillmentStatus, "live-paid-held-for-launch");
  assert.strictEqual(confirms(calls), 0);
});

test("Fulfillment: live + flag on confirms a draft exactly once", async function () {
  var mod = load({ confirm: "true" });
  var calls = mockFetch({ livemode: true, printfulStatus: "draft" });
  await mod._internal.fulfillSession("cs_offline");
  assert.strictEqual(confirms(calls), 1);
});

test("Idempotency: replayed webhook / success-page call does not re-confirm a submitted order", async function () {
  var mod = load({ confirm: "true" });
  var calls = mockFetch({ livemode: true, printfulStatus: "pending" });
  await mod._internal.fulfillSession("cs_offline");
  await mod._internal.fulfillSession("cs_offline");
  assert.strictEqual(confirms(calls), 0);
});

test("Unpaid session is never fulfilled", async function () {
  var mod = load({ confirm: "true" });
  var calls = mockFetch({ livemode: true, paid: false });
  var out = await mod._internal.fulfillSession("cs_offline");
  assert.strictEqual(out.paid, false);
  assert.strictEqual(confirms(calls), 0);
});

test("Restricted key without customer_write: checkout still opens, falls back to customer_email", async function () {
  var mod = load({ tax: "true" });
  var calls = mockFetch({ customerFails: true });
  var r = res();
  await mod(checkoutReq(MD), r);
  assert.strictEqual(r.statusCode, 200, r.body);
  var s = bodyOf(calls, "/v1/checkout/sessions");
  assert.strictEqual(s.get("customer"), null);
  assert.strictEqual(s.get("customer_email"), "t@example.com");
  assert.strictEqual(s.get("automatic_tax[enabled]"), "true");
});

test("Upstream Stripe errors are not shown to shoppers", async function () {
  var mod = load({});
  mockFetch({ stripeFails: true });
  var r = res();
  await mod(checkoutReq(MD), r);
  var body = JSON.parse(r.body);
  assert.ok(body.error.indexOf("Stripe down") < 0);
  assert.ok(/temporarily unavailable/.test(body.error));
});
