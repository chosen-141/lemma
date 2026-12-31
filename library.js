// Public reads are also available to the GitHub Pages edition.
// Account operations stay on the publishing site's own origin.
const host = "https://lemma-open-research.nayakartik2008.chatgpt.site";
const mirror = location.hostname === "chosen-141.github.io";
const api = (mirror ? host : "") + "/api/community";
const formats = ["Article", "Paper", "Code", "Update", "Discussion", "Project"];
let club = { works: [], people: [], marks: [], me: null, signed: false },
  loaded = false,
  offline = false;
const libraryProjects = () =>
  club.works
    .filter((w) => w.kind === "Project")
    .map((w) => ({
      id: "p" + w.id,
      kind: "Project",
      f: w.field,
      topic: "Community · @" + w.author,
      title: w.title,
      question: w.summary || w.excerpt,
      context: w.excerpt,
      start: "Read the proposal and share a first observation.",
      url: host + "/#read/" + w.id,
      author: w.author,
    }));
const idOK = (s) => /^[a-z0-9_-]{1,70}$/.test(s || "");
const localHref = (hash) => (mirror ? host + "/" : "") + "#" + hash;
const stamp = (t) =>
  new Date(t).toLocaleDateString("en", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
const userLink = (h) => jump("author/" + h, "@" + h, "handle");
const marked = (kind, id) =>
  club.marks.some((m) => m.kind === kind && m.target === id);
const markButton = (kind, id, off, on) =>
  `<button class="pill mark" data-mark="${kind}" data-key="${esc(id)}" aria-pressed="${marked(kind, id)}">${esc(marked(kind, id) ? on : off)}</button>`;
const writeLink = (
  project = "",
  label = "Write",
  kind = "Article",
  css = "pill solid",
) =>
  `<a class="${css}" href="${esc(localHref("write/" + project + "/" + kind))}">${esc(label)} ${forward}</a>`;
const accountLink = (label = "Create account", css = "pill") =>
  `<a class="${css}" href="${localHref("account")}">${esc(label)}</a>`;
function identity() {
  const link = $("#identity");
  if (!link) return;
  link.href = localHref("account");
  link.textContent = club.me
    ? "@" + club.me.handle
    : club.signed
      ? "Set up profile"
      : "Sign in";
}
async function request(query = "", data, pdf) {
  const options = {
    credentials: mirror ? "omit" : "same-origin",
    signal: AbortSignal.timeout(30000),
  };
  if (data) {
    if (mirror) throw Error("Open the publishing site to continue.");
    const form = new FormData();
    form.set("data", JSON.stringify(data));
    if (pdf) form.set("pdf", pdf);
    Object.assign(options, {
      method: "POST",
      body: form,
      headers: { "X-Lemma": "1" },
    });
  }
  const res = await fetch(api + query, options);
  const payload = await res.json();
  if (!res.ok) throw Error(payload.error || "Please try again.");
  return payload;
}
let pending;
async function loadLibrary() {
  if (!pending)
    pending = request()
      .then((data) => {
        if (!Array.isArray(data.works)) throw Error();
        club = data;
        offline = false;
      })
      .catch(() => {
        offline = true;
      })
      .finally(() => {
        loaded = true;
        pending = null;
        identity();
      });
  return pending;
}
const loading = () =>
  !loaded
    ? empty("Loading publications…")
    : offline
      ? '<p class="warning">Couldn’t refresh the public library. <button data-retry>Retry</button> · <a href="' +
        host +
        '/#library">Open publishing site ↗</a></p>'
      : "";
const guides = [
  [
    "transit",
    "The dip that disappears",
    "Try measuring a planet by the light it blocks.",
    "A star dims for a moment. What could you actually infer from that single observation?\n\n## Start with area\nFor a central crossing of a uniformly bright star, the blocked fraction is the ratio of the two disk areas. A planet one tenth of the star’s radius hides one hundredth of its light. Shrink the planet by a factor of five and the depth falls by a factor of twenty-five.\n\n## Keep the noise fixed\nPin the large-planet result. Switch to the smaller planet, then inspect the samples near the centre of the dip. Record the expected depth and the range of variation outside the transit.\n\nA simulated dip tells you how a particular model behaves. In real data, ask whether it repeats and whether an eclipsing binary could explain it.",
  ],
  [
    "sums",
    "When two collections weigh the same",
    "A small experiment with a surprisingly strict constraint.",
    "Four weights admit sixteen subsets, counting the empty set. With weights 1, 2, 4 and 7, the reading 7 could come from a single weight or from the first three together.\n\n## One change\nReplace the 7 with an 8. The sums without the new weight range from 0 through 7. Including it shifts that entire interval to 8 through 15. The two intervals are disjoint.\n\n## A new question\nRepeat with six weights. If the intervals overlap, is a repeated reading inevitable? Consider what changes when the smaller weights leave gaps in the first interval.",
  ],
  [
    "sorting",
    "The order before the sort",
    "What does it cost to put a list back in order?",
    "Imagine moving left to right through a hand of cards. Each time you draw a new card, you slide it past the larger cards already in your hand.\n\n## Count what moves\nWrite down the list 3, 1, 2. The 1 moves past the 3, and then the 2 moves past the 3. Both swaps remove a pair that was out of order.\n\n## Watch the difference\nUse the workspace to compare a sorted list with its reverse. Count comparisons separately from swaps. Even when a card is already in place, the algorithm may still need to check its neighbour.",
  ],
  [
    "revision",
    "A second answer can cost a point",
    "How to see the mistakes hidden by a single accuracy score.",
    "Suppose a model initially gets 70 questions right out of 100. On a second pass it repairs 16 errors and spoils 9 correct answers. Its final score is 77.\n\n## Keep the pair together\nSaving only the first and final totals loses the distinction between fixing 7 answers with no regressions and changing 25 answers with a net gain of 7.\n\n## Try it\nPin a result, then change the number of spoiled answers. Keep the number of fixes steady. At what point would you prefer the first answer? Record your decision rule before trying another batch.",
  ],
].map(([project, title, summary, body]) => ({
  id: "guide-" + project,
  kind: "Guide",
  project,
  title,
  summary,
  body,
  author: "lemma",
  field: problems.find((p) => p.id === project).f,
  version: 1,
  guide: true,
}));
const publications = () => [...club.works, ...guides];
function cards(list, message = "No publications here yet.") {
  return (
    list
      .map(
        (
          w,
        ) => `<article class="publication"><div class="pubMeta">${w.guide ? "Lemma guide" : userLink(w.author) + " · " + stamp(w.updated)}${w.project ? " · " + jump("project/" + w.project, projectName(find(w.project) || { title: "Project" }), "") : ""}</div>
 <a class="pubHeadline" href="#read/${esc(w.id)}"><h2>${esc(w.title)}</h2><p>${esc(w.summary || w.excerpt || "")}</p></a>
 <div class="pubMeta">${esc(fields[w.field])} · ${esc(w.kind)}${w.guide ? "" : " · v" + w.version + " · " + w.stars + " stars · " + w.replies + " replies"}${w.attachment ? " · PDF" : ""}</div></article>`,
      )
      .join("") || (!loaded ? "" : empty(message))
  );
}
function navLine(entries, current, root) {
  return (
    '<div class="subNav">' +
    entries
      .map(
        ([id, t]) =>
          `<a href="#${root}/${id}" ${current === id ? 'aria-current="page"' : ""}>${esc(t)}</a>`,
      )
      .join("") +
    "</div>"
  );
}
function library(mode = "all") {
  return `<section class="stream"><div class="split"><h1>Library</h1>${writeLink()}</div><p class="lead">Read research in progress, from a first observation to a full paper.</p>
 ${navLine(
   [
     ["all", "Latest"],
     ["following", "Following"],
     ["saved", "Saved"],
     ["Article", "Articles"],
     ["Paper", "Papers"],
     ["Code", "Code"],
     ["Update", "Updates"],
     ["Discussion", "Discuss"],
     ["Guide", "Guides"],
   ],
   mode,
   "library",
 )}
 <div class="libSearch"><input type="search" placeholder="Search titles, projects and authors" aria-label="Search library" id="libQuery"><select id="libField" aria-label="Field"><option value="">All fields</option>${fields.map((f, i) => `<option value="${i}">${f}</option>`).join("")}</select></div>
 <div id="libraryList" aria-live="polite"></div></section>`;
}
function filterLibrary(mode = "all") {
  const term = $("#libQuery").value.trim().toLowerCase(),
    field = $("#libField").value;
  const list = publications().filter(
    (w) =>
      (field === "" || w.field === Number(field)) &&
      (mode === "all" ||
        mode === w.kind ||
        (mode === "saved" && marked("save", w.id)) ||
        (mode === "following" && marked("follow", w.author))) &&
      [
        w.title,
        w.summary,
        w.author,
        w.kind,
        w.excerpt,
        find(w.project)?.title,
        experiments[w.project]?.title,
      ]
        .join(" ")
        .toLowerCase()
        .includes(term),
  );
  $("#libraryList").innerHTML =
    loading() +
    (["following", "saved"].includes(mode) && !club.me
      ? accountLink("Sign in to use this feed")
      : cards(
          list,
          mode === "following"
            ? "Follow a researcher from their profile to see their work here."
            : mode === "saved"
              ? "Save a publication to revisit it here."
              : "No matching publications.",
        ));
}
function projectWorks(p, discussionOnly = false) {
  const list = publications().filter(
    (w) =>
      w.project === p.id &&
      (!discussionOnly || w.kind === "Discussion" || w.kind === "Update"),
  );
  return `<section class="projectWorks"><div class="split"><h2>${discussionOnly ? "Project discussion" : "Publications"}</h2><div class="actions">${discussionOnly ? writeLink(p.id, "Start discussion", "Discussion") : writeLink(p.id, "Write an article") + writeLink(p.id, "Paper", "Paper", "textlink") + writeLink(p.id, "Code", "Code", "textlink") + writeLink(p.id, "Update", "Update", "textlink")}</div></div>${loading()}${cards(list, discussionOnly ? "Start with a question about this project." : "No work published here yet. Share a first observation or an experiment.")}</section>`;
}
function contributors(p) {
  const users = club.people.filter(
    (u) =>
      !p ||
      club.works.some(
        (w) =>
          w.author === u.handle && (w.project === p.id || "p" + w.id === p.id),
      ),
  );
  return `<section class="profiles">${loading()}${users.map((u) => `<div class="profileRow"><div>${userLink(u.handle)}<p>${esc(u.bio)}</p></div>${club.me?.handle === u.handle ? accountLink("Edit") : markButton("follow", u.handle, "Follow", "Following")}</div>`).join("")}${!p && !users.length ? accountLink("Create a Lemma profile") : ""}</section>`;
}
function authorPage(h) {
  const person = club.people.find((u) => u.handle === h),
    works = club.works.filter((w) => w.author === h);
  return `<section class="stream">${back("people", "People")}${loading()}<div class="split"><h1>@${esc(h)}</h1>${person ? (h === club.me?.handle ? accountLink("Edit profile") : markButton("follow", h, "Follow", "Following")) : ""}</div><p class="lead">${esc(person?.bio || "")}</p><p class="pubMeta">${works.length} publications · ${person?.followers || 0} followers</p>${cards(works)}</section>`;
}
function account() {
  if (!loaded || offline) return loading();
  if (mirror)
    return intro(
      "Account",
      "Your research profile",
      "Open the publishing site to sign in and manage your work.",
      accountLink("Continue"),
    );
  const user = club.me;
  if (!club.signed)
    return `<section class="stream narrow"><h1>Join Lemma</h1><p class="lead">Choose a public handle, publish your work and follow other researchers. Your sign-in email stays private.</p><div class="actions"><a class="pill solid" href="/signin-with-chatgpt?return_to=${encodeURIComponent("/?resume=account")}" target="_top">Continue with ChatGPT ${forward}</a></div></section>`;
  return `<section class="stream narrow"><div class="split"><h1>${user ? "Your profile" : "Create your profile"}</h1><a class="textlink" target="_top" href="/signout-with-chatgpt?return_to=%2F">Sign out</a></div>
 <form id="profileForm"><label class="field">Public handle<input required name="handle" pattern="[a-z][a-z0-9_]{2,25}" placeholder="your_name" maxlength="26" value="${esc(user?.handle)}" ${user ? "readonly" : ""}></label><small>Permanent. Use 3–26 lowercase letters, digits or underscores, starting with a letter.</small><label class="field">Public bio<textarea name="bio" maxlength="300" placeholder="What are you working on?">${esc(user?.bio)}</textarea></label>
 <div class="actions"><button class="pill solid">${user ? "Save changes" : "Create profile"}</button>${user ? jump("author/" + user.handle, "View profile", "textlink") : ""}</div><p role="alert"></p></form>${user ? writeLink("", "Write a publication", "Article", "route") : ""}</section>`;
}
async function mutate(data, pdf) {
  const reply = await request("", data, pdf);
  await loadLibrary();
  return reply;
}
function startPublic() {
  const [route, id, part] = location.hash.slice(1).split("/");
  identity();
  if ($("#libQuery")) {
    $("#libQuery").oninput = $("#libField").onchange = () => filterLibrary(id);
    filterLibrary(id);
  }
  if (route === "read") readWork(id, part);
  if (route === "write") openWriter(id, part);
  if ($("#profileForm"))
    $("#profileForm").onsubmit = async (e) => {
      e.preventDefault();
      const form = e.currentTarget,
        button = form.querySelector("button");
      button.disabled = true;
      try {
        const out = await mutate({
          op: "profile",
          ...Object.fromEntries(new FormData(form)),
        });
        const dest = sessionStorage.getItem("lemma:return");
        sessionStorage.removeItem("lemma:return");
        location.hash = dest?.startsWith("write/")
          ? dest
          : "author/" + out.handle;
      } catch (err) {
        form.querySelector('[role="alert"]').textContent = err.message;
      } finally {
        button.disabled = false;
      }
    };
}
document.addEventListener("click", async (e) => {
  const b = e.target.closest("[data-mark],[data-retry]");
  if (!b) return;
  b.disabled = true;
  try {
    if (b.hasAttribute("data-retry")) {
      await loadLibrary();
      render(false);
      return;
    }
    if (!club.me) {
      location.href = localHref("account");
      return;
    }
    const { mark: kind, key: id } = b.dataset;
    await mutate({ op: "mark", id, kind, on: !marked(kind, id) });
    if (b.isConnected) {
      b.setAttribute("aria-pressed", marked(kind, id));
      b.textContent = {
        save: ["Save", "Saved"],
        star: ["Star", "Starred"],
        follow: ["Follow", "Following"],
      }[kind][Number(marked(kind, id))];
      if (page === "author") render(false);
    }
  } catch (err) {
    toast(err.message);
  } finally {
    b.disabled = false;
  }
});
function libraryBoot() {
  loadLibrary().then(() => {
    if (page === "account" && club.me) {
      const dest = sessionStorage.getItem("lemma:return");
      if (dest?.startsWith("write/")) {
        sessionStorage.removeItem("lemma:return");
        location.hash = dest;
        return;
      }
    }
    if ($("#libQuery")) filterLibrary(location.hash.split("/")[1]);
    else if ($("#results")) results();
    else if (
      ["account", "author", "people", "discuss", "field"].includes(page) ||
      (page === "project" &&
        (!find(location.hash.split("/")[1]) ||
          ["publications", "team", "discussion"].includes(
            location.hash.split("/")[2],
          ) ||
          !$(".projectHead")))
    )
      render(false);
    else if (page === "write" && !$("#compose")) startPublic();
  });
}
