// Stable field indexes preserve attribution in existing notebooks and public posts.
fields.push("Astronomy");
const disciplines = [
  [
    "math",
    "Mathematics",
    "Look for patterns in numbers and sets. Try small cases and turn observations into precise claims.",
    "Test a claim",
    "Dunes seen from above",
  ],
  [
    "cs",
    "Computer science",
    "Compare algorithms on the same inputs. Count operations and look for cases where a shortcut fails.",
    "Compare algorithms",
    "Aerial view of a highway interchange",
  ],
  [
    "ai",
    "AI / ML",
    "Study what models learn, where they fail and whether published results hold on new data.",
    "Evaluate a model",
    "Breaking waves seen from above",
  ],
  [
    "astronomy",
    "Astronomy",
    "Read a star’s changing brightness, estimate orbital sizes and plan your next observation.",
    "Analyze a signal",
    "An observatory beneath the Milky Way",
  ],
];
const additions = [
  [
    "collatz",
    0,
    "Collatz conjecture",
    "Number theory",
    "Does every positive integer reach 1 if you keep halving even numbers and replacing each odd number with three times its value plus one?",
    "A long trajectory can climb far above its starting value before falling. Checking any finite range still leaves infinitely many other starting values.",
    "Compare neighboring starting numbers. Find a pair whose trajectories merge and explain why the remaining steps must be identical.",
    "https://oeis.org/A006577",
  ],
  [
    "transit",
    3,
    "Exoplanet detection by the transit method",
    "Exoplanets",
    "How small a planet could we detect in the brightness measurements of a noisy star?",
    "A transiting planet blocks some of its star’s light. With a uniformly bright star and a non-grazing transit, the fractional dip is approximately the squared ratio of their radii. Starspots and eclipsing stars can also cause dips.",
    "Select a confirmed Kepler planet. Compare the published transit depth against the squared planet-to-star radius ratio and document possible reasons for a difference.",
    "https://exoplanetarchive.ipac.caltech.edu/",
  ],
  [
    "timing",
    3,
    "Transit timing uncertainty",
    "Observation planning",
    "How does uncertainty in a planet’s orbital period affect the best time to observe it again?",
    "A small uncertainty in the period can build up over many orbits. A useful observing window accounts for that drift, the duration of the event and conditions at the telescope.",
    "Choose a published transit epoch and period. Compare predicted centers to later observations using one consistent time standard.",
    "https://exoplanetarchive.ipac.caltech.edu/",
  ],
  [
    "orbits",
    3,
    "Kepler’s third law and exoplanet orbits",
    "Orbital mechanics",
    "How does uncertainty in a star’s mass affect the orbital distances we infer for its planets?",
    "For a planet much lighter than its star, Kepler’s third law relates the orbital period to the semimajor axis. The semimajor axis describes the size of an orbit even if it is not a circle.",
    "Pick a system with several planets. Vary the stellar mass estimate, then compare the absolute distances and ratios of neighboring orbits.",
    "https://exoplanetarchive.ipac.caltech.edu/",
  ],
];
for (const [id, f, title, topic, question, context, start, url] of additions) {
  problems.push({ id, f, title, topic, question, context, start, url });
}
const featured = ["m-square-peg", "cs-roads", "ai-tydi", "a-radius-valley"];
const projectList = () => [
  ...briefs,
  ...collectionOrder.map(find),
  ...prompts,
  ...libraryProjects(),
  ...posts.filter(
    (d) => !d.closed && (d.kind === "Project" || d.kind === "Conjecture"),
  ),
];
const info = (p) => examples[p.id]?.plain || p.question;
const projectName = (p) => experiments[p.id]?.title || p.title;
const projectRoute = (id) => "project/" + id;
const fieldRoute = (f) => "field/" + disciplines[f][0];
const destination = (id) => "#" + projectRoute(id);
function picture(f) {
  return (
    '<span class="landscape field' +
    f +
    '" role="img" aria-label="' +
    esc(disciplines[f][4]) +
    '"></span>'
  );
}
function fieldsView() {
  return (
    '<div class="worldFields">' +
    disciplines
      .map(
        ([slug, title, desc, cta], f) =>
          '<a href="#field/' +
          slug +
          '">' +
          picture(f) +
          "<h3>" +
          title +
          forward +
          "</h3><p>" +
          cta +
          "</p></a>",
      )
      .join("") +
    "</div>"
  );
}
function directory() {
  return (
    intro(
      "Lemma",
      "Research fields",
      "Choose a field to see its projects and sources.",
    ) + fieldsView()
  );
}
function fieldView(slug) {
  const f = disciplines.findIndex((d) => d[0] === slug);
  if (f < 0) return directory();
  const [, title, description] = disciplines[f];
  const selected = projectList().filter((p) => p.f === f);
  return (
    back("fields", "Research fields") +
    '<div class="fieldhead">' +
    intro(
      "Research field",
      title,
      description,
      '<div class="actions">' +
        go(projectRoute(featured[f]), "Featured project", "pill solid") +
        `<a class="textlink" href="${localHref("write//Project/" + f)}">Start a project</a>` +
        jump("create/" + f, "Draft for GitHub", "textlink") +
        "</div>",
    ) +
    picture(f) +
    "</div>" +
    fieldResources(f) +
    section(
      "Projects",
      '<span class="muted">' + selected.length + " projects</span>",
    ) +
    gallery(selected)
  );
}
function entry(p) {
  const text = info(p);
  return (
    '<a class="entry" href="' +
    destination(p.id) +
    '"><span class="brief"><small>' +
    esc(fields[p.f]) +
    " · " +
    esc(p.topic) +
    '</small><span class="name">' +
    esc(projectName(p)) +
    '</span><span class="summary">' +
    esc(text.length > 155 ? text.slice(0, 152) + "…" : text) +
    '</span></span><span class="toolname">' +
    esc(formatName(p)) +
    '</span><span class="arrow">' +
    forward +
    "</span></a>"
  );
}
function explore() {
  return (
    '<div class="intro index-intro"><div class="split"><h1>Projects</h1>' +
    '<div class="actions">' +
    action("match", "Help me choose") +
    writeLink("", "Propose a project", "Project") +
    "</div>" +
    '</div><p class="lead">Preview a project to see how to start. Save two to compare them in your notebook.</p></div>' +
    catalog()
  );
}
function byMonth() {
  const now = new Date(),
    sequence = [
      "transit",
      "sums",
      "sorting",
      "revision",
      "orbits",
      "union",
      "graph",
      "length",
      "timing",
      "collatz",
      "matrix",
      "compute",
    ];
  return find(sequence[(now.getUTCMonth() + 1) % 12]);
}
function collective() {
  const p = byMonth();
  return (
    '<div class="focus">' +
    intro(
      "Monthly focus · " +
        new Date().toLocaleString("en", {
          month: "long",
          year: "numeric",
          timeZone: "UTC",
        }),
      projectName(p),
      p.question,
      '<div class="actions">' +
        go(projectRoute(p.id), "Open project", "pill solid") +
        jump(projectRoute(p.id) + "/tasks", "Research plan", "light pill") +
        "</div>",
    ) +
    cover(p) +
    "</div>" +
    steps(p) +
    discussion(p)
  );
}
const sharedTasks = (p) =>
  publicPosts()
    .filter((d) => d.kind === "Task" && d.root === p.id)
    .sort((a, b) => Number(a.id.slice(1)) - Number(b.id.slice(1)));
function taskKey(p, i) {
  const offset = i - ((labs[p.id]?.tasks.length ?? 2) + 1);
  if (offset < 0) return p.id + "-" + i;
  const shared = sharedTasks(p);
  return (
    p.id + "-" + (shared[offset]?.id ?? "personal" + (offset - shared.length))
  );
}
function tasksFor(p, personal = true) {
  const tasks = p.next
    ? [p.start, p.next]
    : labs[p.id]?.tasks || [
        "Try a small case and explain what you learned.",
        "Find a related study and describe how it changes the question.",
      ];
  return [
    ...tasks,
    p.output
      ? "Share " + p.output.charAt(0).toLowerCase() + p.output.slice(1)
      : "Check a result independently. Explain what you reproduced or where your answer differs.",
    ...sharedTasks(p).map((d) => d.title),
    ...(personal ? state.personal[p.id] || [] : []),
  ];
}
function steps(p) {
  return (
    '<section class="tasks">' +
    section(
      "Ways to contribute",
      go(projectRoute(p.id) + "/tasks", "Track tasks"),
    ) +
    tasksFor(p)
      .map(
        (t, i) =>
          '<div class="step"><span>0' +
          (i + 1) +
          "</span><div><p>" +
          esc(t) +
          "</p></div>" +
          action("task:" + p.id + ":" + i, "Start note →") +
          "</div>",
      )
      .join("") +
    "</section>"
  );
}
function discussion(p) {
  const notes = publicPosts().filter(
    (d) => d.root === p.id && !["Entry", "Member"].includes(d.kind),
  );
  return (
    projectWorks(p, true) +
    '<details class="legacy"><summary>GitHub notes</summary><div class="thread">' +
    action("write:" + p.id, "Draft a GitHub note", "pill") +
    community(
      "Public notes",
      notes,
      "No public notes to display. A small example or a result you couldn’t reproduce can help the next person.",
    ) +
    "</div></details>"
  );
}
function summaryOf(p) {
  return p.prompt ? insights[p.id][0] : p.context || p.question;
}
function sourceName(p) {
  return (
    p.source ||
    (p.kind
      ? "Original proposal"
      : p.url
        ? new URL(p.url).hostname.replace(/^www\./, "")
        : "")
  );
}
function markdownBrief(p) {
  return [
    "# " + projectName(p),
    fields[p.f] + " · " + typeOf(p),
    p.question,
    summaryOf(p),
    "## Starting point",
    p.url
      ? sourceName(p) + "\n" + p.url
      : "https://scholar.google.com/scholar?q=" + encodeURIComponent(p.title),
    "## Research plan",
    ...tasksFor(p, false).map((t, i) => i + 1 + ". " + t),
    "## What to check",
    qualityCheck(p),
    "## Findings\n\n",
    "## Limitations\n\n",
    "## References\n\n",
    "https://chosen-141.github.io/lemma/#project/" + p.id,
  ].join("\n\n");
}
function overviewText(p) {
  return `<section class="briefLayout"><article>
 <h2>Background</h2><p>${esc(summaryOf(p))}</p>
 <h2>First step</h2><p>${esc(p.start)}</p>
 ${p.output ? `<h2>What to share</h2><p>${esc(p.output)}</p>` : ""}
 <h2>What to check</h2><p>${esc(qualityCheck(p))}</p>
 <div class="continuePlan">${jump(projectRoute(p.id) + "/tasks", "Open research plan →", "textlink")}<small>Track your steps and keep private notes here.</small></div>
 ${p.prompt ? `<details class="optionalCheck"><summary>Check your understanding</summary>${conceptCheck(p)}</details>` : ""}
 </article><aside>
 <h3>${p.url ? "Source" : "Literature"}</h3>
 ${p.url ? link(p.url, sourceName(p)) : ""}
 ${readingLinks(p)}
 ${guides
   .filter((w) => w.project === p.id)
   .map(
     (w) => "<h3>Short read</h3>" + jump("read/" + w.id, w.title, "textlink"),
   )
   .join("")}
 <h3>Tools and contributors</h3>
 ${action("brief:" + p.id, "Download brief", "textlink")}
 ${jump(projectRoute(p.id) + "/agents", "Get a prompt for your AI assistant", "textlink")}
 ${jump(projectRoute(p.id) + "/team", "Contributors", "textlink")}
 ${jump(projectRoute(p.id) + "/results", "Results on GitHub", "textlink")}
 ${action("copy", "Copy link", "textlink")}
 </aside></section>${related(p)}`;
}
function projectPage(p, part = "overview") {
  if (!p)
    return (
      empty(
        busy ? "Looking up this project…" : "Project unavailable. " + status,
      ) + jump("projects", "Browse projects")
    );
  rememberProject(p);
  const joined = state.saved.includes(p.id),
    root = projectRoute(p.id);
  const tabs = [
    ["overview", "Overview"],
    ["tasks", "Research plan"],
    ["discussion", "Discussion"],
    ["publications", "Publications"],
  ];
  const aux = {
    agents: "AI tools",
    results: "Results",
    team: "Contributors",
    lab: "Workspace",
  };
  if (Object.hasOwn(aux, part)) tabs.push([part, aux[part]]);
  if (!tabs.some(([id]) => id === part)) part = "overview";
  const selected = part === "overview";
  const body = {
    overview: () => overviewText(p),
    tasks: () => taskBoard(p) + scratchpad(p),
    publications: () => projectWorks(p),
    discussion: () => discussion(p),
    agents: () => agents(p),
    team: () => teamPage(p),
    results: () => resultsPage(p),
    // Shared calculation URLs from earlier releases still resolve.
    lab: () =>
      (labs[p.id] ? workspace(p) : "") +
      scratchpad(p) +
      (examples[p.id]?.choices
        ? "<details><summary>Try a short example</summary>" +
          example(p.id) +
          "</details>"
        : ""),
  };
  return `<div class="crumbs">${jump("projects", "Projects", "textlink")}<span>/</span>${jump(fieldRoute(p.f), fields[p.f], "textlink")}<span>/</span>${esc(typeOf(p))}${star(p)}</div>
 <section class="projectHead ${selected ? "" : "compact"}">
 <div><h1>${esc(projectName(p))}</h1>
 ${
   selected
     ? `<p class="lead">${esc(p.question)}</p>
 <div class="actions">${jump(root + "/tasks", engaged(p) ? "Continue my plan" : "Open research plan", "pill solid")}<button class="pill" data-act="join:${p.id}" aria-pressed="${joined}">${joined ? "Saved" : "Save project"}</button>
 ${writeLink(p.id, "Write", "Article", "textlink")}</div>
 <small id="membership" role="status">${joined ? "Saved in your notebook." : ""}</small>`
     : ""
 }
 </div>${selected ? cover(p) : ""}</section>
 <nav class="projectTabs" aria-label="Project sections">${tabs.map(([id, title]) => `<a ${part === id ? 'aria-current="page"' : ""} href="#${root}/${id}">${title}</a>`).join("")}</nav>
 ${body[part]()}`;
}
function about() {
  return `<div class="reading aboutLemma">${intro("About Lemma", "Research in public.", "A small contribution can save the next person hours of work. Lemma brings open questions, public data and the people working on them into one place.")}
 <article><h2>Pick a question</h2>
 <p>For example, why are planets around twice the size of Earth relatively rare? Open <a href="#project/a-radius-valley">the exoplanet radius valley project</a> to find a NASA catalog and a plan for comparing two groups of planets.</p>
 <h2>Choose a contribution</h2>
 <p>An open problem calls for mathematical progress. A data study asks a question about existing observations. A replication checks a published result, and a guided project lays out a smaller investigation. Check the latest literature before claiming a discovery.</p>
 <p>Use <strong>Open research plan</strong> to track your progress. Keep working notes in this browser or download the project brief to work offline.</p>
 <h2>Share what you learned</h2>
 <p>Ask a question in Discussion or select Write to publish a result. Include your method, evidence and limitations. Cite your sources and disclose AI assistance. You can also propose a project of your own.</p>
 <p>Reading and publishing are free. Guest posts use a public byline tied to this browser. Clearing site data removes your ability to edit those posts.</p>
 <div class="actions">${jump("projects", "Browse projects", "pill solid")}${writeLink("", "Propose a project", "Project", "textlink")}</div>
 </article><h2>Frequently asked questions</h2>${faq()}<p>Cover images illustrate the subjects. See <a href="#credits">image credits</a> for the original sources.</p></div>`;
}
