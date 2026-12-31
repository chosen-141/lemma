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
          '<span class="longName">' +
          s +
          '</span><span class="shortName">' +
          ["All", "Math", "CS", "AI / ML", "Astronomy"][i] +
          "</span></button>",
      )
      .join("") +
    '</div><div class="searchOptions"><label class="search"><svg width="16" height="16" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="8" cy="8" r="6"/><path d="m13 13 5 5"/></svg><input aria-label="Search projects" type="search" placeholder="Search projects" value="' +
    esc(query) +
    '"></label>' +
    filters() +
    "</div></div>" +
    viewControls() +
    '<div id="results" aria-live="polite"></div>'
  );
}
function results() {
  const list = applyFilter(
    projectList().filter(
      (p) =>
        (!active || p.f === active - 1) &&
        matchWords(
          [
            p.title,
            projectName(p),
            experiments[p.id]?.hook,
            experiments[p.id]?.prompt,
            p.source,
            typeOf(p),
            p.question,
            p.topic,
            fields[p.f],
            examples[p.id]?.plain,
            p.f === 2 ? "artificial intelligence machine learning" : "",
          ].join(" "),
          query,
        ),
    ),
  );
  renderResultBar(list);
  $("#results").innerHTML = list.length
    ? gallery(list, state.layout === "cards" ? "" : "listView")
    : empty(
        scope === "saved" && !state.saved.length
          ? "Select Save on a project to find it here and in your notebook."
          : "No matching projects. Try a shorter search or clear the filters.",
      ) +
      '<div class="noResults">' +
      action("reset", "Show all projects") +
      action("match", "Help me choose", "textlink") +
      "</div>";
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
    (origin ? jump("project/" + origin.id, projectName(origin), "blue") : "") +
    '</div><div class="actions">' +
    (local
      ? action("edit:" + d.id, "Edit") +
        action("publish:" + d.id, "Share draft", "pill solid") +
        action("delete:" + d.id, "Delete", "muted")
      : action("fork:" + d.id, "Build on this") +
        jump("thread/" + d.id, "Discuss #" + d.id.slice(1), "blue") +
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
  return (
    intro(
      "On this device",
      "Notebook",
      "Keep track of projects and search your private notes. Export a copy before clearing this browser’s data.",
      '<div class="actions">' +
        jump("projects", "Find a project", "pill solid") +
        action("export", "Export notebook") +
        accountLink("My byline", "textlink") +
        "</div>",
    ) +
    '<div id="localWriting">' +
    writerDrafts() +
    "</div>" +
    myResearch() +
    section("Writing", writeLink("", "New publication")) +
    (state.drafts.map(note).join("") ||
      empty(
        "Start a publication or save a GitHub note from a project. Your drafts stay private until you share them.",
      )) +
    (Object.keys(state.boards).length
      ? '<section class="panel">' +
        section("Archived boards") +
        Object.keys(state.boards)
          .map((n) =>
            jump(
              "arena/" + n,
              n + " × " + n + " · " + state.boards[n].length + " points →",
              "blue",
            ),
          )
          .join(" ") +
        "</section>"
      : "")
  );
}
function conjectures() {
  const list = publicPosts().filter((p) => p.kind === "Conjecture");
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
