import assert from "node:assert/strict";
import { createServer } from "node:http";
import { once } from "node:events";
import { after, test } from "node:test";

process.env.DATABASE_URL = "postgresql://test:test@localhost/test";
process.env.ADMIN_PASSWORD = "test-password";
process.env.GEMINI_API_KEY = "";
process.env.VERCEL = "1";

const purgedTags = [];
let purgeFails = false;
globalThis[Symbol.for("@vercel/request-context")] = {
  get: () => ({
    purge: {
      dangerouslyDeleteByTag: async (tag) => {
        if (purgeFails) throw new Error("Cache purge unavailable");
        purgedTags.push(tag);
      },
    },
  }),
};

const { pool } = await import("../server/db.ts");
const sessions = new Map();
const limits = new Map();
pool.query = async (sql, params = []) => {
  if (sql.startsWith("DELETE FROM admin_sessions WHERE expires_at")) {
    return { rows: [], rowCount: 0 };
  }
  if (sql.startsWith("INSERT INTO admin_sessions")) {
    sessions.set(params[0], true);
    return { rows: [], rowCount: 1 };
  }
  if (sql.startsWith("DELETE FROM admin_sessions WHERE token_hash")) {
    sessions.delete(params[0]);
    return { rows: [], rowCount: 1 };
  }
  if (sql.startsWith("SELECT 1 FROM admin_sessions")) {
    return { rows: [], rowCount: sessions.has(params[0]) ? 1 : 0 };
  }
  if (sql.startsWith("INSERT INTO rate_limits")) {
    const key = `${params[0]}:${params[1]}`;
    const count = (limits.get(key) || 0) + 1;
    limits.set(key, count);
    return { rows: [{ count, reset_at: new Date(Date.now() + params[2]) }], rowCount: 1 };
  }
  if (sql.startsWith("DELETE FROM rate_limits")) {
    return { rows: [], rowCount: 0 };
  }
  throw new Error(`Unexpected query: ${sql}`);
};

const { default: handler } = await import("../api/[...path].ts");
const server = createServer(handler);
server.listen(0, "127.0.0.1");
await once(server, "listening");
const baseUrl = `http://127.0.0.1:${server.address().port}`;
after(() => server.close());

function request(path, body, headers = {}) {
  return fetch(`${baseUrl}${path}`, {
    method: "POST",
    headers: { "content-type": "application/json", ...headers },
    body: JSON.stringify(body),
  });
}

test("admin session is shared and logout revokes it", async () => {
  assert.equal((await request("/api/train", {})).status, 401);
  assert.equal((await request("/api/admin/login", { password: "wrong" })).status, 401);
  const login = await request("/api/admin/login", { password: "test-password" });
  assert.equal(login.status, 200);
  const cookie = login.headers.get("set-cookie").split(";")[0];
  assert.equal((await request("/api/train", {}, { cookie })).status, 400);
  assert.equal((await request("/api/admin/logout", {}, { cookie })).status, 200);
  assert.equal((await request("/api/train", {}, { cookie })).status, 401);
});

test("AI request limit is enforced independently per forwarded IP", async () => {
  const headers = { "x-forwarded-for": "192.0.2.1" };
  for (let i = 0; i < 10; i++) {
    assert.equal((await request("/api/ask", { question: "" }, headers)).status, 400);
  }
  const limited = await request("/api/ask", { question: "" }, headers);
  assert.equal(limited.status, 429);
  assert.equal((await limited.json()).remaining, 0);
  assert.equal((await request("/api/ask", { question: "" }, { "x-forwarded-for": "192.0.2.2" })).status, 400);
});

test("public cache headers and mutation purges are limited to portfolio content", async () => {
  const { storage } = await import("../server/storage.ts");
  let introduction = { content: "Before" };
  let examples = [{ id: 1, question: "Hello", responseType: "ai", isActive: true, displayOrder: 1 }];
  storage.getIntroduction = async () => introduction;
  storage.updateIntroduction = async (value) => (introduction = value);
  storage.getActivePromptExamples = async () => examples;
  storage.getCachedTranslation = async (_text, language) =>
    language === "ko" ? { translatedText: "안녕하세요" } : undefined;
  storage.addPromptExample = async (value) => {
    const example = { ...value, id: 2 };
    examples = [...examples, example];
    return example;
  };
  storage.updatePromptExample = async (id, value) => {
    const example = { ...value, id };
    examples = examples.map((item) => item.id === id ? example : item);
    return example;
  };
  storage.deletePromptExample = async (id) => {
    examples = examples.filter((item) => item.id !== id);
  };

  const login = await request("/api/admin/login", { password: "test-password" });
  const cookie = login.headers.get("set-cookie").split(";")[0];
  const get = (path) => fetch(`${baseUrl}${path}`);
  const mutate = (method, path, body) => fetch(`${baseUrl}${path}`, {
    method,
    headers: { "content-type": "application/json", cookie },
    body: body === undefined ? undefined : JSON.stringify(body),
  });

  const intro = await get("/api/introduction");
  assert.equal(intro.headers.get("vercel-cache-tag"), "portfolio-introduction");
  assert.match(intro.headers.get("vercel-cdn-cache-control"), /max-age=3600/);
  assert.match(intro.headers.get("cache-control"), /max-age=0/);
  const english = await get("/api/prompt-examples/active?language=en");
  const korean = await get("/api/prompt-examples/active?language=ko");
  assert.equal(english.headers.get("vercel-cache-tag"), "portfolio-prompts");
  assert.equal(korean.headers.get("vercel-cache-tag"), "portfolio-prompts");
  assert.equal((await english.json()).examples[0].question, "Hello");
  assert.equal((await korean.json()).examples[0].question, "안녕하세요");
  const untranslated = await get("/api/prompt-examples/active?language=de");
  assert.equal(untranslated.headers.get("vercel-cache-tag"), null);

  assert.equal((await mutate("PUT", "/api/introduction", { content: "After" })).status, 200);
  assert.equal(purgedTags.pop(), "portfolio-introduction");
  assert.equal((await (await get("/api/introduction")).json()).introduction.content, "After");

  const example = { question: "New", responseType: "ai", isActive: true, displayOrder: 2 };
  assert.equal((await mutate("POST", "/api/prompt-examples", example)).status, 200);
  assert.equal((await mutate("PUT", "/api/prompt-examples/2", example)).status, 200);
  assert.equal((await mutate("DELETE", "/api/prompt-examples/2")).status, 200);
  assert.deepEqual(purgedTags.splice(0), ["portfolio-prompts", "portfolio-prompts", "portfolio-prompts"]);

  purgeFails = true;
  const failedPurge = await mutate("PUT", "/api/introduction", { content: "Saved" });
  assert.equal(failedPurge.status, 503);
  assert.equal((await failedPurge.json()).saved, true);
  assert.equal(introduction.content, "Saved");
  purgeFails = false;

  storage.getIntroduction = async () => { throw new Error("Database unavailable"); };
  const failedRead = await get("/api/introduction");
  assert.equal(failedRead.status, 500);
  assert.equal(failedRead.headers.get("vercel-cdn-cache-control"), null);
  assert.equal((await get("/api/health")).headers.get("vercel-cache-tag"), null);
});
