// Site navigation and lab tools. All personal task status stays in the notebook.
const icons = {
  write: "M4 15L16 3l5 5-12 12H4zM13 6l5 5",
  account: "M16 7a4 4 0 1 0-8 0 4 4 0 1 0 8 0M4 21a8 7 0 0 1 16 0",
  projects: "M3 5q4-2 9 1 5-3 9-1v15q-4-2-9 0-5-2-9 0z M12 6v14",
  competitions:
    "M6 3h12v4q0 8-6 8T6 7zM5 5H2q0 7 6 7m11-7h3q0 7-6 7M12 15v5m-5 1h10",
  discuss: "M3 4h18v13H9l-6 4z M7 9h10M7 13h6",
  people:
    "M16 21v-2a7 6 0 0 0-14 0v2M13 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0M16 4q6 3 0 7m1 3q5 1 5 7",
  agents: "M4 7h16v13H4zM12 3v4M9 12v2m6-2v2M1 12v3m22-3v3",
  results: "M5 3h11l4 4v14H5zM9 13l2 2 5-5",
  fields: "M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z",
  collective: "M4 5h16v16H4zM7 3v4m10-4v4M4 10h16M8 15h3",
  watch: "M9 7l8 5-8 5zM22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0",
  notebook: "M5 3h14v18H5zM9 3v18",
  about: "M12 11v5m0-9v.5M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0",
  search: "M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0M15 15l6 6",
  theme:
    "M16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1",
  heart: "M12 20 3 11Q-1 2 8 4l4 3 4-3q9-2 5 7z",
};
const icon = (id) =>
  `<svg width="18" height="18" aria-hidden="true" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" fill="none"><path d="${icons[id]}"/></svg>`;
const routes = {
  projects: "Projects",
  library: "Library",
  write: "Write",
  account: "Account",
  competitions: "Competitions",
  discuss: "Discuss",
  people: "People",
  agents: "Agents",
  results: "Results",
  fields: "Fields",
  collective: "Monthly focus",
  watch: "Watch Collatz",
  notebook: "Notebook",
  about: "How it works",
};
function closeTools() {
  $("#primary").classList.remove("open", "expanded");
  $("#toolToggle").setAttribute("aria-expanded", "false");
  $(".mobile").setAttribute("aria-expanded", "false");
}
function shell() {
  const dark = state.theme === "dark";
  document.body.classList.toggle("night", dark);
  $('meta[name="theme-color"]').content = dark ? "#151515" : "#ffffff";
  identity();
  const selectedProject = ["project", "problem"].includes(page)
    ? find(location.hash.split("/")[1])
    : null;
  $("#headerWrite").href = localHref(
    "write/" + (selectedProject?.id || "") + "/Article",
  );
  $("#headerWrite").title = selectedProject
    ? "Write about " + projectName(selectedProject)
    : "Write a publication";
  const current =
    {
      problem: "projects",
      project: "projects",
      field: "fields",
      explore: "projects",
      thread: "discuss",
      contest: "competitions",
    }[page] || page;
  $("#toolList").innerHTML =
    '<button id="lookup" data-act="lookup">' +
    icon("search") +
    "Search Lemma <kbd>" +
    (navigator.platform.includes("Mac") ? "⌘" : "Ctrl") +
    " K</kbd></button>" +
    [
      "competitions",
      "agents",
      "fields",
      "collective",
      "people",
      "results",
      "watch",
      "account",
    ]
      .map(
        (id) =>
          `<a href="${["account", "write"].includes(id) ? localHref(id) : "#" + id}">${icon(id)}${routes[id]}</a>`,
      )
      .join("") +
    '<button id="mode" data-act="mode">' +
    icon("theme") +
    (dark ? "Light mode" : "Dark mode") +
    "</button>";
  document.querySelectorAll("#primary a,.book").forEach((a) => {
    if (a.hash === "#" + current) a.setAttribute("aria-current", "page");
    else a.removeAttribute("aria-current");
  });
}
function landing() {
  return `<section class="planet"><div><h1>Research starts<br>with a question.</h1>
 <p>Explore open questions in math, computer science, AI and astronomy. Run experiments and publish what you discover.</p>
 <div class="actions">${jump("projects", "Browse projects", "pill sun")}${action("match", "Help me choose", "matchLink")}</div></div></section>${resumeBar()}<section class="shelf selection"><div class="split"><h2>Interactive labs</h2><div class="railControls"><button class="surprise" data-act="surprise"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="M3 6h2c5 0 8 12 13 12h3m-3-3 3 3-3 3M3 18h2c2 0 3-1 5-3.5M14 9c1.5-2 2.5-3 4-3h3m-3-3 3 3-3 3"/></svg>Surprise me</button>${featuredRail()}${guidedShelf()}
 <section class="shelf">${section("Research fields", go("fields", "View fields"))}${fieldsView()}</section>
 <section class="shelf takePart">${section("Get involved", go("about", "How it works"))}
 <div class="pathList">${[
   ["library", "Read the library", "Explore articles, code and papers."],
   ["write", "Publish your work", "Share a first result or a full manuscript."],
   ["competitions", "Competitions", "Enter a challenge and compare scores."],
   [
     "agents",
     "Bring your own AI",
     "Prepare a task for ChatGPT or connect a local agent.",
   ],
   ["discuss", "Discussion", "Ask a question or build on someone’s work."],
   [
     "watch",
     "Watch Collatz",
     "Follow a number through the conjecture, step by step.",
   ],
 ]
   .map(
     ([id, h, t]) =>
       `<a href="${id === "write" ? localHref(id) : "#" + id}"><h3>${h}</h3><p>${t}</p>${forward}</a>`,
   )
   .join("")}</div></section>
 <section class="invitation"><div><h2>Have a question of your own?</h2><p>Start a project and invite others to work on it with you.</p></div>${writeLink("", "Start a project", "Project")}</section>`;
}
function faq() {
  return [
    [
      "Where do I begin?",
      "Choose an interactive lab to change inputs in the browser. Guided projects start with a short question and a research plan. Open Tasks to track your progress.",
    ],
    [
      "How do I join a team?",
      "Ask a question in Discussion. Publishing a contribution puts your profile on the project’s Team page. You can also introduce yourself through GitHub.",
    ],
    [
      "Can I use my own ChatGPT?",
      "Yes. Choose AI tools in a project and copy a task brief into your chat. Local MCP tools are also available for Codex and Claude Code. Review every output and disclose AI help.",
    ],
    [
      "How are results checked?",
      "Competition entries are recomputed from their inputs. Research results can receive a human review label on GitHub. You can check Lean code separately in the Lean web editor. A successful example never establishes a general theorem.",
    ],
    [
      "What becomes public?",
      "Saved projects, progress and notes stay in this browser. Publications, earlier versions and replies show your public Lemma handle. GitHub contributions use your GitHub username.",
    ],
  ]
    .map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`)
    .join("");
}
function palette() {
  modal(
    "Search Lemma",
    '<input id="finder" autocomplete="off" type="search" placeholder="Projects, people and pages" aria-label="Search Lemma"><div id="matches"></div>',
  );
  const box = $("#finder");
  box.oninput = () => {
    const term = box.value.toLowerCase().trim();
    const things = [
      ...Object.entries(routes),
      ...projectList().map((p) => [
        projectRoute(p.id),
        projectName(p),
        fields[p.f] + " " + p.title + " " + p.topic,
      ]),
      ...publications().map((w) => [
        "read/" + w.id,
        w.title,
        w.kind + " " + w.author,
      ]),
      ...club.people.map((u) => ["author/" + u.handle, "@" + u.handle]),
      ...authors().map((user) => ["people/" + user, "@" + user]),
    ];
    $("#matches").innerHTML =
      things
        .filter((v) => v.join(" ").toLowerCase().includes(term))
        .slice(0, 10)
        .map(([id, name]) => go(id, name))
        .join("") || empty("No matching pages.");
  };
  box.onkeydown = (e) => {
    if (e.key === "Escape") {
      e.preventDefault();
      dlg.close();
      return;
    }
    const links = Array.from(document.querySelectorAll("#matches a"));
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      const old = links.findIndex((a) => a.hasAttribute("data-picked"));
      const n =
        old === -1
          ? e.key === "ArrowDown"
            ? 0
            : links.length - 1
          : (old + (e.key === "ArrowDown" ? 1 : -1) + links.length) %
            links.length;
      links.forEach((a, i) => a.toggleAttribute("data-picked", n === i));
      links[n]?.scrollIntoView({ block: "nearest" });
    } else if (e.key === "Enter")
      ($("#matches [data-picked]") || links[0])?.click();
  };
  box.oninput();
  box.focus();
}
document.addEventListener("keydown", (e) => {
  if (!dlg.open && (e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
    e.preventDefault();
    closeTools();
    palette();
  }
});
const typeOf = (p) =>
  p.prompt
    ? "Investigation"
    : p.kind
      ? "Community"
      : p.f === 3
        ? "Simulation"
        : p.f === 2
          ? "Experiment"
          : "Open problem";
let sortMode = "featured",
  scope = "all";
function filters() {
  return `<div class="sorters"><select id="scope" aria-label="Project type">${[
    ["all", "All types"],
    ["lab", "Interactive labs"],
    ["Investigation", "Guided projects"],
    ["Open problem", "Open problems"],
    ["Experiment", "Experiments"],
    ["Simulation", "Simulations"],
    ["Community", "Community"],
    ["saved", "Saved projects"],
    ["starred", "Starred"],
  ]
    .map(
      ([id, title]) =>
        `<option value="${id}" ${scope === id ? "selected" : ""}>${title}</option>`,
    )
    .join("")}</select>
 <select aria-label="Sort projects" id="sort">${[
   ["featured", "Featured"],
   ["recent", "Recent activity"],
   ["popular", "Most contributors"],
   ["title", "Title A–Z"],
 ]
   .map(
     ([id, title]) =>
       `<option value="${id}" ${id === sortMode ? "selected" : ""}>${title}</option>`,
   )
   .join("")}</select></div>`;
}
function applyFilter(list) {
  const group = list.filter(
    (p) =>
      scope === "all" ||
      typeOf(p) === scope ||
      (scope === "lab" && !!labs[p.id]) ||
      (["starred", "saved"].includes(scope) && state[scope].includes(p.id)),
  );
  const lastGithub = (p) =>
    publicPosts()
      .filter((q) => q.root === p.id || q.id === p.id)
      .map((q) => q.updated)
      .sort()
      .at(-1) || "";
  const latest = (p) =>
    [
      lastGithub(p),
      ...club.works
        .filter((w) => w.project === p.id || "p" + w.id === p.id)
        .map((w) => new Date(w.updated).toISOString()),
    ]
      .sort()
      .at(-1);
  if (sortMode === "popular")
    group.sort((a, b) => contributorCount(b) - contributorCount(a));
  if (sortMode === "recent")
    group.sort((a, b) => latest(b).localeCompare(latest(a)));
  if (sortMode === "title")
    group.sort((a, b) => projectName(a).localeCompare(projectName(b)));
  return group;
}
function star(p) {
  const set = state.starred.includes(p.id);
  return `<button aria-label="Star ${esc(projectName(p))}" title="Star on this device" class="star" data-act="star:${p.id}" aria-pressed="${set}">${set ? "★" : "☆"}</button>`;
}
function taskBoard(p) {
  const tasks = tasksFor(p),
    key = (k) => taskKey(p, k);
  return `<div class="taskBoard">${section("Project tasks", jump("project/" + p.id + "/agents", "Use an agent", "pill"))}
 <div id="taskProgress"></div><p class="muted">Progress stays in this browser. Publish an update when you’re ready to share.</p>
 ${tasks.map((task, k) => `<article class="workItem"><div class="taskText"><small>Task ${String(k + 1).padStart(2, "0")}</small><h3>${esc(task)}</h3></div><select data-task="${key(k)}" aria-label="Status of task ${k + 1}">${["To do", "In progress", "Done"].map((v) => `<option ${state.progress[key(k)] === v ? "selected" : ""}>${v}</option>`).join("")}</select><div class="actions">${action("task:" + p.id + ":" + k, "Write note")}${jump("project/" + p.id + "/agents/" + key(k), "Use AI", "pill")}</div></article>`).join("")}
 <div class="actions">${action("addTask:" + p.id, "＋ Add a personal task")}${action("plan:" + p.id, "Propose a team task")}</div></div>`;
}
function personalTask(p) {
  modal(
    "Add a personal task",
    '<form id="personal"><label class="field">Task<input name="task" maxlength="160" required></label><button class="pill solid">Add task</button></form>',
  );
  $("#personal").onsubmit = (e) => {
    e.preventDefault();
    const task = e.target.elements.task.value.trim();
    if (!task) return;
    (state.personal[p.id] ??= []).push(task);
    if (!state.saved.includes(p.id)) state.saved.push(p.id);
    save();
    dlg.close();
    render(false);
  };
}
function watch() {
  return `<div class="reading">${intro("Interactive demonstration", "Watch Collatz", "Pick a whole number. Halve it if it’s even. Otherwise multiply by three and add one. Can every starting value reach 1?")}
 <div class="box"><form id="watchForm"><label class="field">Starting value<input type="number" id="startN" value="27" required min="2" max="1000000"></label><button class="pill solid">Run</button></form>
 <div id="trace" aria-live="off"></div><input type="range" aria-label="Trajectory step" id="seek" min="0" value="0"><div class="actions">${action("play", "Play")}${action("nextTerm", "Next step")}${action("lastTerm", "Show full path")}</div></div>
 <p class="lead">This is a replay of one calculation. A finite test cannot prove the conjecture.</p><div class="actions">${go("project/collatz", "View project", "pill solid")}${go("project/collatz/tasks", "Take a task")}</div></div>`;
}
function runWatch() {
  let seq = [],
    i = 0,
    timer;
  const play = $("[data-act=play]"),
    slider = $("#seek");
  function pause() {
    clearInterval(timer);
    timer = null;
    play.textContent = i === seq.length - 1 ? "Replay" : "Play";
  }
  function paintTerm() {
    const end = i === seq.length - 1;
    if (end) pause();
    slider.value = i;
    $("#trace").innerHTML =
      `<strong>${count(seq[i])}</strong> <span>Step ${i} of ${seq.length - 1}</span>${plot(seq.slice(0, Math.max(i + 1, 2)).map(Math.log2), "Step vs. log₂(value)")}<p>${seq.slice(Math.max(0, i - 5), i + 1).join(" → ")}</p>`;
  }
  function start() {
    pause();
    seq = [+$("#startN").value];
    while (seq.at(-1) !== 1 && seq.length < 5001) {
      let n = seq.at(-1);
      seq.push(n % 2 ? 3 * n + 1 : n / 2);
    }
    i = 0;
    slider.max = seq.length - 1;
    paintTerm();
    play.textContent = "Play";
  }
  $("#watchForm").onsubmit = (e) => {
    e.preventDefault();
    start();
    play.click();
  };
  play.onclick = () => {
    if (timer) return pause();
    if (i === seq.length - 1) i = 0;
    play.textContent = "Pause";
    timer = setInterval(() => {
      i++;
      paintTerm();
    }, 120);
  };
  $("[data-act=nextTerm]").onclick = () => {
    pause();
    i = Math.min(seq.length - 1, i + 1);
    paintTerm();
  };
  $("[data-act=lastTerm]").onclick = () => {
    i = seq.length - 1;
    paintTerm();
  };
  slider.oninput = () => {
    i = +slider.value;
    pause();
    paintTerm();
  };
  start();
  return pause;
}
