// Public reads are also available to the GitHub Pages edition.
// Publishing and edit keys stay on the publishing site's own origin.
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
const accountLink = (label = "Your byline", css = "pill") =>
  `<a class="${css}" href="${localHref("account")}">${esc(label)}</a>`;
// Only this key's digest is stored by the service. Never put the key in a URL,
// publication, notebook export, GitHub request or browser log.
function browserKey() {
  if (mirror || location.protocol === "file:") return "";
  try {
    const name = "lemma:edit:v1";
    let value = localStorage.getItem(name);
    if (!value) {
      value = Array.from(crypto.getRandomValues(new Uint8Array(32)), (n) =>
        n.toString(16).padStart(2, "0"),
      ).join("");
      localStorage.setItem(name, value);
    }
    return value;
  } catch {
    return "";
  }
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
  if (!mirror) {
    const key = browserKey();
    if (key) options.headers = { ...options.headers, "X-Lemma-Edit": key };
    if (data && !key && !club.signed)
      throw Error("Enable browser storage to publish or reply.");
    options.redirect = "error";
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
    "Measuring a transit’s depth",
    "Try measuring a planet by the light it blocks.",
    "A star dims for a moment. What could you actually infer from that single observation?\n\n## Start with area\nFor a central crossing of a uniformly bright star, the blocked fraction is the ratio of the two disk areas. A planet one tenth of the star’s radius hides one hundredth of its light. Shrink the planet by a factor of five and the depth falls by a factor of twenty-five.\n\n## Keep the noise fixed\nCompare both depths against the same noise level. Would you spot the smaller planet in a single transit? Record the expected depth and the range of variation outside the transit.\n\nA simulated dip tells you how a particular model behaves. In real data, ask whether it repeats and whether an eclipsing binary could explain it.",
  ],
  [
    "sums",
    "Finding collisions in subset sums",
    "A small experiment with a surprisingly strict constraint.",
    "Four weights admit sixteen subsets, counting the empty set. With weights 1, 2, 4 and 7, the reading 7 could come from a single weight or from the first three together.\n\n## One change\nReplace the 7 with an 8. The sums without the new weight range from 0 through 7. Including it shifts that entire interval to 8 through 15. The two intervals are disjoint.\n\n## A new question\nRepeat with six weights. If the intervals overlap, is a repeated reading inevitable? Consider what changes when the smaller weights leave gaps in the first interval.",
  ],
  [
    "sorting",
    "How input order affects sorting cost",
    "What does it cost to put a list back in order?",
    "Imagine moving left to right through a hand of cards. Each time you draw a new card, you slide it past the larger cards already in your hand.\n\n## Count what moves\nWrite down the list 3, 1, 2. The 1 moves past the 3, and then the 2 moves past the 3. Both swaps remove a pair that was out of order.\n\n## Watch the difference\nUse the workspace to compare a sorted list with its reverse. Count comparisons separately from swaps. Even when a card is already in place, the algorithm may still need to check its neighbour.",
  ],
  [
    "revision",
    "Measuring the gains and losses from self-correction",
    "How to see the mistakes hidden by a single accuracy score.",
    "Suppose a model initially gets 70 questions right out of 100. On a second pass it repairs 16 errors and spoils 9 correct answers. Its final score is 77.\n\n## Keep the pair together\nSaving only the first and final totals loses the distinction between fixing 7 answers with no regressions and changing 25 answers with a net gain of 7.\n\n## Try it\nStart with the figures above and vary the number of spoiled answers. Keep the number of fixes steady. At what point would you prefer the first answer? Record your decision rule before trying another batch.",
  ],
  [
    "collatz",
    "Comparing Collatz trajectories",
    "Why two neighboring numbers can take very different routes to 1.",
    "Start at 6. Halving gives 3. The odd step produces 10, followed by 5, 16, 8, 4, 2 and 1. That takes eight steps.\n\n## Look for a meeting point\nStart a second trajectory at 10. Once two sequences visit the same number, their remaining terms coincide because the rule fixes the next step.\n\n## Test a larger pair\nCompare 26 and 27. Record the largest value and total steps separately. A long search can reveal striking behavior, but it cannot prove what happens for every positive integer.",
  ],
  [
    "union",
    "Testing union-closed families",
    "Count membership frequencies in the smallest examples.",
    "Begin with the sets {a} and {b}. Their union {a,b} must also appear. Both letters now belong to two of the three sets.\n\n## Add the empty set\nTaking a union with the empty set leaves the other set unchanged. The family is still closed under unions, but each frequency falls to two out of four.\n\n## Try it\nAdd a third singleton and close the family again. Record the most frequent letter and its share of all the sets.",
  ],
  [
    "matrix",
    "Counting multiplications in Strassen’s algorithm",
    "Trace how one saved multiplication changes a recursive calculation.",
    "Computing each entry of a two-by-two matrix product directly requires two multiplications. Four entries therefore need eight. Strassen’s formulas use seven products along with extra additions.\n\n## Split into blocks\nAt two levels, direct recursion gives 8 × 8 = 64 scalar products. Strassen’s approach gives 7 × 7 = 49.\n\n## Interpret the result\nRepeat the calculation for an eight-by-eight matrix. These counts exclude memory traffic, additions and overhead. To measure actual performance, benchmark an implementation.",
  ],
  [
    "graph",
    "Graph isomorphism beyond degree counts",
    "Find an invariant that distinguishes a cycle from two triangles.",
    "Picture six vertices on a single ring. Now split them into two groups of three and connect each group as a triangle. Every vertex still has two neighbors.\n\n## Try a walk\nFrom a single vertex in the ring, you can walk to all five others. In the pair of triangles, you can reach only two. No renaming can change that fact.\n\n## Test an invariant\nCompare the connected components and vertex degrees of both graphs. Matching one statistic alone does not establish isomorphism.",
  ],
  [
    "length",
    "Testing length generalization",
    "Separate longer inputs from other changes in difficulty.",
    "Suppose a counting model scores 95 out of 100 on short strings and 63 out of 100 on long ones. The gap is 32 percentage points.\n\n## Design a control\nTry extending each short string with zeros. Its length increases while the correct number of ones stays fixed. Compare that with adding random digits.\n\n## Report the difference\nRecord accuracy by length and by target count. This helps distinguish sensitivity to length from unfamiliar output values.",
  ],
  [
    "compute",
    "Allocating an inference budget",
    "Compare selective review with equal token allocations.",
    "With 50,000 tokens and 100 questions, spending 300 tokens on each first answer leaves 20,000 tokens.\n\n## Divide the remainder\nReview everything and each question gets 200 more tokens. Review only ten answers and each selected question gets 2,000.\n\n## Check the selection rule\nBefore seeing the answer key, specify how the ten questions are chosen. Compare final accuracy at equal total cost and report how often the selector found an actual error.",
  ],
  [
    "timing",
    "Forecasting the next exoplanet transit",
    "Follow the accumulation of orbital period uncertainty.",
    "Suppose a planet’s period is uncertain by 12 seconds. A single period estimate is reused for the entire forecast.\n\n## Propagate a period error\nIf that estimate is 12 seconds too long, the tenth predicted transit is 120 seconds late. The hundredth is 1,200 seconds late, or 20 minutes.\n\n## Plan an observation\nIn real data, include the uncertainty of the starting epoch, its covariance with the period and possible timing variations. Record the time standard you used.",
  ],
  [
    "orbits",
    "Estimating orbital size from a period",
    "Use Kepler’s third law to compare two planetary systems.",
    "For a planet much lighter than its host, the cube of its orbital semimajor axis is proportional to stellar mass times the square of its period.\n\n## Hold the period fixed\nIncrease stellar mass by a factor of eight. Taking the cube root gives an orbit twice as large.\n\n## Compare planets around one star\nFor two planets orbiting the same star, the stellar mass cancels in the ratio. Try a period ratio of eight and predict the ratio of orbital sizes using the relation above.",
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
        ) => `<article class="publication">${w.guide ? `<a class="guidePic" tabindex="-1" aria-hidden="true" href="#read/${w.id}">${cover(find(w.project))}</a>` : ""}<div class="pubMeta">${w.guide ? "Lemma guide" : userLink(w.author) + " · " + stamp(w.updated)}${w.project ? " · " + jump("project/" + w.project, projectName(find(w.project) || { title: "Project" }), "") : ""}</div>
 <a class="pubHeadline" href="#read/${esc(w.id)}"><h2>${esc(w.title)}</h2><p>${esc(w.summary || w.excerpt || "")}</p></a>
 <div class="pubMeta">${esc(fields[w.field])} · ${esc(w.kind)}${w.guide ? " · " + readTime(w) + saveGuide(w) : " · v" + w.version + " · " + w.stars + " stars · " + w.replies + " replies"}${w.attachment ? " · PDF" : ""}</div></article>`,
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
        (mode === "saved" &&
          (w.guide ? state.bookmarks?.includes(w.id) : marked("save", w.id))) ||
        (mode === "following" && marked("follow", w.author))) &&
      matchWords(
        [
          w.title,
          w.summary,
          w.author,
          w.kind,
          w.excerpt,
          find(w.project)?.title,
          experiments[w.project]?.title,
        ].join(" "),
        term,
      ),
  );
  $("#libraryList").innerHTML =
    loading() +
    (mode === "saved" && !club.me
      ? cards(list, "Save a guide to find it here.") +
        (mirror
          ? `<a class="pill" href="${host}/#library/saved">View publications saved on Lemma</a>`
          : "")
      : mode === "following" && !club.me
        ? mirror
          ? `<a class="pill" href="${host}/#library/${mode}">Open your feed on Lemma</a>`
          : empty("Enable browser storage to use this feed.")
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
  return `<section class="projectWorks"><div class="split"><h2>${discussionOnly ? "Project discussion" : "Publications"}</h2><div class="actions">${discussionOnly ? writeLink(p.id, "Start discussion", "Discussion") : writeLink(p.id, "Write an article") + writeLink(p.id, "Paper", "Paper", "textlink") + writeLink(p.id, "Code", "Code", "textlink") + writeLink(p.id, "Update", "Update", "textlink")}</div></div>${loading()}${cards(list, discussionOnly ? "What have you tried? Ask the first question or describe a surprising result." : "No work published here yet. Share your first finding.")}</section>`;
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
  return `<section class="profiles">${loading()}${users.map((u) => `<div class="profileRow"><div>${userLink(u.handle)}<p>${esc(u.bio)}</p></div>${club.me?.handle === u.handle ? accountLink("Edit") : markButton("follow", u.handle, "Follow", "Following")}</div>`).join("")}</section>`;
}
function authorPage(h) {
  const person =
      club.people.find((u) => u.handle === h) ||
      (club.me?.handle === h ? club.me : null),
    works = club.works.filter((w) => w.author === h);
  return `<section class="stream">${back("people", "People")}${loading()}<div class="split"><h1>@${esc(h)}</h1>${person ? (h === club.me?.handle ? accountLink("Edit profile") : markButton("follow", h, "Follow", "Following")) : ""}</div><p class="lead">${esc(person?.bio || "")}</p><p class="pubMeta">${works.length} publications · ${person?.followers || 0} followers</p>${cards(works)}</section>`;
}
function account() {
  if (!loaded || offline) return loading();
  if (mirror) return accountLink("Open your byline on Lemma");
  const user = club.me;
  if (!user)
    return empty("Enable browser storage to manage your contributions.");
  return `<section class="stream narrow"><h1>Your byline</h1><p class="lead">@${esc(user.handle)}</p>
 <p>${club.guest ? "This browser holds the key to edit your posts. Clearing site data or changing browsers removes your access." : "This is your existing Lemma byline."}</p>
 <form id="profileForm"><input type="hidden" name="handle" value="${esc(user.handle)}"><label class="field">Public bio (optional)<textarea name="bio" maxlength="300">${esc(user.bio)}</textarea></label>
 <div class="actions"><button class="pill solid">Save bio</button>${jump("author/" + user.handle, "View contributions", "textlink")}</div><p role="alert"></p></form></section>`;
}
async function mutate(data, pdf) {
  const reply = await request("", data, pdf);
  await loadLibrary();
  return reply;
}
function startPublic() {
  const [route, id, part] = location.hash.slice(1).split("/");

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
        location.hash = "author/" + out.handle;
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
      if (mirror) location.href = host + "/" + location.hash;
      else toast("Enable browser storage to save changes.");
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
      if (page === "library" && location.hash.endsWith("/saved"))
        filterLibrary("saved");
    }
  } catch (err) {
    toast(err.message);
  } finally {
    b.disabled = false;
  }
});
function libraryBoot() {
  loadLibrary().then(() => {
    if ($("#localWriting")) {
      $("#localWriting").innerHTML = writerDrafts();
      $("#books").innerHTML = notebookRows();
      $("#compareHost").innerHTML = compareOptions();
      bindComparison();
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
