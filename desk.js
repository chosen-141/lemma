// The home selection survives navigation within the tab, without writing to the notebook.
let focusField = -1,
  featureIndex = 0,
  pickRound = 0;
function slideIcon(right) {
  return `<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${right ? "M3 12H21m-7-7 7 7-7 7" : "M21 12H3m7-7-7 7 7 7"}"/></svg>`;
}
function featurePanel() {
  const f = featureIndex - 1,
    first = f < 0;
  return `<a class="featureImage" href="#${first ? "credits" : fieldRoute(f)}">${first ? '<img src="images/horizon.webp?v=10" alt="City lights along the Gulf Coast seen from the International Space Station" fetchpriority="high">' : picture(f)}</a>
  <figcaption>${first ? '<a href="https://www.nasa.gov/image-article/u-s-gulf-coast-night/" rel="noopener" target="_blank">Gulf Coast at night · NASA ' + arrow + "</a>" : jump(fieldRoute(f), "Explore " + fields[f] + " →", "")}</figcaption>`;
}
function fieldStrip(key, selected) {
  return `<div class="fieldStrip" role="group" aria-label="Filter by field">${["All", ...fields].map((name, i) => `<button data-desk="${key}" data-value="${i - 1}" aria-pressed="${selected === i - 1}"><span>${name}</span><span>${["All", "Math", "CS", "AI / ML", "Astronomy"][i]}</span></button>`).join("")}</div>`;
}
function pickProjects() {
  const list = briefs.filter((p) => focusField < 0 || p.f === focusField);
  return gallery(
    Array.from(
      { length: 4 },
      (_, i) => list[(4 * pickRound + i) % list.length],
    ),
    "picks",
  );
}
function guideShelf() {
  return `<section class="essays">${section("Short reads", jump("library/Guide", "All guides →", "textlink"))}<div>${[
    "transit",
    "graph",
    "compute",
  ]
    .map((id) => {
      const w = guides.find((g) => g.project === id);
      return `<a href="#read/${w.id}"><small>${fields[w.field]} · ${readTime(w)}</small><h3>${esc(w.title)}</h3><p>${esc(w.summary)}</p></a>`;
    })
    .join("")}</div></section>`;
}
function researchHome() {
  const last = state.recent?.map(find).find((p) => p && engaged(p));
  return `<section class="front">
 <div class="welcome"><h1>Research in public.</h1>
 <p>Explore open questions in mathematics, computer science, AI and astronomy. Choose a project and share what you find.</p>
 <div class="actions">${jump("projects", "Browse projects", "pill solid")}${action("match", "Help me choose", "textlink")}</div></div>
 <div class="feature"><figure aria-live="polite">${featurePanel()}</figure>
 <div class="cycles"><button aria-label="Previous photograph" data-desk="photo" data-value="-1">${slideIcon(false)}</button><button aria-label="Next photograph" data-desk="photo" data-value="1">${slideIcon(true)}</button></div></div>
 </section>
 ${last ? `<div class="returnLine">${jump(projectRoute(last.id) + "/tasks", "Continue working on " + projectName(last) + " →", "textlink")}${jump("notebook", "Notebook", "textlink")}</div>` : ""}
 <section class="curated">${section("Selected projects", jump("projects", "View all projects →", "textlink"))}
 <div class="pickers">${fieldStrip("picks", focusField)}<button data-desk="more" class="morePicks" aria-label="Show a new selection" title="Show a new selection">New selection <span><svg width="17" height="17" viewBox="0 0 24 24" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" fill="none" stroke-width="1.6" aria-hidden="true"><path d="M20 11a8 8 0 1 0-2 6M20 5v6h-6"/></svg></span></button></div>
 <div id="chosen" aria-live="polite">${pickProjects()}</div></section>
 <section class="fieldIndex">${section("Browse by field")}<div class="worldFields">${disciplines.map(([slug, title], f) => `<a href="#field/${slug}">${title}<small>${projectList().filter((p) => p.f === f).length} projects</small></a>`).join("")}</div></section>
 ${guideShelf()}
 <section class="invitation"><div><h2>Have a question of your own?</h2><p>Describe the problem and the first thing a collaborator could try.</p></div>${writeLink("", "Propose a project", "Project", "pill")}</section>`;
}
function matchWords(text, query) {
  const simple = (s) =>
    s.normalize("NFKD").replace(/\p{M}/gu, "").toLowerCase();
  const hay = simple(text);
  return simple(query.trim())
    .split(/\s+/)
    .every((word) => hay.includes(word));
}
function savedButton(p) {
  const yes = state.saved.includes(p.id);
  return `<button class="saveMini" data-desk="bookmark" data-value="${esc(p.id)}" aria-pressed="${yes}" aria-label="Save ${esc(projectName(p))}" title="Save to notebook"><svg width="16" height="18" viewBox="0 0 20 22" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" fill="${yes ? "currentColor" : "none"}" aria-hidden="true"><path d="M4 3h12v16l-6-4-6 4z"/></svg><span>${yes ? "Saved" : "Save"}</span></button>`;
}
function shelfTools(p) {
  return `<div class="shelfTools"><button data-desk="preview" data-value="${esc(p.id)}" aria-label="Preview ${esc(projectName(p))}">Preview</button>${savedButton(p)}</div>`;
}
function previewProject(p) {
  modal(
    projectName(p),
    `<div class="peek"><small>${esc(fields[p.f])} · ${esc(typeOf(p))}</small>
 <p>${esc(p.question || p.context)}</p>
 <h4>First step</h4><p>${esc(p.start || tasksFor(p)[0])}</p>
 ${p.output ? `<h4>What to share</h4><p>${esc(p.output)}</p>` : ""}
 ${p.url ? link(p.url, sourceName(p)) : ""}
 <div class="actions">${jump(projectRoute(p.id), "View project", "pill solid")}${jump(projectRoute(p.id) + "/tasks", "Research plan", "textlink")}${savedButton(p)}</div></div>`,
  );
}
function qualityCheck(p) {
  return (
    p.tip ||
    {
      "m-square-peg":
        "Track the side length of the square as the curve approaches the original loop. If the length goes to zero, the four corners can converge to a single point.",
      "a-radius-valley":
        "Try shifting every bin edge by half a bin. Record which systems enter or leave the sample when you change the radius uncertainty cutoff.",
      "cs-roads":
        "Count a vertex reached from both ends only once. Check a pair of adjacent intersections and a pair in disconnected components before timing the searches.",
      "ai-tydi":
        "Check that the annotated span survives sentence splitting in both languages. Count missing spans separately from ranking errors.",
    }[p.id] ||
    [
      "State the assumptions behind each claim. Separate what you can prove from what you observed in a finite set of examples, and include a boundary case.",
      "Check the output against a simple reference on a small input. Use the same inputs for each method and say exactly what your measurements count.",
      "Keep a set of examples aside until you have chosen your settings. Report variation across runs and include a case where the method failed.",
      "Record the data release, units and selection cuts. Vary one cut at a time to see whether the signal survives, and report the uncertainty.",
    ][p.f]
  );
}
function stepEntry(p, k) {
  const key = taskKey(p, k),
    value = state.stepNotes?.[key] || "";
  return `<details class="stepEntry"><summary>${value ? "View step note" : "Add a step note"}</summary><textarea maxlength="12000" rows="3" data-step-note="${esc(key)}" aria-label="Private note for step ${k + 1}" placeholder="Keep a calculation, a link or a question here…">${esc(value)}</textarea><small role="status">Private to this browser</small></details>`;
}
function workingCopy(p) {
  return [
    "# " + projectName(p),
    p.question,
    p.url && sourceName(p) + "\n" + p.url,
    "## Plan",
    ...tasksFor(p).map((task, k) => {
      const key = taskKey(p, k);
      return (
        "### " +
        (k + 1) +
        ". " +
        (state.progress[key] || "To do") +
        "\n\n" +
        task +
        (state.stepNotes?.[key] ? "\n\n" + state.stepNotes[key] : "")
      );
    }),
    "## What to check",
    qualityCheck(p),
    "## Project note",
    state.notes?.[p.id],
  ]
    .filter(Boolean)
    .join("\n\n");
}
function engaged(p) {
  return !!(
    state.notes?.[p.id] ||
    state.personal[p.id]?.length ||
    tasksFor(p).some(
      (t, k) =>
        state.stepNotes?.[taskKey(p, k)] || state.progress[taskKey(p, k)],
    )
  );
}
let notebookMode = "all",
  bookTerm = "";
function deskProjects() {
  const ordered = [
    ...new Set([
      ...(state.recent || []),
      ...state.saved,
      ...state.starred,
      ...Object.keys(state.notes || {}),
      ...projectList()
        .filter(engaged)
        .map((p) => p.id),
    ]),
  ];
  return ordered
    .map(find)
    .filter(Boolean)
    .map((p) => {
      const tasks = tasksFor(p),
        { done, total } = taskStats(p),
        id = p.id;
      const lines = tasks.map((t, i) => [
        t,
        state.progress[taskKey(p, i)],
        state.stepNotes?.[taskKey(p, i)],
      ]);
      const next =
        lines.find((l) => l[1] === "In progress") ||
        lines.find((l) => l[1] !== "Done");
      const tags = ["all"];
      if (engaged(p)) tags.push("active");
      if (state.saved.includes(id)) tags.push("saved");
      if (state.starred.includes(id)) tags.push("starred");
      if (state.notes?.[id] || lines.some((l) => l[2])) tags.push("notes");
      if (state.recent?.includes(id)) tags.push("recent");
      return { p, id, lines, next, done, total, tags };
    });
}
function notebookRows() {
  const items = deskProjects().filter(
    ({ p, tags, lines }) =>
      tags.includes(notebookMode) &&
      matchWords(
        [
          projectName(p),
          fields[p.f],
          state.notes?.[p.id],
          ...lines.flat(),
        ].join(" "),
        bookTerm,
      ),
  );
  return (
    items
      .map(
        ({
          p,
          id,
          lines,
          next,
          done,
          total,
          tags,
        }) => `<article class="bookRow">
 <div class="split"><small>${esc(fields[p.f])}${tags.includes("starred") ? " · Starred" : ""}</small>${savedButton(p)}</div>
 <h3>${jump(projectRoute(id), projectName(p), "")}</h3>
 <a class="nextStep" href="#project/${id}/tasks"><progress max="${total}" value="${done}" aria-label="Steps complete"></progress>${done} of ${total} complete · ${next ? "Continue plan" : "Review plan"} →</a>
 ${next ? `<p>${esc(next[0])}</p>` : ""}
 ${lines
   .filter((l) => l[1])
   .map(([t, s]) => `<small class="record">${esc(s + " · " + t)}</small>`)
   .join("")}
 ${tags.includes("notes") ? `<details ${notebookMode === "notes" || bookTerm ? "open" : ""}><summary>Private notes</summary>${lines.map((l, i) => (l[2] ? `<small>Step ${i + 1}</small><p>${esc(l[2])}</p>` : "")).join("")}${state.notes?.[id] ? `<small>Project note</small><p>${esc(state.notes[id])}</p>` : ""}<button class="textlink" data-desk="download" data-value="${id}">Download plan and notes ↓</button></details>` : ""}</article>`,
      )
      .join("") ||
    empty(
      bookTerm
        ? "No projects or notes match that search."
        : {
            all: "Save a project or open a research plan to start your notebook.",
            active:
              "Change a step’s status or write a note to track your work here.",
            notes: "Write a note in a project’s research plan to see it here.",
            saved: "Use the bookmark on any project to save it here.",
            starred: "Star a project on its overview page to keep it here.",
            recent: "The last five projects you open will appear here.",
          }[notebookMode],
    )
  );
}
function myResearch() {
  return `<section class="myResearch"><div class="split"><h2>My projects</h2><input id="bookQuery" type="search" aria-label="Search projects and notes" placeholder="Search projects and notes" value="${esc(bookTerm)}"></div>
 <div class="fieldStrip" role="group" aria-label="Notebook filter">${Object.entries(
   {
     all: "All",
     active: "Started",
     saved: "Saved",
     starred: "Starred",
     notes: "With notes",
     recent: "Recent",
   },
 )
   .map(
     ([key, t]) =>
       `<button data-desk="book" data-value="${key}" aria-pressed="${notebookMode === key}">${t}</button>`,
   )
   .join("")}</div>
<div id="compareHost">${compareOptions()}</div> <div id="books" aria-live="polite">${notebookRows()}</div></section>`;
}
function readTime(w) {
  const count = (w.body || "").trim().split(/\s+/).length;
  return Math.max(1, Math.ceil(count / 210)) + " min read";
}
function saveGuide(w) {
  const saved = state.bookmarks?.includes(w.id) || false;
  return `<button data-desk="guide" data-value="${w.id}" aria-pressed="${saved}" class="guideSave">${saved ? "Saved" : "Save guide"}</button>`;
}
function questionStarter(p) {
  return `<a class="starter" href="${localHref("write/" + p.id + "/Discussion/question")}"><small>${esc(fields[p.f])} · ${esc(projectName(p))}</small><p>${esc(p.question)}</p><span>Draft a question →</span></a>`;
}
let discussionField = -1;
function forumFeed() {
  const list = club.works.filter(
    (w) =>
      ["Discussion", "Update"].includes(w.kind) &&
      (discussionField < 0 || w.field === discussionField),
  );
  const start =
    discussionField < 0
      ? briefs.slice(0, 4)
      : briefs.filter((p) => p.f === discussionField).slice(0, 4);
  return (
    loading() +
    cards(list, "No public conversations here yet.") +
    `<section class="starters"><h2>Start a conversation</h2><p>Pick a research question to open a private draft. Add the part you’re stuck on before sharing it.</p>${start.map(questionStarter).join("")}</section>`
  );
}
function bindDesk() {
  bindComparison();
  if ($("#bookQuery"))
    $("#bookQuery").oninput = (e) => {
      bookTerm = e.target.value;
      $("#books").innerHTML = notebookRows();
    };
  document.querySelectorAll("[data-step-note]").forEach((el) => {
    el.oninput = () => {
      (state.stepNotes ??= {})[el.dataset.stepNote] = el.value;
      el.previousElementSibling.textContent = el.value.trim()
        ? "View step note"
        : "Add a step note";
      el.nextElementSibling.textContent = save()
        ? "Saved in this browser"
        : "Storage full. Download your notes now.";
    };
  });
}
document.addEventListener("click", (e) => {
  const button = e.target.closest("[data-desk]");
  if (!button) return;
  const { desk, value } = button.dataset;
  function selectGroup() {
    button.parentElement
      .querySelectorAll("[aria-pressed]")
      .forEach((b) => b.setAttribute("aria-pressed", b === button));
  }
  switch (desk) {
    case "photo":
      featureIndex = (featureIndex + Number(value) + 5) % 5;
      $(".feature figure").innerHTML = featurePanel();
      reveal($(".featureImage"));
      break;
    case "more":
    case "picks":
      if (desk === "picks") {
        focusField = +value;
        pickRound = 0;
        selectGroup();
      } else pickRound++;
      $("#chosen").innerHTML = pickProjects();
      reveal($("#chosen"));
      break;
    case "preview":
      previewProject(find(value));
      break;
    case "bookmark": {
      const saved = state.saved.includes(value);
      state.saved = saved
        ? state.saved.filter((id) => id !== value)
        : [value, ...state.saved];
      save(saved ? "Bookmark removed" : "Saved to your notebook");
      document.querySelectorAll(".saveMini").forEach((el) => {
        if (el.dataset.value !== value) return;
        el.setAttribute("aria-pressed", !saved);
        el.querySelector("path").parentNode.setAttribute(
          "fill",
          saved ? "none" : "currentColor",
        );
        el.querySelector("span").textContent = saved ? "Save" : "Saved";
      });
      if (scope === "saved" && $("#results")) results();
      if ($("#compareHost")) {
        $("#compareHost").innerHTML = compareOptions();
        bindComparison();
      }
      if ($("#books") && notebookMode === "saved")
        $("#books").innerHTML = notebookRows();
      break;
    }
    case "book":
      notebookMode = value;
      selectGroup();
      $("#books").innerHTML = notebookRows();
      reveal($("#books"));
      break;
    case "guide": {
      const ids = (state.bookmarks ??= []);
      const saved = ids.includes(value);
      state.bookmarks = saved
        ? ids.filter((id) => id !== value)
        : [...ids, value];
      save(
        saved
          ? "Removed from saved guides"
          : "Saved to Library in this browser",
      );
      button.setAttribute("aria-pressed", !saved);
      button.textContent = saved ? "Save guide" : "Saved";
      if (page === "library" && location.hash === "#library/saved")
        filterLibrary("saved");
      break;
    }
    case "download":
      exportText(workingCopy(find(value)), value + "-notes.md");
      break;
    case "forum":
      discussionField = +value;
      selectGroup();
      $("#forumFeed").innerHTML = forumFeed();
      reveal($("#forumFeed"));
      break;
  }
});

// The comparison uses public project metadata only.
function compareOptions() {
  const list = state.saved.map(find).filter(Boolean);
  if (list.length < 2) return "";
  return `<details class="comparison"><summary>Compare saved projects</summary>
 <div class="duo">${[0, 1].map((i) => `<label>Project ${i + 1}<select aria-label="Project ${i + 1}">${list.map((p, k) => `<option value="${p.id}" ${i === k ? "selected" : ""}>${esc(projectName(p))}</option>`).join("")}</select></label>`).join("")}</div>
 <div class="compareBody" aria-live="polite"></div></details>`;
}
function bindComparison() {
  const root = $(".comparison");
  if (!root) return;
  const selects = [...root.querySelectorAll("select")];
  function show() {
    const pair = selects.map((s) => find(s.value));
    const table = root.querySelector(".compareBody");
    if (!pair.every(Boolean)) return;
    for (const select of selects)
      for (const option of select.options)
        option.disabled =
          option.value === selects.find((x) => x !== select).value;
    table.innerHTML = [
      ["Question", (p) => esc(p.question)],
      ["First step", (p) => esc(p.start)],
      ["What to share", (p) => esc(p.output || tasksFor(p)[2])],
      ["Source", (p) => (p.url ? link(p.url, sourceName(p)) : "")],
      [
        "Research plan",
        (p) => jump(projectRoute(p.id) + "/tasks", "Open plan", "textlink"),
      ],
    ]
      .map(
        ([name, fn]) =>
          `<div class="duo">${pair.map((p, i) => `<div><small>${name} · ${i + 1}</small><p>${fn(p)}</p></div>`).join("")}</div>`,
      )
      .join("");
  }
  root.onchange = show;
  show();
}
function fieldResources(f) {
  const suggestions = [
    [
      "How to test a conjecture",
      "Write down exactly which objects the claim covers. Try the smallest instance, then one that barely meets the assumptions. A single counterexample can settle a universal claim. A long list of successes still needs a proof.",
    ],
    [
      "How to compare algorithms",
      "Start with inputs small enough to trace by hand. Verify that both programs give the same answer before measuring speed. Keep the input generator and count the operation that dominates the running time.",
    ],
    [
      "How to read an evaluation",
      "Read a few examples before looking at the average score. Decide what counts as a correct answer, set aside a test split and compare two methods on the same questions. Keep the disagreements for inspection.",
    ],
    [
      "How to read a catalog",
      "Start with a single object. Look up the units, quality flags and uncertainties for its measurements. Check whether several rows describe the same object before you count the full sample.",
    ],
  ];
  const [title, body] = suggestions[f];
  return `<details class="fieldResources"><summary>${title}</summary><p>${body}</p><div>${guides
    .filter((g) => g.field === f)
    .map((g) => jump("read/" + g.id, g.title, "textlink"))
    .join("")}</div></details>`;
}
