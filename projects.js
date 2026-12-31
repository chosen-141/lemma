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
    "Branches of a glacial river",
  ],
  [
    "ai",
    "AI / ML",
    "Design controlled experiments on reasoning and generalization. Compare accuracy under the same budget.",
    "Evaluate a model",
    "Clouds spiralling over the ocean",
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
    "Vary the radius ratio in the simulator. Compare the depth to the amount of scatter, then check a known system in the NASA Exoplanet Archive.",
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
const featured = ["sums", "sorting", "revision", "transit"];
const projectList = () => [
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
      "Each field has its own projects and interactive tools. Pick a subject to get started.",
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
        go(
          projectRoute(featured[f]) + "/lab",
          labs[featured[f]].title,
          "pill solid",
        ) +
        `<a class="textlink" href="${localHref("write//Project/" + f)}">Start a project</a>` +
        jump("create/" + f, "Draft for GitHub", "textlink") +
        "</div>",
    ) +
    picture(f) +
    "</div>" +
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
    writeLink("", "Start a project", "Project") +
    "</div>" +
    '</div><p class="lead">Try one of 12 interactive labs in your browser or follow a research plan in 48 guided projects.</p></div>' +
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
      experiments[p.id].hook,
      '<div class="actions">' +
        go(projectRoute(p.id), "Open project", "pill solid") +
        jump(projectRoute(p.id) + "/lab", "Try the tool", "light pill") +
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
  const tasks = p.prompt
    ? [p.start, p.next]
    : labs[p.id]?.tasks || [
        "Try a small case and explain what you learned.",
        "Find a related study and describe how it changes the question.",
      ];
  return [
    ...tasks,
    "Check a result independently. Explain what you reproduced or where your answer differs.",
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
function projectPage(p, part = "overview") {
  if (!p)
    return (
      empty(
        busy ? "Looking up this project…" : "Project unavailable. " + status,
      ) + jump("projects", "Browse projects")
    );
  rememberProject(p);
  const joined = state.saved.includes(p.id);
  const root = projectRoute(p.id);
  const communityProject = !!p.kind;
  const lab = labs[p.id];
  const tabs = [
    ["overview", "Overview"],
    ["lab", lab ? "Lab" : "Notes"],
    ["tasks", "Tasks"],
    ["publications", "Publications"],
    ["discussion", "Discussion"],
    ["team", "Team"],
    ["agents", "AI tools"],
    ["results", "Results"],
  ];
  if (!tabs.some(([id]) => id === part)) part = "overview";
  const mine = state.drafts.filter((d) => d.root === p.id);
  return (
    back("projects", "Projects") +
    star(p) +
    '<div class="projectHead ' +
    (part === "overview" ? "" : "compact") +
    '"><div><div class="tag">' +
    jump(fieldRoute(p.f), fields[p.f], "textlink") +
    "　/　" +
    esc(p.topic) +
    "</div><h1>" +
    esc(projectName(p)) +
    '</h1><p class="lead">' +
    esc(experiments[p.id]?.hook || info(p)) +
    '</p><div class="actions">' +
    (lab
      ? go(root + "/lab", "Try experiment", "pill solid")
      : jump(root + "/tasks", "Start research", "pill solid")) +
    writeLink(p.id, "Write", "Article", "pill") +
    action("join:" + p.id, joined ? "Saved" : "Save project", "pill") +
    '<button class="circleLink" data-act="copy" title="Copy project link" aria-label="Copy project link"><svg width="18" height="18" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.6" fill="none" stroke-linecap="round"><path d="m10 13 4-4m-5 6 6-6m-3-3 2-2a4.25 4.25 0 0 1 6 6l-3.5 3.5a4.25 4.25 0 0 1-6 0m1.5 4.5-2 2a4.25 4.25 0 0 1-6-6l3.5-3.5a4.25 4.25 0 0 1 6 0"/></svg></button>' +
    '</div><small id="membership">' +
    (joined ? "Saved on this device. Find it in Notebook." : "") +
    "</small></div>" +
    cover(p) +
    "</div>" +
    '<nav class="projectTabs" aria-label="Project sections">' +
    tabs
      .map(
        ([id, label]) =>
          "<a " +
          (id === part ? 'aria-current="page"' : "") +
          ' href="#' +
          root +
          "/" +
          id +
          '">' +
          label +
          "</a>",
      )
      .join("") +
    "</nav>" +
    (part === "overview"
      ? '<div class="overview"><article><h2>The research question</h2><p>' +
        (lab ? esc(p.question) + "</p><p>" : "") +
        esc(p.prompt ? insights[p.id][0] : p.context) +
        "</p><h3>Where to start</h3><p>" +
        esc(p.start) +
        "</p>" +
        (p.prompt
          ? readingLinks(p)
          : link(
              p.url,
              communityProject ? "Read original post" : "Background reading",
            )) +
        "</article>" +
        (lab
          ? sampler(p)
          : p.prompt
            ? conceptCheck(p)
            : "<aside><h3>Share a first step</h3><p>Describe a test or an observation for other contributors.</p>" +
              go(root + "/lab", "Open research notes") +
              "</aside>") +
        "</div>" +
        projectActions(p) +
        related(p)
      : part === "publications"
        ? projectWorks(p)
        : part === "tasks"
          ? taskBoard(p) + scratchpad(p)
          : part === "team"
            ? teamPage(p)
            : part === "agents"
              ? agents(p)
              : part === "results"
                ? resultsPage(p)
                : part === "discussion"
                  ? discussion(p)
                  : (lab
                      ? workspace(p)
                      : '<p class="lead">' + esc(info(p)) + "</p>") +
                    scratchpad(p) +
                    (examples[p.id]?.choices
                      ? "<details><summary>Try a short example</summary>" +
                        example(p.id) +
                        "</details>"
                      : "") +
                    '<section class="panel">' +
                    section(
                      "My drafts",
                      action("write:" + p.id, "Write a note"),
                    ) +
                    (mine.map(note).join("") ||
                      empty(
                        "Your saved work for this project will appear here.",
                      )) +
                    "</section>")
  );
}
function about() {
  return (
    '<div class="reading">' +
    intro(
      "How Lemma works",
      "Start with one question.",
      "Lemma is a place to investigate open questions together. You can contribute a single observation, ask for help or publish a full paper.",
    ) +
    [
      [
        "Choose a project",
        "Browse the four fields. Save project adds a shortcut to your notebook on this device. You can read and experiment without an account.",
        "projects",
        "Browse projects",
      ],
      [
        "Run an experiment",
        "Change an input and compare the results. For example, make a simulated planet larger and watch how much more starlight it blocks.",
        "project/transit/lab",
        "Open the transit simulator",
      ],
      [
        "Work through a task",
        "Open Tasks and choose a question. Mark your progress privately or use the AI button to prepare a brief. You can paste it into ChatGPT or connect a local client.",
        "project/sums/tasks",
        "Find a task",
      ],
      [
        "Keep a research note",
        "Select “Write up result” to open your inputs and results in the editor. Add what you observed and what someone else could try next. Drafts live in this browser. Share calculation creates a link anyone can use to rerun the experiment with the same inputs.",
        "notebook",
        "My notebook",
      ],
      [
        "Share or build on a result",
        "Choose Write. No account is needed. Your browser holds the key for future edits. Select a project and publish an update, article, paper or code sample. Credit earlier work and disclose any AI help. GitHub is optional for these posts.",
        "library",
        "Open the library",
      ],
    ]
      .map(
        ([title, desc, id, cta], i) =>
          '<div class="step"><span>0' +
          (i + 1) +
          "</span><div><h3>" +
          title +
          "</h3><p>" +
          desc +
          "</p>" +
          go(id, cta) +
          "</div></div>",
      )
      .join("") +
    section("Frequently asked questions") +
    faq() +
    '<p class="muted">Project photos illustrate the topics. See <a class="blue" href="#credits">image credits</a> for the sources. The workspace examples use illustrative inputs. Cite your data sources when sharing results.</p></div>'
  );
}
