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
  page = "",
  active = 0,
  query = "",
  posts = [],
  status = "Connecting to GitHub…",
  busy = false;
let state = {
  starred: [],
  progress: {},
  personal: {},
  saved: [],
  drafts: [],
  boards: {},
  ...read(),
};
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
const find = (id) =>
  problems.find((p) => p.id === id) ||
  libraryProjects().find((p) => p.id === id) ||
  posts.find(
    (p) =>
      !p.closed && p.id === id && ["Project", "Conjecture"].includes(p.kind),
  );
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
    {
      Thread: "Start a thread",
      Result: "Submit a result",
      Task: "Propose a task",
      Member: "Introduce yourself",
    }[d.kind] ||
      (d.kind === "Project"
        ? "Start a project"
        : d.kind === "Conjecture"
          ? "Propose a conjecture"
          : d.parent
            ? "Build on a note"
            : "Write a note"),
    '<form><label class="field">Title<input required maxlength="95" name="title" value="' +
      esc(d.title) +
      '"></label>' +
      (["Conjecture", "Project", "Thread"].includes(d.kind)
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
      (d.hint
        ? esc(d.hint)
        : d.kind === "Thread"
          ? "What would you like to discuss?"
          : d.kind === "Project"
            ? "What question are you investigating? Include a first task and a source."
            : d.kind === "Conjecture"
              ? "What do you think is true? Why?"
              : "What did you try? What happened?") +
      '<textarea required name="body" maxlength="1400" placeholder="' +
      esc(
        d.kind === "Project"
          ? "Explain why this question matters, what someone can try first and where to find the data or background reading."
          : examples[d.root]?.cue ||
              "Include a specific example. Link to sources and credit anyone who helped.",
      ) +
      '">' +
      esc(d.body) +
      '</textarea></label><small>Saving keeps this draft in your browser. You can share it later from your notebook.</small><div class="actions"><button class="pill solid">Save draft</button></div></form>',
  );
  const form = $("dialog form");
  const snapshot = () => JSON.stringify([...new FormData(form)]);
  const initial = snapshot();
  dlg.oncancel = (e) => {
    if (
      snapshot() !== initial &&
      !confirm("Discard the changes you haven’t saved?")
    )
      e.preventDefault();
  };
  dlg.onclose = () => {
    dlg.oncancel = null;
  };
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
    save("Saved in your notebook");
    if (page === "notebook") render();
    else location.hash = "notebook";
  };
}
let cleanPage;
function render(reset = true) {
  if (reset) $("#toast").classList.remove("on");
  cleanPage?.();
  cleanPage = null;
  const [route, id, part, preset] = location.hash.slice(1).split("/");
  page = route || "home";
  if (page === "projects" && ["labs", "guided"].includes(id)) {
    scope = id === "labs" ? "all" : "Guided project";
    query = "";
    active = 0;
    history.replaceState(null, "", "#projects");
  }
  if (page === "create") {
    history.replaceState(null, "", "#projects");
    page = "projects";
  }
  if (page === "new") {
    history.replaceState(null, "", "#conjectures");
    page = "conjectures";
  }

  closeTools();
  shell();
  main.dataset.page = page;
  const pages = {
    home: landing,
    credits,
    library: () => library(id),
    read: reader,
    author: () => authorPage(id),
    account,
    write: writeShell,
    agents: () => agents(),
    watch,
    results: () => resultsPage(),
    people: () => people(id),
    competitions,
    contest: () => contest(id),
    thread: () => thread(id),
    discuss: () => discuss(id),
    about,
    collective,
    conjectures,
    notebook,
    arena: () => arena(id),
    projects: explore,
    fields: directory,
    field: () => fieldView(id),
    project: () => projectPage(find(id), part),
    problem: () => projectPage(find(id), part),
    explore,
  };
  main.innerHTML = Object.hasOwn(pages, page)
    ? pages[page]()
    : empty("Page not found.") + jump("home", "Back home");
  document.title =
    "Lemma · " +
    (page === "home" ? "Open research" : $("h1")?.textContent || "Research");
  startPublic();
  connectDiscovery(id, part);
  bindDesk();
  alignProjectTabs();
  if ($("#watchForm")) cleanPage = runWatch();
  if ($("#briefproject")) bindBrief(part === "agents" ? preset : undefined);
  if ($("#replies")) replies(id);
  if ($("#attempt")) bindContest(id);

  if ($("#sort")) {
    $("#sort").onchange = (e) => {
      sortMode = e.target.value;
      results();
    };
    $("#scope").onchange = (e) => {
      scope = e.target.value;
      results();
    };
  }
  if ($(".rail")) cleanPage = interactiveGallery(bindRail());
  if ($("#lab")) bindLab(find(id), preset);
  if ($("#results")) {
    results();
    $(".search input").oninput = (e) => {
      query = e.target.value;
      results();
    };
  }
  if (page === "arena") paint();
  if (reset) {
    const spot = history.state?.gallery;
    const card =
      spot &&
      Array.from(main.querySelectorAll(".card")).find(
        (a) => a.hash === spot.hash,
      );
    if (card && $(".rail")) $(".rail").scrollLeft = spot.left;
    window.scrollTo(0, card ? spot.top : 0);
    (card || main).focus({ preventScroll: true });
    main.classList.remove("in");
    void main.offsetWidth;
    main.classList.toggle("returning", !!card);
    if (!moving) main.classList.add("in");
  }
  if (route === "new") editor();
  if (route === "create")
    editor({
      kind: "Project",
      f: Number.isInteger(+id) && fields[+id] ? +id : 0,
    });
}
const nav = $("#primary"),
  toolsButton = $("#toolToggle"),
  mobileButton = $(".mobile");
function toggleTools(button, name) {
  const active = nav.classList.contains(name);
  closeTools();
  if (active) return;
  nav.classList.add(name);
  button.setAttribute("aria-expanded", "true");
  if (name === "open") $("#primary .links a").focus({ preventScroll: true });
}
mobileButton.onclick = () => toggleTools(mobileButton, "open");
toolsButton.onclick = () => toggleTools(toolsButton, "expanded");
document.addEventListener("keydown", (e) => {
  if (e.key !== "Escape" || dlg.open) return;
  const mobile = nav.classList.contains("open");
  if (mobile || nav.classList.contains("expanded")) {
    closeTools();
    (mobile ? mobileButton : toolsButton).focus();
  }
});
document.addEventListener("click", (e) => {
  if (!e.target.closest("#toolToggle,.mobile")) closeTools();
});
document.addEventListener("focusin", (e) => {
  if (!e.target.closest("#primary,.mobile")) closeTools();
});
$("#sync").onclick = async () => {
  await Promise.all([sync(), loadLibrary()]);
  if (page === "library") filterLibrary(location.hash.split("/")[1]);
  toast(status);
};
document.addEventListener("click", async (e) => {
  if (e.target.closest("#matches a")) dlg.close();
  if (e.target.closest(".skip")) {
    e.preventDefault();
    main.focus();
    return;
  }
  const b = e.target.closest("[data-act]");
  if (!b) return;
  const [act, id, k] = b.dataset.act.split(":");
  const draft = state.drafts.find((d) => d.id === id),
    post = posts.find((p) => p.id === id);
  switch (act) {
    case "close":
      if (dlg.dispatchEvent(new Event("cancel", { cancelable: true })))
        dlg.close();
      break;
    case "motion": {
      state.still = !state.still;
      save(state.still ? "Animations reduced" : "Animations enabled");
      closeTools();
      setMotionPreference();
      shell();
      (matchMedia("(max-width:800px)").matches
        ? mobileButton
        : toolsButton
      ).focus();
      break;
    }
    case "mode":
      state.theme = state.theme === "dark" ? "light" : "dark";
      save();
      shell();
      (matchMedia("(max-width:800px)").matches
        ? mobileButton
        : toolsButton
      ).focus();
      break;
    case "lookup":
      palette();
      break;
    case "clip":
      copyContent(id);
      break;
    case "agent":
      agentMode = Object.keys(commands)[+id];
      $(".consoleBox").outerHTML = connections();
      break;
    case "agentNote": {
      const p = find($("#briefproject").value);
      editor({
        kind: "Approach",
        f: p.f,
        root: p.id,
        title: tasksFor(p)[$("#briefTask").selectedIndex].slice(0, 95),
        body: "AI assistance used.\n\n",
      });
      break;
    }
    case "newThread":
      editor({ kind: "Thread" });
      break;
    case "introduce":
    case "result":
    case "plan":
      openContribution(act, find(id));
      break;
    case "addTask":
      personalTask(find(id));
      break;
    case "star": {
      const active = !state.starred.includes(id);
      state.starred = active
        ? [id, ...state.starred]
        : state.starred.filter((x) => x !== id);
      save(active ? "Starred in your notebook" : "Removed from starred");
      b.setAttribute("aria-pressed", String(active));
      if (active) confirmMotion(b);
      b.textContent = active ? "★" : "☆";
      if ($("#results") && scope === "starred") results();
      break;
    }
    case "surprise":
      location.hash = projectRoute(
        collectionOrder[Math.floor(Math.random() * collectionOrder.length)],
      );
      break;
    case "sample":
      selectSample(id, +k);
      break;
    case "brief":
      exportText(markdownBrief(find(id)), "lemma-" + id + ".md");
      break;
    case "capture":
      if (labReport) editor(labReport);
      break;
    case "join": {
      const joined = !state.saved.includes(id);
      state.saved = joined
        ? [id, ...state.saved]
        : state.saved.filter((x) => x !== id);
      save(joined ? "Saved to your notebook" : "Removed from notebook");
      b.textContent = joined ? "Saved" : "Save project";
      b.setAttribute("aria-pressed", joined);

      $("#membership").textContent = joined
        ? "Saved on this device. Find it in Notebook."
        : "";
      break;
    }

    case "answer":
      explain(id, k);
      break;
    case "exampleNote":
      editor({
        kind: "Approach",
        root: id,
        f: find(id).f,
        title: examples[id].note,
      });
      break;
    case "match":
      matchProjects();
      break;
    case "reset":
      query = "";
      active = 0;
      scope = "all";
      sortMode = "featured";
      render(false);
      $(".search input").focus();
      break;
    case "filter":
      active = +id;
      document
        .querySelectorAll(".tabs button")
        .forEach((el, i) => el.setAttribute("aria-pressed", active === i));
      results();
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
        title: act === "task" ? (tasksFor(find(id))[k] || "").slice(0, 95) : "",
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
    case "hint":
      hint();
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
// Back should return a reader to the same card in the gallery.
history.scrollRestoration = "manual";
document.addEventListener("click", (e) => {
  if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey)
    return;
  const card = e.target.closest(".card");
  if (!card) return;
  history.replaceState(
    {
      gallery: {
        hash: card.hash,
        top: window.scrollY,
        left: $(".rail")?.scrollLeft || 0,
      },
    },
    "",
  );
});
document.addEventListener("change", (e) => {
  const key = e.target.dataset.task;
  if (!key) return;
  if (e.target.value === "To do") delete state.progress[key];
  else state.progress[key] = e.target.value;
  const id = location.hash.split("/")[1];
  updateProgress(find(id));
  if (!state.saved.includes(id)) state.saved.push(id);
  save("Progress saved in your notebook");
});
window.onhashchange = () => {
  dlg.close();
  navigateWithCover();
};
render();
libraryBoot();
sync();
