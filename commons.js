// Authorship and review labels come from the GitHub API, never from user metadata.
const publicPosts = () =>
  posts.filter((d) => !d.closed && d.root !== "grid" && d.kind !== "Grid");
const authors = () => [...new Set(publicPosts().map((d) => d.user))];
const team = (p) => [
  ...new Set(
    publicPosts()
      .filter((d) => d.root === p.id || d.id === p.id)
      .map((d) => d.user),
  ),
];
const writing = () =>
  publicPosts().filter((p) => !["Member", "Entry"].includes(p.kind));
const byUser = (u) => jump("people/" + u, "@" + u, "blue");
function postList(
  items,
  no = "No posts yet. Start a discussion to invite collaborators.",
) {
  return (
    items
      .map(
        (d) =>
          `<article class="post"><div class="meta">${byUser(d.user)} · ${esc(d.kind)} · ${esc(d.date)}${d.verified ? " · Reviewed" : ""}</div>${go("thread/" + d.id, d.title)}<p>${esc(d.body.slice(0, 180))}${d.body.length > 180 ? "…" : ""}</p><small>${d.comments} ${d.comments === 1 ? "reply" : "replies"}</small></article>`,
      )
      .join("") ||
    empty(
      busy
        ? "Fetching public contributions…"
        : status.includes("unavailable")
          ? status
          : no,
    )
  );
}
function people(id) {
  const all = authors().sort((a, b) => a.localeCompare(b)),
    user = all.find((u) => u === id);
  if (user)
    return (
      back("people", "People") +
      intro(
        "Contributor",
        "@" + user,
        "Public contributions on Lemma.",
        link("https://github.com/" + user, "GitHub profile"),
      ) +
      postList(publicPosts().filter((d) => d.user === user))
    );
  return (
    intro(
      "Community",
      "People",
      "Explore Lemma profiles and GitHub contributors.",
      go("projects", "Join a project"),
    ) +
    '<p class="muted">' +
    esc(status) +
    "</p>" +
    contributors() +
    roster(all)
  );
}
function roster(names) {
  return (
    names
      .map(
        (u) =>
          `<div class="person"><span>${esc(u[0].toUpperCase())}</span>${go("people/" + u, "@" + u)}</div>`,
      )
      .join("") ||
    empty(
      busy
        ? "Loading contributors…"
        : status.includes("unavailable")
          ? status
          : "No public contributors yet. Join a project and introduce yourself.",
    )
  );
}
function teamPage(p) {
  return (
    section(
      "Project team",
      action("introduce:" + p.id, "Introduce yourself", "pill solid"),
    ) +
    '<p class="muted">Contributors appear here after publishing on Lemma or GitHub. To leave the roster, close your introduction. Other open contributions still count.</p>' +
    contributors(p) +
    roster(team(p)) +
    postList(
      publicPosts().filter((d) => d.root === p.id && d.kind === "Member"),
      "No introductions yet.",
    )
  );
}
function discuss(category = "all") {
  const groups = {
    all: "All posts",
    Thread: "Threads",
    Approach: "Notes",
    Task: "Proposed tasks",
    Result: "Results",
    Project: "Projects",
  };
  const shown = writing().filter(
    (d) => category === "all" || d.kind === category,
  );
  return (
    intro(
      "Community",
      "Discussions",
      "Ask a question or share an observation. Include what you tried so others can build on it.",
      '<div class="actions">' +
        writeLink("", "Start discussion", "Discussion") +
        jump("conjectures", "Conjectures") +
        "</div>",
    ) +
    (category === "all"
      ? loading() +
        cards(
          club.works.filter((w) => ["Discussion", "Update"].includes(w.kind)),
          "No discussions yet. What would you like to investigate?",
        ) +
        ""
      : "") +
    `<details class="legacy" ${category === "all" ? "" : "open"}><summary>GitHub discussions</summary><div class="actions">${action("newThread", "Start a GitHub thread")}</div>` +
    '<div class="topicNav">' +
    Object.entries(groups)
      .map(([id, name]) =>
        jump("discuss/" + id, name, id === category ? "pill solid" : "pill"),
      )
      .join("") +
    '</div><p class="muted">' +
    esc(status) +
    "</p>" +
    postList(shown) +
    "</details>"
  );
}
function thread(id) {
  const p = publicPosts().find((p) => p.id === id);
  if (!p)
    return (
      empty(busy ? "Loading thread…" : "Post unavailable. " + status) +
      jump("discuss", "All posts")
    );
  const root = find(p.root || p.id);
  return (
    back("discuss", "Discuss") +
    intro(
      p.kind + " · @" + p.user + " · " + p.date,
      p.title,
      p.body,
      '<div class="actions">' +
        link(p.url, "Reply on GitHub") +
        (root ? jump("project/" + root.id, "Open project") : "") +
        (p.root ? action("fork:" + p.id, "Build on this") : "") +
        "</div>",
    ) +
    section("Replies") +
    '<div id="replies">' +
    (p.comments ? empty("Loading replies…") : empty("No replies yet.")) +
    "</div>"
  );
}
async function replies(id) {
  const node = $("#replies"),
    p = posts.find((q) => q.id === id);
  if (!node || !p?.comments) return;
  try {
    const r = await fetch(
      "https://api.github.com/repos/" +
        repo +
        "/issues/" +
        id.slice(1) +
        "/comments?per_page=100",
      { signal: AbortSignal.timeout(9000) },
    );
    if (!r.ok) throw Error();
    node.innerHTML =
      (await r.json())
        .map(
          (c) =>
            `<article class="note"><small>@${esc(c.user?.login)} · ${esc(c.created_at.slice(0, 10))}</small><p>${esc(c.body)}</p></article>`,
        )
        .join("") + (p.comments > 100 ? link(p.url, "Read all replies") : "");
  } catch {
    node.innerHTML = link(p.url, "Read replies on GitHub");
  }
}
function resultsPage(p) {
  let list = publicPosts().filter(
    (d) => d.kind === "Result" && (!p || d.root === p.id),
  );
  return (
    (p
      ? section(
          "Research results",
          action("result:" + p.id, "Submit a result", "pill solid"),
        )
      : intro(
          "Community",
          "Research results",
          "Findings submitted by contributors. A reviewed label records a maintainer review. It does not certify a theorem.",
          go("projects", "Choose a project"),
        )) +
    '<p class="muted">' +
    esc(status) +
    "</p>" +
    postList(
      list,
      "No public results yet. Submit one from the Results tab of a project.",
    ) +
    '<section class="shelf">' +
    section("Verification tools") +
    '<p>Reproduce a calculation in a workspace or check a formal proof using the Lean web editor. Lemma does not run uploaded code.</p><div class="actions">' +
    jump(
      p ? "project/" + p.id + "/lab" : "projects",
      p ? "Open workspace" : "Browse workspaces",
    ) +
    link("https://live.lean-lang.org/", "Open Lean editor") +
    "</div></section>"
  );
}
function openContribution(act, p) {
  const map = {
    introduce: [
      "Member",
      "Joining " + projectName(p),
      "What can you contribute to this project?",
    ],
    plan: [
      "Task",
      "",
      "Describe one task and what a complete answer would include.",
    ],
    result: [
      "Result",
      "",
      "Give a precise claim, evidence, limitations, sources and any AI assistance.",
    ],
  };
  const [kind, title, hint] = map[act];
  editor({ root: p.id, f: p.f, kind, title: title.slice(0, 95), hint });
}
function contestLinks() {
  return (
    '<div class="contestLinks">' +
    Object.entries(contests)
      .map(
        ([id, c]) =>
          `<a class="box" href="#contest/${id}"><small>${fields[find(id).f]} · Open</small><h3>${c.title}</h3><p>${c.rule}</p><span class="pill">Enter competition ${forward}</span></a>`,
      )
      .join("") +
    "</div>"
  );
}
function competitions() {
  return (
    intro(
      "Open entry",
      "Competitions",
      "Try a challenge, check your score and submit your best entry. These are ongoing competitions for recognition, with no fees or cash prizes.",
    ) + contestLinks()
  );
}
function ranks(id) {
  const c = contests[id],
    seen = new Set();
  const rows = publicPosts()
    .filter((p) => p.kind === "Entry" && p.root === id)
    .map((p) => {
      try {
        return { ...p, score: score(id, p.answer) };
      } catch {
        return null;
      }
    })
    .filter(Boolean)
    .sort((a, b) => c.direction * (a.score - b.score))
    .filter((p) => {
      if (seen.has(p.user)) return false;
      seen.add(p.user);
      return true;
    });
  return (
    rows
      .map(
        (p, i) =>
          `<div class="ranking"><strong>#${rows.findIndex((q) => q.score === p.score) + 1}</strong>${byUser(p.user)}<span>${esc(p.answer)}</span>${link(p.url, "Score " + p.score)}</div>`,
      )
      .join("") ||
    empty(
      busy
        ? "Loading entries…"
        : status.includes("unavailable")
          ? status
          : "No valid public entries yet.",
    )
  );
}
function contest(id) {
  if (!Object.hasOwn(contests, id)) return competitions();
  const c = contests[id],
    p = find(id);
  return (
    '<div class="reading">' +
    back("competitions", "Competitions") +
    intro(
      "Open · " + fields[p.f],
      c.title,
      c.rule,
      go("project/" + id, "Study the project"),
    ) +
    `<form class="box" id="attempt"><label class="field">Your numbers<input required maxlength="130" value="${c.example}"></label><div class="actions"><button class="pill solid">Check score</button></div><div id="scored" aria-live="polite"></div></form>` +
    section("Leaderboard") +
    '<p>Best valid entry per GitHub account. Equal scores share a rank. Scores are recalculated from the submitted numbers.</p><div id="ranking">' +
    ranks(id) +
    "</div></div>"
  );
}
function bindContest(id) {
  const input = $("#attempt input"),
    out = $("#scored");
  input.oninput = () => out.replaceChildren();
  $("#attempt").onsubmit = (e) => {
    e.preventDefault();
    try {
      const answer = input.value.trim(),
        value = score(id, answer);
      out.innerHTML =
        "<h3>Score " +
        value +
        "</h3><p>" +
        (id === "sums"
          ? "All 64 sums are different. Lower is better."
          : "Extra insertion sort comparisons. Higher is better.") +
        '</p><button type="button" class="pill">Review public entry</button>';
      $("#scored button").onclick = () =>
        publish({
          kind: "Entry",
          title: contests[id].title + " · " + value,
          root: id,
          f: find(id).f,
          answer,
          body: "My entry is " + answer + ". My score is " + value + ".",
        });
    } catch (e) {
      out.textContent = e.message;
    }
  };
}
