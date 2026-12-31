const columns =
  "id,author,kind,project,field,title,summary,url,language,created,updated,version,(file!='') as attachment";
const types = ["Article", "Paper", "Code", "Update", "Discussion", "Project"];
class Invalid extends Error {}
function need(truth: unknown, why: string): asserts truth {
  if (!truth) throw new Invalid(why);
}
function clean(s: unknown, max: number, min = 0) {
  need(
    typeof s === "string" && s.length <= max && s.trim().length >= min,
    "Check required fields and length limits.",
  );
  return s.trim();
}
export async function handle(
  req: Request,
  uid: string,
  db: D1Database,
  bucket: R2Bucket,
) {
  // Keep existing authors. For guests, only the browser holds the edit key.
  // A public byline is a separate digest and cannot authorize edits.
  const digest = async (s: string) =>
    Array.from(
      new Uint8Array(
        await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s)),
      ),
      (b) => b.toString(16).padStart(2, "0"),
    ).join("");
  const key = req.headers.get("x-lemma-edit") || "";
  let guest = "";
  if (
    /^[0-9a-f]{64}$/.test(key) &&
    (!uid ||
      !(await db
        .prepare("SELECT 1 FROM members WHERE uid=?")
        .bind(uid)
        .first()))
  ) {
    uid = "device:" + (await digest("lemma:access:" + key));
    guest = "guest_" + (await digest("lemma:byline:" + key)).slice(0, 12);
  }
  const q = new URL(req.url).searchParams;
  const headers = {
    "Cache-Control": "private, no-store",
    "X-Content-Type-Options": "nosniff",
    "Access-Control-Allow-Origin": "https://chosen-141.github.io",
  };
  const json = (result: unknown, status = 200) =>
    Response.json(result, { headers, status });
  const sql = (s: string, ...args: (number | string)[]) =>
    args.length ? db.prepare(s).bind(...args) : db.prepare(s);
  try {
    if (req.method === "GET") {
      const read = q.get("read");
      if (read) {
        const work = await sql(
          "SELECT " + columns + ",body,file FROM works WHERE id=?",
          read,
        ).first();
        if (!work) return json({ error: "Publication unavailable." }, 404);
        const v = Number(q.get("v"));
        const prior =
          v && v !== work.version
            ? await sql(
                "SELECT snapshot FROM history WHERE work=? AND version=?",
                read,
                v,
              ).first<string>("snapshot")
            : null;
        if (v && v !== work.version && !prior)
          return json({ error: "Version unavailable." }, 404);
        const item = prior ? JSON.parse(prior) : work;
        if (q.has("pdf")) {
          const pdf = item.file && (await bucket.get(String(item.file)));
          if (!pdf) return json({ error: "File unavailable." }, 404);
          return new Response(pdf.body, {
            headers: {
              ...headers,
              "Content-Type": "application/pdf",
              "Content-Disposition":
                'attachment; filename="lemma-' + String(work.id) + '.pdf"',
              "Content-Security-Policy": "sandbox; default-src 'none'",
            },
          });
        }
        const { file, ...publicWork } = item;
        const comments = (
          await sql(
            "SELECT id,author,created,body FROM remarks WHERE work=? ORDER BY created LIMIT 500",
            read,
          ).all()
        ).results;
        return json({
          item: { ...publicWork, attachment: !!file },
          latest: work.version,
          comments,
        });
      }
      const me = uid
        ? await sql("SELECT handle,bio FROM members WHERE uid=?", uid).first<{
            handle: string;
            bio: string;
          }>()
        : null;
      const [works, people, marks] = await db.batch([
        sql(
          "SELECT " +
            columns +
            ",substr(body,1,210) as excerpt,(SELECT count(*) FROM remarks WHERE work=works.id) as replies,(SELECT count(*) FROM marks WHERE target=works.id AND kind='star') as stars FROM works ORDER BY updated DESC LIMIT 400",
        ),
        sql(
          "SELECT handle,bio,created,(SELECT count(*) FROM marks WHERE target=members.handle AND kind='follow') as followers FROM members WHERE uid NOT LIKE 'device:%' OR EXISTS(SELECT 1 FROM works WHERE author=members.handle) OR EXISTS(SELECT 1 FROM remarks WHERE author=members.handle) ORDER BY created DESC LIMIT 1000",
        ),
        sql("SELECT kind,target FROM marks WHERE source=?", me?.handle || ""),
      ]);
      return json({
        signed: !!uid && !guest,
        guest: !!guest,
        me: me || (guest ? { handle: guest, bio: "" } : null),
        works: works.results,
        people: people.results,
        marks: marks.results,
      });
    }
    if (!uid)
      return json(
        { error: "Open Lemma with browser storage enabled to contribute." },
        401,
      );
    if (
      req.headers.get("x-lemma") !== "1" ||
      req.headers.get("sec-fetch-site") === "cross-site"
    )
      return json({ error: "Open Lemma to continue." }, 403);
    need(
      Number(req.headers.get("content-length") || 0) < 5600000,
      "Upload a PDF up to 5 MiB.",
    );
    const form = await req.formData();
    const d = JSON.parse(String(form.get("data"))) as Record<string, unknown>;
    const now = Date.now();
    const id = crypto.randomUUID();
    let user = await sql(
      "SELECT handle FROM members WHERE uid=?",
      uid,
    ).first<string>("handle");
    if (guest && !user) {
      need(
        ["reply", "mark", "publish", "profile"].includes(String(d.op)),
        "Unknown operation.",
      );
      const recent = await sql(
        "SELECT count(*) FROM members WHERE uid LIKE 'device:%' AND created>? ",
        now - 60000,
      ).first<number>("count(*)");
      need(Number(recent) < 120, "Please try again in a minute.");
      await sql(
        "INSERT OR IGNORE INTO members(uid,handle,bio,created) VALUES (?,?,?,?)",
        uid,
        guest,
        "",
        now,
      ).run();
      user = await sql(
        "SELECT handle FROM members WHERE uid=?",
        uid,
      ).first<string>("handle");
      need(
        user === guest,
        "Couldn’t reserve this byline. Try another browser.",
      );
    }
    if (d.op === "profile") {
      const handle = clean(d.handle, 26, 3).toLowerCase();
      need(
        /^[a-z][a-z0-9_]{2,25}$/.test(handle) &&
          ![
            "lemma",
            "admin",
            "moderator",
            "support",
            "official",
            "editorial",
          ].includes(handle),
        "Choose a different handle. Use letters, digits and underscores, starting with a letter.",
      );
      need(
        !handle.startsWith("guest_") || user === handle,
        "This byline is reserved.",
      );
      need(!user || user === handle, "Your handle is permanent.");
      const bio = clean(d.bio, 300);
      if (user)
        await sql("UPDATE members SET bio=? WHERE uid=?", bio, uid).run();
      else {
        const inserted = await sql(
          "INSERT OR IGNORE INTO members(uid,handle,bio,created) VALUES (?,?,?,?)",
          uid,
          handle,
          bio,
          now,
        ).run();
        need(inserted.meta.changes, "That handle is already taken.");
      }
      return json({ handle });
    }
    need(user, "Create a profile before contributing.");
    const target = clean(d.id ?? "", 64);
    if (d.op === "mark") {
      const kind = clean(d.kind, 10);
      need(["star", "save", "follow"].includes(kind), "Unknown action.");
      need(
        kind === "follow"
          ? target !== user &&
              (await sql(
                "SELECT 1 FROM members WHERE handle=?",
                target,
              ).first())
          : await sql("SELECT 1 FROM works WHERE id=?", target).first(),
        "This item is unavailable.",
      );
      await sql(
        d.on
          ? "INSERT OR IGNORE INTO marks(source,target,kind) VALUES(?,?,?)"
          : "DELETE FROM marks WHERE source=? AND target=? AND kind=?",
        user,
        target,
        kind,
      ).run();
      return json({ ok: true });
    }
    if (d.op === "removeReply") {
      await sql(
        "DELETE FROM remarks WHERE id=? AND author=?",
        target,
        user,
      ).run();
      return json({ ok: true });
    }
    if (d.op === "reply") {
      const body = clean(d.body, 3000, 1);
      need(
        await sql("SELECT 1 FROM works WHERE id=?", target).first(),
        "This publication is unavailable.",
      );
      need(
        Number(
          await sql(
            "SELECT count(*) FROM remarks WHERE author=? AND created>?",
            user,
            now - 60000,
          ).first("count(*)"),
        ) < 12,
        "Wait a minute before posting again.",
      );
      await sql(
        "INSERT INTO remarks(id,author,work,body,created) VALUES(?,?,?,?,?)",
        id,
        user,
        target,
        body,
        now,
      ).run();
      return json({ id: target });
    }
    const old = target
      ? await sql(
          "SELECT * FROM works WHERE id=? AND author=?",
          target,
          user,
        ).first()
      : null;
    need(!target || old, "Only the author can change this publication.");
    if (d.op === "remove" && old) {
      const files = await sql(
        "SELECT DISTINCT json_extract(snapshot,'$.file') AS file FROM history WHERE work=?",
        target,
      ).all<{ file: string }>();
      await db.batch([
        sql("DELETE FROM works WHERE id=? AND author=?", target, user),
        sql("DELETE FROM remarks WHERE work=?", target),
        sql("DELETE FROM marks WHERE target=?", target),
        sql("DELETE FROM history WHERE work=?", target),
      ]);
      const keys = [
        ...new Set(
          [...files.results.map((x) => x.file), String(old.file)].filter(
            Boolean,
          ),
        ),
      ];
      if (keys.length) await bucket.delete(keys);
      return json({ ok: true });
    }
    need(d.op === "publish", "Unsupported action.");
    if (guest) {
      const lastHour = Number(
        await sql(
          "SELECT count(*) FROM works WHERE author=? AND created>?",
          user,
          now - 3600000,
        ).first("count(*)"),
      );
      need(
        old || lastHour < 8,
        "You can publish eight new works per hour in this browser.",
      );
    }
    need(
      Number(
        await sql(
          "SELECT count(*) FROM works WHERE author=? AND updated>?",
          user,
          now - 3600000,
        ).first("count(*)"),
      ) < 30,
      "Hourly publishing limit reached.",
    );
    const title = clean(d.title, 140, 3),
      summary = clean(d.summary, 600),
      kind = clean(d.kind, 14),
      text = clean(d.body, 60000),
      body = kind === "Code" && text ? String(d.body) : text,
      url = clean(d.url, 600),
      language = clean(d.language, 28),
      project = clean(d.project, 70),
      field = Number(d.field);
    need(
      types.includes(kind) &&
        Number.isInteger(field) &&
        field >= 0 &&
        field < 4,
      "Choose a field and format.",
    );
    need(
      !old || (d.version === old.version && kind === old.kind),
      "A newer version is available. Reopen it before editing.",
    );
    need(
      !project || /^[a-z][a-z0-9-]{0,69}$/.test(project),
      "Invalid project.",
    );
    need(
      !url ||
        (/^https:\/\//i.test(url) &&
          URL.canParse(url) &&
          !new URL(url).username &&
          !new URL(url).password),
      "Use a valid HTTPS source link.",
    );
    const upload = form.get("pdf");
    let file = String(old?.file || "");
    if (upload && typeof upload !== "string" && upload.size) {
      need(
        kind === "Paper" &&
          upload.size <= 5242880 &&
          (await upload.slice(0, 5).text()) === "%PDF-",
        "Choose a PDF of 5 MiB or less.",
      );
      file = "papers/" + id + ".pdf";
    }
    need(
      body || (kind === "Paper" && (file || url)) || (kind === "Code" && url),
      "Add your work before publishing.",
    );
    need(kind !== "Paper" || summary, "Add an abstract.");
    need(
      kind !== "Project" || !project,
      "A project cannot belong to another project.",
    );
    if (file && file !== old?.file && upload && typeof upload !== "string")
      await bucket.put(file, await upload.arrayBuffer());
    const fields = [
      kind,
      project,
      field,
      title,
      summary,
      body,
      url,
      file,
      language,
      now,
    ];
    if (old) {
      await db.batch([
        sql(
          "INSERT INTO history(work,version,snapshot) VALUES(?,?,?)",
          target,
          Number(old.version),
          JSON.stringify(old),
        ),
        sql(
          "UPDATE works SET kind=?,project=?,field=?,title=?,summary=?,body=?,url=?,file=?,language=?,updated=?,version=version+1 WHERE id=? AND author=?",
          ...fields,
          target,
          user,
        ),
      ]);
    } else {
      await sql(
        "INSERT INTO works(id,author,kind,project,field,title,summary,body,url,file,language,updated,created,version) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,1)",
        id,
        user,
        ...fields,
        now,
      ).run();
    }
    return json({ id: target || id });
  } catch (e) {
    if (e instanceof Invalid) return json({ error: e.message }, 400);
    return json(
      { error: "Could not complete this request. Refresh and try again." },
      500,
    );
  }
}
