import {
  sqliteTable,
  text,
  integer,
  index,
  primaryKey,
} from "drizzle-orm/sqlite-core";
export const members = sqliteTable("members", {
  uid: text().primaryKey(),
  handle: text().notNull().unique(),
  bio: text().notNull(),
  created: integer().notNull(),
});
export const works = sqliteTable(
  "works",
  {
    id: text().primaryKey(),
    author: text().notNull(),
    kind: text().notNull(),
    project: text().notNull(),
    field: integer().notNull(),
    title: text().notNull(),
    summary: text().notNull(),
    body: text().notNull(),
    url: text().notNull(),
    file: text().notNull(),
    language: text().notNull(),
    created: integer().notNull(),
    updated: integer().notNull(),
    version: integer().notNull(),
  },
  (t) => [
    index("recent").on(t.updated),
    index("works_author").on(t.author),
    index("works_project").on(t.project),
  ],
);
export const remarks = sqliteTable(
  "remarks",
  {
    id: text().primaryKey(),
    work: text().notNull(),
    author: text().notNull(),
    body: text().notNull(),
    created: integer().notNull(),
  },
  (t) => [index("work_replies").on(t.work)],
);
export const marks = sqliteTable(
  "marks",
  {
    source: text().notNull(),
    target: text().notNull(),
    kind: text().notNull(),
  },
  (t) => [
    primaryKey({ columns: [t.source, t.target, t.kind] }),
    index("mark_target").on(t.target),
  ],
);
export const history = sqliteTable(
  "history",
  {
    work: text().notNull(),
    version: integer().notNull(),
    snapshot: text().notNull(),
  },
  (t) => [primaryKey({ columns: [t.work, t.version] })],
);
