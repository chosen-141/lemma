// Exercise the service with isolated, in-memory data. No requests are sent.
import { DatabaseSync } from "node:sqlite";
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
import { handle } from "../app/api/community/service.ts";
const db = new DatabaseSync(":memory:");
db.exec(readFileSync("drizzle/0000_serious_longshot.sql", "utf8"));
const DB = {
  prepare(sql) {
    const q = db.prepare(sql);
    let args = [];
    return {
      bind(...a) {
        args = a;
        return this;
      },
      first(k) {
        let row = q.get(...args);
        return k ? row?.[k] : row;
      },
      all() {
        return { results: q.all(...args) };
      },
      run() {
        return { meta: q.run(...args) };
      },
      runOrRead() {
        return sql.startsWith("SELECT") ? this.all() : this.run();
      },
    };
  },
  batch(ops) {
    return ops.map((o) => o.runOrRead());
  },
};
const bucket = new Map();
const files = {
  get: (key) => ({ body: bucket.get(key) }),
  put: (key, bytes) => bucket.set(key, bytes),
  delete: (keys) => keys.forEach((k) => bucket.delete(k)),
};
async function api(user, data, status = 200, attach = false, edit = "") {
  const get = typeof data === "string",
    form = new FormData();
  if (!get) form.set("data", JSON.stringify(data));
  if (attach) form.set("pdf", new Blob(["%PDF-1.7\n%%EOF"]), "sample.pdf");
  const res = await handle(
    new Request(
      "https://local.invalid/api/community" + (get ? data : ""),
      get
        ? { headers: { "x-lemma-edit": edit } }
        : {
            method: "POST",
            headers: { "x-lemma": "1", "x-lemma-edit": edit },
            body: form,
          },
    ),
    user,
    DB,
    files,
  );
  assert.equal(res.status, status);
  if (res.headers.get("Content-Type").includes("pdf")) return res.text();
  return res.json();
}
const member = { op: "profile", handle: "example_author", bio: "test" };
await api("", member, 401);
await api("private_id", member);
await api("another", member, 400);
await api("another", { ...member, handle: "reader" });
const work = {
  op: "publish",
  summary: "A test abstract",
  body: "## Heading",
  field: 1,
  kind: "Paper",
  title: "Test manuscript",
  project: "sorting",
  url: "",
  language: "",
};
const { id } = await api("private_id", work, 200, true);
const read = "?read=" + id;
assert.ok((await api("", read + "&pdf=1")).startsWith("%PDF-"));
await api("another", { ...work, id, version: 1 }, 400);
await api("another", { op: "remove", id }, 400);
await api("private_id", {
  ...work,
  id,
  version: 1,
  title: "Revised manuscript",
});
await api("private_id", { ...work, id, version: 1 }, 400);
await api("another", { op: "reply", id, body: "Public clarification" });
await api("another", { op: "mark", kind: "star", id, on: true });
await api("another", {
  op: "mark",
  kind: "follow",
  id: member.handle,
  on: true,
});
const first = await api("", read + "&v=1"),
  second = await api("", read);
assert.equal(first.item.title, work.title);
assert.equal(second.latest, 2);
assert.equal(second.comments.length, 1);
const guest = await api("", "");
assert.equal(guest.works[0].stars, 1);
assert.equal(guest.marks.length, 0);
assert.ok(!JSON.stringify(guest).includes("private_id"));
assert.equal((await api("another", "")).marks.length, 2);
await api("private_id", { op: "remove", id });
await api("", read, 404);
assert.equal(bucket.size, 0);
console.log(
  "Passed identity, authorization, publication, version, attachment, reply, follow, star and deletion checks",
);

const a = "a".repeat(64),
  b = "b".repeat(64);
const device = (key, body, status = 200) => api("", body, status, false, key);
const guestInfo = await device(a, "");
assert.match(guestInfo.me.handle, /^guest_[a-f0-9]{12}$/);
assert.equal(
  (await api("private_id", "", 200, false, a)).me.handle,
  "example_author",
);
const record = await device(a, work);
const pub = await device(b, "?read=" + record.id);
assert.equal(pub.item.author, guestInfo.me.handle);
assert.ok(!JSON.stringify(pub).includes(a));
await device(b, { ...work, id: record.id, version: 1 }, 400);
await device(b, { op: "remove", id: record.id }, 400);
await device(b, { op: "reply", id: record.id, body: "Public response" });
await device(a, { ...work, id: record.id, version: 1, title: "A revision" });
assert.equal((await device(b, "?read=" + record.id)).latest, 2);
await device(a, { op: "remove", id: record.id });
await api("", "?read=" + record.id, 404);
console.log(
  "Guest publish, byline, isolation, replies, editing and deletion passed",
);
