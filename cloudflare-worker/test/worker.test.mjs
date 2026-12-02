import { readFile } from "node:fs/promises";
import { test } from "node:test";
import assert from "node:assert/strict";
import { webcrypto } from "node:crypto";

globalThis.crypto ??= webcrypto;
const source = await readFile(new URL("../src/index.js", import.meta.url), "utf8");
const { default: worker } = await import("data:text/javascript;base64," + Buffer.from(source).toString("base64"));

const baseEnv = {
  ALLOWED_ORIGINS: "capacitor://localhost",
  SUPABASE_URL: "https://supabase.test",
  SUPABASE_PUBLISHABLE_KEY: "sb_publishable_test",
  AGI_OWNER_USER_ID: "owner-1",
  AI: { run: async () => ({ response: "أهلاً بك في AGI Future." }) },
};

test("health endpoint is public and reports the engine", async () => {
  const response = await worker.fetch(new Request("https://worker.test/health"), baseEnv);
  assert.equal(response.status, 200);
  const body = await response.json();
  assert.equal(body.status, "ok");
  assert.equal(body.service, "agi-future-engine");
});

test("rejects browser origins outside the allowlist", async () => {
  const response = await worker.fetch(new Request("https://worker.test/health", {
    headers: { Origin: "https://evil.example" },
  }), baseEnv);
  assert.equal(response.status, 403);
});

test("private APIs require a bearer token", async () => {
  const response = await worker.fetch(new Request("https://worker.test/api/skills"), baseEnv);
  assert.equal(response.status, 401);
});

test("chat verifies the owner, calls Workers AI, and persists both turns", async () => {
  const originalFetch = globalThis.fetch;
  const actions = [];
  globalThis.fetch = async (url, options = {}) => {
    const target = String(url);
    if (target.endsWith("/auth/v1/user")) {
      return new Response(JSON.stringify({ id: "owner-1" }), { status: 200 });
    }
    if (target.endsWith("/rest/v1/rpc/agi_api")) {
      const payload = JSON.parse(options.body);
      actions.push(payload.p_action);
      if (payload.p_action === "chat_start") {
        return new Response(JSON.stringify({
          conversation_id: "123e4567-e89b-42d3-a456-426614174000",
          history: [],
          memories: [{ id: "123e4567-e89b-42d3-a456-426614174001", content: "يفضل العربية", tags: "لغة" }],
          memory_hits: 1,
        }), { status: 200 });
      }
      return new Response(JSON.stringify({ saved: true }), { status: 200 });
    }
    throw new Error("Unexpected network request: " + target);
  };
  try {
    const request = new Request("https://worker.test/api/chat", {
      method: "POST",
      headers: {
        Origin: "capacitor://localhost",
        Authorization: "Bearer owner-access-token",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ message: "مرحبا", skills: ["أجب بالعربية"] }),
    });
    const response = await worker.fetch(request, baseEnv);
    assert.equal(response.status, 200);
    const body = await response.json();
    assert.equal(body.answer, "أهلاً بك في AGI Future.");
    assert.equal(body.memory_hits, 1);
    assert.deepEqual(actions, ["chat_start", "chat_finish"]);
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test("rejects a valid Supabase session belonging to a different account", async () => {
  const originalFetch = globalThis.fetch;
  let rpcCalled = false;
  globalThis.fetch = async (url) => {
    if (String(url).endsWith("/auth/v1/user")) {
      return new Response(JSON.stringify({ id: "not-the-owner" }), { status: 200 });
    }
    rpcCalled = true;
    throw new Error("RPC must not be called for a non-owner");
  };
  try {
    const response = await worker.fetch(new Request("https://worker.test/api/skills", {
      headers: { Authorization: "Bearer another-user-token" },
    }), baseEnv);
    assert.equal(response.status, 403);
    assert.equal(rpcCalled, false);
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test("memory search calls the RLS-scoped search RPC with a bounded limit", async () => {
  const originalFetch = globalThis.fetch;
  let rpcPayload;
  globalThis.fetch = async (url, options = {}) => {
    const target = String(url);
    if (target.endsWith("/auth/v1/user")) {
      return new Response(JSON.stringify({ id: "owner-1" }), { status: 200 });
    }
    if (target.endsWith("/rest/v1/rpc/agi_memories_list")) {
      rpcPayload = JSON.parse(options.body);
      return new Response(JSON.stringify({ items: [] }), { status: 200 });
    }
    throw new Error("Unexpected network request: " + target);
  };
  try {
    const response = await worker.fetch(new Request("https://worker.test/api/memories?q=مشروع&limit=500", {
      headers: { Authorization: "Bearer owner-access-token" },
    }), baseEnv);
    assert.equal(response.status, 200);
    assert.deepEqual(rpcPayload, { p_q: "مشروع", p_limit: 100 });
  } finally {
    globalThis.fetch = originalFetch;
  }
});
