// Independent investigations. Each is a scoped research prompt, not a claimed discovery.
const investigations = [
  [
    [
      "packing",
      "Geometry",
      "The last circle",
      "How much empty space is unavoidable when equal circles share a square?",
      "Compare a square grid with staggered rows for 11 circles. Record the smallest pairwise distance and the distance to each wall.",
      "Search for a layout that beats both, and publish the coordinates.",
    ],
    [
      "triangles",
      "Discrete geometry",
      "The smallest triangle",
      "Where should ten points go in a unit square to make the smallest triangle as large as possible?",
      "Start with six points. Compute the signed area of every triple, including collinear triples.",
      "Perturb the worst triple and check whether another one takes its place.",
    ],
    [
      "walk",
      "Probability",
      "A walk before dawn",
      "How does a reflecting boundary change the time a random walker takes to find home?",
      "Simulate walks on a short interval with an absorbing left edge and a reflecting right edge.",
      "Compare the median and mean hitting times across starting positions.",
    ],
    [
      "knots",
      "Topology",
      "Tangles in a loop",
      "How often can a simple local move undo a complicated knot diagram?",
      "Draw a closed loop with three removable crossings. Write down every move that simplified it.",
      "Look for two diagrams where greedy crossing removal gets stuck.",
    ],
    [
      "tiles",
      "Tiling",
      "A floor without repetition",
      "How much of a tiling must you see to predict the tile beside it?",
      "Choose a substitution tiling and catalogue all patches within one edge of a tile.",
      "Increase the patch radius and compare ambiguous continuations.",
    ],
    [
      "gaps",
      "Number theory",
      "The spaces between primes",
      "How well does a simple random model reproduce unusually long gaps between consecutive primes?",
      "Tabulate gaps for primes below 10,000 and compare equal-width intervals.",
      "Repeat with an odd-number sampling model and report where it breaks.",
    ],
    [
      "fair",
      "Game theory",
      "The fairest slice",
      "How sensitive is a fair division of a cake to small mistakes in where people make cuts?",
      "Give three players different piecewise constant valuations. Calculate the value each sees in each slice.",
      "Shift a cut by one percent and measure the largest resulting envy.",
    ],
    [
      "billiards",
      "Dynamics",
      "A ray that returns",
      "Which launch angles bring a billiard ball back to its starting point?",
      "Unfold a rectangular table into reflected copies and draw three trajectories from the same point.",
      "Replace one corner with a slanted edge and track what changes.",
    ],
    [
      "roots",
      "Polynomials",
      "Where the roots gather",
      "How does the choice of random coefficients change where polynomial roots cluster?",
      "Plot roots of 100 degree-eight polynomials with coefficients chosen from −1 and 1.",
      "Repeat with continuous coefficients and quantify the radial spread.",
    ],
    [
      "colour",
      "Graph theory",
      "The price of one colour",
      "How many extra colours can a greedy graph colouring use when the vertex order changes?",
      "Enumerate all orderings of a path on six vertices. Count colours used by first-fit.",
      "Find a small family where two orderings give a growing gap.",
    ],
    [
      "spiral",
      "Sequences",
      "Spirals of squares",
      "What patterns in a square number spiral survive a change of starting corner?",
      "Map the first 225 integers to a spiral and derive the formulas for its four diagonals.",
      "Compare residue frequencies across diagonals and explain a visible stripe.",
    ],
    [
      "voters",
      "Social choice",
      "When a winner loses",
      "How often does adding a candidate change the winner among the original choices?",
      "Enumerate three-voter rankings for three candidates under a scoring rule with a fixed tie policy.",
      "Compare two scoring rules and publish a minimal reversal.",
    ],
  ],
  [
    [
      "cache",
      "Systems",
      "What deserves a place in memory?",
      "When does remembering the most recent request waste a small cache?",
      "Replay a cyclic list of five items through a four-slot cache under FIFO and LRU.",
      "Find two access patterns that reverse the ranking of the policies.",
    ],
    [
      "routing",
      "Algorithms",
      "One closed road",
      "How much of a shortest-path tree needs to change when a single road closes?",
      "Remove each edge of a small weighted map in turn and recompute distances.",
      "Separate unreachable vertices from detours and compare repair costs.",
    ],
    [
      "parser",
      "Languages",
      "Two ways to read a sentence",
      "How short can an ambiguous expression be under a grammar you design?",
      "Write a grammar for addition and multiplication without precedence. Draw two parse trees for the same expression.",
      "Add one grammar rule and count the remaining ambiguities through length nine.",
    ],
    [
      "queue",
      "Scheduling",
      "At the back of the queue",
      "Can a scheduling policy shorten average waits without making the longest wait worse?",
      "Compare arrival order with shortest-job-first on twelve jobs with staggered arrivals.",
      "Vary the frequency of long jobs and publish the full wait distributions.",
    ],
    [
      "compression",
      "Information",
      "How small is a picture?",
      "Which order of reading pixels gives the shortest run-length description?",
      "Encode the same binary image row by row and column by column, counting run lengths and headers.",
      "Test a space-filling traversal on diagonal stripes and noisy images.",
    ],
    [
      "mesh",
      "Graphics",
      "Edges that disappear",
      "Which features of a silhouette survive the removal of half its vertices?",
      "Simplify a polygon with a distance threshold and measure the area lost.",
      "Compare errors at sharp corners with errors on smooth arcs.",
    ],
    [
      "consensus",
      "Distributed systems",
      "News across a network",
      "How does the shape of a network affect the speed of a rumour?",
      "Simulate one random neighbour contact per node per round on a ring and a star.",
      "Match the number of edges and compare times to reach the last node.",
    ],
    [
      "undo",
      "Data structures",
      "The cost of undo",
      "How much memory can an editor save by keeping differences between versions?",
      "Replay insertions and deletions with snapshots and an operation log.",
      "Measure reconstruction time for different checkpoint intervals.",
    ],
    [
      "bins",
      "Online algorithms",
      "Packing without hindsight",
      "Which sequence of parcels wastes the most space in a first-fit packing strategy?",
      "Enumerate short sequences with sizes 2, 3 and 6 in bins of capacity 10.",
      "Find an ordering that increases the bin count and compare with an optimal packing.",
    ],
    [
      "pixels",
      "Rendering",
      "A smoother diagonal",
      "How few samples per pixel can keep moving edges visually stable?",
      "Render a line at ten subpixel offsets with centre and four-point sampling.",
      "Measure changes in total brightness and frame-to-frame flicker.",
    ],
    [
      "searchtree",
      "Data structures",
      "A tree that learns",
      "When does moving a recently accessed key to the root pay off?",
      "Count comparisons and rotations for repeated lookups of one key.",
      "Change the popular key halfway through a run and measure recovery time.",
    ],
    [
      "diff",
      "Software engineering",
      "The smallest useful edit",
      "Do shorter text diffs make changes easier to understand?",
      "Compare character and line edits for a paragraph with a moved sentence.",
      "Develop a metric that penalises fragmented changes and test it on five examples.",
    ],
  ],
  [
    [
      "confidence",
      "Calibration",
      "How sure is too sure?",
      "When a model says it is 90% confident, how often is it right?",
      "Collect confidence estimates and correctness on a small set with known answers.",
      "Compare calibration before and after paraphrasing the questions.",
    ],
    [
      "order",
      "Evaluation",
      "The first answer effect",
      "Does a model favour the first choice on multiple-choice questions?",
      "Rotate answer options while preserving the correct answer and use a fixed prompt.",
      "Report accuracy by position and the number of inconsistent choices.",
    ],
    [
      "forget",
      "Continual learning",
      "What a model forgets",
      "Which earlier examples are lost first when a model learns a new task?",
      "Train a small classifier on two successive groups of synthetic shapes and retest the first group.",
      "Compare rehearsal with retraining under an equal update budget.",
    ],
    [
      "digits",
      "Representations",
      "Counting in another base",
      "Does an arithmetic strategy survive a change from decimal to another base?",
      "Generate equivalent addition questions in bases five and ten with explicit digit rules.",
      "Separate mistakes involving a carry from digit interpretation errors.",
    ],
    [
      "noise",
      "Robustness",
      "One label out of place",
      "Which examples become unreliable when a small fraction of training labels are flipped?",
      "Train a simple classifier on two synthetic clusters and flip labels near their boundary.",
      "Compare those errors with random label flips over multiple seeds.",
    ],
    [
      "prompt",
      "Language",
      "The weight of one word",
      "How much do tiny wording changes alter a model’s predictions?",
      "Write five equivalent prompts for a fixed classification task and check them by hand.",
      "Compare prediction agreement with accuracy on the same held-out cases.",
    ],
    [
      "budget",
      "Model selection",
      "Smaller models, more votes",
      "When does voting across several small runs outperform one larger run?",
      "Set a fixed budget and compare single answers with majority votes from repeated samples.",
      "Group cases by disagreement and check whether errors are correlated.",
    ],
    [
      "shortcut",
      "Vision",
      "The colour of a shortcut",
      "Will a classifier use colour instead of shape when both predict the answer?",
      "Create circles and squares with a training colour bias and a balanced test set.",
      "Reverse the bias at test time and plot accuracy against training correlation.",
    ],
    [
      "context",
      "Retrieval",
      "Lost in the middle",
      "Does the position of a fact affect whether a model can retrieve it?",
      "Hide a made-up fact in the start, middle or end of equally long passages.",
      "Change only the number of distractors and compare exact-match rates.",
    ],
    [
      "abstain",
      "Reliability",
      "Knowing when to pass",
      "How much accuracy can a model gain by declining uncertain questions?",
      "Rank predictions by confidence and remove the lowest ten percent.",
      "Plot accuracy against coverage and compare two confidence measures.",
    ],
    [
      "transfer",
      "Generalisation",
      "The rule behind the pattern",
      "Can a sequence model transfer a learned rule to a new alphabet?",
      "Construct a copy-and-reverse task and reserve some symbols entirely for testing.",
      "Compare renamed symbols with longer sequences to isolate two failure modes.",
    ],
    [
      "judges",
      "Evaluation",
      "When the judge changes sides",
      "Does a model judging two written answers change its preference if their order is reversed?",
      "Blind the authors of ten answer pairs and evaluate both orders under one rubric.",
      "Report ties and reversals separately, then vary the length of one answer.",
    ],
  ],
  [
    [
      "twins",
      "Stellar astronomy",
      "Two stars, one shadow",
      "Can unequal eclipse depths distinguish a binary star from a transiting planet?",
      "Fold a public light curve at a candidate period and again at twice that period.",
      "Compare odd and even depths with uncertainty estimates.",
    ],
    [
      "dust",
      "Interstellar matter",
      "The colour of dust",
      "How much does foreground dust change a star cluster’s apparent colour?",
      "Plot a colour–magnitude diagram for a compact cluster using a consistent catalogue selection.",
      "Compare regions of the same cluster and discuss membership uncertainty.",
    ],
    [
      "rotation",
      "Stellar physics",
      "A star’s changing rhythm",
      "Do successive segments of a star’s brightness record imply the same rotation period?",
      "Pick a variable star and estimate the time between recurring peaks in two separate windows.",
      "Check whether a harmonic or a data gap could explain the difference.",
    ],
    [
      "moon",
      "Lunar science",
      "Reading a crater’s shadow",
      "How accurately can a shadow in an orbital image reveal a crater’s depth?",
      "Choose a crater image with a known pixel scale and Sun elevation. Estimate depth assuming level ground.",
      "Repeat under a different illumination and compare the estimates.",
    ],
    [
      "galaxies",
      "Galaxies",
      "Arms of a spiral",
      "Does the pitch of a spiral arm change from the centre to the edge?",
      "Trace an arm on a nearly face-on galaxy and fit a logarithmic spiral in two radial bands.",
      "Vary the assumed galaxy centre and measure the effect on pitch.",
    ],
    [
      "flares",
      "Time series",
      "A flash in the dark",
      "Which stellar flares disappear when observations are spaced further apart?",
      "Inject synthetic flare profiles into a quiet light curve and average adjacent samples.",
      "Measure recovery as a function of amplitude and duration.",
    ],
    [
      "clusters",
      "Astrometry",
      "Stars travelling together",
      "Can common motion reveal a cluster that is hard to see in a sky image?",
      "Compare proper motions for stars inside and just outside a candidate cluster.",
      "Add a parallax cut and estimate how many candidates change membership.",
    ],
    [
      "resonance",
      "Planetary systems",
      "Almost in step",
      "How common are orbital period ratios close to simple fractions?",
      "Select confirmed multi-planet systems and calculate adjacent period ratios.",
      "Compare distances to 2:1 and 3:2 with a shuffled baseline and discuss selection effects.",
    ],
    [
      "limb",
      "Exoplanets",
      "A star with softer edges",
      "How does limb darkening change the inferred size of a planet?",
      "Simulate a central transit across a uniform disk and a disk that dims toward the edge.",
      "Fit both with a uniform model and report the radius bias.",
    ],
    [
      "seasons",
      "Planetary climate",
      "An uneven year",
      "How does orbital eccentricity redistribute sunlight through a planet’s year?",
      "Sample a simple elliptical orbit at equal time intervals and compute inverse-square flux.",
      "Compare the largest flux with the time average at fixed semimajor axis.",
    ],
    [
      "comet",
      "Small bodies",
      "A comet’s fading trail",
      "Does a simple brightness law describe a comet equally well before and after its closest approach?",
      "Select a comet with measurements on both sides of perihelion and record observer distances.",
      "Match distance ranges and compare residuals from the same fitted law.",
    ],
    [
      "crowding",
      "Photometry",
      "Two points of light",
      "When do two nearby stars become indistinguishable in a noisy image?",
      "Combine two synthetic Gaussian spots and change their separation while holding total flux fixed.",
      "Repeat with unequal source brightness and map where the second peak disappears.",
    ],
  ],
];
const prompts = [];
for (let k = 0; k < 12; k++)
  investigations.forEach((group, f) => {
    const [id, topic, title, question, start, next] = group[k];
    const p = {
      id,
      f,
      title,
      question,
      topic,
      start,
      next,
      artIndex: k * 4 + f,
      context: "",
      prompt: true,
    };
    prompts.push(p);
    problems.push(p);
  });
// Mathematical cover studies, generated locally from each subject and index.
const artCache = new Map();
function study(p) {
  if (!artCache.has(p.id)) {
    const n = p.artIndex,
      k = Math.floor(n / 4),
      h = (n * 137 + 18) % 360;
    const color = (d, l) => `hsl(${(h + d) % 360} 65% ${l}%)`;
    let shapes = "";
    const line = (points, opacity = 0.65) =>
      `<polyline points="${points}" stroke="${color(0, 97)}" stroke-width="1.1" opacity="${opacity}" fill="none"/>`;
    const path = (fn, m = 56) =>
      Array.from({ length: m + 1 }, (_, i) =>
        fn(i / m)
          .map((v) => v.toFixed(1))
          .join(","),
      ).join(" ");
    const tau = 2 * Math.PI;
    for (let j = 0; j < 32; j++) {
      const a = j / 32,
        r = 22 + a * 77;
      if (p.f === 0)
        shapes += `<ellipse cx="180" cy="120" rx="${88 + a * 28}" ry="${16 + 5 * k}" transform="rotate(${j * 5.625} 180 120)" fill="none" stroke="white" opacity=".68"/>`;
      if (p.f === 1)
        shapes += line(
          path((t) => [
            t * 380 - 10,
            75 +
              r * 1.4 -
              (42 + 2 * k) * Math.exp(-(((t - 0.3 - a * 0.35) * 5) ** 2)) +
              24 * Math.cos(((k % 4) + 1) * t * 4 + a * 3),
          ]),
        );
      if (p.f === 2)
        shapes += line(
          path(
            (t) => [
              180 + Math.cos(t * tau + a * 2) * r * 1.6,
              120 + Math.sin(t * tau * (2 + (k % 4)) + a * 4) * r * 0.87,
            ],
            88,
          ),
          0.48,
        );
      if (p.f === 3)
        shapes += `<ellipse cx="${135 + a * 82}" cy="120" rx="${r * 1.55}" ry="${r * (0.25 + k * 0.04)}" stroke="white" fill="none" transform="rotate(${-36 + k * 6} 180 120)" opacity=".56"/><circle cx="${(j * 97 + k * 11) % 360}" cy="${(j * j * 7 + k * 29) % 240}" r="1" fill="white"/>`;
    }
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 240"><defs><linearGradient id="g" x2="1" y2=".65"><stop stop-color="${color(0, 20)}"/><stop offset=".76" stop-color="${color(32, 54)}"/><stop offset="1" stop-color="${color(55, 76)}"/></linearGradient></defs><rect width="360" height="240" fill="url(#g)"/>${shapes}</svg>`;
    artCache.set(p.id, "data:image/svg+xml," + encodeURIComponent(svg));
  }
  return (
    '<img class="cover study" alt="" loading="lazy" src="' +
    artCache.get(p.id) +
    '">'
  );
}
