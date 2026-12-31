"use strict";
const repo = "chosen-141/lemma",
  hub = "https://github.com/" + repo;
const $ = (s) => document.querySelector(s),
  main = $("main"),
  dlg = $("dialog");
const esc = (s) =>
  String(s ?? "").replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );
const arrow =
  '<svg class="out" width="1em" height="1em" viewBox="0 0 16 16" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.35"><path d="M3 13 13 3M4 3h9v9"/></svg>';
const label = (t) => esc(t).replace("↗", arrow);
const link = (url, t) =>
  '<a class="blue" target="_blank" rel="noopener noreferrer" href="' +
  esc(url) +
  '">' +
  esc(t) +
  " " +
  arrow +
  "</a>";
const action = (name, t, cl = "pill") =>
  '<button class="' +
  cl +
  '" data-act="' +
  esc(name) +
  '">' +
  label(t) +
  "</button>";
const jump = (id, t, cl = "pill") =>
  '<a class="' + cl + '" href="#' + esc(id) + '">' + label(t) + "</a>";
const section = (h, more = "") =>
  '<div class="split"><h2>' + h + "</h2>" + more + "</div>";
const intro = (tag, h, p, more = "") =>
  '<div class="intro"><div class="tag">' +
  esc(tag) +
  "</div><h1>" +
  esc(h) +
  '</h1><p class="lead">' +
  esc(p) +
  "</p>" +
  more +
  "</div>";
const back = (id = "explore", label = "Explore") =>
  jump(id, "← " + label, "back");
const empty = (s) => '<div class="empty">' + esc(s) + "</div>";
let timer,
  dispose = () => {},
  page = "",
  active = 0,
  query = "",
  limit = 3,
  posts = [],
  status = "Connecting to GitHub…",
  busy = false;
let state = { saved: [], drafts: [], boards: {}, ...read() };
function read() {
  try {
    return JSON.parse(localStorage.getItem("lemma:1")) || {};
  } catch {
    return {};
  }
}
function toast(s) {
  $("#toast").textContent = s;
  $("#toast").className = "on";
  clearTimeout(timer);
  timer = setTimeout(() => ($("#toast").className = ""), 3000);
}
function save(msg) {
  try {
    localStorage.setItem("lemma:1", JSON.stringify(state));
    if (msg) toast(msg);
    return true;
  } catch {
    toast("Storage unavailable. Export your notebook before leaving.");
    return false;
  }
}
function bookmark(id) {
  return action("save:" + id, state.saved.includes(id) ? "✓ Saved" : "＋ Save");
}
const find = (id) =>
  problems.find((p) => p.id === id) ||
  posts.find((p) => p.id === id && p.kind === "Conjecture");
function entry(p) {
  return (
    '<a class="entry" href="#problem/' +
    p.id +
    '"><span class="number">' +
    (p.i === undefined
      ? "#" + p.id.slice(1)
      : String(p.i + 1).padStart(2, "0")) +
    "</span>" +
    glyph(p.i ?? p.f) +
    '<span class="brief"><span class="name">' +
    esc(p.title) +
    "</span><small>" +
    esc(p.topic) +
    '</small></span><span class="category">' +
    fields[p.f] +
    '</span><span class="arrow">' +
    arrow +
    "</span></a>"
  );
}
function catalog() {
  return (
    '<div class="tools"><div class="tabs">' +
    ["All", ...fields]
      .map(
        (s, i) =>
          '<button data-act="filter:' +
          i +
          '" aria-pressed="' +
          (i === active) +
          '">' +
          s +
          "</button>",
      )
      .join("") +
    '</div><label class="search"><svg width="16" height="16" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="8" cy="8" r="6"/><path d="m13 13 5 5"/></svg><input aria-label="Search problems" type="search" placeholder="Search problems" value="' +
    esc(query) +
    '"></label></div><div id="results"></div>'
  );
}
function results() {
  const list = problems
    .concat(posts.filter((p) => p.kind === "Conjecture"))
    .filter(
      (p) =>
        (!active || p.f === active - 1) &&
        [p.title, p.question, p.topic, fields[p.f]]
          .join(" ")
          .toLowerCase()
          .includes(query.trim().toLowerCase()),
    );
  $("#results").innerHTML =
    list.slice(0, limit).map(entry).join("") ||
    empty("No matching problems. Try a different field or search term.");
  if (list.length > limit)
    $("#results").innerHTML +=
      '<div class="actions">' +
      action("all", "View all " + list.length + " problems ↓") +
      "</div>";
}
function home() {
  return (
    '<div class="hero"><div class="copy"><div class="tag">Open research platform</div><h1>Open problems,<br><em>shared progress.</em></h1><p class="lead">A place to work together on unsolved problems in mathematics, computer science and AI.</p><div class="actions">' +
    jump("explore", "Explore problems　→", "pill solid") +
    jump("about", "How it works ↗", "") +
    '</div></div><figure class="art"><canvas></canvas><figcaption class="artbar"><button aria-label="Previous figure" data-rotate="-1">←</button><span id="fig"></span><button aria-label="Next figure" data-rotate="1">→</button><button id="pause"></button></figcaption></figure></div><section class="section">' +
    section("Problem index", jump("new", "＋ Propose a problem", "blue")) +
    catalog() +
    "</section>"
  );
}
function problem(p) {
  if (!p)
    return (
      empty(
        busy ? "Looking up this problem…" : "Problem not found. " + status,
      ) +
      '<div class="actions">' +
      jump("explore", "Browse problems") +
      "</div>"
    );
  const mine = state.drafts.filter((d) => d.root === p.id);
  return (
    back() +
    intro(
      fields[p.f] + "  /  " + p.topic,
      p.title,
      p.question,
      '<div class="actions">' +
        action("write:" + p.id, "Add an approach", "pill solid") +
        bookmark(p.id) +
        action("copy", "Copy link", "blue") +
        "</div>",
    ) +
    '<div class="grid"><div class="panel prose"><h3>Background</h3><p>' +
    esc(p.context) +
    "</p>" +
    link(p.url, "Read source") +
    '</div><div class="panel prose"><h3>Where to start</h3><p>' +
    esc(p.start) +
    "</p>" +
    (p.id === "grid" ? jump("arena", "Try the grid ↗", "blue") : "") +
    "</div></div>" +
    (mine.length
      ? '<div class="panel">' +
        section("Your drafts") +
        mine.map(note).join("") +
        "</div>"
      : "") +
    community(
      "Approaches & forks",
      posts.filter((d) => d.root === p.id && d.kind !== "Conjecture"),
      "Share a partial result or explain where an approach failed.",
    )
  );
}
function note(d) {
  const parent = posts.find((p) => p.id === d.parent);
  const origin = find(d.root);
  const local = d.id.startsWith("d");
  const parentLink = parent
    ? link(
        parent.url,
        "Forked from #" + parent.id.slice(1) + " by @" + parent.user,
      )
    : d.parent
      ? link(
          hub + "/issues/" + d.parent.slice(1),
          "Parent #" + d.parent.slice(1),
        )
      : "";
  return (
    '<article class="note" id="note-' +
    d.id +
    '"><div class="meta">' +
    esc(d.kind) +
    " · " +
    (local
      ? "Private draft"
      : esc("@" + d.user) +
        " · " +
        d.date +
        " · " +
        (d.verified ? "Reviewed" : "Unreviewed")) +
    "</div><h3>" +
    esc(d.title) +
    "</h3><p>" +
    esc(d.body) +
    '</p><div class="row">' +
    parentLink +
    (origin ? jump("problem/" + origin.id, origin.title, "blue") : "") +
    '</div><div class="actions">' +
    (local
      ? action("edit:" + d.id, "Edit") +
        action("publish:" + d.id, "Publish via GitHub ↗", "pill solid") +
        action("delete:" + d.id, "Delete", "muted")
      : action("fork:" + d.id, "Fork approach") +
        link(d.url, "Discuss #" + d.id.slice(1)) +
        (d.kind === "Grid"
          ? jump("arena/" + d.n, "Open leaderboard", "blue")
          : "")) +
    "</div></article>"
  );
}
function community(h, list, placeholder) {
  return (
    '<section class="panel">' +
    section(h) +
    '<div class="muted">' +
    esc(status) +
    " · " +
    link(hub + "/issues", "Community on GitHub") +
    "</div>" +
    (list.length ? list.map(note).join("") : empty(placeholder)) +
    "</section>"
  );
}
function conjectures() {
  const list = posts.filter((p) => p.kind === "Conjecture");
  return (
    intro(
      "Conjectures",
      "What if…?",
      "Propose a precise claim. Include the evidence behind it and what would count as a counterexample.",
      '<div class="actions">' +
        jump("new", "Propose a conjecture", "pill solid") +
        jump("notebook", "My drafts", "blue") +
        "</div>",
    ) +
    '<div class="panel">' +
    section("Community questions") +
    '<p class="muted">' +
    esc(status) +
    "</p>" +
    (list.map(entry).join("") ||
      empty(
        "No community questions loaded. Start with a draft in your notebook.",
      )) +
    "</div>" +
    section("Classical conjectures") +
    entry(problems[6]) +
    entry(problems[3])
  );
}
function notebook() {
  const saved = state.saved.map(find).filter(Boolean);
  return (
    intro(
      "Notebook",
      "Your research",
      "Saved items, grid positions and drafts live in this browser. Export a copy before clearing site data.",
      '<div class="actions">' +
        jump("new", "New conjecture", "pill solid") +
        action("export", "Export notebook") +
        "</div>",
    ) +
    '<section class="panel">' +
    section("Saved problems", jump("explore", "Explore ↗", "blue")) +
    (saved.map(entry).join("") ||
      empty(
        state.saved.length
          ? "Some saved items require a community connection."
          : "Use Save on a problem to keep it here.",
      )) +
    "</section>" +
    section("Drafts") +
    (state.drafts.map(note).join("") ||
      empty("Open a problem and choose Add an approach to start writing.")) +
    section("Arena positions") +
    Object.keys(state.boards)
      .map(
        (n) =>
          '<div class="panel">' +
          jump(
            "arena/" + n,
            n + " × " + n + " · " + state.boards[n].length + " points →",
            "blue",
          ) +
          "</div>",
      )
      .join("")
  );
}
function collective() {
  const now = new Date(),
    month = now.getUTCFullYear() * 12 + now.getUTCMonth(),
    p = problems[(((month - 2026 * 12 - 11) % 9) + 9) % 9];
  const name = now.toLocaleString("en", {
    timeZone: "UTC",
    month: "long",
    year: "numeric",
  });
  return (
    intro(
      "Collective  /  " + name,
      "One question, together.",
      "Each month the focus rotates to a new problem. Choose a task and leave enough detail for someone else to repeat your work.",
    ) +
    '<div class="panel">' +
    section("This month") +
    entry(p) +
    '<div class="actions">' +
    jump("problem/" + p.id, "Join the investigation →", "pill solid") +
    bookmark(p.id) +
    "</div></div>" +
    ["Survey the literature", "Test a small case", "Check an argument"]
      .map(
        (s, i) =>
          '<div class="panel split"><div class="prose"><h3>' +
          s +
          "</h3><p>" +
          esc(
            [
              "Find a related paper. Identify one result that narrows the question.",
              p.start,
              "Reproduce a submission and note the first step you cannot verify.",
            ][i],
          ) +
          "</p></div>" +
          action("task:" + p.id + ":" + i, "Start note →") +
          "</div>",
      )
      .join("") +
    community(
      "Shared work",
      posts.filter((d) => d.root === p.id),
      "Published approaches for this problem appear here.",
    )
  );
}
function about() {
  return (
    intro(
      "About Lemma",
      "Small results add up.",
      "A lemma is a result that helps prove something larger. This is a public workspace for those intermediate steps, including the ones that change the question.",
    ) +
    [
      [
        "Explore a question",
        "Choose a mathematical conjecture, an algorithmic problem or a testable machine learning question. The index includes classical problems and experiments suggested by Lemma. A new result needs a fresh literature check.",
        "explore",
      ],
      [
        "Share a conjecture",
        "Save a draft locally. Publish opens a prefilled GitHub issue for you to review and submit using your GitHub account. Public posts show your GitHub handle. Keep private information out of your notes.",
        "conjectures",
      ],
      [
        "Build on another approach",
        "Use Fork approach on a community note. Your draft links to the original issue. Explain what changed, credit prior work and disclose any AI assistance. Use GitHub comments to review the details.",
        "explore",
      ],
      [
        "Compare constructions",
        "The Arena checks finite examples and ranks valid entries. A high score does not establish a new theorem. Only maintainers can mark a post reviewed using the reviewed label.",
        "arena",
      ],
      [
        "Work together",
        "Join the monthly focus. Record a dead end, reproduce an experiment or identify a missing hypothesis. Anyone can read and work locally for free. Public participation requires GitHub.",
        "collective",
      ],
    ]
      .map(
        ([h, p, id]) =>
          '<div class="panel prose"><h3>' +
          h +
          "</h3><p>" +
          p +
          "</p>" +
          jump(id, "Open " + id + " →", "blue") +
          "</div>",
      )
      .join("")
  );
}
// Check collinearity by an exact integer cross product. Never trust a submitted score.
const sizes = [8, 12, 16];
function conflicts(points, n) {
  const bad = new Set();
  for (let i = 0; i < points.length; i++) {
    const a = points[i],
      x = a % n,
      y = Math.floor(a / n);
    for (let j = 0; j < i; j++) {
      const b = points[j],
        dx = (b % n) - x,
        dy = Math.floor(b / n) - y;
      for (let k = 0; k < j; k++) {
        const c = points[k];
        if (((c % n) - x) * dy === (Math.floor(c / n) - y) * dx)
          bad.add(a).add(b).add(c);
      }
    }
  }
  return bad;
}
function valid(n, points) {
  return (
    sizes.includes(n) &&
    Array.isArray(points) &&
    points.length > 0 &&
    points.length <= 2 * n &&
    new Set(points).size === points.length &&
    points.every((x) => Number.isInteger(x) && x >= 0 && x < n * n) &&
    !conflicts(points, n).size
  );
}
let n = 8,
  points = [];
function arena(size) {
  n = sizes.includes(+size) ? +size : 8;
  points = state.boards[n] || [];
  const eligible = posts
    .filter((p) => p.kind === "Grid" && p.n === n && valid(n, p.points))
    .sort((a, b) => b.points.length - a.points.length);
  return (
    intro(
      "Arena  /  Discrete geometry",
      "No three in a line",
      "Place as many points as possible without lining up three in any direction. Tap a point again to remove it.",
    ) +
    '<div class="grid"><div><div class="split"><div class="tabs">' +
    sizes
      .map(
        (k) =>
          '<button data-act="size:' +
          k +
          '" aria-pressed="' +
          (k === n) +
          '">' +
          k +
          " × " +
          k +
          "</button>",
      )
      .join("") +
    '</div><span class="score"></span></div><div class="board" style="grid-template-columns:repeat(' +
    n +
    ',1fr)">' +
    Array.from(
      { length: n * n },
      (_, i) =>
        '<button aria-label="Row ' +
        (Math.floor(i / n) + 1) +
        ", column " +
        ((i % n) + 1) +
        '" data-act="point:' +
        i +
        '"></button>',
    ).join("") +
    '</div><div class="row">' +
    action("undo", "Undo") +
    action("clear", "Clear") +
    "</div></div>" +
    '<div class="panel prose"><h2>Construction</h2><p id="check" aria-live="polite"></p><p>Two points per row gives an upper bound of ' +
    2 * n +
    ". Red squares belong to at least one conflicting line. Every submission is checked again from its coordinates.</p>" +
    jump("problem/grid", "Read the full problem ↗", "blue") +
    '<div class="actions">' +
    action("submit", "Submit construction →", "pill solid") +
    "</div><p><small>Your position saves automatically on this device.</small></p></div></div>" +
    '<section class="panel">' +
    section(n + " × " + n + " leaderboard") +
    '<p class="muted">' +
    esc(status) +
    " · Ranked by valid point count. Ties share a rank.</p>" +
    (eligible
      .map(
        (p, i) =>
          '<div class="panel split"><span>#' +
          (1 + eligible.findIndex((q) => q.points.length === p.points.length)) +
          "　" +
          link(p.url, "@" + p.user) +
          "</span><strong>" +
          p.points.length +
          " pts</strong>" +
          action("load:" + p.id, "Try position") +
          "</div>",
      )
      .join("") || empty("No valid community entries loaded for this size.")) +
    "</section>"
  );
}
function paint() {
  const bad = conflicts(points, n);
  document.querySelectorAll(".board button").forEach((b, i) => {
    b.setAttribute("aria-pressed", points.includes(i));
    b.classList.toggle("bad", bad.has(i));
  });
  $(".score").textContent = points.length + " / " + 2 * n;
  $("#check").textContent = bad.size
    ? bad.size +
      " points are on conflicting lines. Remove a red square and check again."
    : points.length === 2 * n
      ? "Perfect. You reached the row bound."
      : points.length
        ? "Valid so far. Try adding another point."
        : "Choose a square to begin.";
  $('[data-act="submit"]').disabled = !points.length || !!bad.size;
  $('[data-act="undo"]').disabled = !points.length;
}
function updateBoard() {
  state.boards[n] = points;
  save();
  paint();
}
function modal(title, html) {
  dlg.innerHTML =
    '<div class="split"><h3 id="dlgTitle">' +
    esc(title) +
    '</h3><button aria-label="Close" data-act="close">✕</button></div>' +
    html;
  if (!dlg.open) dlg.showModal();
}
function editor(seed = {}) {
  const d = {
    id: "d" + Date.now(),
    kind: "Conjecture",
    f: 0,
    title: "",
    body: "",
    ...seed,
  };
  modal(
    d.kind === "Conjecture"
      ? "Propose a conjecture"
      : d.parent
        ? "Fork approach"
        : "New approach",
    '<form><label class="field">Title<input required maxlength="95" name="title" value="' +
      esc(d.title) +
      '"></label>' +
      (d.kind === "Conjecture"
        ? '<label class="field">Field<select name="field">' +
          fields
            .map(
              (s, i) =>
                '<option value="' +
                i +
                '" ' +
                (i === d.f ? "selected" : "") +
                ">" +
                s +
                "</option>",
            )
            .join("") +
          "</select></label>"
        : '<p class="muted">' +
          esc(find(d.root)?.title || d.root) +
          (d.parent ? " · Based on #" + d.parent.slice(1) : "") +
          "</p>") +
      '<label class="field">' +
      (d.kind === "Conjecture"
        ? "Statement, evidence and references"
        : "Method, findings and attribution") +
      '<textarea required name="body" maxlength="1400" placeholder="Be specific. Include links to longer proofs or code.">' +
      esc(d.body) +
      '</textarea></label><small>Saved on this device. Review your draft before publishing.</small><div class="actions"><button class="pill solid">Save draft</button></div></form>',
  );
  $("dialog form").onsubmit = (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    d.title = fd.get("title").trim();
    d.body = fd.get("body").trim();
    if (!d.title || !d.body) {
      $("dialog small").textContent = "Please enter a title and a note.";
      return;
    }
    if (fd.has("field")) d.f = +fd.get("field");
    state.drafts = [d, ...state.drafts.filter((p) => p.id !== d.id)];
    dlg.close();
    save("Draft saved");
    if (page === "notebook") render();
    else location.hash = "notebook";
  };
}
function publish(d) {
  const { kind, f, root, parent, n, points } = d;
  const body =
    "<!-- lemma-v1 " +
    JSON.stringify({ kind, f, root, parent, n, points }) +
    " -->\n" +
    d.body +
    "\n\n---\n" +
    (root
      ? "Problem: " +
        (root.startsWith("i")
          ? "#" + root.slice(1)
          : "https://chosen-141.github.io/lemma/#problem/" + root) +
        "\n"
      : "") +
    (parent ? "Based on #" + parent.slice(1) + "\n" : "") +
    "Field: " +
    fields[f];
  const url =
    hub +
    "/issues/new?" +
    new URLSearchParams({ title: "[Lemma] " + d.title, body });
  modal(
    "Review on GitHub",
    '<div class="note"><h3>' +
      esc(d.title) +
      "</h3><p>" +
      esc(d.body) +
      "</p>Open the prefilled issue and submit it to make your work public under your GitHub name. Keep the first line intact. Refresh the community here after publishing. Your local copy stays private.</div>" +
      link(url, "Continue to GitHub"),
  );
}
function parsePost(issue) {
  if (issue.pull_request || !issue.title.startsWith("[Lemma] ") || !issue.user)
    return;
  const match = (issue.body || "").match(/^<!-- lemma-v1 (.+?) -->\r?\n/);
  if (!match) return;
  try {
    const { kind, f, root, parent, n, points } = JSON.parse(match[1]);
    if (
      !Number.isInteger(f) ||
      !fields[f] ||
      !["Approach", "Conjecture", "Grid"].includes(kind)
    )
      return;
    if (
      kind !== "Conjecture" &&
      !(
        typeof root === "string" &&
        (/^i\d+$/.test(root) || problems.some((p) => p.id === root))
      )
    )
      return;
    if (
      parent !== undefined &&
      (typeof parent !== "string" || !/^i\d+$/.test(parent))
    )
      return;
    if (kind === "Grid" && (!valid(n, points) || root !== "grid")) return;
    const body = issue.body
      .slice(match[0].length)
      .split(/\r?\n\r?\n---\r?\n/)[0]
      .trim()
      .slice(0, 5000);
    const id = "i" + issue.number;
    return {
      kind,
      id,
      f,
      root: kind === "Conjecture" ? undefined : root,
      parent,
      n,
      points,
      title: issue.title.slice(8),
      user: issue.user.login,
      date: issue.created_at.slice(0, 10),
      verified: issue.labels.some((l) => l.name === "reviewed"),
      body,
      topic: "Community · @" + issue.user.login,
      question: body,
      context:
        "Community submission by @" +
        issue.user.login +
        ". Check the original issue for updates and discussion.",
      start:
        "Try a small case or identify a missing assumption. Link your approach to this question.",
      url: hub + "/issues/" + issue.number,
    };
  } catch {
    return;
  }
}
async function sync() {
  if (busy) return;
  busy = true;
  $("#sync").textContent = "Refreshing…";
  try {
    const collected = [];
    for (let i = 1; i <= 10; i++) {
      const r = await fetch(
        "https://api.github.com/repos/" +
          repo +
          "/issues?state=all&per_page=100&page=" +
          i,
        { signal: AbortSignal.timeout(9000), cache: "no-store" },
      );
      if (!r.ok) throw Error();
      const data = await r.json();
      collected.push(...data.map(parsePost).filter(Boolean));
      if (data.length < 100) break;
    }
    posts = collected;
    status =
      "GitHub · updated " +
      new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  } catch {
    status = posts.length
      ? "Refresh failed · showing previous results"
      : "Community unavailable · try Refresh community";
  }
  busy = false;
  $("#sync").textContent = "Refresh community";
  if ($("#results")) results();
  else if (
    ["problem", "arena", "collective", "conjectures", "notebook"].includes(page)
  )
    render(false);
}
function render(reset = true) {
  dispose();
  dispose = () => {};
  const [route, id] = location.hash.slice(1).split("/");
  page = route || "home";
  if (page === "new") {
    history.replaceState(null, "", "#conjectures");
    page = "conjectures";
  }
  if (reset) {
    active = 0;
    query = "";
    limit = page === "home" ? 3 : Infinity;
  }
  $("nav").classList.remove("open");
  $(".mobile").setAttribute("aria-expanded", "false");
  document
    .querySelectorAll("nav a")
    .forEach((a) => a.toggleAttribute("aria-current", a.hash === "#" + page));
  const pages = {
    home,
    about,
    collective,
    conjectures,
    notebook,
    arena: () => arena(id),
    problem: () => problem(find(id)),
    explore: () =>
      intro(
        "Research index",
        "Explore problems",
        "Find a question, read the background and contribute an approach.",
        '<div class="actions">' +
          jump("new", "＋ Propose a problem", "pill solid") +
          "</div>",
      ) + catalog(),
  };
  main.innerHTML = Object.hasOwn(pages, page)
    ? pages[page]()
    : empty("Page not found.") + jump("home", "Back home");
  document.title =
    "Lemma · " +
    (page === "home" ? "Open research" : $("h1")?.textContent || "Research");
  if (page === "home") dispose = sculpture();
  if ($("#results")) {
    results();
    $(".search input").oninput = (e) => {
      query = e.target.value;
      results();
    };
  }
  if (page === "arena") paint();
  if (reset) {
    window.scrollTo(0, 0);
    main.focus({ preventScroll: true });
    main.classList.remove("in");
    void main.offsetWidth;
    main.classList.add("in");
  }
  if (route === "new") editor();
}
$(".mobile").onclick = (e) =>
  e.target.setAttribute("aria-expanded", $("nav").classList.toggle("open"));
$("nav").onclick = () => {
  $("nav").classList.remove("open");
  $(".mobile").setAttribute("aria-expanded", "false");
};
$("#sync").onclick = async () => {
  await sync();
  toast(status);
};
document.addEventListener("click", async (e) => {
  const b = e.target.closest("[data-act]");
  if (!b) return;
  const [act, id, k] = b.dataset.act.split(":");
  const draft = state.drafts.find((d) => d.id === id),
    post = posts.find((p) => p.id === id);
  switch (act) {
    case "close":
      dlg.close();
      break;
    case "filter":
      active = +id;
      document
        .querySelectorAll(".tabs button")
        .forEach((el, i) => el.setAttribute("aria-pressed", active === i));
      results();
      break;
    case "all":
      limit = Infinity;
      results();
      break;
    case "save":
      state.saved = state.saved.includes(id)
        ? state.saved.filter((x) => x !== id)
        : [id, ...state.saved];
      b.textContent = state.saved.includes(id) ? "✓ Saved" : "＋ Save";
      save();
      break;
    case "copy":
      try {
        await navigator.clipboard.writeText(location.href);
        toast("Link copied");
      } catch {
        modal("Copy this address", "<p>" + esc(location.href) + "</p>");
      }
      break;
    case "write":
    case "task":
      editor({
        kind: "Approach",
        f: find(id).f,
        root: id,
        title:
          ["Literature survey", "Small case", "Independent check"][k] || "",
      });
      break;
    case "fork":
      editor({
        kind: "Approach",
        root: post.root,
        parent: id,
        f: post.f,
        title: ("Re: " + post.title).slice(0, 95),
        body:
          "Building on @" +
          post.user +
          " (#" +
          id.slice(1) +
          "):\n\n" +
          post.body.slice(0, 730) +
          "\n\nMy changes:\n",
      });
      break;
    case "edit":
      editor(draft);
      break;
    case "publish":
      publish(draft);
      break;
    case "delete":
      if (confirm("Permanently delete this local draft?")) {
        state.drafts = state.drafts.filter((d) => d.id !== id);
        save();
        render(false);
      }
      break;
    case "export": {
      const a = document.createElement("a");
      a.href = URL.createObjectURL(
        new Blob([JSON.stringify(state, null, 2)], {
          type: "application/json",
        }),
      );
      a.download = "lemma-notebook.json";
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 2000);
      break;
    }
    case "size":
      if (n !== +id) {
        history.replaceState(null, "", "#arena/" + id);
        render(false);
      }
      break;
    case "point":
      points = points.includes(+id)
        ? points.filter((x) => x !== +id)
        : [...points, +id];
      updateBoard();
      break;
    case "undo":
      points.pop();
      updateBoard();
      break;
    case "clear":
      if (!points.length || confirm("Clear this grid?")) {
        points = [];
        updateBoard();
      }
      break;
    case "load":
      if (!points.length || confirm("Replace your grid with this position?")) {
        points = [...post.points];
        updateBoard();
        $(".board").scrollIntoView({ block: "center" });
      }
      break;
    case "submit":
      if (valid(n, points))
        publish({
          kind: "Grid",
          root: "grid",
          f: 0,
          n,
          points,
          title:
            "No three in a line · " +
            n +
            " × " +
            n +
            " · " +
            points.length +
            " points",
          body:
            "Coordinates (row, column), starting at 1:\n" +
            points
              .map(
                (p) => "(" + Math.floor(1 + p / n) + ", " + (1 + (p % n)) + ")",
              )
              .join(" "),
        });
      break;
  }
});
window.onhashchange = () => {
  dlg.close();
  render();
};
render();
sync();
