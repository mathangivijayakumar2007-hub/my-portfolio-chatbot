"use strict";
const assert = require("assert");
process.env.ANTHROPIC_API_KEY = "sk-test-SECRET-123";
const { handler, _internal } = require("../netlify/functions/chat.js");

let calls = [];
function mockFetch(impl) { global.fetch = async (url, opts) => { calls.push({ url, opts }); return impl(url, opts); }; }
const ok = (text) => ({ ok: true, status: 200, json: async () => ({ content: [{ type: "text", text }] }), text: async () => "" });
const post = (body, ip = "1.1.1.1") => handler({ httpMethod: "POST", body: typeof body === "string" ? body : JSON.stringify(body), headers: { "x-nf-client-connection-ip": ip } });

(async () => {
  // method check
  assert.strictEqual((await handler({ httpMethod: "GET" })).statusCode, 405);

  // happy path
  mockFetch(() => ok("She knows Python, R, C and C++."));
  let r = await post({ messages: [{ role: "assistant", content: "welcome" }, { role: "user", content: "  What languages does she know?  " }] });
  assert.strictEqual(r.statusCode, 200);
  assert.strictEqual(JSON.parse(r.body).reply, "She knows Python, R, C and C++.");
  const sent = JSON.parse(calls[0].opts.body);
  assert.strictEqual(calls[0].url, "https://api.anthropic.com/v1/messages");
  assert.strictEqual(calls[0].opts.headers["x-api-key"], "sk-test-SECRET-123");
  assert.deepStrictEqual(sent.messages, [{ role: "user", content: "What languages does she know?" }]); // leading assistant dropped, trimmed
  assert.ok(sent.system.includes("AI Data Analyst") && sent.system.includes("SASTRA"));
  assert.ok(/CERTIFICATIONS:\nNot provided yet\./.test(sent.system), "empty sections flagged as not provided");
  assert.ok(/INTERNSHIP EXPERIENCE:\nNot provided yet\./.test(sent.system));
  assert.ok(/RESUME: Not provided yet\./.test(sent.system));
  assert.ok(!r.body.includes("SECRET"), "key never in response");
  assert.ok(sent.max_tokens <= 400);

  // validation
  assert.strictEqual((await post("not json")).statusCode, 400);
  assert.strictEqual((await post({ messages: [] })).statusCode, 400);
  assert.strictEqual((await post({ messages: [{ role: "assistant", content: "hi" }] })).statusCode, 400);
  assert.strictEqual((await post({ messages: [{ role: "system", content: "x" }] })).statusCode, 400);
  assert.strictEqual((await post({ nothing: 1 })).statusCode, 400);
  assert.strictEqual((await post({ messages: [{ role: "user", content: "x".repeat(30000) }] })).statusCode, 413);

  // caps: long message truncated, history limited
  calls = [];
  mockFetch(() => ok("ok"));
  const many = []; for (let i = 0; i < 20; i++) many.push({ role: i % 2 ? "assistant" : "user", content: "m" + i });
  many.push({ role: "user", content: "y".repeat(5000) });
  await post({ messages: many });
  const m2 = JSON.parse(calls[0].opts.body).messages;
  assert.ok(m2.length <= 8 && m2[0].role === "user" && m2[m2.length - 1].content.length === 600);

  // upstream failures map to safe errors without leaking details
  mockFetch(() => ({ ok: false, status: 500, text: async () => "boom sk-test-SECRET-123" }));
  r = await post({ messages: [{ role: "user", content: "hi" }] });
  assert.strictEqual(r.statusCode, 502); assert.ok(!r.body.includes("SECRET") && !r.body.includes("boom"));
  mockFetch(() => ({ ok: false, status: 429, text: async () => "" }));
  assert.strictEqual((await post({ messages: [{ role: "user", content: "hi" }] })).statusCode, 429);
  mockFetch(() => { throw new Error("network"); });
  assert.strictEqual((await post({ messages: [{ role: "user", content: "hi" }] })).statusCode, 504);

  // rate limit
  mockFetch(() => ok("ok"));
  let limited = 0;
  for (let i = 0; i < 25; i++) if ((await post({ messages: [{ role: "user", content: "hi" }] }, "9.9.9.9")).statusCode === 429) limited++;
  assert.ok(limited >= 5, "rate limiter kicks in");

  // missing key
  delete process.env.ANTHROPIC_API_KEY;
  assert.strictEqual((await post({ messages: [{ role: "user", content: "hi" }] }, "2.2.2.2")).statusCode, 503);

  console.log("All backend tests passed (" + "key never exposed, grounding + validation + errors + rate limit)");
})().catch((e) => { console.error("FAIL:", e.message); process.exit(1); });
