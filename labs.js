function comparisonCounts(a) {
  const b = a.slice();
  let ins = 0,
    mer = 0;
  for (let i = 1; i < b.length; i++) {
    let j = i;
    while (j > 0) {
      ins++;
      if (b[j - 1] <= b[j]) break;
      [b[j - 1], b[j]] = [b[j], b[j - 1]];
      j--;
    }
  }
  function sort(v) {
    if (v.length < 2) return v;
    let k = v.length >> 1,
      l = sort(v.slice(0, k)),
      r = sort(v.slice(k)),
      o = [];
    while (l.length && r.length) {
      mer++;
      o.push(l[0] <= r[0] ? l.shift() : r.shift());
    }
    return o.concat(l, r);
  }
  sort(a);
  return [ins, mer, b];
}
// Small, local computations. Input bounds keep interactive work reproducible.
const count = (x) => x.toLocaleString("en-US", { maximumFractionDigits: 5 });
const pct = (x) => count(x * 100) + "%";
const input = (label, value, min = 0, max = 1e6, step = 1) => ({
  label,
  value,
  min,
  max,
  step,
});
function check(ok, msg) {
  if (!ok) throw Error(msg);
}
function numbers(s, max = 100) {
  const a = s
    .trim()
    .split(/[\s,]+/)
    .map(Number);
  check(
    s.trim() &&
      a.length <= max &&
      a.every((x) => Number.isInteger(x) && x > 0 && x <= 1000000),
    "Use up to " + max + " positive integers, each at most 1,000,000.",
  );
  return a;
}
function plot(values, label) {
  const lo = Math.min(...values),
    hi = Math.max(...values),
    dy = hi - lo || 1;
  const coords = values
    .map((v, i) =>
      [10 + (580 * i) / (values.length - 1), 134 - (114 * (v - lo)) / dy].join(
        ",",
      ),
    )
    .join(" ");
  return (
    '<figure class="chart"><svg viewBox="0 0 600 150" role="img" aria-label="' +
    esc(label) +
    '"><path d="M10 20H590 M10 77H590 M10 134H590" stroke="#d3d6da"/><polyline pathLength="1" fill="none" stroke="#1a425f" stroke-width="2" vector-effect="non-scaling-stroke" points="' +
    coords +
    '"/></svg>' +
    (typeof chartViewer === "function" && !label.startsWith("Step vs.")
      ? chartViewer(values, label)
      : "") +
    "<figcaption>" +
    esc(label) +
    " · range " +
    count(lo) +
    " to " +
    count(hi) +
    "</figcaption></figure>"
  );
}
function lab(title, subtitle, inputs, tasks, run) {
  return { title, subtitle, inputs, tasks, run };
}
const labs = {
  sums: lab(
    "Subset sum checker",
    "Enter distinct positive integers. Compare the sums of all possible groups, including the empty group.",
    [input("Numbers, separated by commas", "1, 2, 4, 7")],
    [
      "Find a set of six integers with distinct subset sums.",
      "Lower its largest member and record the first collision.",
    ],
    (s) => {
      const a = numbers(s, 16);
      check(new Set(a).size === a.length, "Each integer must be different.");
      const sums = new Map([[0, "∅"]]);
      let collision;
      for (const x of a)
        for (const [v, g] of [...sums]) {
          const next = g === "∅" ? String(x) : g + " + " + x;
          if (sums.has(x + v))
            collision ??=
              sums.get(x + v) +
              " and " +
              (next.includes("+") ? next : "the single weight " + next) +
              " both give " +
              (x + v) +
              ".";
          else sums.set(x + v, next);
        }
      return [
        count(sums.size) + " distinct sums",
        collision
          ? "Two groups match. " + collision
          : "All " +
            count(2 ** a.length) +
            " groups have different sums. Largest member is " +
            Math.max(...a) +
            ".",
        bars([
          ["Distinct sums", sums.size],
          ["Possible groups", 2 ** a.length],
        ]),
      ];
    },
  ),
  collatz: lab(
    "Trajectory explorer",
    "Trace the odd and even steps for one starting value. The graph shows the logarithm of each term.",
    [input("Starting number", 27, 2, 1000000)],
    [
      "Find two nearby numbers with very different stopping times.",
      "Locate a point where two trajectories meet.",
    ],
    (n) => {
      const a = [n];
      while (n !== 1 && a.length <= 5000) {
        n = n % 2 ? n * 3 + 1 : n / 2;
        check(
          Number.isSafeInteger(n),
          "The next term exceeds exact integer precision.",
        );
        a.push(n);
      }
      return [
        a.length -
          1 +
          " steps" +
          (n === 1 ? " to reach 1" : " (limit reached)"),
        "Peak " +
          count(Math.max(...a)) +
          ". First terms: " +
          a.slice(0, 8).join(" → ") +
          ". This checks one starting value.",
        plot(a.map(Math.log2), "Step number vs. log₂(value)"),
      ];
    },
  ),
  union: lab(
    "Union closure",
    "Use groups of letters for sets and {} for the empty set. The tool adds missing unions and counts how often each letter appears.",
    [input("Sets, separated by commas", "ab, bc, cd")],
    [
      "Try to bring the largest frequency down to one half.",
      "Explain which unions change the frequency most.",
    ],
    (s) => {
      const a = s
        .toLowerCase()
        .split(",")
        .map((t) => (t.trim() === "∅" || t.trim() === "{}" ? "" : t.trim()));
      const letters = [...new Set(a.join(""))];
      check(
        a.every((t) => /^[a-z]*$/.test(t)) &&
          letters.length > 0 &&
          letters.length <= 8 &&
          !s.split(",").some((t) => !t.trim()),
        "Use groups of letters with at most eight distinct letters overall.",
      );
      const combine = (s) => [...new Set(s)].sort().join("");
      const family = new Set(a.map(combine));
      for (const x of [...family])
        for (const y of [...family]) family.add(combine(x + y));
      const pairs = letters
        .map((x) => [x, [...family].filter((g) => g.includes(x)).length])
        .sort((a, b) => b[1] - a[1]);
      return [
        family.size + " sets after closure",
        pairs.map(([x, v]) => x + " in " + v + "/" + family.size).join(" · ") +
          ". Each group of letters represents a set.",
        bars(
          pairs.map(([x, v]) => [x, v, pct(v / family.size)]),
          family.size,
        ),
      ];
    },
  ),
  sorting: lab(
    "Sorting benchmark",
    "Count element comparisons for insertion sort and merge sort on the same list.",
    [input("Positive integers", "9, 4, 1, 8, 3, 2, 7, 5")],
    [
      "Find an input where insertion sort wins.",
      "Reverse your list and explain how the comparison counts change.",
    ],
    (s) => {
      const [ins, mer, b] = comparisonCounts(numbers(s));
      return [
        ins + " vs. " + mer + " comparisons",
        "Insertion sort used " +
          ins +
          " comparisons. Merge sort used " +
          mer +
          ". Sorted list: " +
          b.join(", "),
        bars([
          ["Insertion sort", ins],
          ["Merge sort", mer],
        ]),
      ];
    },
  ),
  graph: lab(
    "Network comparison",
    "Compare two simple undirected networks. Each pair of different letters represents one edge. Only listed vertices count.",
    [
      input("Edges in A", "ab bc cd de ef fa"),
      input("Edges in B", "ab bc ca de ef fd"),
    ],
    [
      "Construct two graphs with the same degree list but different connectivity.",
      "Find two connected graphs these checks cannot distinguish.",
    ],
    (a, b) => {
      function signature(v) {
        const graph = {};
        for (const e of v.trim().toLowerCase().split(/[ ,]+/)) {
          check(
            /^[a-z]{2}$/.test(e) && e[0] !== e[1],
            "Enter pairs of different letters, like ab bc cd.",
          );
          const [x, y] = e;
          (graph[x] ??= new Set()).add(y);
          (graph[y] ??= new Set()).add(x);
        }
        let components = 0,
          seen = new Set();
        function visit(x) {
          if (seen.has(x)) return;
          seen.add(x);
          graph[x].forEach(visit);
        }
        for (const x in graph)
          if (!seen.has(x)) {
            components++;
            visit(x);
          }
        return (
          Object.values(graph)
            .map((a) => a.size)
            .sort((x, y) => x - y)
            .join(", ") +
          " · components " +
          components
        );
      }
      const x = signature(a),
        y = signature(b);
      return [
        x === y ? "Inconclusive" : "Different networks",
        "A degrees: " +
          x +
          ". B degrees: " +
          y +
          ". Matching counts alone cannot establish isomorphism.",
        new Set(a.replace(/[ ,]/g, "").toLowerCase()).size <= 12 &&
        new Set(b.replace(/[ ,]/g, "").toLowerCase()).size <= 12
          ? networkPair(a, b)
          : "",
      ];
    },
  ),
  matrix: lab(
    "Multiplication count",
    "Compare standard multiplication with fully recursive Strassen multiplication on square matrices of side 2ᵏ.",
    [input("Exponent k", 5, 1, 14)],
    [
      "Calculate the multiplication savings at size 64.",
      "Investigate the cost of the extra additions.",
    ],
    (k) => [
      pct(1 - (7 / 8) ** k) + " fewer multiplications",
      "For side " +
        2 ** k +
        ", standard uses " +
        count(8 ** k) +
        " and Strassen uses " +
        count(7 ** k) +
        ". This excludes additions and memory costs.",
    ],
  ),
  length: lab(
    "Length generalization",
    "Replace the example counts with your own evaluation results. Compare exact-match accuracy on short and long strings.",
    [
      input("Short strings tested", 100, 1),
      input("Short strings correct", 95),
      input("Long strings tested", 100, 1),
      input("Long strings correct", 63),
    ],
    [
      "Run the same model on two disjoint length ranges.",
      "Repeat with a different encoding under the same training budget.",
    ],
    (a, b, c, d) => {
      check(
        b <= a && d <= c,
        "Correct answers cannot exceed the number tested.",
      );
      return [
        count(100 * (b / a - d / c)) + " percentage point gap",
        "Short accuracy " +
          pct(b / a) +
          ". Long accuracy " +
          pct(d / c) +
          ". A positive gap means accuracy dropped on longer inputs.",
      ];
    },
  ),
  revision: lab(
    "Revision evaluator",
    "Use counts from the same set of questions before and after revision. The initial numbers are illustrative.",
    [
      input("Questions", 100, 1),
      input("Initially correct", 70),
      input("Wrong → correct", 16),
      input("Correct → wrong", 9),
    ],
    [
      "Count answers improved and spoiled by revision.",
      "Compare two prompts at the same total token cost.",
    ],
    (n, c, f, b) => {
      check(
        c <= n && f <= n - c && b <= c,
        "Fixes must fit within the initial errors. Regressions must fit within the initial correct answers.",
      );
      return [
        (f >= b ? "+" : "") + count(((f - b) * 100) / n) + " percentage points",
        pct(c / n) +
          " before revision, " +
          pct((c + f - b) / n) +
          " afterward. Net change: " +
          (f - b) +
          " correct answers.",
      ];
    },
  ),
  compute: lab(
    "Inference budget",
    "Split a fixed token budget between a first pass and a second pass on selected questions. Values are illustrative.",
    [
      input("Total tokens", 50000, 1, 1e9),
      input("Questions", 100, 1),
      input("First pass per question", 300),
      input("Questions to revisit", 25, 1),
    ],
    [
      "Choose a rule for picking questions to revisit.",
      "Compare with an equal split at the same total budget.",
    ],
    (budget, q, p, r) => {
      check(
        r <= q && p * q <= budget,
        "The first pass must fit the budget and revisits cannot exceed the total question count.",
      );
      return [
        count(Math.floor((budget - q * p) / r)) + " extra tokens per revisit",
        "Equal allocation gives " +
          count(Math.floor(budget / q)) +
          " tokens per question. " +
          count(budget - q * p) +
          " tokens remain after the first pass.",
      ];
    },
  ),
  transit: lab(
    "Transit simulator",
    "Simulated brightness only. Vary a planet’s size and the noise to see whether a dip stands out. No telescope data is loaded.",
    [
      input("Planet radius as % of star radius", 10, 0.1, 30, 0.1),
      input("Noise scale in parts per million", 1000, 0, 20000, 10),
    ],
    [
      "Estimate when a small planet’s signal becomes hard to see.",
      "Compare a simulated dip with an archived transit of a confirmed planet.",
    ],
    (r, noise) => {
      const depth = (r / 100) ** 2;
      const y = Array.from(
        { length: 161 },
        (_, i) =>
          1 -
          depth * Math.min(1, Math.max(0, (36 - Math.abs(i - 80)) / 9)) +
          (noise / 1e6) *
            (Math.sin(78 * i) + Math.cos(1.4 * i) + Math.sin(i * i * 4)) *
            0.78,
      );
      return [
        pct(depth) + " dip in brightness",
        "Idealized central transit with a uniformly bright star. Depth " +
          count(depth * 1e6) +
          " parts per million. A dip alone cannot confirm a planet.",
        plot(y, "Simulated time vs. relative brightness"),
      ];
    },
  ),
  timing: lab(
    "Transit forecast",
    "Enter an epoch and period using the same time standard. These defaults are fictional. Epoch uncertainty is assumed negligible.",
    [
      input("Midpoint, Julian date", 2460000, 1, 1e7, 0.000001),
      input("Period in days", 3.24, 0.000001, 1e5, 0.000001),
      input("Period uncertainty in seconds", 12, 0, 1e6, 0.01),
      input("Orbits ahead", 100, 1, 10000),
    ],
    [
      "Forecast a known planet’s next ten transit centers.",
      "Compare predicted and observed midpoints using one time standard.",
    ],
    (epoch, period, err, k) => [
      "JD " + (epoch + period * k).toFixed(6),
      "Timing uncertainty from the period alone is ±" +
        count((err * k) / 60) +
        " minutes. This gives the center of the event. The full observing window also depends on its duration.",
    ],
  ),
  orbits: lab(
    "Orbit calculator",
    "Estimate an orbit’s semimajor axis from period and stellar mass. Defaults describe an Earth-like orbit.",
    [
      input("Period in days", 365.25, 0.001, 1e6, 0.001),
      input("Star mass in solar masses", 1, 0.001, 150, 0.001),
    ],
    [
      "Compare two planets orbiting the same star.",
      "Vary the stellar mass and check the ratio of orbital sizes.",
    ],
    (p, m) => [
      count(Math.cbrt(m * (p / 365.25) ** 2)) + " AU",
      "One astronomical unit is roughly the Earth–Sun distance. This estimate assumes the planet has negligible mass compared with its star.",
    ],
  ),
};
function experimentLink(id, values) {
  return (
    "https://chosen-141.github.io/lemma/#project/" +
    id +
    "/lab/run=" +
    encodeURIComponent(JSON.stringify(values))
  );
}
function decodeRun(spec, preset) {
  if (!preset?.startsWith("run=")) return;
  try {
    const a = JSON.parse(decodeURIComponent(preset.slice(4)));
    if (
      Array.isArray(a) &&
      a.length === spec.inputs.length &&
      a.every((v, i) =>
        typeof spec.inputs[i].value === "string"
          ? typeof v === "string" && v.length <= 450 && !/[\r\n]/.test(v)
          : Number.isFinite(v),
      )
    )
      return a;
  } catch {}
  toast("Invalid experiment link. Showing the default inputs.");
  return spec.inputs.map((i) => i.value);
}
const workingInputs = new Map();
let labReport;
function resultNote(p, spec, values, headline, detail) {
  return {
    kind: "Approach",
    root: p.id,
    f: p.f,
    title: spec.title + " results",
    body:
      (p.f === 3 ? "Model estimate · " : "") +
      spec.title +
      "\n" +
      spec.inputs.map(({ label }, i) => label + ": " + values[i]).join("\n") +
      "\n\n" +
      headline +
      ". " +
      detail +
      "\n\n",
  };
}
function workspace(p) {
  const spec = labs[p.id];
  return (
    '<section class="workbench"><div class="instructions"><h2>' +
    spec.title +
    "</h2><p>" +
    spec.subtitle +
    '</p><div class="switches">' +
    experiments[p.id].choices
      .map(
        ([name], i) =>
          '<button type="button" data-example="' +
          i +
          '">' +
          esc(name) +
          "</button>",
      )
      .join("") +
    '</div></div><form id="lab">' +
    spec.inputs
      .map(
        ({ label, value, min, max, step }, i) =>
          '<label class="field">' +
          esc(label) +
          '<input required name="item' +
          i +
          '" value="' +
          esc(value) +
          '" ' +
          (typeof value === "string"
            ? 'maxlength="450"'
            : 'type="number" min="' +
              min +
              '" max="' +
              max +
              '" step="' +
              step +
              '"') +
          "></label>",
      )
      .join("") +
    '<div class="actions"><button class="pill solid">Calculate</button><button type="reset" class="textlink">Reset</button></div></form><div class="output" aria-live="polite"></div></section>'
  );
}
function bindLab(p, preset) {
  const spec = labs[p.id],
    form = $("#lab");
  const boxes = Array.from(form.querySelectorAll("input"));
  const chosen = experiments[p.id].choices[preset];
  const previous =
    decodeRun(spec, preset) ??
    (Array.isArray(chosen) ? chosen[1] : workingInputs.get(p.id));
  if (preset !== undefined)
    history.replaceState(null, "", "#" + projectRoute(p.id) + "/lab");
  if (previous) boxes.forEach((box, i) => (box.value = previous[i]));
  const syncSliders = sliders(p.id, spec, boxes);
  const presets = document.querySelectorAll("[data-example]");
  presets.forEach(
    (button, i) =>
      (button.onclick = () => {
        const [, values] = experiments[p.id].choices[i];
        boxes.forEach((box, j) => (box.value = values[j]));
        calculate();
      }),
  );
  function calculate() {
    syncSliders();
    presets.forEach((button, i) =>
      button.setAttribute(
        "aria-pressed",
        String(
          experiments[p.id].choices[i][1].every(
            (value, j) => String(value) === boxes[j].value,
          ),
        ),
      ),
    );

    workingInputs.set(
      p.id,
      boxes.map((box) => box.value),
    );
    labReport = null;
    try {
      const values = boxes.map((i) =>
        i.type === "number" ? i.valueAsNumber : i.value,
      );
      check(
        form.checkValidity(),
        "Enter a valid value for each input. Check the allowed range.",
      );
      const [headline, detail, chart = ""] = spec.run(...values);
      labReport = resultNote(p, spec, values, headline, detail);
      $(".output").innerHTML =
        '<div class="tag">Result</div><h3>' +
        esc(headline) +
        "</h3>" +
        (chart || comparison(p.id, values)) +
        "<p>" +
        esc(detail) +
        "</p>" +
        '<div class="actions">' +
        `<a class="pill solid" id="writeResult" href="${localHref("write/" + p.id + "/Update/run=" + encodeURIComponent(JSON.stringify(values)))}">Write up result</a>` +
        action("capture", "Save to notebook") +
        action("permalink", "Share calculation") +
        "</div>";
      pinComparison(p.id, spec, values, headline, boxes, calculate);
      $('[data-act="permalink"]').onclick = () =>
        modal(
          "Share calculation",
          '<p>Anyone with this link can rerun the experiment with these inputs. It excludes your private notes.</p><pre id="runLink">' +
            esc(experimentLink(p.id, values)) +
            "</pre>" +
            action("clip:runLink", "Copy link", "pill solid"),
        );
    } catch (e) {
      $(".output").innerHTML = "<p>" + esc(e.message) + "</p>";
    }
  }
  form.oninput = calculate;
  form.onsubmit = (e) => {
    e.preventDefault();
    calculate();
    if (form.checkValidity() && matchMedia("(max-width:760px)").matches)
      $(".output").scrollIntoView({ block: "nearest" });
  };
  form.onreset = () =>
    requestAnimationFrame(() => {
      if (form.isConnected) calculate();
    });
  calculate();
}
