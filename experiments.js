// Each preview runs the same computation as its workspace, with two reproducible inputs.
const experiments = {
  transit: {
    title: "A planet in the noise",
    hook: "A planet passes in front of a star. How small can it get before the dip in starlight disappears into the noise?",
    prompt:
      "Keep the simulated noise fixed. Can you still see the dip when the planet shrinks to a fifth of its radius?",
    choices: [
      ["Large planet", [10, 1000]],
      ["Small planet", [2, 1000]],
    ],
    art: "studies",
    slot: 1,
  },
  revision: {
    title: "When AI changes its mind",
    hook: "An AI fixes 16 mistakes on its second try. How many right answers did it give up along the way?",
    prompt:
      "In these example runs, both models fix 16 mistakes. Change how often a correct answer turns wrong and compare the final scores.",
    choices: [
      ["9 spoiled", [100, 70, 16, 9]],
      ["20 spoiled", [100, 70, 16, 20]],
    ],
    art: "studies",
    slot: 2,
  },
  sums: {
    title: "Sixteen ways to weigh",
    hook: "Four weights give you 16 ways to load a scale. Can you make every reading unique while keeping the heaviest weight small?",
    prompt:
      "The weights 1, 2 and 4 add up to 7. Which fourth weight gives every combination a different total?",
    choices: [
      ["Add 7", ["1, 2, 4, 7"]],
      ["Add 8", ["1, 2, 4, 8"]],
    ],
    art: "studies",
    slot: 0,
  },
  sorting: {
    title: "The race to sort",
    hook: "Two algorithms, the same eight numbers. Can you reverse the winner just by rearranging the starting list?",
    prompt:
      "Compare insertion sort with merge sort. The only thing that changes is the order of the eight numbers.",
    choices: [
      ["In order", ["1, 2, 3, 4, 5, 6, 7, 8"]],
      ["Reversed", ["8, 7, 6, 5, 4, 3, 2, 1"]],
    ],
    art: "studies",
    slot: 3,
  },
  collatz: {
    title: "The long road to one",
    hook: "Start with 26 or 27. One reaches 1 in ten steps. The other climbs past 9,000. Does every starting number come back down?",
    prompt:
      "Halve even numbers. For odd numbers, multiply by three and add one. Compare the two paths on a log scale.",
    choices: [
      ["Start at 26", [26]],
      ["Start at 27", [27]],
    ],
    art: "patterns",
    slot: 0,
  },
  graph: {
    title: "Networks in disguise",
    hook: "Shuffle every name in a network. What clues reveal whether its connections stayed the same?",
    prompt:
      "Each point has two neighbors. Compare a six-point ring with two triangles, then with a ring whose labels have changed.",
    choices: [
      ["Two triangles", ["ab bc cd de ef fa", "ab bc ca de ef fd"]],
      ["Another ring", ["ab bc cd de ef fa", "ac ce eb bd df fa"]],
    ],
    art: "patterns",
    slot: 1,
  },
  length: {
    title: "Beyond the training set",
    hook: "A model learns to count ones in 32 digits. What happens when you give it 128 digits?",
    prompt:
      "The short test score is fixed. Compare two example scores on longer sequences to see how much accuracy carries over.",
    choices: [
      ["63 of 100", [100, 95, 100, 63]],
      ["92 of 100", [100, 95, 100, 92]],
    ],
    art: "patterns",
    slot: 2,
  },
  timing: {
    title: "Catch the next transit",
    hook: "A planet’s orbital period is uncertain by just 12 seconds. After a year, could your telescope miss the start of the show?",
    prompt:
      "For a fictional planet with a 3.24-day orbit, see how a 12-second uncertainty builds up. The starting time is held fixed.",
    choices: [
      ["10 orbits", [2460000, 3.24, 12, 10]],
      ["100 orbits", [2460000, 3.24, 12, 100]],
    ],
    art: "patterns",
    slot: 3,
  },
  union: {
    title: "The union-closed sets puzzle",
    hook: "Combine sets until no new sets appear. Must at least one item show up in half the sets or more?",
    prompt:
      "Start with three single letters. Try including the empty set as well. Watch how the share of sets containing each letter changes.",
    choices: [
      ["Without ∅", ["a, b, c"]],
      ["With ∅", ["a, b, c, {}"]],
    ],
    art: "systems",
    slot: 0,
  },
  matrix: {
    title: "One fewer multiplication",
    hook: "A trick cuts eight multiplications down to seven. What happens if you repeat it inside a much larger matrix?",
    prompt:
      "Compare the standard method with Strassen’s shortcut. Try a tiny matrix, then scale it up to 64 rows.",
    choices: [
      ["2 × 2", [1]],
      ["64 × 64", [6]],
    ],
    art: "systems",
    slot: 1,
  },
  compute: {
    title: "Spend the last 20,000 tokens",
    hook: "An AI has 100 answers to review and a fixed budget. Should it revisit everything or focus on the hardest ten?",
    prompt:
      "Each first answer costs 300 tokens. After that, split the remaining 20,000 tokens equally among the answers you revisit.",
    choices: [
      ["All 100", [50000, 100, 300, 100]],
      ["Hardest 10", [50000, 100, 300, 10]],
    ],
    art: "systems",
    slot: 2,
  },
  orbits: {
    title: "A year around another sun",
    hook: "Two planets both take a year to orbit their star. Could one travel on an orbit twice as wide as the other?",
    prompt:
      "Keep the year at 365.25 days. Make the star eight times as massive and compare the orbital sizes in astronomical units.",
    choices: [
      ["1 solar mass", [365.25, 1]],
      ["8 solar masses", [365.25, 8]],
    ],
    art: "systems",
    slot: 3,
  },
};
const collectionOrder = Object.keys(experiments);
function cover(p) {
  if (p.prompt) return study(p);
  const spec = experiments[p.id];
  if (!spec) return picture(p.f);
  return (
    '<span class="cover ' +
    spec.art +
    " quadrant" +
    spec.slot +
    '" aria-hidden="true"></span>'
  );
}
function gallery(items, extra = "") {
  return (
    '<div class="gallery ' +
    extra +
    '">' +
    items
      .map((p) => {
        const text = experiments[p.id]?.hook || info(p);
        return (
          '<a class="entry card" href="' +
          destination(p.id) +
          '"><span class="frame">' +
          cover(p) +
          '<span class="openIcon">' +
          arrow +
          '</span></span><span class="caption"><small>' +
          esc(fields[p.f]) +
          " <span>·</span> " +
          esc(p.topic) +
          '</small><span class="name">' +
          esc(projectName(p)) +
          '</span><span class="summary">' +
          esc(text.length > 150 ? text.slice(0, 147) + "…" : text) +
          '</span><span class="cardMeta">' +
          esc(typeOf(p)) +
          " · " +
          tasksFor(p, false).length +
          " tasks" +
          (team(p).length ? " · " + team(p).length + " contributors" : "") +
          "</span></span></a>"
        );
      })
      .join("") +
    "</div>"
  );
}
function previewResult(id, index) {
  const x = experiments[id],
    args = x.choices[index][1];
  const [head, detail, chart] = labs[id].run(...args);
  const visual = chart || comparison(id, args);
  return "<h3>" + esc(head) + "</h3>" + visual + "<p>" + esc(detail) + "</p>";
}
function sampler(p) {
  const ex = experiments[p.id];
  return (
    '<aside class="sampler"><h3>Try it here</h3><p>' +
    esc(ex.prompt) +
    '</p><div class="switches">' +
    ex.choices
      .map(
        ([name], i) =>
          '<button aria-pressed="' +
          (i === 0) +
          '" data-act="sample:' +
          p.id +
          ":" +
          i +
          '">' +
          esc(name) +
          "</button>",
      )
      .join("") +
    '</div><div id="sampleResult" aria-live="polite">' +
    previewResult(p.id, 0) +
    "</div>" +
    go(projectRoute(p.id) + "/lab/0", "Edit these inputs", "route editSample") +
    "</aside>"
  );
}
function selectSample(id, k) {
  document
    .querySelectorAll(".switches button")
    .forEach((b, i) => b.setAttribute("aria-pressed", String(i === k)));
  $("#sampleResult").innerHTML = previewResult(id, k);
  reveal($("#sampleResult"));
  for (const a of document.querySelectorAll(".editSample,.projectHead .solid"))
    a.href = "#" + projectRoute(id) + "/lab/" + k;
}
function bars(rows, scale) {
  const max = scale || Math.max(1, ...rows.map(([, n]) => n));
  return (
    '<div class="bars">' +
    rows
      .map(
        ([name, n, label]) =>
          "<div><span>" +
          esc(name) +
          "</span><strong>" +
          esc(label ?? count(n)) +
          '</strong></div><div class="track"><span style="width:' +
          (100 * n) / max +
          '%"></span></div>',
      )
      .join("") +
    "</div>"
  );
}
function comparison(id, [a, b, c, d]) {
  if (id === "revision")
    return bars(
      [
        ["First answer", b / a, pct(b / a)],
        ["After revision", (b + c - d) / a, pct((b + c - d) / a)],
      ],
      1,
    );
  if (id === "length")
    return bars(
      [
        ["Short strings", b / a, pct(b / a)],
        ["Long strings", d / c, pct(d / c)],
      ],
      1,
    );
  if (id === "matrix")
    return bars([
      ["Standard", 8 ** a],
      ["Strassen", 7 ** a],
    ]);
  if (id === "compute")
    return bars(
      [
        ["First pass", b * c],
        ["Remaining", a - b * c],
      ],
      a,
    );
  if (id === "orbits")
    return bars([
      ["Earth", 1, "1 AU"],
      [
        "Your orbit",
        Math.cbrt(b * (a / 365.25) ** 2),
        count(Math.cbrt(b * (a / 365.25) ** 2)) + " AU",
      ],
    ]);
  if (id === "timing")
    return bars([
      ["After one orbit", c, count(c) + " s"],
      ["After " + d + " orbits", c * d, count(c * d) + " s"],
    ]);
  return "";
}
function featuredRail() {
  return (
    '<section class="shelf selection"><div class="split"><h2>Featured projects</h2><div class="railControls">' +
    jump("projects", "View all", "textlink") +
    '<button data-act="slide:prev" aria-label="Previous projects">' +
    forward +
    '</button><button data-act="slide:next" aria-label="Next projects">' +
    forward +
    "</button></div></div>" +
    gallery(collectionOrder.map(find), "rail") +
    "</section>"
  );
}
function bindRail() {
  const rail = $(".rail"),
    prev = $('[data-act="slide:prev"]'),
    next = $('[data-act="slide:next"]');
  const update = () => {
    prev.disabled = rail.scrollLeft < 2;
    next.disabled = rail.scrollWidth - rail.clientWidth - rail.scrollLeft < 2;
  };
  const move = (sign) => {
    const step = rail.children[1].offsetLeft - rail.children[0].offsetLeft;
    rail.scrollBy({
      left: sign * Math.max(1, Math.round(rail.clientWidth / step)) * step,
      behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "instant"
        : "smooth",
    });
  };
  prev.onclick = () => move(-1);
  next.onclick = () => move(1);
  rail.onscroll = update;
  const observer = new ResizeObserver(update);
  observer.observe(rail);
  update();
  return () => observer.disconnect();
}
function related(p) {
  const more = collectionOrder
    .map(find)
    .filter((q) => q.f === p.f && q.id !== p.id)
    .slice(0, 2);
  return (
    '<section class="shelf">' +
    section(
      "More in " + esc(p.f === 2 ? fields[p.f] : fields[p.f].toLowerCase()),
      go(fieldRoute(p.f), "View field"),
    ) +
    gallery(more, "related") +
    "</section>"
  );
}

// Draw only validated undirected edge lists. Keep vertex labels visible on small screens.
function networkPair(first, second) {
  const draw = (raw, label) => {
    const edges = raw.trim().toLowerCase().split(/[ ,]+/);
    const names = Array.from(new Set(edges.join(""))).sort();
    const nodes = new Map(
      names.map((name, i) => {
        const a = (2 * Math.PI * i) / names.length - Math.PI / 2;
        return [name, [110 + 84 * Math.cos(a), 110 + 84 * Math.sin(a)]];
      }),
    );
    const lines = edges
      .map(([u, v]) => {
        const [x, y] = nodes.get(u),
          [s, t] = nodes.get(v);
        return (
          '<line x1="' + x + '" y1="' + y + '" x2="' + s + '" y2="' + t + '"/>'
        );
      })
      .join("");
    const points = names
      .map((n) => {
        const [x, y] = nodes.get(n);
        return (
          '<g transform="translate(' +
          x +
          " " +
          y +
          ')"><circle r="13" fill="#284665"/><text fill="white" text-anchor="middle" y="5" font-size="18">' +
          esc(n) +
          "</text></g>"
        );
      })
      .join("");
    return (
      '<figure><svg viewBox="0 0 220 220" role="img" aria-label="Network ' +
      label +
      " with edges " +
      esc(raw) +
      '"><g stroke="#637d96" stroke-width="2.5">' +
      lines +
      "</g>" +
      points +
      "</svg><figcaption>Network " +
      label +
      "</figcaption></figure>"
    );
  };
  return (
    '<div class="networks">' + draw(first, "A") + draw(second, "B") + "</div>"
  );
}
