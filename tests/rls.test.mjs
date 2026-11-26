// Checks the tasks table's row-level security against the local backend.
// Run with the local backend up (aws amplifygen3 local run): npm run test:rls
//
// It signs up two test users, checks what each one (and a signed-out visitor)
// can read and write, then deletes both users. Deleting a user also deletes
// their tasks (on delete cascade).

import { after, before, test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createClient } from "@aws-amplifygen3/backend-client-js";
import { createServerAdmin } from "@aws-amplifygen3/auth-js/server";

const url = JSON.parse(readFileSync("amplify.local.json", "utf8")).local.endpoint;
const key = "hpk_v1.local";

// Only ever run against the local backend: this test creates and deletes users.
if (!/^http:\/\/(localhost|127\.0\.0\.1):\d+$/.test(url)) {
  throw new Error(`Refusing to run against ${url}: this test only runs against the local backend.`);
}

const password = "rls-test-password";
const admin = createServerAdmin({ baseUrl: `${url}/auth` });
const users = {};
let ownerTaskId;

// In Node, each client keeps its own session, so each client is a separate user.
async function signUp(name) {
  const client = createClient(url, key);
  const email = `rls-test-${name}-${Date.now()}@example.com`;
  const { data, error } = await client.auth.signUp.email({ email, password, name });
  assert.equal(error, null, `sign-up failed for ${email}: ${error?.message}`);
  users[name] = { client, id: data.user.id };
}

before(async () => {
  await signUp("owner");
  await signUp("other");

  // A task the owner already has, so each test below can run on its own.
  const { data, error } = await users.owner.client
    .from("tasks")
    .insert({ title: "Owner's task" })
    .select("id");
  assert.equal(error, null, `setup insert failed: ${error?.message}`);
  ownerTaskId = data[0].id;
});

after(async () => {
  for (const { id } of Object.values(users)) {
    await admin.deleteUser({ userId: id });
  }
});

test("the owner can add a task, and the database sets owner_id and done", async () => {
  const { client, id } = users.owner;
  const { data, error } = await client
    .from("tasks")
    .insert({ title: "New task", due_date: "2026-12-05" })
    .select();
  assert.equal(error, null);
  assert.equal(data.length, 1);
  assert.equal(data[0].owner_id, id, "owner_id is the signed-in user");
  assert.equal(data[0].done, false, "new tasks start not done");
  assert.equal(data[0].due_date, "2026-12-05");
});

test("the owner can read, complete and edit their task", async () => {
  const { client } = users.owner;

  const read = await client.from("tasks").select("id").eq("id", ownerTaskId);
  assert.equal(read.data.length, 1);

  const { data, error } = await client
    .from("tasks")
    .update({ done: true, title: "Owner's task, edited" })
    .eq("id", ownerTaskId)
    .select();
  assert.equal(error, null);
  assert.equal(data[0].done, true);
  assert.equal(data[0].title, "Owner's task, edited");
});

test("another user can't read, change or delete the owner's task", async () => {
  const other = users.other.client;

  const read = await other.from("tasks").select("id").eq("id", ownerTaskId);
  assert.deepEqual(read.data, [], "read returns no rows");

  const update = await other.from("tasks").update({ title: "Changed" }).eq("id", ownerTaskId).select();
  assert.deepEqual(update.data, [], "update changes no rows");

  const del = await other.from("tasks").delete().eq("id", ownerTaskId).select();
  assert.deepEqual(del.data, [], "delete removes no rows");

  const stillThere = await users.owner.client.from("tasks").select("id").eq("id", ownerTaskId);
  assert.equal(stillThere.data.length, 1, "the owner's task is still there");
});

test("another user can't create a task for the owner", async () => {
  const { error } = await users.other.client
    .from("tasks")
    .insert({ title: "Planted task", owner_id: users.owner.id });
  assert.equal(error?.code, "42501", "owner_id isn't writable");
});

test("a signed-out visitor can't read or add tasks", async () => {
  const visitor = createClient(url, key);

  const read = await visitor.from("tasks").select("id");
  assert.equal(read.error?.code, "42501", "read is refused");

  const insert = await visitor.from("tasks").insert({ title: "Anonymous task" });
  assert.equal(insert.error?.code, "42501", "insert is refused");
});

test("users can't write columns outside the grants", async () => {
  const { error } = await users.owner.client
    .from("tasks")
    .update({ created_at: "2000-01-01T00:00:00Z" })
    .eq("id", ownerTaskId);
  assert.equal(error?.code, "42501", "created_at isn't writable");
});

test("a blank title is refused", async () => {
  const { error } = await users.owner.client.from("tasks").insert({ title: "   " });
  assert.equal(error?.code, "23514", "check constraint violation");
});
