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
    "Optimal comparison sorting",
    "Algorithms",
    "What is the fewest number of comparisons needed to sort n distinct items in the worst case?",
    "A binary decision tree must have at least n! leaves. Its height is at least ⌈log₂(n!)⌉. Some comparison trees need more. How can we narrow the gap between achievable and necessary heights?",
    "Represent a partial order after each comparison. Find a rule that discards equivalent branches, then test the rule against exhaustive results for small n.",
    "https://oeis.org/A036604",
  ],
  [
    "length",
    2,
    "Length generalization in transformers",
    "Length generalization",
    "Which changes to positional encoding help a small transformer count symbols in sequences much longer than those it saw in training?",
    "Train on strings of length 8–32 over a binary alphabet. Predict the number of ones as digits. Test on lengths 33–64 and 65–128. Keep the parameter and training budgets fixed.",
    "Report exact accuracy by length across three seeds. Include a trivial counting baseline and the training code. Distinguish a failure in the output format from a failure to count.",
    "https://arxiv.org/abs/2305.19466",
  ],
  [
    "sums",
    0,
    "Erdős’s distinct subset sums problem",
    "Additive combinatorics",
    "How small can the largest of n distinct positive integers be if every subset must have a different sum?",
    "Powers of two give a construction with largest element 2ⁿ⁻¹. Can we prove that every construction needs a largest element at least c · 2ⁿ for some fixed c > 0?",
    "Enumerate small sets in increasing order. Prune a branch if two partial sums coincide. Explain why the pruning cannot remove a valid solution.",
    "https://www.erdosproblems.com/1",
  ],
  [
    "matrix",
    1,
    "Matrix multiplication complexity",
    "Complexity theory",
    "Can two n × n matrices be multiplied in O(n²⁺ᵋ) arithmetic operations for every ε > 0?",
    "The familiar algorithm uses roughly n³ multiplications. Exploring algorithms for small blocks can reveal ways to reuse intermediate products.",
    "Start with a 2 × 2 block identity. Expand it symbolically and check every coefficient before counting multiplications.",
    "https://arxiv.org/abs/2210.10173",
  ],
  [
    "revision",
    2,
    "Self-correction in language models",
    "Reasoning",
    "Can a model predict when revising an answer will improve it without seeing the answer key?",
    "Compare a policy that always revises with a policy that revises only on low confidence. Use held-out arithmetic questions and match total inference cost.",
    "Count both correct-to-wrong and wrong-to-correct changes. Publish prompts, model version, sampling settings and the full scoring rule.",
    "https://arxiv.org/abs/2310.01798",
  ],
  [
    "union",
    0,
    "Union-closed sets conjecture",
    "Combinatorics",
    "Must some element belong to at least half the sets of every finite union-closed family containing a nonempty set?",
    "A family is union-closed when the union of any two members also belongs to the family. A counterexample would have every element occur in strictly fewer than half of its members.",
    "Generate small families, close them under union and tabulate maximum element frequency. Which families attain exactly one half?",
    "https://arxiv.org/abs/2211.09055",
  ],
  [
    "graph",
    1,
    "Graph isomorphism problem",
    "Graph algorithms",
    "Can one decide in polynomial time whether two graphs differ only in how their vertices are named?",
    "A matching list of vertex degrees is necessary but insufficient. A stronger test repeatedly colors each vertex according to the colors of its neighbors.",
    "Construct two nonisomorphic graphs the refinement test cannot distinguish. Try a stronger invariant and specify the class it separates.",
    "https://arxiv.org/abs/1512.03547",
  ],
  [
    "compute",
    2,
    "Adaptive inference in language models",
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
    "Collatz conjecture",
    "Number theory",
    "Does every positive integer reach 1 if you keep halving even numbers and replacing each odd number with three times its value plus one?",
    "A long trajectory can climb far above its starting value before falling. Checking any finite range still leaves infinitely many other starting values.",
    "Compare neighboring starting numbers. Find a pair whose trajectories merge and explain why the remaining steps must be identical.",
    "https://oeis.org/A006577",
  ],
  [
    "transit",
    3,
    "Exoplanet detection by the transit method",
    "Exoplanets",
    "How small a planet could we detect in the brightness measurements of a noisy star?",
    "A transiting planet blocks some of its star’s light. With a uniformly bright star and a non-grazing transit, the fractional dip is approximately the squared ratio of their radii. Starspots and eclipsing stars can also cause dips.",
    "Vary the radius ratio in the simulator. Compare the depth to the amount of scatter, then check a known system in the NASA Exoplanet Archive.",
    "https://exoplanetarchive.ipac.caltech.edu/",
  ],
  [
    "timing",
    3,
    "Transit timing uncertainty",
    "Observation planning",
    "How does uncertainty in a planet’s orbital period affect the best time to observe it again?",
    "A small uncertainty in the period can build up over many orbits. A useful observing window accounts for that drift, the duration of the event and conditions at the telescope.",
    "Choose a published transit epoch and period. Compare predicted centers to later observations using one consistent time standard.",
    "https://exoplanetarchive.ipac.caltech.edu/",
  ],
  [
    "orbits",
    3,
    "Kepler’s third law and exoplanet orbits",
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

// Independent investigations. Each is a scoped research prompt, not a claimed discovery.
const investigations = [
  [
    [
      "packing",
      "Geometry",
      "Circle packing in a square",
      "How much empty space is unavoidable when equal circles share a square?",
      "Compare a square grid with staggered rows for 11 circles. Record the smallest pairwise distance and the distance to each wall.",
      "Search for a layout that beats both, and publish the coordinates.",
    ],
    [
      "triangles",
      "Discrete geometry",
      "Heilbronn triangle problem",
      "Where should ten points go in a unit square to make the smallest triangle as large as possible?",
      "Start with six points. Compute the signed area of every triple, including collinear triples.",
      "Perturb the worst triple and check whether another one takes its place.",
    ],
    [
      "walk",
      "Probability",
      "First-passage times for random walks",
      "How does a reflecting boundary change the time a random walker takes to find home?",
      "Simulate walks on a short interval with an absorbing left edge and a reflecting right edge.",
      "Compare the median and mean hitting times across starting positions.",
    ],
    [
      "knots",
      "Topology",
      "Knot simplification with Reidemeister moves",
      "How often can a simple local move undo a complicated knot diagram?",
      "Draw a closed loop with three removable crossings. Write down every move that simplified it.",
      "Look for two diagrams where greedy crossing removal gets stuck.",
    ],
    [
      "tiles",
      "Tiling",
      "Local patterns in substitution tilings",
      "How much of a tiling must you see to predict the tile beside it?",
      "Choose a substitution tiling and catalogue all patches within one edge of a tile.",
      "Increase the patch radius and compare ambiguous continuations.",
    ],
    [
      "gaps",
      "Number theory",
      "Gaps between consecutive primes",
      "How well does a simple random model reproduce unusually long gaps between consecutive primes?",
      "Tabulate gaps for primes below 10,000 and compare equal-width intervals.",
      "Repeat with an odd-number sampling model and report where it breaks.",
    ],
    [
      "fair",
      "Game theory",
      "Envy-free cake cutting",
      "How sensitive is a fair division of a cake to small mistakes in where people make cuts?",
      "Give three players different piecewise constant valuations. Calculate the value each sees in each slice.",
      "Shift a cut by one percent and measure the largest resulting envy.",
    ],
    [
      "billiards",
      "Dynamics",
      "Periodic orbits in polygonal billiards",
      "Which launch angles bring a billiard ball back to its starting point?",
      "Unfold a rectangular table into reflected copies and draw three trajectories from the same point.",
      "Replace one corner with a slanted edge and track what changes.",
    ],
    [
      "roots",
      "Polynomials",
      "Roots of random polynomials",
      "How does the choice of random coefficients change where polynomial roots cluster?",
      "Plot roots of 100 degree-eight polynomials with coefficients chosen from −1 and 1.",
      "Repeat with continuous coefficients and quantify the radial spread.",
    ],
    [
      "colour",
      "Graph theory",
      "Greedy graph coloring",
      "How many extra colours can a greedy graph colouring use when the vertex order changes?",
      "Enumerate all orderings of a path on six vertices. Count colours used by first-fit.",
      "Find a small family where two orderings give a growing gap.",
    ],
    [
      "spiral",
      "Sequences",
      "Square spirals and residue patterns",
      "What patterns in a square number spiral survive a change of starting corner?",
      "Map the first 225 integers to a spiral and derive the formulas for its four diagonals.",
      "Compare residue frequencies across diagonals and explain a visible stripe.",
    ],
    [
      "voters",
      "Social choice",
      "The spoiler effect in voting",
      "How often does adding a candidate change the winner among the original choices?",
      "Enumerate three-voter rankings for three candidates under a scoring rule with a fixed tie policy.",
      "Compare two scoring rules and publish a minimal reversal.",
    ],
  ],
  [
    [
      "cache",
      "Systems",
      "Cache replacement policies",
      "When does remembering the most recent request waste a small cache?",
      "Replay a cyclic list of five items through a four-slot cache under FIFO and LRU.",
      "Find two access patterns that reverse the ranking of the policies.",
    ],
    [
      "routing",
      "Algorithms",
      "Dynamic shortest paths",
      "How much of a shortest-path tree needs to change when a single road closes?",
      "Remove each edge of a small weighted map in turn and recompute distances.",
      "Separate unreachable vertices from detours and compare repair costs.",
    ],
    [
      "parser",
      "Languages",
      "Ambiguity in context-free grammars",
      "How short can an ambiguous expression be under a grammar you design?",
      "Write a grammar for addition and multiplication without precedence. Draw two parse trees for the same expression.",
      "Add one grammar rule and count the remaining ambiguities through length nine.",
    ],
    [
      "queue",
      "Scheduling",
      "Queue scheduling and waiting times",
      "Can a scheduling policy shorten average waits without making the longest wait worse?",
      "Compare arrival order with shortest-job-first on twelve jobs with staggered arrivals.",
      "Vary the frequency of long jobs and publish the full wait distributions.",
    ],
    [
      "compression",
      "Information",
      "Run-length encoding of images",
      "Which order of reading pixels gives the shortest run-length description?",
      "Encode the same binary image row by row and column by column, counting run lengths and headers.",
      "Test a space-filling traversal on diagonal stripes and noisy images.",
    ],
    [
      "mesh",
      "Graphics",
      "Polygon simplification",
      "Which features of a silhouette survive the removal of half its vertices?",
      "Simplify a polygon with a distance threshold and measure the area lost.",
      "Compare errors at sharp corners with errors on smooth arcs.",
    ],
    [
      "consensus",
      "Distributed systems",
      "Rumor spreading in networks",
      "How does the shape of a network affect the speed of a rumour?",
      "Simulate one random neighbour contact per node per round on a ring and a star.",
      "Match the number of edges and compare times to reach the last node.",
    ],
    [
      "undo",
      "Data structures",
      "Delta encoding for version history",
      "How much memory can an editor save by keeping differences between versions?",
      "Replay insertions and deletions with snapshots and an operation log.",
      "Measure reconstruction time for different checkpoint intervals.",
    ],
    [
      "bins",
      "Online algorithms",
      "First-fit bin packing",
      "Which sequence of parcels wastes the most space in a first-fit packing strategy?",
      "Enumerate short sequences with sizes 2, 3 and 6 in bins of capacity 10.",
      "Find an ordering that increases the bin count and compare with an optimal packing.",
    ],
    [
      "pixels",
      "Rendering",
      "Temporal aliasing in computer graphics",
      "How few samples per pixel can keep moving edges visually stable?",
      "Render a line at ten subpixel offsets with centre and four-point sampling.",
      "Measure changes in total brightness and frame-to-frame flicker.",
    ],
    [
      "searchtree",
      "Data structures",
      "Move-to-root search trees",
      "When does moving a recently accessed key to the root pay off?",
      "Count comparisons and rotations for repeated lookups of one key.",
      "Change the popular key halfway through a run and measure recovery time.",
    ],
    [
      "diff",
      "Software engineering",
      "Readability of text diffs",
      "Do shorter text diffs make changes easier to understand?",
      "Compare character and line edits for a paragraph with a moved sentence.",
      "Develop a metric that penalises fragmented changes and test it on five examples.",
    ],
  ],
  [
    [
      "confidence",
      "Calibration",
      "Confidence calibration in classifiers",
      "When a model says it is 90% confident, how often is it right?",
      "Collect confidence estimates and correctness on a small set with known answers.",
      "Compare calibration before and after paraphrasing the questions.",
    ],
    [
      "order",
      "Evaluation",
      "Answer order bias in language models",
      "Does a model favour the first choice on multiple-choice questions?",
      "Rotate answer options while preserving the correct answer and use a fixed prompt.",
      "Report accuracy by position and the number of inconsistent choices.",
    ],
    [
      "forget",
      "Continual learning",
      "Catastrophic forgetting",
      "Which earlier examples are lost first when a model learns a new task?",
      "Train a small classifier on two successive groups of synthetic shapes and retest the first group.",
      "Compare rehearsal with retraining under an equal update budget.",
    ],
    [
      "digits",
      "Representations",
      "Arithmetic generalization across number bases",
      "Does an arithmetic strategy survive a change from decimal to another base?",
      "Generate equivalent addition questions in bases five and ten with explicit digit rules.",
      "Separate mistakes involving a carry from digit interpretation errors.",
    ],
    [
      "noise",
      "Robustness",
      "Learning with noisy labels",
      "Which examples become unreliable when a small fraction of training labels are flipped?",
      "Train a simple classifier on two synthetic clusters and flip labels near their boundary.",
      "Compare those errors with random label flips over multiple seeds.",
    ],
    [
      "prompt",
      "Language",
      "Prompt sensitivity in language models",
      "How much do tiny wording changes alter a model’s predictions?",
      "Write five equivalent prompts for a fixed classification task and check them by hand.",
      "Compare prediction agreement with accuracy on the same held-out cases.",
    ],
    [
      "budget",
      "Model selection",
      "Majority voting at fixed inference cost",
      "When does voting across several small runs outperform one larger run?",
      "Set a fixed budget and compare single answers with majority votes from repeated samples.",
      "Group cases by disagreement and check whether errors are correlated.",
    ],
    [
      "shortcut",
      "Vision",
      "Shortcut learning in image classification",
      "Will a classifier use colour instead of shape when both predict the answer?",
      "Create circles and squares with a training colour bias and a balanced test set.",
      "Reverse the bias at test time and plot accuracy against training correlation.",
    ],
    [
      "context",
      "Retrieval",
      "Long-context retrieval",
      "Does the position of a fact affect whether a model can retrieve it?",
      "Hide a made-up fact in the start, middle or end of equally long passages.",
      "Change only the number of distractors and compare exact-match rates.",
    ],
    [
      "abstain",
      "Reliability",
      "Selective prediction and abstention",
      "How much accuracy can a model gain by declining uncertain questions?",
      "Rank predictions by confidence and remove the lowest ten percent.",
      "Plot accuracy against coverage and compare two confidence measures.",
    ],
    [
      "transfer",
      "Generalisation",
      "Sequence generalization across alphabets",
      "Can a sequence model transfer a learned rule to a new alphabet?",
      "Construct a copy-and-reverse task and reserve some symbols entirely for testing.",
      "Compare renamed symbols with longer sequences to isolate two failure modes.",
    ],
    [
      "judges",
      "Evaluation",
      "Position bias in LLM judges",
      "Does a model judging two written answers change its preference if their order is reversed?",
      "Blind the authors of ten answer pairs and evaluate both orders under one rubric.",
      "Report ties and reversals separately, then vary the length of one answer.",
    ],
  ],
  [
    [
      "twins",
      "Stellar astronomy",
      "Eclipsing binaries and planetary transits",
      "Can unequal eclipse depths distinguish a binary star from a transiting planet?",
      "Fold a public light curve at a candidate period and again at twice that period.",
      "Compare odd and even depths with uncertainty estimates.",
    ],
    [
      "dust",
      "Interstellar matter",
      "Interstellar reddening of star clusters",
      "How much does foreground dust change a star cluster’s apparent colour?",
      "Plot a colour–magnitude diagram for a compact cluster using a consistent catalogue selection.",
      "Compare regions of the same cluster and discuss membership uncertainty.",
    ],
    [
      "rotation",
      "Stellar physics",
      "Stellar rotation from light curves",
      "Do successive segments of a star’s brightness record imply the same rotation period?",
      "Pick a variable star and estimate the time between recurring peaks in two separate windows.",
      "Check whether a harmonic or a data gap could explain the difference.",
    ],
    [
      "moon",
      "Lunar science",
      "Lunar crater depth from shadows",
      "How accurately can a shadow in an orbital image reveal a crater’s depth?",
      "Choose a crater image with a known pixel scale and Sun elevation. Estimate depth assuming level ground.",
      "Repeat under a different illumination and compare the estimates.",
    ],
    [
      "galaxies",
      "Galaxies",
      "Pitch angles of spiral galaxies",
      "Does the pitch of a spiral arm change from the centre to the edge?",
      "Trace an arm on a nearly face-on galaxy and fit a logarithmic spiral in two radial bands.",
      "Vary the assumed galaxy centre and measure the effect on pitch.",
    ],
    [
      "flares",
      "Time series",
      "Stellar flare detection and sampling cadence",
      "Which stellar flares disappear when observations are spaced further apart?",
      "Inject synthetic flare profiles into a quiet light curve and average adjacent samples.",
      "Measure recovery as a function of amplitude and duration.",
    ],
    [
      "clusters",
      "Astrometry",
      "Star cluster membership from proper motion",
      "Can common motion reveal a cluster that is hard to see in a sky image?",
      "Compare proper motions for stars inside and just outside a candidate cluster.",
      "Add a parallax cut and estimate how many candidates change membership.",
    ],
    [
      "resonance",
      "Planetary systems",
      "Orbital period ratios and resonance",
      "How common are orbital period ratios close to simple fractions?",
      "Select confirmed multi-planet systems and calculate adjacent period ratios.",
      "Compare distances to 2:1 and 3:2 with a shuffled baseline and discuss selection effects.",
    ],
    [
      "limb",
      "Exoplanets",
      "Stellar limb darkening in transit models",
      "How does limb darkening change the inferred size of a planet?",
      "Simulate a central transit across a uniform disk and a disk that dims toward the edge.",
      "Fit both with a uniform model and report the radius bias.",
    ],
    [
      "seasons",
      "Planetary climate",
      "Orbital eccentricity and stellar irradiance",
      "How does orbital eccentricity redistribute sunlight through a planet’s year?",
      "Sample a simple elliptical orbit at equal time intervals and compute inverse-square flux.",
      "Compare the largest flux with the time average at fixed semimajor axis.",
    ],
    [
      "comet",
      "Small bodies",
      "Comet brightness near perihelion",
      "Does a simple brightness law describe a comet equally well before and after its closest approach?",
      "Select a comet with measurements on both sides of perihelion and record observer distances.",
      "Match distance ranges and compare residuals from the same fitted law.",
    ],
    [
      "crowding",
      "Photometry",
      "Source blending in stellar photometry",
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

// Project-specific primers and prediction checks. Columns are context, question,
// correct option, alternative and explanation. Display order varies by project.
const insights = Object.fromEntries(
  `
packing|The closest pair of centers limits how large the disks can grow. A wall can impose an even tighter limit.|Two centers are 0.30 apart. Both are at least 0.20 from every wall. What radius lets the disks just touch?|0.15|0.30|Two radii fit between the centers. At 0.15 both disks still clear the walls.
triangles|Your score is the area of the smallest triangle among all triples. One bad triple can ruin an otherwise strong layout.|If three points lie on one line, what is the score?|Zero|It depends on the other points|That triple has height zero, so its area is zero. No triangle can have negative area.
walk|The first-passage time counts steps until the first visit to a target. A few unusually long walks can dominate the mean.|Three walks take 1, 2 and 30 steps. Which statistic is larger?|Mean|Median|The mean is 11 steps. The middle observation, or median, is only 2.
knots|Reidemeister moves change the drawing of a knot while preserving how its strand is tied.|Can a Reidemeister move add a crossing without changing the knot type?|Yes|No|A type I move can twist a small loop into the diagram. Crossing count depends on the drawing.
tiles|In a substitution tiling a fixed rule replaces each tile with a patch of smaller ones. Local repetition can survive without a repeating global grid.|Does one repeated patch prove the entire tiling is periodic?|No|Yes|Periodicity requires a nonzero translation that preserves every tile across the entire plane.
gaps|A prime gap is the difference between consecutive primes. Sampling odd candidates gives a baseline for testing how unusual a gap looks.|Which gap follows 23 in the list of primes?|6|4|25 is divisible by 5 and 27 by 3. The next prime is 29.
fair|People can value the same slice differently. A division is envy-free if each player values their own portion at least as much as anyone else’s.|A player values the three portions at 40%, 35% and 25% and receives the 35% portion. Is this envy-free?|No|Yes|The first portion is worth five percentage points more to this player. One envious player is enough.
billiards|Reflecting the table at a bounce turns a zigzag trajectory into a straight line through copies of the same table.|Does returning to one point in a different direction complete a periodic orbit?|No|Yes|The position and direction must both repeat for the motion to restart in the same state.
roots|A polynomial root is an input that makes the polynomial zero. Plotting complex roots turns a list of solutions into a pattern of points.|Where do both roots of x² + 1 lie?|On the unit circle|On the real axis|The roots are i and −i. Both have magnitude 1 and neither is real.
colour|First-fit coloring gives each vertex the smallest available color as vertices arrive. Earlier choices can make a later vertex expensive.|In a path A–B–C–D, visit A, D, B, C in that order. How many colors are used?|3|2|A and D get color 1. B gets 2. C now touches colors 1 and 2 and needs a third.
spiral|A number spiral wraps consecutive integers around a center. Each complete layer adds a ring of cells.|How many entries does a 5 × 5 spiral add beyond its 3 × 3 center?|16|12|There are 25 cells in the large square and 9 inside it. The difference counts each corner once.
voters|A spoiler can draw votes away from a leading candidate. The original voters can keep exactly the same preferences between the two original options.|A leads B by 52 to 48. A new candidate takes five votes from A. Who wins under plurality?|B|A|A falls to 47, B stays at 48 and the new candidate has 5. Only first choices count.
cache|A cache holds recently used items. Least recently used eviction removes the item that has gone untouched for longest.|A two-slot LRU cache receives A, B, A, C. Which item gets evicted?|B|A|The second A refreshes its position. B is now the least recently used item.
routing|Shortest paths minimize the sum of edge costs. Closing a road can change routes to destinations far beyond that road.|The only routes cost 4 and 7. After the cheaper route closes, how much does the best cost increase?|3|7|The new cost is 7. Subtract the original cost of 4 to get the increase.
parser|A grammar is ambiguous if one input has more than one parse tree. Different trees can produce different values.|Without precedence rules, can 2 + 3 × 4 have two values?|Yes|No|Grouping the addition first gives 20. Grouping the multiplication first gives 14.
queue|Waiting time measures how long a job waits before it starts. Running short jobs first can reduce the average while delaying a long job.|Jobs of length 8 and 2 arrive together. What is the mean wait if the short one runs first?|1|5|The short job starts immediately. The other waits two units. The average is one.
compression|Run-length encoding describes spans of identical pixels by their color and length. Scan order determines where spans break.|How many runs are in AAABBBAA?|3|2|AAA, BBB and AA form three separate runs even though only two symbols appear.
mesh|A simplified outline replaces chains of short segments with fewer long ones. Measure how far the new outline strays from the old one.|Which vertex can be removed with no change to a straight edge?|Its midpoint|A sharp corner|Removing a point between its two collinear neighbors leaves exactly the same segment.
consensus|In a synchronous network, newly informed nodes start sharing in the next round. Information can travel at most one edge per round.|Starting at A on A–B–C–D, how soon can D learn the message?|Round 3|Round 2|B learns in round one, C in round two and D in round three.
undo|Delta encoding saves the changes between versions. Restoring an old version may require replaying several changes.|A 100-byte file has three 5-byte deltas. Ignoring overhead, how much storage is needed?|115 bytes|300 bytes|Keep one 100-byte base and three changes of 5 bytes each.
bins|First-fit places each item in the earliest bin with enough remaining space. Reordering items can change the result.|With capacity 10, how many bins does first-fit use for 4, 4, 6, 6?|3|2|Both 4s enter bin one. The two 6s then need separate bins. Try alternating 4 and 6.
pixels|Sampling a moving shape only at fixed times can make it appear stationary or even reverse direction.|A marked wheel turns once between every pair of frames. How does the mark appear?|Stationary|Moving backward|Every sample sees the mark at exactly the same angle. Intermediate motion is invisible.
searchtree|A move-to-root tree promotes the most recently accessed key. It trades restructuring work now for a possible shortcut later.|Immediately after promoting a key, how many nodes does another lookup of that key visit?|1|2|The key is already at the root. The search finishes on the first comparison.
diff|A text diff records edits between two versions. Minimum edit cost alone does not determine which changes a reader will understand fastest.|Can two different edit scripts have the same length?|Yes|No|To turn AB into BA, move A to the end or B to the start. Each uses a deletion and an insertion.
confidence|A calibrated model should be right about 90% of the time on predictions it assigns 90% confidence.|A model is 90% confident on 100 answers and gets 72 right. What is the calibration gap in this group?|18 percentage points|28 percentage points|Subtract 72% accuracy from 90% confidence. The model is overconfident on this group.
order|An answer-order test shuffles the options while keeping their content fixed. Match predictions to the answer text after each shuffle.|The correct answer moves from A to C. What should stay fixed for a consistent model?|The answer text|The letter A|The label is arbitrary. Remapping it separates position preference from a real change of answer.
forget|Training on a new task can erode performance on earlier tasks. Retest the same held-out examples before and after training.|Old-task accuracy drops from 88% to 73%. How large is the drop?|15 percentage points|73 percentage points|The difference is 88 minus 73. Keep the old evaluation set fixed to make this comparison meaningful.
digits|A numeral’s value depends on its base. Changing the notation while preserving the underlying operation tests whether a learned rule transfers.|What is 11 in base two, written in decimal?|3|11|The first digit contributes two and the second contributes one.
noise|A flipped training label tells a model the wrong answer. A clean evaluation set lets you measure how much the corrupted training examples matter.|Where should you inject noise to isolate the effect of noisy training labels?|Training set only|Test set only|Changing test labels corrupts the measurement itself. Keep a clean reference for comparison.
prompt|A prompt sensitivity test compares equivalent instructions on the same examples. Repeated runs reveal ordinary sampling variation.|What should stay fixed when isolating wording changes?|Model and evaluation set|Only the number of questions|Changing which examples are scored could explain a difference even if wording has no effect.
budget|Majority voting combines several sampled answers into one prediction. To compare it fairly with a single long run, account for every sample.|At 300 tokens per run, how many complete runs fit in 1,000 tokens?|3|4|Three runs use 900 tokens. A fourth would bring the total to 1,200.
shortcut|A classifier may learn an accidental correlation, such as background color, instead of the intended feature.|What test best exposes a color shortcut in a shape classifier?|Swap the colors|Repeat the training images|Break the correlation while preserving the shapes. Then see whether predictions follow the colors.
context|A retrieval test hides a known fact in a longer passage. Move the fact while keeping the length and question fixed.|Which comparison isolates the effect of position?|Same fact at two positions|Two facts at one position|Changing just the position keeps the target information identical.
abstain|A model can decline uncertain cases. Coverage is the fraction it answers. Accuracy on answered cases needs to be reported alongside it.|The model answers 80 of 100 questions and gets 72 right. What is its accuracy on answered cases?|90%|72%|Divide 72 by 80. Coverage is 80%, so the accuracy figure alone omits how many cases it skipped.
transfer|A sequence rule can be independent of the symbols used. Renaming symbols tests whether a model learned their relationships.|Map A to X and B to Y. Which sequence preserves the pattern ABA?|XYX|XYY|The first and last symbols must match while the middle one differs.
judges|A judge can favor the first response even when its content changes. Reverse the order to test whether the preference follows the answer.|The first answer wins both before and after swapping. Did the judge select the same text twice?|No|Yes|The two texts traded places. Repeat with many pairs to distinguish a systematic bias from noise.
twins|Two stars can eclipse one another in turn. Different surface brightnesses can produce alternating deep and shallow dips.|Which pattern gives a reason to investigate an eclipsing pair?|Alternating depths|A constant baseline alone|Successive eclipses can block different amounts of light. This clue alone cannot confirm a binary.
dust|Interstellar dust usually dims blue light more strongly than red light. A distant cluster can look redder than it really is.|Which color is usually attenuated more strongly by dust?|Blue|Red|Shorter visible wavelengths typically suffer greater extinction along the same line of sight.
rotation|A dark starspot can rotate in and out of view, leaving a repeating dip in the measured brightness.|A single persistent spot faces us on days 2, 8 and 14. What period does this suggest?|6 days|12 days|Consecutive returns are six days apart. Multiple spots can complicate the interpretation.
moon|A shadow and the local angle of the Sun give a height estimate when the surrounding ground is level.|At 45° solar elevation, a vertical rim casts a 100 m shadow on flat ground. How high is it?|100 m|50 m|Height equals shadow length times the tangent of the elevation. At 45° the tangent is one.
galaxies|Pitch angle measures how far a spiral arm departs from a circle centered on the galaxy.|Which arm winds more tightly around the center?|Pitch angle 8°|Pitch angle 28°|An angle near zero follows a nearly circular path. Deproject the image before comparing arms.
flares|A flare is a brief rise in stellar brightness. Sampling cadence describes the interval between measurements.|Which cadence is more likely to catch a two-minute flare with short exposures?|30 seconds|10 minutes|Ten-minute gaps can contain the entire flare. Faster sampling records more of its shape.
clusters|Proper motion is a star’s apparent movement across the sky over time. Stars moving together may share a physical origin.|Which extra measurement helps distinguish nearby stars from distant ones?|Parallax|Image file size|Parallax constrains distance. A shared motion and similar distances strengthen a membership case.
resonance|Planets near a simple ratio of orbital periods are candidates for resonance. Establishing resonance also requires dynamical evidence.|Two planets orbit in 6 and 9 days. What is the longer-to-shorter period ratio?|3 to 2|2 to 1|Divide both periods by 3. The ratio alone cannot prove resonance.
limb|A star’s visible disk is often dimmer at its edge. A planet blocks different amounts of light depending on where it crosses.|For equal covered area, where is the dip usually deeper on a limb-darkened star?|Near the center|Near the edge|The same patch of sky contains more stellar light near the center.
seasons|An eccentric orbit changes the distance between a planet and its star. Received light per unit area varies with the inverse square of distance.|If the distance doubles, how much of the original flux remains?|One quarter|One half|The same luminosity spreads across four times the area at twice the distance.
comet|Near perihelion a comet is closest to the Sun. Its apparent brightness also depends on the distance to the observer.|What should you match when comparing brightness before and after perihelion?|Both distances|Only the calendar date|Control the distances to the Sun and observer so that geometry does not masquerade as a change in activity.
crowding|Even a point source spreads out in a telescope image. Overlapping light profiles can look like one source.|With fixed blur and brightness, what makes two stars easier to separate?|Greater separation|Smaller separation|As the peaks move apart, the valley between their light profiles becomes easier to distinguish.
`
    .trim()
    .split("\n")
    .map((line) => {
      const [id, ...parts] = line.split("|");
      return [id, parts];
    }),
);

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
// The catalog owns project names for cards, search, reader and the local connector.
for (const [id, lab] of Object.entries(experiments)) {
  lab.title = problems.find((p) => p.id === id).title;
}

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
const calculators = Object.keys(experiments);
const ids = [...calculators, ...prompts.map((p) => p.id)];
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
      project: { type: "string", enum: calculators },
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
      title: problems.find((p) => p.id === k).title,
      interactive: calculators.includes(k),
      field: fields[problems.find((p) => p.id === k).f],
    }));
  check(ids.includes(id), "Choose a project from list_projects.");
  const p = problems.find((p) => p.id === id),
    spec = labs[id],
    url = "https://chosen-141.github.io/lemma/#project/" + id;
  if (name === "project_brief")
    return {
      question: p.question,
      context: p.context || insights[id][0],
      reference:
        p.url ||
        "https://scholar.google.com/scholar?q=" + encodeURIComponent(p.title),
      url,
      tasks: [
        ...(spec?.tasks || [p.start, p.next]),
        "Check a result independently.",
      ],
      inputs: spec?.inputs || [],
      examples: experiments[id]?.choices || [],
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
  check(
    !!spec,
    "This guided project has a research plan instead of a calculator. See project_brief.",
  );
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
