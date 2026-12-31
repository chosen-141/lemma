// Discovery, learning and notebook controls. Project IDs are stable across releases.
function contributorCount(p) {
  const users = club.works
    .filter((w) => w.project === p.id || "p" + w.id === p.id)
    .map((w) => w.author);
  return team(p).length + new Set(users).size;
}
const formatName = (p) => typeOf(p);
function viewControls() {
  return `<div class="viewControls"><div><span id="total" role="status"></span><button data-act="reset" id="clearFilters" hidden>Clear filters</button></div>
 <div class="layoutChoice" role="group" aria-label="Display projects">
 <button data-layout="cards" aria-label="Grid view" title="Grid view">${icon("fields")}</button>
 <button data-layout="list" title="List view" aria-label="List view"><svg width="18" height="18" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.7"><path d="M2 5h3m3 0h14M2 12h3m3 0h14M2 19h3m3 0h14"/></svg></button>
 </div></div>`;
}
function renderResultBar(list) {
  $("#total").textContent =
    list.length + (list.length === 1 ? " project" : " projects");
  $("#clearFilters").hidden =
    !query && !active && scope === "all" && sortMode === "featured";
  document.querySelectorAll("[data-layout]").forEach((el) => {
    el.setAttribute(
      "aria-pressed",
      el.dataset.layout === (state.layout || "list"),
    );
    el.onclick = () => {
      state.layout = el.dataset.layout;
      save();
      results();
      reveal($("#results"));
    };
  });
}
function matchProjects() {
  modal(
    "Find a project",
    `<div class="matcher"><p>Choose a field or the kind of work you’d like to try.</p>
 <label>Field<select id="matchField"><option value="">Any field</option>${fields.map((name, f) => `<option value="${f}" ${(page === "home" ? focusField === f : active === f + 1) ? "selected" : ""}>${name}</option>`).join("")}</select></label>
 <label>I want to<select id="matchMode"><option value="">Any approach</option><option value="Open problem">Explore an open problem</option><option value="Data study">Analyze public data</option><option value="Replication">Reproduce a result</option><option value="Guided project">Start with a guided project</option></select></label>
 <div id="matchPick" aria-live="polite"></div>
 <div class="matchFooter"><button id="shuffle" class="textlink">Try another suggestion</button><button type="button" class="textlink" id="allMatches">See all matches</button></div></div>`,
  );
  const f = $("#matchField"),
    mode = $("#matchMode");
  let step = 0;
  function choose() {
    const pool = projectList().filter(
      (p) => !p.kind && (!f.value || p.f === +f.value),
    );
    for (const option of mode.options)
      option.disabled =
        !!option.value && !pool.some((p) => typeOf(p) === option.value);
    if (mode.selectedOptions[0]?.disabled) mode.value = "";
    const items = pool.filter((p) => !mode.value || typeOf(p) === mode.value);
    $("#shuffle").hidden = items.length < 2;
    $("#allMatches").hidden = items.length === 0;
    $("#allMatches").textContent = "View matching projects →";
    $("#allMatches").onclick = () => {
      active = f.value === "" ? 0 : 1 + Number(f.value);
      query = "";
      sortMode = "featured";
      scope = mode.value || "all";
      dlg.close();
      if (page === "projects") render();
      else location.hash = "projects";
    };
    const p = items[step % items.length];
    $("#matchPick").innerHTML = p
      ? `<a href="${destination(p.id)}">${cover(p)}<div><small>${esc(fields[p.f])} · ${formatName(p)}</small><h3>${esc(projectName(p))}</h3></div></a><p>${esc(p.question)}</p><details><summary>How to start</summary><p>${esc(p.start)}</p>${p.url ? link(p.url, sourceName(p)) : ""}</details><div class="actions">${jump(projectRoute(p.id), "Open project", "pill solid")}${savedButton(p)}<small>${1 + (step % items.length)} of ${items.length}</small></div>`
      : `<p>No matching projects in that field yet. Try a guided project.</p><button id="instead" class="pill">See research plans</button>`;
    if ($("#instead"))
      $("#instead").onclick = () => {
        mode.value = "Guided project";
        step = 0;
        choose();
      };
    reveal($("#matchPick"));
  }
  f.onchange = mode.onchange = () => {
    step = 0;
    choose();
  };
  $("#shuffle").onclick = () => {
    step++;
    choose();
  };
  $("#matchPick").onclick = (e) => {
    if (e.target.closest("a")) dlg.close();
  };
  choose();
}
function rememberProject(p) {
  if (state.recent?.[0] === p.id) return;
  state.recent = [
    p.id,
    ...(state.recent || []).filter((k) => k !== p.id),
  ].slice(0, 5);
  save();
}
function taskStats(p) {
  const tasks = tasksFor(p);
  return {
    total: tasks.length,
    done: tasks.filter((_, i) => state.progress[taskKey(p, i)] === "Done")
      .length,
  };
}
function resumeBar(full = false) {
  const ids = full
    ? [
        ...new Set([
          ...Object.keys(state.notes || {}).filter((id) => state.notes[id]),
          ...(state.recent || []),
        ]),
      ]
    : state.recent?.slice(0, 1) || [];
  const projects = ids.map(find).filter(Boolean);
  if (!projects.length) return "";
  return `<section class="resumeBlock">${full ? section("Recent projects and notes") : ""}${projects
    .map((p) => {
      const { done, total } = taskStats(p),
        hasNote = !!state.notes?.[p.id];
      return `<a href="#project/${p.id}${hasNote || done ? "/tasks" : ""}">${cover(p)}<div><small>${full ? esc(fields[p.f]) : "Continue exploring"}</small><h3>${esc(projectName(p))}</h3></div><span>${hasNote ? "Private note · " : ""}${done} of ${total} tasks</span></a>`;
    })
    .join("")}</section>`;
}
function updateProgress(p) {
  if (!p || !$("#taskProgress")) return;
  const { done, total } = taskStats(p);
  const rows = Array.from(main.querySelectorAll(".workItem"));
  const values = rows.map((row) => row.querySelector("select").value);
  const active = values.includes("In progress")
    ? values.indexOf("In progress")
    : values.indexOf("To do");
  rows.forEach((row, i) => {
    row.classList.toggle("hasResult", values[i] === "Done");
    row.classList.toggle("currentStep", i === active);
  });
  $("#taskProgress progress").max = total;
  $("#taskProgress progress").value = done;
  $("#taskProgress span").textContent = done + " of " + total + " complete";
  const btn = $("#taskProgress button");
  btn.hidden = active < 0;
  btn.textContent = "Go to step " + (active + 1);
  $(".planCheck").classList.toggle("finished", done === total);
}
function readingLinks(p) {
  return `<div class="readingLinks">${link("https://scholar.google.com/scholar?q=" + encodeURIComponent(p.title), "Find related papers")}${link("https://arxiv.org/search/?searchtype=all&query=" + encodeURIComponent(p.title), "Search arXiv")}</div>`;
}
function conceptCheck(p) {
  const [, question, a, b] = insights[p.id];
  const answers =
    p.artIndex % 3 === 1 || p.artIndex % 5 === 0 ? [a, b] : [b, a];
  return `<aside class="check"><small>Quick check</small><h3>${esc(question)}</h3><div>${answers.map((v, i) => `<button class="pill" aria-pressed="false" data-guess="${v === a}">${esc(v)}</button>`).join("")}</div><p id="why" role="status">Choose an answer to see the explanation.</p></aside>`;
}
function projectActions(p) {
  const route = projectRoute(p.id);
  return `<section class="nextActions"><h2>Work on this project</h2><div>${[
    ["tasks", "Research plan", "Track your steps and keep notes."],
    [
      "discussion",
      "Ask a question",
      "Start a discussion or reply to a researcher.",
    ],
    [
      "publications",
      "Publish work",
      "Share an article, paper, code or progress update.",
    ],
  ]
    .map(
      ([part, h, t]) =>
        `<a href="#${route}/${part}">${icon(part === "tasks" ? "notebook" : part === "discussion" ? "discuss" : "write")}<h3>${h}</h3><p>${t}</p></a>`,
    )
    .join("")}</div></section>`;
}
function scratchpad(p) {
  return `<section class="scratch"><div class="split"><h2>Private note</h2><small id="noteStatus" role="status">Only in this browser</small></div>
 <textarea id="quickNote" aria-label="Private project note" rows="5" maxlength="20000" placeholder="What did you try? What changed? What would you test next?">${esc(state.notes?.[p.id])}</textarea>
 <div class="actions"><button class="pill" id="planNote">Insert research outline</button><button class="textlink" id="exportNote">Download note</button>${mirror ? '<button class="textlink" id="copyNote">Copy to clipboard</button>' : `<a class="textlink" id="toDraft" href="#write/${p.id}/Update/note">Open in editor</a>`}</div></section>`;
}
function connectDiscovery(id, part) {
  const p = find(id);
  if (!p || !["project", "problem"].includes(page)) return;
  updateProgress(p);
  const answers = main.querySelectorAll("[data-guess]");
  answers.forEach(
    (button) =>
      (button.onclick = () => {
        answers.forEach((b) => b.setAttribute("aria-pressed", b === button));
        $("#why").textContent =
          (button.dataset.guess === "true"
            ? "Correct. "
            : "The answer is " + insights[id][2] + ". ") + insights[id][4];
        reveal($("#why"));
      }),
  );
  const box = $("#quickNote");
  if (!box) return;
  const persist = () => {
    state.notes ??= {};
    state.notes[id] = box.value;
    $("#noteStatus").textContent = save()
      ? "Saved in this browser"
      : "Storage full. Download your note.";
    $("#exportNote").disabled = !box.value.trim();
    if ($("#toDraft")) $("#toDraft").hidden = !box.value.trim();
  };
  box.oninput = persist;
  if ($("#toDraft")) $("#toDraft").hidden = !box.value.trim();
  $("#exportNote").disabled = !box.value.trim();
  $("#exportNote").onclick = () =>
    exportText("# " + projectName(p) + "\n\n" + box.value, id + ".md");
  if ($("#copyNote"))
    $("#copyNote").onclick = async () => {
      try {
        await navigator.clipboard.writeText(box.value);
        toast("Note copied. Paste it into Write.");
      } catch {
        box.select();
        toast("Copy the selected text.");
      }
    };
  $("#planNote").onclick = () => {
    const tpl = `## Question\n${p.question}\n\n## First step\n${tasksFor(p)[0]}\n\n## Observations\n\n\n## Next steps\n`;
    if (box.value.length + tpl.length + 2 > box.maxLength) {
      toast("Not enough room for the outline.");
      return;
    }
    box.value += (box.value ? "\n\n" : "") + tpl;
    persist();
    box.focus();
    box.setSelectionRange(box.value.length, box.value.length);
  };
}
