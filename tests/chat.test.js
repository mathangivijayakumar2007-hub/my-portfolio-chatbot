
"use strict";

const assert = require("assert");

// Use a fake test key only. Never put your real API key here.
process.env.GEMINI_API_KEY = "test-gemini-key";

const { handler } = require("../netlify/functions/chat.js");

let calls = [];

function mockFetch(impl) {
  global.fetch = async (url, opts) => {
    calls.push({ url, opts });
    return impl(url, opts);
  };
}

const ok = (text) => ({
  ok: true,
  status: 200,
  json: async () => ({
    candidates: [
      {
        content: {
          parts: [{ text }]
        }
      }
    ]
  }),
  text: async () => ""
});

const post = (body, ip = "1.1.1.1") =>
  handler({
    httpMethod: "POST",
    body: typeof body === "string" ? body : JSON.stringify(body),
    headers: { "x-nf-client-connection-ip": ip }
  });

(async () => {
  // Method check
  assert.strictEqual(
    (await handler({ httpMethod: "GET" })).statusCode,
    405
  );

  // Happy path
  mockFetch(() => ok("She knows Python, R, C and C++."));

  let r = await post({
    messages: [
      { role: "assistant", content: "welcome" },
      { role: "user", content: "  What languages does she know?  " }
    ]
  });

  assert.strictEqual(r.statusCode, 200);
  assert.strictEqual(
    JSON.parse(r.body).reply,
    "She knows Python, R, C and C++."
  );

  const request = JSON.parse(calls[0].opts.body);

  assert.strictEqual(
    calls[0].url,
    "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.8-flash:generateContent"
  );

  assert.strictEqual(
    calls[0].opts.headers["x-goog-api-key"],
    "test-gemini-key"
  );

  assert.deepStrictEqual(request.contents, [
    {
      role: "user",
      parts: [{ text: "What languages does she know?" }]
    }
  ]);

  const system = request.systemInstruction.parts[0].text;

  assert.ok(system.includes("AI Data Analyst"));
  assert.ok(system.includes("SASTRA"));
  assert.ok(/CERTIFICATIONS:\nNot provided yet\./.test(system));
  assert.ok(/INTERNSHIP EXPERIENCE:\nNot provided yet\./.test(system));
  assert.ok(/RESUME: Not provided yet\./.test(system));

  assert.ok(!r.body.includes("test-gemini-key"));
  assert.ok(request.generationConfig.maxOutputTokens <= 400);

  // Validation
  assert.strictEqual((await post("not json")).statusCode, 400);
  assert.strictEqual((await post({ messages: [] })).statusCode, 400);

  assert.strictEqual(
    (await post({
      messages: [{ role: "assistant", content: "hi" }]
    })).statusCode,
    400
  );

  assert.strictEqual(
    (await post({
      messages: [{ role: "system", content: "x" }]
    })).statusCode,
    400
  );

  assert.strictEqual((await post({ nothing: 1 })).statusCode, 400);

  assert.strictEqual(
    (await post({
      messages: [{ role: "user", content: "x".repeat(30000) }]
    })).statusCode,
    413
  );

  // Message caps
  calls = [];
  mockFetch(() => ok("ok"));

  const many = [];

  for (let i = 0; i < 20; i++) {
    many.push({
      role: i % 2 ? "assistant" : "user",
      content: "m" + i
    });
  }

  many.push({
    role: "user",
    content: "y".repeat(5000)
  });

  await post({ messages: many });

  const sentMessages = JSON.parse(calls[0].opts.body).contents;

  assert.ok(sentMessages.length <= 8);
  assert.strictEqual(sentMessages[0].role, "user");
  assert.strictEqual(
    sentMessages[sentMessages.length - 1].parts[0].text.length,
    600
  );

  // Upstream failures
  mockFetch(() => ({
    ok: false,
    status: 500,
    text: async () => "internal error"
  }));

  r = await post({
    messages: [{ role: "user", content: "hi" }]
  });

  assert.strictEqual(r.statusCode, 502);
  assert.ok(!r.body.includes("internal error"));
  assert.ok(!r.body.includes("test-gemini-key"));

  mockFetch(() => ({
    ok: false,
    status: 429,
    text: async () => ""
  }));

  assert.strictEqual(
    (await post({
      messages: [{ role: "user", content: "hi" }]
    })).statusCode,
    429
  );

  // Network failure
  mockFetch(() => {
    throw new Error("network");
  });

  assert.strictEqual(
    (await post({
      messages: [{ role: "user", content: "hi" }]
    })).statusCode,
    504
  );

  // Rate limit
  mockFetch(() => ok("ok"));

  let limited = 0;

  for (let i = 0; i < 25; i++) {
    const result = await post(
      { messages: [{ role: "user", content: "hi" }] },
      "9.9.9.9"
    );

    if (result.statusCode === 429) limited++;
  }

  assert.ok(limited >= 5, "rate limiter kicks in");

  // Missing key
  delete process.env.GEMINI_API_KEY;

  assert.strictEqual(
    (await post(
      { messages: [{ role: "user", content: "hi" }] },
      "2.2.2.2"
    )).statusCode,
    503
  );

  console.log(
    "All Gemini backend tests passed (validation, grounding, security, errors and rate limiting)"
  );

})().catch((e) => {
  console.error("FAIL:", e.message);
  process.exit(1);
});
