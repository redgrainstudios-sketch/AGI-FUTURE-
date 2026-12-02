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
  AI: { run: async () => ({ choices: [{ message: { content: "أهلاً بك في AGI Future." } }] }) },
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

function stableStringify(value) {
  if (Array.isArray(value)) return "[" + value.map(stableStringify).join(",") + "]";
  if (value && typeof value === "object") {
    return "{" + Object.keys(value).sort().map((key) => JSON.stringify(key) + ":" + stableStringify(value[key])).join(",") + "}";
  }
  return JSON.stringify(value);
}

async function sha256(value) {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

test("backup export adds a stable SHA-256 checksum", async () => {
  const originalFetch = globalThis.fetch;
  const data = { conversations: [{ id: "123e4567-e89b-42d3-a456-426614174020", title: "عنوان محفوظ", created_at: "2026-12-02T00:00:00Z", updated_at: "2026-12-02T00:00:00Z" }], messages: [], feedback: [], memories: [], skills: [] };
  globalThis.fetch = async (url, options = {}) => {
    if (String(url).endsWith("/auth/v1/user")) return new Response(JSON.stringify({ id: "owner-1" }), { status: 200 });
    if (String(url).endsWith("/rest/v1/rpc/agi_backup_export")) {
      assert.deepEqual(JSON.parse(options.body), {});
      return new Response(JSON.stringify({ format: "agi-future-backup", schema_version: 1, exported_at: "2026-12-02T00:00:00Z", data }), { status: 200 });
    }
    throw new Error("Unexpected network request: " + String(url));
  };
  try {
    const response = await worker.fetch(new Request("https://worker.test/api/backup/export", {
      headers: { Authorization: "Bearer owner-access-token" },
    }), baseEnv);
    assert.equal(response.status, 200);
    const pack = await response.json();
    assert.equal(pack.checksum_sha256, await sha256(stableStringify(data)));
    assert.equal(pack.data.conversations[0].title, "عنوان محفوظ");
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test("backup import verifies checksum and upgrades legacy local record IDs", async () => {
  const originalFetch = globalThis.fetch;
  const conversationId = "123e4567-e89b-42d3-a456-426614174010";
  const data = {
    conversations: [{ id: conversationId, title: "عنوان قديم", created_at: "2026-12-02T00:00:00Z", updated_at: "2026-12-02T00:00:00Z" }],
    messages: [{ id: 17, conversation_id: conversationId, role: "user", content: "legacy message", created_at: "2026-12-02T00:00:00Z" }],
    feedback: [{ id: 5, conversation_id: conversationId, rating: 1, note: "legacy", created_at: "2026-12-02T00:00:00Z" }],
    memories: [{ id: "local-123", content: "legacy memory", tags: "", created_at: "2026-12-02T00:00:00Z", updated_at: "2026-12-02T00:00:00Z" }],
    skills: [],
  };
  let imported;
  globalThis.fetch = async (url, options = {}) => {
    if (String(url).endsWith("/auth/v1/user")) return new Response(JSON.stringify({ id: "owner-1" }), { status: 200 });
    if (String(url).endsWith("/rest/v1/rpc/agi_backup_import")) {
      imported = JSON.parse(options.body);
      return new Response(JSON.stringify({ imported: true, merged_only: true }), { status: 200 });
    }
    throw new Error("Unexpected network request: " + String(url));
  };
  try {
    const pack = { format: "agi-future-backup", schema_version: 1, data, checksum_sha256: await sha256(stableStringify(data)) };
    const response = await worker.fetch(new Request("https://worker.test/api/backup/import", {
      method: "POST",
      headers: { Authorization: "Bearer owner-access-token", "Content-Type": "application/json" },
      body: JSON.stringify(pack),
    }), baseEnv);
    assert.equal(response.status, 200);
    assert.equal(imported.data.conversations[0].id, conversationId);
    assert.equal(imported.data.conversations[0].title, "عنوان قديم");
    for (const table of ["messages", "feedback", "memories"]) {
      assert.match(imported.data[table][0].id, /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i);
    }
  } finally {
    globalThis.fetch = originalFetch;
  }
});
