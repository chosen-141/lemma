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
    '"></label></div><div id="results" aria-live="polite"></div>'
  );
}
function results() {
  const list = problems
    .concat(posts.filter((p) => p.kind === "Conjecture"))
    .filter(
      (p) =>
        (!active || p.f === active - 1) &&
        [
          p.title,
          p.question,
          p.topic,
          fields[p.f],
          examples[p.id]?.plain,
          p.f === 2 ? "artificial intelligence machine learning" : "",
        ]
          .join(" ")
          .toLowerCase()
          .includes(query.trim().toLowerCase()),
    );
  $("#results").innerHTML =
    list.map(entry).join("") ||
    empty("No results for this search and subject.") +
      action("reset", "Clear filters");
}
function note(d) {
  const parent = posts.find((p) => p.id === d.parent);
  const origin = find(d.root);
  const local = d.id.startsWith("d");
  const parentLink = parent
    ? link(
        parent.url,
        "Based on #" + parent.id.slice(1) + " by @" + parent.user,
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
        action("publish:" + d.id, "Share draft", "pill solid") +
        action("delete:" + d.id, "Delete", "muted")
      : action("fork:" + d.id, "Build on this") +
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
function notebook() {
  const saved = state.saved.map(find).filter(Boolean);
  return (
    intro(
      "On this device",
      "Notebook",
      "Drafts and saved problems stay in this browser. Only drafts you submit on GitHub become public.",
      '<div class="actions">' +
        jump("new", "Draft a conjecture", "pill solid") +
        action("export", "Export notebook") +
        "</div>",
    ) +
    section("Drafts") +
    (state.drafts.map(note).join("") ||
      empty("Open a problem and select “Write a note” to start a draft.")) +
    '<section class="panel">' +
    section("Saved problems", jump("explore", "Explore ↗", "blue")) +
    (saved.map(entry).join("") ||
      empty(
        state.saved.length
          ? "Some saved items require a community connection."
          : "Use Save on a problem to keep it here.",
      )) +
    "</section>" +
    section("Saved grids") +
    (!Object.keys(state.boards).length
      ? go("arena", "Try the grid challenge")
      : "") +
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
function entry(p) {
  const e = examples[p.id];
  const text = e?.plain || p.question;
  return (
    '<a class="entry" href="#problem/' +
    p.id +
    '"><span class="brief"><small>' +
    esc(fields[p.f]) +
    " <span>·</span> " +
    esc(p.topic) +
    '</small><span class="name">' +
    esc(p.title) +
    '</span><span class="summary">' +
    esc(text.length > 160 ? text.slice(0, 157) + "…" : text) +
    '</span></span><span class="arrow">' +
    forward +
    "</span></a>"
  );
}
function home() {
  return `<div class="hero"><div class="copy"><h1>Solve open problems together.</h1>
 <p>Explore questions in math, computer science and AI. <br>Contribute a small example, a new idea or a proof.</p>
 <div class="pathways">${go("explore", "Browse problems", "pill solid")}${jump("about", "Try an example", "pill light")}</div></div>
 <figure class="art"><canvas></canvas><figcaption class="artbar"><button aria-label="Previous figure" data-rotate="-1">←</button><span id="fig"></span><button aria-label="Next figure" data-rotate="1">→</button><button id="pause"></button></figcaption></figure></div>
 <section class="section">${section("Where to start", go("explore", "All problems"))}
 <div class="starters">${[
   [
     "arena",
     "Grid challenge",
     "Place dots on a grid. Get instant feedback when three line up.",
     "Try the challenge",
   ],
   [
     "collective",
     "Monthly project",
     "Help with one part of a research question others are working on.",
     "See this month’s question",
   ],
   [
     "conjectures",
     "Propose an idea",
     "Write a claim you think is true and invite others to test it.",
     "Start a draft",
   ],
 ]
   .map(
     ([id, title, desc, cta], i) =>
       '<a href="#' +
       id +
       '"><div class="motif">' +
       motif(i) +
       "</div><h3>" +
       title +
       "</h3><p>" +
       desc +
       '</p><span class="route">' +
       cta +
       forward +
       "</span></a>",
   )
   .join("")}</div></section>`;
}
function motif(i) {
  let lines = "";
  for (let k = 0; k < 10; k++) {
    if (i === 0)
      for (let j = 0; j < 5; j++)
        lines +=
          '<circle cx="' +
          (6 + k * 8) +
          '" cy="' +
          (5 + j * 8) +
          '" r="' +
          (j === k % 5 ? 3.5 : 1) +
          '" fill="currentColor"/>';
    if (i === 1)
      lines +=
        '<ellipse cx="42" cy="22" rx="36" ry="12" transform="rotate(' +
        (k * 4 - 18) +
        ' 42 22)"/>';
    if (i === 2)
      lines +=
        '<path d="M3 ' +
        (6 + k * 3.5) +
        " C36 38,48 2,82 " +
        (5 + k * 3.5) +
        '"/>';
  }
  return (
    '<svg width="84" height="44" viewBox="0 0 86 44" stroke="currentColor" stroke-width=".85" fill="none" aria-hidden="true">' +
    lines +
    "</svg>"
  );
}
function problem(p) {
  if (!p)
    return (
      empty(
        busy ? "Looking up this problem…" : "Problem not found. " + status,
      ) + jump("explore", "Browse problems")
    );
  const mine = state.drafts.filter((d) => d.root === p.id);
  const e = examples[p.id];
  return (
    '<div class="reading">' +
    back("explore", "All problems") +
    intro(
      fields[p.f] + "   /   " + p.topic,
      p.title,
      e?.plain || p.question,
      '<div class="actions">' +
        (p.id === "grid"
          ? go("arena", "Play the grid challenge", "pill solid")
          : "") +
        action(
          "write:" + p.id,
          "Write a note",
          p.id === "grid" ? "pill" : "pill solid",
        ) +
        bookmark(p.id) +
        action("copy", "Copy link", "textlink") +
        "</div>",
    ) +
    example(p.id) +
    '<div class="details"><div class="prose"><h2>' +
    (e ? "The research question" : "About this submission") +
    "</h2>" +
    (e ? "<p>" + esc(p.question) + "</p>" : "") +
    "<p>" +
    esc(p.context) +
    "</p>" +
    link(p.url, e ? "Background reading" : "Original post") +
    "</div>" +
    '<div class="prose"><h2>What you can try</h2><p>' +
    esc(p.start) +
    "</p>" +
    action("write:" + p.id, "Write a note →", "route") +
    "</div></div>" +
    (mine.length
      ? '<div class="panel">' +
        section("Your drafts") +
        mine.map(note).join("") +
        "</div>"
      : "") +
    community(
      "Community notes",
      posts.filter((d) => d.root === p.id && d.kind !== "Conjecture"),
      "No notes to show yet. Share a small example or explain where you got stuck.",
    ) +
    "</div>"
  );
}
function explore() {
  return (
    '<div class="intro index-intro"><div class="split"><h1>Problems</h1>' +
    jump("conjectures", "＋ Propose an idea", "pill") +
    '</div><p class="lead">Pick a question and try a short example. You can contribute even if you don’t have a complete solution.</p></div>' +
    catalog()
  );
}
function collective() {
  const now = new Date(),
    month = now.getUTCFullYear() * 12 + now.getUTCMonth();
  const p =
    problems[
      (((month - 2026 * 12 - 11) % problems.length) + problems.length) %
        problems.length
    ];
  const name = now.toLocaleString("en", {
    timeZone: "UTC",
    month: "long",
    year: "numeric",
  });
  const tasks = [
    ["Test one example", examples[p.id].cue],
    [
      "Find a related paper",
      "Link to a paper and describe one result that could help answer the question.",
    ],
    [
      "Check someone’s work",
      "Repeat a test or read through a proof. Describe what you could confirm and where you got stuck.",
    ],
  ];
  return (
    '<div class="reading">' +
    intro(
      "Monthly project  /  " + name,
      p.title,
      examples[p.id].plain,
      '<div class="actions">' +
        go("problem/" + p.id, "Open problem", "pill solid") +
        bookmark(p.id) +
        "</div>",
    ) +
    '<div class="instructions"><h2>Choose a way to help</h2><p>Each month we focus on one problem. Take any of these tasks, then share your findings from your notebook.</p></div>' +
    tasks
      .map(
        ([h, desc], i) =>
          '<div class="step"><span>0' +
          (i + 1) +
          "</span><div><h3>" +
          h +
          "</h3><p>" +
          esc(desc) +
          "</p></div>" +
          action("task:" + p.id + ":" + i, "Start note →") +
          "</div>",
      )
      .join("") +
    community(
      "Shared work",
      posts.filter((d) => d.root === p.id),
      "Public notes for this question will appear here.",
    ) +
    "</div>"
  );
}
function conjectures() {
  const list = posts.filter((p) => p.kind === "Conjecture");
  return (
    '<div class="reading">' +
    intro(
      "Community questions",
      "Propose an idea",
      "A conjecture is a claim you think is true but haven’t proved. Share yours so others can test it or find an example that shows it’s false.",
      '<div class="actions">' +
        jump("new", "Draft a conjecture", "pill solid") +
        jump("notebook", "My drafts", "textlink") +
        "</div>",
    ) +
    '<div class="practice"><div class="tag">Example of a testable claim</div><h2>“Every odd number greater than 1 is prime.”</h2><p>It works for 3, 5 and 7. But 9 = 3 × 3, so 9 is a counterexample. One example is enough to disprove the claim.</p></div>' +
    '<div class="panel">' +
    section("Community conjectures") +
    '<p class="muted">' +
    esc(status) +
    "</p>" +
    (list.map(entry).join("") ||
      empty(
        "No community conjectures to show. Try one of the examples below.",
      )) +
    "</div>" +
    section("Classical conjectures") +
    entry(problems[6]) +
    entry(problems[3]) +
    "</div>"
  );
}
