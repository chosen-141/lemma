'use strict';
// Local only. Charts are omitted from text responses.
const bars=()=>'',networkPair=()=>'',esc=String;
// Research prompts are starting points. Check the literature before claiming a discovery.
const fields = ["Mathematics", "Computer science", "AI / ML"];
const problems = [
  [
    "grid",
    0,
    "No three in a line",
    "Discrete geometry",
    "How many points can you place on an n × n grid without three on the same straight line?",
    "Each row can hold at most two points, so 2n is an upper bound. Can you reach it for every n ≥ 2? The Arena offers small practice instances. A solution for one size does not resolve the general question.",
    "Start with a symmetric arrangement. Compare it to a random greedy search, and post the actual coordinates so others can check the result.",
    "https://oeis.org/A000769",
  ],
  [
    "sorting",
    1,
    "Sorting with fewer comparisons",
    "Algorithms",
    "What is the fewest number of comparisons needed to sort n distinct items in the worst case?",
    "A binary decision tree must have at least n! leaves. Its height is at least ⌈log₂(n!)⌉. Some comparison trees need more. How can we narrow the gap between achievable and necessary heights?",
    "Represent a partial order after each comparison. Find a rule that discards equivalent branches, then test the rule against exhaustive results for small n.",
    "https://oeis.org/A036604",
  ],
  [
    "length",
    2,
    "Can a model learn to count beyond its training range?",
    "Length generalization",
    "Which changes to positional encoding help a small transformer count symbols in sequences much longer than those it saw in training?",
    "Train on strings of length 8–32 over a binary alphabet. Predict the number of ones as digits. Test on lengths 33–64 and 65–128. Keep the parameter and training budgets fixed.",
    "Report exact accuracy by length across three seeds. Include a trivial counting baseline and the training code. Distinguish a failure in the output format from a failure to count.",
    "https://arxiv.org/abs/2305.19466",
  ],
  [
    "sums",
    0,
    "Distinct subset sums",
    "Additive combinatorics",
    "How small can the largest of n distinct positive integers be if every subset must have a different sum?",
    "Powers of two give a construction with largest element 2ⁿ⁻¹. Can we prove that every construction needs a largest element at least c · 2ⁿ for some fixed c > 0?",
    "Enumerate small sets in increasing order. Prune a branch if two partial sums coincide. Explain why the pruning cannot remove a valid solution.",
    "https://www.erdosproblems.com/1",
  ],
  [
    "matrix",
    1,
    "The cost of matrix multiplication",
    "Complexity theory",
    "Can two n × n matrices be multiplied in O(n²⁺ᵋ) arithmetic operations for every ε > 0?",
    "The familiar algorithm uses roughly n³ multiplications. Exploring algorithms for small blocks can reveal ways to reuse intermediate products.",
    "Start with a 2 × 2 block identity. Expand it symbolically and check every coefficient before counting multiplications.",
    "https://arxiv.org/abs/2210.10173",
  ],
  [
    "revision",
    2,
    "When does a second attempt help?",
    "Reasoning",
    "Can a model predict when revising an answer will improve it without seeing the answer key?",
    "Compare a policy that always revises with a policy that revises only on low confidence. Use held-out arithmetic questions and match total inference cost.",
    "Count both correct-to-wrong and wrong-to-correct changes. Publish prompts, model version, sampling settings and the full scoring rule.",
    "https://arxiv.org/abs/2310.01798",
  ],
  [
    "union",
    0,
    "The union-closed sets conjecture",
    "Combinatorics",
    "Must some element belong to at least half the sets of every finite union-closed family containing a nonempty set?",
    "A family is union-closed when the union of any two members also belongs to the family. A counterexample would have every element occur in strictly fewer than half of its members.",
    "Generate small families, close them under union and tabulate maximum element frequency. Which families attain exactly one half?",
    "https://arxiv.org/abs/2211.09055",
  ],
  [
    "graph",
    1,
    "Graph isomorphism in polynomial time",
    "Graph algorithms",
    "Can one decide in polynomial time whether two graphs differ only in how their vertices are named?",
    "A matching list of vertex degrees is necessary but insufficient. A stronger test repeatedly colors each vertex according to the colors of its neighbors.",
    "Construct two nonisomorphic graphs the refinement test cannot distinguish. Try a stronger invariant and specify the class it separates.",
    "https://arxiv.org/abs/1512.03547",
  ],
  [
    "compute",
    2,
    "Where should a model spend extra compute?",
    "Adaptive inference",
    "Under a fixed budget, can a model decide which questions deserve an additional reasoning pass?",
    "Allocate the same total number of generated tokens to a uniform policy and an adaptive policy. Keep the final test set separate from policy design.",
    "Compare accuracy per thousand tokens at several budgets. Report the spread across seeds and the share of tokens consumed by the hardest questions.",
    "https://arxiv.org/abs/2408.03314",
  ],
].map(([id, f, title, topic, question, context, start, url], i) => ({
  id,
  f,
  title,
  topic,
  question,
  context,
  start,
  url,
  i,
}));

// Stable field indexes preserve attribution in existing notebooks and public posts.
fields.push("Astronomy");
const disciplines = [
  [
    "math",
    "Mathematics",
    "Look for patterns in numbers and sets. Try small cases and turn observations into precise claims.",
    "Test a claim",
    "Dunes seen from above",
  ],
  [
    "cs",
    "Computer science",
    "Compare algorithms on the same inputs. Count operations and look for cases where a shortcut fails.",
    "Compare algorithms",
    "Branches of a glacial river",
  ],
  [
    "ai",
    "AI / ML",
    "Design controlled experiments on reasoning and generalization. Compare accuracy under the same budget.",
    "Evaluate a model",
    "Clouds spiralling over the ocean",
  ],
  [
    "astronomy",
    "Astronomy",
    "Read a star’s changing brightness, estimate orbital sizes and plan your next observation.",
    "Analyze a signal",
    "An observatory beneath the Milky Way",
  ],
];
const additions = [
  [
    "collatz",
    0,
    "The Collatz conjecture",
    "Number theory",
    "Does every positive integer reach 1 if you keep halving even numbers and replacing each odd number with three times its value plus one?",
    "A long trajectory can climb far above its starting value before falling. Checking any finite range still leaves infinitely many other starting values.",
    "Compare neighboring starting numbers. Find a pair whose trajectories merge and explain why the remaining steps must be identical.",
    "https://oeis.org/A006577",
  ],
  [
    "transit",
    3,
    "Planets in starlight",
    "Exoplanets",
    "How small a planet could we detect in the brightness measurements of a noisy star?",
    "A transiting planet blocks some of its star’s light. With a uniformly bright star and a non-grazing transit, the fractional dip is approximately the squared ratio of their radii. Starspots and eclipsing stars can also cause dips.",
    "Vary the radius ratio in the simulator. Compare the depth to the amount of scatter, then check a known system in the NASA Exoplanet Archive.",
    "https://exoplanetarchive.ipac.caltech.edu/",
  ],
  [
    "timing",
    3,
    "The next transit",
    "Observation planning",
    "How does uncertainty in a planet’s orbital period affect the best time to observe it again?",
    "A small uncertainty in the period can build up over many orbits. A useful observing window accounts for that drift, the duration of the event and conditions at the telescope.",
    "Choose a published transit epoch and period. Compare predicted centers to later observations using one consistent time standard.",
    "https://exoplanetarchive.ipac.caltech.edu/",
  ],
  [
    "orbits",
    3,
    "Architecture of planetary systems",
    "Orbital mechanics",
    "How does uncertainty in a star’s mass affect the orbital distances we infer for its planets?",
    "For a planet much lighter than its star, Kepler’s third law relates the orbital period to the semimajor axis. The semimajor axis describes the size of an orbit even if it is not a circle.",
    "Pick a system with several planets. Vary the stellar mass estimate, then compare the absolute distances and ratios of neighboring orbits.",
    "https://exoplanetarchive.ipac.caltech.edu/",
  ],
];
for (const [id, f, title, topic, question, context, start, url] of additions) {
  problems.push({ id, f, title, topic, question, context, start, url });
}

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

const contests = {
  sums: {
    title: "Six weights, 64 readings",
    rule: "Choose six different positive whole numbers. All 64 subset sums must be distinct. Minimize the largest number.",
    example: "1, 2, 4, 8, 16, 32",
    direction: 1,
  },
  sorting: {
    title: "The sorting gap",
    rule: "Arrange the integers 1 through 10 once each. Maximize the number of comparisons insertion sort makes beyond merge sort.",
    example: "8, 2, 5, 10, 4, 1, 6, 9, 3, 7",
    direction: -1,
  },
};
function score(id, s) {
  if (
    !Object.hasOwn(contests, id) ||
    typeof s !== "string" ||
    s.length > 130 ||
    !/^[0-9, ]+$/.test(s)
  )
    throw Error("Enter positive integers separated by commas.");
  const a = numbers(s, 10);
  check(new Set(a).size === a.length, "Use each number only once.");
  if (id === "sums") {
    check(a.length === 6, "Use exactly six weights.");
    let sums = [0];
    for (const v of a) sums.push(...sums.map((x) => x + v));
    check(
      new Set(sums).size === 64,
      "At least two subsets have the same sum. Try another set.",
    );
    return Math.max(...a);
  }
  check(
    a.length === 10 && Math.max(...a) === 10,
    "Use the integers 1 through 10 exactly once.",
  );
  const [ins, mer] = comparisonCounts(a);
  return ins - mer;
}

// This file is bundled with the same data and calculators as the site by build-connector.cjs.
const ids = Object.keys(experiments);
const slug = { type: "string", enum: ids };
const tool = (name, description, properties = {}, required = []) => ({
  name,
  description,
  inputSchema: {
    type: "object",
    properties,
    required,
    additionalProperties: false,
  },
  annotations: { readOnlyHint: true, openWorldHint: false },
});
const tools = [
  tool("list_projects", "List Lemma starter projects."),
  tool(
    "project_brief",
    "Read the question, tasks, example inputs and background reference.",
    { project: slug },
    ["project"],
  ),
  tool(
    "run_experiment",
    "Run the project calculator on the ordered input values from project_brief. Defaults are examples.",
    {
      project: slug,
      values: {
        type: "array",
        items: { type: ["string", "number"] },
        maxItems: 4,
      },
    },
    ["project"],
  ),
  tool(
    "score_entry",
    "Score a competition entry locally. No submission.",
    {
      project: { type: "string", enum: ["sums", "sorting"] },
      answer: { type: "string" },
    },
    ["project", "answer"],
  ),
  tool(
    "draft_note",
    "Format a private research note for human review. Return the text and a link to the workspace. Nothing is sent.",
    {
      project: slug,
      title: { type: "string", maxLength: 95 },
      body: { type: "string", maxLength: 1300 },
    },
    ["project", "title", "body"],
  ),
];
function run(name, args) {
  const id = args.project;
  if (name === "list_projects")
    return ids.map((k) => ({
      id: k,
      title: experiments[k].title,
      field: fields[problems.find((p) => p.id === k).f],
    }));
  check(ids.includes(id), "Choose a project from list_projects.");
  const p = problems.find((p) => p.id === id),
    spec = labs[id],
    url = "https://chosen-141.github.io/lemma/#project/" + id;
  if (name === "project_brief")
    return {
      question: p.question,
      context: p.context,
      reference: p.url,
      url,
      tasks: [...spec.tasks, "Check a result independently."],
      inputs: spec.inputs,
      examples: experiments[id].choices,
      competition: contests[id],
    };
  if (name === "score_entry")
    return { score: score(id, args.answer), rules: contests[id].rule };
  if (name === "draft_note") {
    check(
      typeof args.title === "string" &&
        typeof args.body === "string" &&
        args.title.trim() &&
        args.title.length <= 95 &&
        args.body.trim() &&
        args.body.length <= 1300,
      "Supply a short title and a body of 1–1300 characters.",
    );
    return {
      title: args.title,
      body: args.body + "\n\nAI-assisted draft. Review before sharing.",
      workspace: url + "/lab",
    };
  }
  check(name === "run_experiment", "Unknown tool.");
  const values = args.values ?? spec.inputs.map((i) => i.value);
  check(
    Array.isArray(values) && values.length === spec.inputs.length,
    "Use project_brief to check the required input count.",
  );
  spec.inputs.forEach(({ label, value, min, max, step }, i) => {
    const v = values[i],
      steps = (v - min) / step;
    check(
      typeof value === "string"
        ? typeof v === "string" && v.length <= 450
        : Number.isFinite(v) &&
            v >= min &&
            v <= max &&
            Math.abs(steps - Math.round(steps)) < 0.002,
      "Invalid input for " + label,
    );
  });
  const [result, detail] = spec.run(...values);
  return {
    project: id,
    values,
    result,
    detail,
    workspace: experimentLink(id, values),
  };
}
const versions = ["2025-11-25", "2025-06-18", "2025-03-26", "2024-11-05"];
function reply(msg) {
  if (!Object.hasOwn(msg, "id")) return;
  const { id, method, params = {} } = msg;
  let result;
  if (method === "initialize")
    result = {
      protocolVersion: versions.includes(params.protocolVersion)
        ? params.protocolVersion
        : versions[0],
      capabilities: { tools: {} },
      serverInfo: { name: "lemma", version: "1.0.0" },
    };
  else if (method === "ping") result = {};
  else if (method === "tools/list") result = { tools };
  else if (method === "tools/call") {
    try {
      result = {
        content: [
          {
            type: "text",
            text: JSON.stringify(run(params.name, params.arguments || {})),
          },
        ],
      };
    } catch (error) {
      result = {
        isError: true,
        content: [{ type: "text", text: error.message }],
      };
    }
  } else
    return {
      jsonrpc: "2.0",
      id,
      error: { code: -32601, message: "Unknown method" },
    };
  return { jsonrpc: "2.0", id, result };
}
require("node:readline")
  .createInterface({ input: process.stdin, crlfDelay: Infinity })
  .on("line", (line) => {
    try {
      const result = reply(JSON.parse(line));
      if (result) console.log(JSON.stringify(result));
    } catch {
      console.log(
        JSON.stringify({
          jsonrpc: "2.0",
          id: null,
          error: { code: -32700, message: "Invalid message" },
        }),
      );
    }
  });
