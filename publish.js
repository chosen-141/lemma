// A small, escaped Markdown subset. Published code is always text.
function prose(s) {
  const inline = (line) =>
    esc(line)
      .replace(/\*\*([^*\n]+)\*\*/g, "<strong>$1</strong>")
      .replace(/`([^`\n]+)`/g, "<code>$1</code>");
  return s
    .split("```")
    .map((part, i) =>
      i % 2
        ? "<pre><code>" + esc(part.trim()) + "</code></pre>"
        : part
            .split(/\n\s*\n/)
            .map((t) => {
              const lines = t.trim().split("\n");
              if (lines.every((l) => l.startsWith("- ")))
                return (
                  "<ul>" +
                  lines
                    .map((l) => "<li>" + inline(l.slice(2)) + "</li>")
                    .join("") +
                  "</ul>"
                );
              const m = t.trim().match(/^#{1,3} (.+)$/);
              if (m) return "<h2>" + inline(m[1]) + "</h2>";
              if (t.startsWith("> "))
                return "<blockquote>" + inline(t.slice(2)) + "</blockquote>";
              return t.trim() ? "<p>" + inline(t) + "</p>" : "";
            })
            .join(""),
    )
    .join("");
}
function exportText(text, name) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([text], { type: "text/plain" }));
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
function sourceLink(w) {
  if (!w.url || !/^https:\/\//i.test(w.url)) return "";
  try {
    return link(w.url, "Source · " + new URL(w.url).hostname);
  } catch {
    return "";
  }
}
function articleBody(w) {
  return `<article class="manuscript"><h1>${esc(w.title || "Untitled")}</h1>
 ${w.summary ? `<p class="abstract">${esc(w.summary)}</p>` : ""}
 ${w.kind === "Code" && w.body ? `<pre><code>${esc(w.body)}</code></pre>` : prose(w.body || "")}</article>`;
}
function draftKey(owner) {
  return "lemma:writer:" + (owner || "guest");
}
function manuscripts(owner = club.me?.handle) {
  try {
    return JSON.parse(localStorage.getItem(draftKey(owner)) || "{}");
  } catch {
    return {};
  }
}
function writerDrafts() {
  const list = Object.entries(manuscripts()).sort(
    ([, a], [, b]) => (b.savedAt || 0) - (a.savedAt || 0),
  );
  return list.length
    ? '<section class="writerDrafts"><h2>Continue writing</h2>' +
        list
          .map(
            ([id, d]) =>
              `<div class="split"><div>${go("write/draft/" + id, d.title || "Untitled " + d.kind)}<small>${esc(d.kind)}${d.savedAt ? " · " + stamp(d.savedAt) : ""}</small></div><button data-discard="${esc(id)}">Discard</button></div>`,
          )
          .join("") +
        "</section>"
    : "";
}
const writeShell = () =>
  '<section class="stream writer" id="writer">' + loading() + "</section>";
async function openWriter(project = "", kind = "Article") {
  const node = $("#writer");
  if (!node || !loaded) return;
  if (mirror) {
    node.innerHTML = writeLink(
      idOK(project) ? project : "",
      "Continue to editor",
      formats.includes(kind) ? kind : "Article",
    );
    return;
  }
  if (!club.me && !offline) {
    node.innerHTML = empty(
      "Enable browser storage and reload to write on Lemma.",
    );
    return;
  }
  document.title = "Write · Lemma";
  const owner = club.me?.handle || "guest";
  let key = crypto.randomUUID(),
    item = {
      kind: formats.includes(kind) ? kind : "Article",
      project: find(project)?.id || "",
      field: find(project)?.f || 0,
    };
  const fieldHint = location.hash.split("/")[3];
  if (fieldHint === "question" && item.project && kind === "Discussion") {
    const p = find(item.project);
    item.title = ("A question about " + projectName(p)).slice(0, 140);
    item.body =
      "> " + p.question + "\n\n## What I tried\n\n\n\n## Where I need help\n\n";
  }
  if (kind === "Project" && /^[0-3]$/.test(fieldHint))
    item.field = Number(fieldHint);
  if (
    location.hash.split("/")[3] === "note" &&
    item.project &&
    kind === "Update"
  ) {
    item.title = projectName(find(project)) + " — progress update";
    item.body = state.notes?.[project] || "";
  }
  if (
    item.project &&
    Object.hasOwn(labs, project) &&
    kind === "Update" &&
    fieldHint?.startsWith("run=")
  ) {
    const spec = labs[project];
    try {
      const values = decodeRun(spec, fieldHint);
      check(
        values.every(
          (v, i) =>
            typeof v === "string" ||
            (v >= spec.inputs[i].min && v <= spec.inputs[i].max),
        ),
        "Invalid inputs.",
      );
      const [headline, detail] = spec.run(...values);
      const report = resultNote(find(project), spec, values, headline, detail);
      item.title = report.title;
      item.body = report.body + "## What I noticed\n\n";
      const runURL = experimentLink(project, values);
      if (runURL.length <= 600) item.url = runURL;
      else item.body += "\n" + runURL + "\n";
    } catch {
      toast("Couldn’t load this calculation. Please rerun the lab.");
    }
  }
  if (project === "draft") {
    const saved = manuscripts(owner)[kind];
    if (!idOK(kind) || !Object.hasOwn(manuscripts(owner), kind) || !saved) {
      node.innerHTML = empty("Draft unavailable.");
      return;
    }
    key = kind;
    item = saved;
  } else if (project === "edit") {
    try {
      item = (await request("?read=" + encodeURIComponent(kind))).item;
      if (item.author !== owner)
        throw Error("Only the author can edit this work.");
    } catch (err) {
      node.innerHTML = empty(err.message);
      return;
    }
  }
  if (!node.isConnected) return;
  node.innerHTML = `<div class="split">${back("library", "Library")}<span id="draftState" role="status">Draft on this device</span></div>
 <form id="compose"><div class="picker">
 <label>Format<select name="kind" ${item.id ? "disabled" : ""}>${formats.map((k) => `<option ${item.kind === k ? "selected" : ""}>${k}</option>`).join("")}</select></label>
 <label>Project<select name="project"><option value="">Independent work</option>${projectList()
   .sort((a, b) => projectName(a).localeCompare(projectName(b)))
   .map(
     (p) =>
       `<option value="${p.id}" ${item.project === p.id ? "selected" : ""}>${esc(projectName(p))}</option>`,
   )
   .join("")}</select></label>
 <label>Field<select name="field">${fields.map((f, i) => `<option value="${i}" ${+item.field === i ? "selected" : ""}>${f}</option>`).join("")}</select></label></div>
 <details id="writingRef" hidden><summary>Project question and source</summary><div></div></details>
 <textarea rows="1" class="paperTitle" aria-label="Title" required minlength="3" maxlength="140" name="title" placeholder="Title">${esc(item.title)}</textarea>
 <textarea name="summary" rows="2" maxlength="600" aria-label="Summary" placeholder="A short summary">${esc(item.summary)}</textarea>
 <div class="writeTools"><button type="button" id="articlePlan">Insert outline</button><button type="button" data-insert="heading">Heading</button><button type="button" data-insert="bold">Bold</button><button type="button" data-insert="list">List</button><button type="button" data-insert="quote">Quote</button><button type="button" data-insert="code">Code block</button><button type="button" id="preview">Preview</button></div>
 <textarea name="body" rows="14" maxlength="60000" aria-label="Manuscript">${esc(item.body)}</textarea><div id="paperPreview" hidden></div>
 <div class="split"><small id="words"></small><button type="button" id="downloadDraft">Download draft ↓</button></div>
 <label class="field">Source or repository URL<input type="url" name="url" placeholder="https://" maxlength="600" value="${esc(item.url)}"></label>
 <label class="field">Programming language<input name="language" maxlength="28" placeholder="Python, Julia…" value="${esc(item.language)}"></label>
 <label class="field">PDF · up to 5 MiB ${item.attachment ? " · leave blank to keep the current PDF" : ""}<input type="file" name="pdf" accept=".pdf,application/pdf"><small>Reselect attachments when reopening a draft.</small></label>
 <p class="warning" role="alert"></p>
 <div class="actions"><button class="pill solid">Review publication ${forward}</button>${jump("library", "Close draft", "textlink")}</div></form>${writerDrafts()}`;
  const form = $("#compose"),
    f = form.elements,
    preview = $("#paperPreview");
  function values() {
    const x = {
      op: "publish",
      kind: f.kind.value,
      project: f.kind.value === "Project" ? "" : f.project.value,
      field: Number(f.field.value),
      title: f.title.value,
      body: f.body.value,
      summary: f.summary.value,
      url: f.url.value,
      language: f.language.value,
    };
    if (item.id)
      Object.assign(x, {
        id: item.id,
        version: item.version,
        attachment: item.attachment,
      });
    return x;
  }
  function saveManuscript() {
    const drafts = manuscripts(owner);
    drafts[key] = { ...values(), savedAt: Date.now() };
    try {
      localStorage.setItem(draftKey(owner), JSON.stringify(drafts));
      if (location.hash !== "#write/draft/" + key)
        history.replaceState(null, "", "#write/draft/" + key);
      $("#draftState").textContent = "Saved on this device";
    } catch {
      $("#draftState").textContent = "Storage full · download a copy";
    }
  }
  function fitTitle() {
    if (!f.title.isConnected) return;
    f.title.style.height = "auto";
    f.title.style.height = f.title.scrollHeight + "px";
  }
  const titleSize = new ResizeObserver((entries) => {
    if (!form.isConnected) {
      titleSize.disconnect();
      return;
    }
    if (form.dataset.fit !== String(form.clientWidth)) {
      form.dataset.fit = String(form.clientWidth);
      fitTitle();
    }
  });
  titleSize.observe(form);
  document.fonts.ready.then(fitTitle);
  function update() {
    if (/[\n\r]/.test(f.title.value))
      f.title.value = f.title.value.replace(/[\n\r]+/g, " ");
    const data = values(),
      p = find(data.project),
      isPaper = data.kind === "Paper",
      code = data.kind === "Code";
    const ref = $("#writingRef");
    ref.hidden = !p;
    if (p && ref.dataset.project !== p.id) {
      ref.dataset.project = p.id;
      ref.querySelector("div").innerHTML =
        `<p>${esc(p.question)}</p>${p.url ? link(p.url, sourceName(p)) + '<button type="button" class="textlink">Insert reference</button>' : ""}`;
      if (p.url)
        ref.querySelector("button").onclick = () => {
          const text = "\n\n" + sourceName(p) + "\n" + p.url + "\n\n";
          if (f.body.value.length + text.length > 60000)
            return toast("Manuscript too long for another reference.");
          const end = f.body.selectionEnd || f.body.value.length;
          f.body.setRangeText(text, end, end, "end");
          if (!preview.hidden) $("#preview").click();
          f.body.focus();
          form.oninput();
        };
    }
    f.project.parentNode.hidden = data.kind === "Project";
    f.field.disabled = !!p;
    if (p) f.field.value = p.f;
    f.summary.placeholder = isPaper ? "Abstract · required" : "A short summary";
    f.summary.required = isPaper;
    f.pdf.parentNode.hidden = !isPaper;
    f.language.parentNode.hidden = !code;
    f.body.placeholder = {
      Code: "Paste your source code or link a repository below.",
      Paper: "Write your paper or add a PDF or source link below.",
      Article: "Start with the question that made you curious…",
      Discussion: "What would you like others to weigh in on?",
      Project:
        "Describe the question, why it matters and a first task for a collaborator.",
      Update: "What have you learned so far?",
    }[data.kind];
    $("#articlePlan").hidden = code;
    if ($("#writingRef button")) $("#writingRef button").hidden = code;
    f.body.classList.toggle("codeInput", code);
    node.querySelectorAll("[data-insert]").forEach((b) => (b.hidden = code));
    f.title.hidden = f.summary.hidden = !preview.hidden;
    if (!preview.hidden) preview.innerHTML = articleBody(data);
    else fitTitle();
    $("#words").textContent = code
      ? data.body.split("\n").length + " lines"
      : (data.body.match(/\S+/g) || []).length + " words";
  }
  update();
  if ((fieldHint === "note" || fieldHint?.startsWith("run=")) && item.body) {
    saveManuscript();
    if (manuscripts(owner)[key])
      history.replaceState(null, "", "#write/draft/" + key);
  }
  form.oninput = () => {
    update();
    saveManuscript();
  };
  f.body.onkeydown = (e) => {
    if (
      (e.ctrlKey || e.metaKey) &&
      !e.shiftKey &&
      e.key.toLowerCase() === "b" &&
      f.kind.value !== "Code"
    ) {
      e.preventDefault();
      document.querySelector('[data-insert="bold"]').click();
    }
  };
  $("#preview").onclick = (e) => {
    preview.hidden = !preview.hidden;
    f.body.hidden = !preview.hidden;
    e.currentTarget.textContent = preview.hidden ? "Preview" : "Edit";
    update();
  };
  node.querySelectorAll("[data-insert]").forEach(
    (b) =>
      (b.onclick = () => {
        let input = f.body,
          s = input.selectionStart,
          t = input.selectionEnd;
        const [open, close, placeholder] = {
          heading: ["\n\n## ", "\n\n", "Section"],
          bold: ["**", "**", "Text"],
          quote: ["\n\n> ", "\n\n", "Quotation"],
          list: ["\n\n- ", "\n\n", "Item"],
          code: ["\n\n```\n", "\n```\n\n", "Code"],
        }[b.dataset.insert];
        // When a block is added to an entire bold selection, keep its inline formatting inside the block.
        if (
          b.dataset.insert !== "bold" &&
          s >= 2 &&
          s < t &&
          input.value.slice(s - 2, s) === "**" &&
          input.value.slice(t, t + 2) === "**"
        ) {
          s -= 2;
          t += 2;
        }
        let val = input.value.slice(s, t) || placeholder;
        if (b.dataset.insert === "list") val = val.replace(/\n/g, "\n- ");
        if (
          input.value.length -
            (t - s) +
            open.length +
            val.length +
            close.length >
          input.maxLength
        )
          return toast("This would exceed the manuscript length limit.");
        input.setRangeText(open + val + close, s, t);
        preview.hidden = true;
        input.hidden = false;
        $("#preview").textContent = "Preview";
        input.focus();
        input.setSelectionRange(s + open.length, s + open.length + val.length);
        update();
        saveManuscript();
      }),
  );
  $("#articlePlan").onclick = () => {
    const sections = {
      Article: [
        "Question",
        "Background",
        "Example",
        "What to try next",
        "References",
      ],
      Paper: [
        "Introduction",
        "Methods",
        "Results",
        "Limitations",
        "References",
      ],
      Discussion: ["Question", "What I tried", "Where I need help"],
      Update: ["What changed", "Evidence", "Next step"],
      Project: [
        "Research question",
        "Why it matters",
        "First task",
        "Background reading",
      ],
    }[f.kind.value];
    if (!sections) return;
    const extra = sections.map((s) => "## " + s + "\n\n").join("\n");
    if (f.body.value.length + extra.length + 2 > 60000) {
      toast("The outline would exceed the length limit.");
      return;
    }
    f.body.value += (f.body.value ? "\n\n" : "") + extra;
    update();
    saveManuscript();
    if (!preview.hidden) $("#preview").click();
    f.body.focus();
    const pos = f.body.value.length - extra.length + sections[0].length + 5;
    f.body.setSelectionRange(pos, pos);
  };
  $("#downloadDraft").onclick = () => {
    const d = values();
    exportText(
      [d.title, d.summary, d.body, d.url].join("\n\n"),
      "lemma-draft.md",
    );
  };
  form.onsubmit = (e) => {
    e.preventDefault();
    if (!club.me) {
      toast(
        "Publishing is offline. Download your draft and retry when connected.",
      );
      return;
    }
    const d = values(),
      pdf = d.kind === "Paper" ? f.pdf.files[0] : null;
    saveManuscript();
    const error = form.querySelector('[role="alert"]');
    if (pdf?.size > 5242880) {
      error.textContent = "Choose a PDF up to 5 MiB.";
      return;
    }
    if (
      !d.body.trim() &&
      !(d.kind === "Paper" && (pdf || item.attachment || d.url)) &&
      !(d.kind === "Code" && d.url)
    ) {
      error.textContent = "Add your work before publishing.";
      return;
    }
    error.textContent = "";
    modal(
      "Publish publicly?",
      `<div class="review"><p>${esc(d.kind)} · @${esc(owner)} · ${esc(find(d.project) ? projectName(find(d.project)) : fields[d.field])}</p>${articleBody(d)}${sourceLink(d)}<p>${pdf ? "PDF · " + esc(pdf.name) : ""}</p></div>
 <p>This will be public, including earlier versions. Credit your sources and disclose AI assistance.</p>${club.guest ? "<p><strong>Keep this browser’s site data.</strong> Clearing it removes your ability to edit or delete this work.</p>" : ""}
 <p role="alert"></p><div class="actions"><button id="release" class="pill solid">${d.id ? "Publish new version" : "Publish now"}</button>${action("close", "Keep editing", "textlink")}</div>`,
    );
    $("#release").onclick = async (ev) => {
      const button = ev.currentTarget;
      button.disabled = true;
      button.textContent = "Publishing…";
      try {
        const out = await mutate(d, pdf);
        const drafts = manuscripts(owner);
        delete drafts[key];
        try {
          localStorage.setItem(draftKey(owner), JSON.stringify(drafts));
        } catch {}
        if (node.isConnected) {
          dlg.close();
          location.hash =
            d.kind === "Project" ? "project/p" + out.id : "read/" + out.id;
        }
      } catch (err) {
        if (button.isConnected) {
          button.disabled = false;
          button.textContent = "Try again";
          $("dialog [role=alert]").textContent = err.message;
        }
      }
    };
  };
}
document.addEventListener("click", (e) => {
  const b = e.target.closest("[data-discard]");
  if (b && confirm("Discard this manuscript from this device?")) {
    const all = manuscripts();
    delete all[b.dataset.discard];
    localStorage.setItem(draftKey(club.me?.handle), JSON.stringify(all));
    b.parentNode.remove();
    if (location.hash === "#write/draft/" + b.dataset.discard)
      location.hash = "write";
  }
});
function reader() {
  return (
    '<section class="stream reader" id="reader">' +
    empty("Opening publication…") +
    "</section>"
  );
}
async function readWork(id, v) {
  const node = $("#reader");
  try {
    if (!loaded) await loadLibrary();
    const guide = guides.find((g) => g.id === id);
    const {
      item: w,
      latest,
      comments,
    } = guide
      ? { item: guide, latest: 1, comments: [] }
      : await request(
          "?read=" +
            encodeURIComponent(id) +
            (Number(v) > 0 ? "&v=" + Number(v) : ""),
        );
    if (!node.isConnected) return;
    document.title = w.title + " · Lemma";
    const mine = club.me?.handle === w.author,
      p = find(w.project);
    const citation =
      "@" +
      w.author +
      ". " +
      w.title +
      ". Lemma, v" +
      w.version +
      ", " +
      (w.guide ? "" : stamp(w.updated) + ". ") +
      host +
      "/#read/" +
      w.id +
      "/" +
      w.version;
    node.innerHTML = `<div class="split">${back("library", "Library")}<div class="actions">${w.guide ? saveGuide(w) : markButton("star", w.id, "Star", "Starred") + markButton("save", w.id, "Save", "Saved")}<button id="citation">Cite</button></div></div>
 <div class="pubMeta">${w.guide ? "Lemma guide" : userLink(w.author) + " · " + esc(w.kind) + " · " + stamp(w.updated)}${p ? " · " + jump(projectRoute(p.id), projectName(p), "handle") : ""}${w.guide ? "" : " · v" + w.version}${w.kind === "Paper" ? " · Author submission, unreviewed" : ""}</div>
 ${articleBody(w)}
 <div class="actions">${sourceLink(w)}${w.attachment ? `<a class="pill" href="${api}?read=${w.id}&v=${w.version}&pdf=1">Download PDF ↓</a>` : ""}
 ${w.body ? '<button id="exportWork" class="textlink">Download ' + (w.kind === "Code" ? "code" : "Markdown") + " ↓</button>" : ""}
 ${w.guide && p ? go(projectRoute(p.id), "Read the project", "pill solid") : ""}
 ${latest > 1 ? `<select id="versions" aria-label="Version">${Array.from({ length: latest }, (_, i) => `<option value="${latest - i}" ${w.version === latest - i ? "selected" : ""}>Version ${latest - i}</option>`).join("")}</select>` : ""}
 ${mine && !guide && latest === w.version ? jump("write/edit/" + id, "Edit", "textlink") + '<button id="removeWork">Delete</button>' : ""}</div>
 ${
   w.guide
     ? writeLink(w.project, "Write a response", "Article", "route")
     : `<section class="responses"><h2>Replies</h2>${comments.map((c) => `<article>${userLink(c.author)} · ${stamp(c.created)}<p>${esc(c.body)}</p>${c.author === club.me?.handle ? `<button data-remove-reply="${c.id}">Remove</button>` : ""}</article>`).join("")}
 ${club.me ? '<form id="replyForm"><small>Public reply as @' + esc(club.me.handle) + (club.guest ? " · Keep this browser’s site data to remove your reply later." : "") + '</small><textarea maxlength="3000" required aria-label="Reply" placeholder="Write a public reply…"></textarea><button class="pill solid">Reply</button></form>' : mirror ? `<a class="pill" href="${host}/#read/${w.id}">Open on Lemma to reply</a>` : empty("Enable browser storage to reply.")}</section>`
 }`;
    $("#citation").onclick = () => {
      modal(
        "Cite this work",
        '<p id="citationText">' +
          esc(citation) +
          '</p><div class="actions">' +
          action("clip:citationText", "Copy citation") +
          '<button id="bib" class="pill">Download BibTeX</button></div>',
      );
      $("#bib").onclick = () => {
        const tex = (t) =>
          String(t).replace(
            /[\\{}%$&#_^~]/g,
            (c) =>
              ({
                "\\": "\\textbackslash{}",
                "^": "\\textasciicircum{}",
                "~": "\\textasciitilde{}",
              })[c] || "\\" + c,
          );
        const bib = [
          "@misc{lemma-" + w.id + "-v" + w.version + ",",
          "  author = {{" + tex(w.guide ? "Lemma" : w.author) + "}},",
          "  title = {{" + tex(w.title) + "}},",
          ...(w.updated
            ? ["  year = {" + new Date(w.updated).getUTCFullYear() + "},"]
            : []),
          "  note = {Lemma, version " + w.version + "},",
          "  url = {" + host + "/#read/" + w.id + "/" + w.version + "}",
          "}",
        ].join("\n");
        exportText(bib, "lemma-" + id + ".bib");
      };
    };
    if ($("#exportWork"))
      $("#exportWork").onclick = () =>
        exportText(
          w.kind === "Code"
            ? w.body
            : [w.title, w.summary, w.body, w.url].join("\n\n"),
          "lemma-" +
            id +
            "." +
            (w.kind === "Code"
              ? {
                  python: "py",
                  javascript: "js",
                  julia: "jl",
                  rust: "rs",
                  lean: "lean",
                  cpp: "cpp",
                }[w.language.toLowerCase()] || "txt"
              : "md"),
        );
    if ($("#versions"))
      $("#versions").onchange = (e) =>
        (location.hash = "read/" + id + "/" + e.target.value);
    if ($("#removeWork"))
      $("#removeWork").onclick = async () => {
        if (
          confirm(
            "Permanently delete this publication, all versions, files and replies?",
          )
        ) {
          try {
            await mutate({ op: "remove", id });
            location.hash = "library";
          } catch (err) {
            toast(err.message);
          }
        }
      };
    if ($("#replyForm"))
      $("#replyForm").onsubmit = async (e) => {
        e.preventDefault();
        const form = e.currentTarget,
          button = form.querySelector("button");
        button.disabled = true;
        try {
          await request("", {
            op: "reply",
            id,
            body: form.querySelector("textarea").value,
          });
          if (node.isConnected) {
            await readWork(id, v);
            $("#replyForm")?.scrollIntoView({ block: "nearest" });
            loadLibrary();
          }
        } catch (err) {
          toast(err.message);
        } finally {
          button.disabled = false;
        }
      };
    node.querySelectorAll("[data-remove-reply]").forEach(
      (b) =>
        (b.onclick = async () => {
          if (confirm("Remove this reply?")) {
            try {
              await request("", {
                op: "removeReply",
                id: b.dataset.removeReply,
              });
              b.parentNode.remove();
              loadLibrary();
            } catch (err) {
              toast(err.message);
            }
          }
        }),
    );
  } catch (err) {
    if (node.isConnected)
      node.innerHTML = back("library", "Library") + empty(err.message);
  }
}
