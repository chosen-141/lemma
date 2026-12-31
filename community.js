function publish(d) {
  const { kind, f, root, parent, n, points, answer } = d;
  const body =
    "<!-- lemma-v1 " +
    JSON.stringify({ kind, f, root, parent, n, points, answer }) +
    " -->\n" +
    d.body +
    "\n\n---\n" +
    (root
      ? "Project: " +
        (root.startsWith("i")
          ? "#" + root.slice(1)
          : "https://chosen-141.github.io/lemma/#project/" + root) +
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
      "</p><ol><li>Continue to GitHub and sign in. This sends the text above to GitHub for review.</li><li>Keep the first line intact. Select <strong>Create</strong> to publish under your GitHub name.</li><li>Return here and select <strong>Refresh community</strong> in the footer to see your post.</li></ol></div>" +
      link(url, "Continue to GitHub"),
  );
}
function parsePost(issue) {
  if (issue.pull_request || !issue.title.startsWith("[Lemma] ") || !issue.user)
    return;
  const match = (issue.body || "").match(/^<!-- lemma-v1 (.+?) -->\r?\n/);
  if (!match) return;
  try {
    const { kind, f, root, parent, n, points, answer } = JSON.parse(match[1]);
    if (
      !Number.isInteger(f) ||
      !fields[f] ||
      ![
        "Approach",
        "Project",
        "Conjecture",
        "Grid",
        "Thread",
        "Entry",
        "Task",
        "Member",
        "Result",
      ].includes(kind)
    )
      return;
    if (
      !["Project", "Conjecture", "Thread"].includes(kind) &&
      !(
        typeof root === "string" &&
        (/^(?:i\d+|p[a-f0-9-]{36})$/.test(root) ||
          problems.some((p) => p.id === root))
      )
    )
      return;
    if (
      parent !== undefined &&
      (typeof parent !== "string" || !/^i\d+$/.test(parent))
    )
      return;
    if (kind === "Grid" && (!valid(n, points) || root !== "grid")) return;
    if (kind === "Entry") score(root, answer);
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
      root: ["Project", "Conjecture", "Thread"].includes(kind)
        ? undefined
        : root,
      parent,
      n,
      points,
      answer,
      comments: issue.comments || 0,
      closed: issue.state === "closed",
      updated: issue.updated_at || issue.created_at,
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
  if ($("#briefproject")) {
    const picker = $("#briefproject"),
      project = picker.value,
      key = $("#briefTask").value;
    if (!picker.disabled)
      picker.innerHTML = projectList()
        .map(
          (q) =>
            '<option value="' +
            q.id +
            '" ' +
            (q.id === project ? "selected" : "") +
            ">" +
            esc(projectName(q)) +
            "</option>",
        )
        .join("");
    if (find(picker.value)) bindBrief(key);
    else render(false);
  }
  // An issue refresh must not replace a quiz, simulator or focused notebook input.
  if ($(".projectHead:not(.compact)") && find(location.hash.split("/")[1]))
    return;
  if (
    document.activeElement?.matches(
      "#quickNote, [data-step-note], #bookQuery",
    ) ||
    $(".stepEntry[open]")
  )
    return;
  if ($("#ranking"))
    $("#ranking").innerHTML = ranks(location.hash.split("/")[1]);
  if ($("#results")) results();
  else if (
    !$("#lab") &&
    !$("#briefproject") &&
    [
      "discuss",
      "people",
      "results",
      "thread",
      "problem",
      "project",
      "field",
      "arena",
      "collective",
      "conjectures",
      "notebook",
    ].includes(page)
  ) {
    const focused = document.activeElement?.dataset?.act;
    const selected = document
      .querySelector(".sampler [aria-pressed=true]")
      ?.dataset.act.split(":");
    render(false);
    if (selected && document.querySelector(".sampler"))
      selectSample(selected[1], Number(selected[2]));

    if (focused)
      Array.from(main.querySelectorAll("[data-act]"))
        .find((b) => b.dataset.act === focused)
        ?.focus({ preventScroll: true });
  }
}
