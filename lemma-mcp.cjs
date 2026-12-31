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
    "Aerial view of a highway interchange",
  ],
  [
    "ai",
    "AI / ML",
    "Study what models learn, where they fail and whether published results hold on new data.",
    "Evaluate a model",
    "Breaking waves seen from above",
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
    "Select a confirmed Kepler planet. Compare the published transit depth against the squared planet-to-star radius ratio and document possible reasons for a difference.",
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

// Proposed research directions. Each source names the reference or dataset, not an affiliation.
const briefs = [
  {
    id: "m-square-peg",
    f: 0,
    title: "Square peg problem",
    topic: "Topology",
    type: "Open problem",
    question:
      "Does every simple closed curve in the plane pass through all four corners of some square?",
    context:
      "Smooth curves have this property. A rough loop poses a subtler problem because squares on increasingly accurate approximations might shrink to a single point.",
    start:
      "Trace the smoothness assumptions in the rectangular peg theorem cited by MathWorld. Mark each step that uses a tangent.",
    next: "Choose a polygon with a sharp corner and study which of those steps survive rounding the corner by smaller and smaller arcs.",
    output:
      "A diagram and a proof audit identifying the limit that still needs control.",
    url: "https://mathworld.wolfram.com/SquareInscribing.html",
    source: "MathWorld · Square Inscribing",
    art: "collatz",
  },
  {
    id: "a-radius-valley",
    f: 3,
    title: "The exoplanet radius valley",
    topic: "Exoplanets",
    type: "Data study",
    question:
      "Does the gap between rocky planets and larger sub-Neptunes shift with orbital period?",
    context:
      "Planets just under twice the size of Earth appear less common than their smaller and larger neighbors. The location of this dip can help distinguish explanations for how planets lose their atmospheres.",
    start:
      "Download confirmed Kepler transiting planets with radii between one and four Earth radii. Record the radius uncertainties and keep one measurement per planet.",
    next: "Split the sample into periods of 1–10 and 10–100 days. Shift the histogram bins and resample whole systems to see how reliably the dip appears.",
    output: "Two radius distributions with an uncertainty range for each dip.",
    url: "https://exoplanetarchive.ipac.caltech.edu/cgi-bin/TblView/nph-tblView?app=ExoTbls&config=PS",
    source: "NASA Exoplanet Archive · Planetary Systems",
    art: "transit",
  },
  {
    id: "cs-roads",
    f: 1,
    title: "Shortest paths on California’s road network",
    topic: "Graph algorithms",
    type: "Data study",
    question:
      "How much of a road network does a search need to visit before it finds the shortest route?",
    context:
      "A road map is a graph with long chains and occasional busy junctions. With no travel times in this dataset, the shortest path counts road segments rather than minutes.",
    start:
      "Take the largest connected component of roadNet-CA. Choose 100 pairs of intersections using a fixed seed.",
    next: "Compare ordinary and bidirectional breadth-first search on the same pairs. Verify identical distances and count visited vertices by distance band.",
    output: "A reproducible table of search work by route length.",
    url: "https://snap.stanford.edu/data/roadNet-CA.html",
    source: "Stanford SNAP · roadNet-CA",
    art: "routing",
  },
  {
    id: "ai-tydi",
    f: 2,
    title: "Answer retrieval in Indonesian and English",
    topic: "Multilingual NLP",
    type: "Data study",
    question:
      "How often can a word-matching system locate the sentence containing an answer in each language?",
    context:
      "TyDi QA includes questions that people wrote in their own languages. Indonesian word formation gives a simple retrieval system a reason to miss related words that share a root.",
    start:
      "Sample English and Indonesian development passages from TyDi QA GoldP. Rank sentences by overlap with the question and check the top sentence against the annotated answer span.",
    next: "Repeat with character sequences of length four. Match passages by sentence count and inspect errors caused by sentence splitting before interpreting any language gap.",
    output: "A bilingual retrieval comparison with annotated misses.",
    url: "https://github.com/google-research-datasets/tydiqa",
    source: "TyDi QA GoldP",
    art: "mesh",
  },
  {
    id: "ai-snli",
    f: 2,
    title: "Annotation artifacts in SNLI",
    topic: "Language inference",
    type: "Replication",
    question:
      "Can a classifier predict whether two sentences contradict each other by reading only the second sentence?",
    context:
      "SNLI pairs a description with a proposed inference. Words used by the people who wrote the inferences may give away the label before a model has compared the two sentences.",
    start:
      "Remove unlabeled pairs and train logistic regression on word counts from the second sentence alone. Use the development split to choose regularization.",
    next: "Compare test accuracy with the most common label and a two-sentence model. Inspect the ten words most associated with each label.",
    output: "A table of held-out scores and the words that predict each label.",
    url: "https://www.tensorflow.org/datasets/catalog/snli",
    source: "Stanford Natural Language Inference",
    art: "order",
  },
  {
    id: "m-goldbach",
    f: 0,
    title: "Goldbach’s conjecture",
    topic: "Additive number theory",
    type: "Open problem",
    question:
      "Can you write every even integer greater than 2 as the sum of two primes?",
    context:
      "The number 26 has three unordered representations, including 13 + 13. The striking feature is how sharply this count varies between nearby even numbers.",
    start:
      "Read the source’s discussion of representation counts. Plot the number of unordered prime pairs for each even number up to 100,000.",
    next: "Group the even numbers by their remainders modulo 3 and 5. Explain which prime pairs each remainder rules out, treating 3 and 5 separately.",
    output:
      "An annotated plot explaining the bands in the representation counts.",
    url: "https://mathworld.wolfram.com/GoldbachConjecture.html",
    source: "MathWorld · Goldbach’s conjecture",
    art: "spiral",
  },
  {
    id: "cs-cliques",
    f: 1,
    title: "Collaboration and triangle counting",
    topic: "Network science",
    type: "Data study",
    question:
      "Which ordering of authors makes counting closed collaboration triangles cheapest?",
    context:
      "If a pair of researchers share many collaborators, a naive search visits the same triangles repeatedly. Orienting edges first can reduce redundant work.",
    start:
      "Download ca-GrQc and remove loops and duplicate edges. Count triangles by intersecting sorted neighbor lists.",
    next: "Repeat with edges ordered by degree and by removal of the lowest-degree vertex. Match the total counts before comparing intersections.",
    output: "Code and a plot of intersection cost by vertex degree.",
    url: "https://snap.stanford.edu/data/ca-GrQc.html",
    source: "Stanford SNAP · ca-GrQc",
    art: "graph",
  },
  {
    id: "ai-hans",
    f: 2,
    title: "Syntactic heuristics in HANS",
    topic: "Language inference",
    type: "Data study",
    question:
      "Which sentence structures make an inference model mistake shared words for shared meaning?",
    context:
      "If a dog chases a cat, it does not follow that the cat chases the dog. HANS groups sentence pairs by the grammatical patterns that make errors like this tempting.",
    start:
      "Run a small inference model trained on MultiNLI on a balanced sample from each HANS template. Record the model revision and sampled IDs.",
    next: "Combine neutral and contradiction predictions into the non-entailment class. Report recall separately for each class and template to expose one-sided errors.",
    output: "A template-level error map and annotated sentence pairs.",
    url: "https://github.com/tommccoy1/hans",
    source: "HANS benchmark",
    art: "undo",
  },
  {
    id: "a-host-metals",
    f: 3,
    title: "Giant planets and stellar metallicity",
    topic: "Planet formation",
    type: "Data study",
    question:
      "Do hosts of short-period giant planets contain more iron than hosts of longer-period giants?",
    context:
      "A star carries a chemical record of the material that formed its planets. Surveys also favor certain stars and orbits, which can change the pattern we see.",
    start:
      "Select giant planets found by radial velocity with minimum masses of 0.5–5 Jupiter masses. Keep iron abundances reported as [Fe/H] and group by host.",
    next: "Compare hosts with a giant inside a 10-day orbit to hosts whose known giants all take over 100 days. Match stellar temperatures and repeat within one survey.",
    output:
      "A comparison of host star abundances with the survey selection documented.",
    url: "https://exoplanetarchive.ipac.caltech.edu/docs/API_PS_columns.html",
    source: "NASA Exoplanet Archive · Planetary Systems",
    art: "flares",
  },
  {
    id: "m-conway-99",
    f: 0,
    title: "Conway’s 99-graph problem",
    topic: "Graph theory",
    type: "Open problem",
    question:
      "Can 99 people each know 14 others if friends share one mutual friend and strangers share exactly two?",
    context:
      "Assume every friendship goes both ways. Pick one person and their 14 friends must form seven pairs, leaving very little freedom for the other 84 people.",
    start:
      "Use the parameters in the problem statement to show that each of the other 84 people knows two of the 14 friends from different pairs.",
    next: "Prove that each possible choice occurs exactly once. Derive constraints on friendships among those 84 people.",
    output:
      "A labeled neighborhood diagram and a checklist for testing candidate networks.",
    url: "https://epoch.ai/frontiermath/open-problems/conway-99-graph",
    source: "Epoch AI · Conway’s 99-Graph Problem",
    art: "graph",
  },
  {
    id: "cs-communities",
    f: 1,
    title: "Community detection in email networks",
    topic: "Clustering",
    type: "Data study",
    question:
      "How closely do groups inferred from email links correspond to recorded departments?",
    context:
      "Email exchanges can span departments, so disagreement with department labels can reveal cross-team links. The archive includes both a communication graph and department identifiers.",
    start:
      "Turn email-Eu-core into a simple undirected graph. Record your treatment of isolated nodes and reciprocal edges.",
    next: "Run label propagation with ten seeds and compare the partitions to the supplied labels using adjusted mutual information. Report only aggregate results.",
    output:
      "A stability plot and an explanation of the main sources of disagreement.",
    url: "https://snap.stanford.edu/data/email-Eu-core.html",
    source: "Stanford SNAP · email-Eu-core",
    art: "consensus",
  },
  {
    id: "ai-squad",
    f: 2,
    title: "Disagreement over answer spans in SQuAD",
    topic: "Reading comprehension",
    type: "Data study",
    question:
      "How much does the choice of a human reference answer affect a model’s exact-match score?",
    context:
      "Several readers can locate the same answer and still disagree about where it begins or ends. A score based on one reference can penalize a correct answer that another reader accepted.",
    start:
      "Select answerable SQuAD 2.0 development questions with at least three references. Save predictions from a small extractive model on a fixed sample.",
    next: "Score each prediction against one randomly chosen reference and against all references using the official normalization. Repeat the draw and inspect the largest differences.",
    output:
      "An estimate of score variation and a list of disputed answer boundaries.",
    url: "https://rajpurkar.github.io/SQuAD-explorer/",
    source: "Stanford Question Answering Dataset",
    art: "context",
  },
  {
    id: "a-tess-followup",
    f: 3,
    title: "Follow-up priorities in the TESS catalog",
    topic: "Survey bias",
    type: "Data study",
    question:
      "Which TESS candidates still await a verdict, and how strongly does that depend on the brightness of their star?",
    context:
      "A possible planet can remain a candidate for years while observers gather evidence. Fainter stars make some follow-up measurements more difficult.",
    start:
      "Save a dated copy of the TESS Objects of Interest table. Group objects by TOI creation year, host magnitude and follow-up disposition.",
    next: "Compare the fraction still listed as candidates across brightness ranges within each year. Separate known planets and ambiguous cases before repeating the analysis.",
    output:
      "A chart of unresolved candidates by TOI creation year and star brightness.",
    url: "https://exoplanetarchive.ipac.caltech.edu/docs/API_TOI_columns.html",
    source: "NASA Exoplanet Archive · TESS Objects of Interest",
    art: "timing",
  },
  {
    id: "m-perfect-cuboid",
    f: 0,
    title: "Perfect cuboid problem",
    topic: "Diophantine equations",
    type: "Open problem",
    question:
      "Can a rectangular box have whole-number edges, face diagonals and a whole-number diagonal through its center?",
    context:
      "An Euler brick already satisfies the conditions on all six faces. The remaining diagonal links three right triangles that share edges.",
    start:
      "Recheck the face diagonals of the Euler brick with edges 44, 117 and 240. Compare its squared space diagonal with the nearest squares.",
    next: "Collect Euler bricks from the published examples. Test which squared space diagonals fail to be squares modulo 7, 11 or 13 and prove each exclusion.",
    output:
      "A reproducible table of Euler bricks and proofs of the exclusions.",
    url: "https://mathworld.wolfram.com/PerfectCuboid.html",
    source: "MathWorld · Perfect Cuboid",
    art: "bins",
  },
  {
    id: "cs-ranking",
    f: 1,
    title: "PageRank on Wikipedia votes",
    topic: "Ranking",
    type: "Data study",
    question:
      "Which nodes move the most when the probability of following a link changes?",
    context:
      "A ranking can look stable overall even while individual positions move sharply. The Wikipedia vote graph gives a directed record of who voted on whom.",
    start:
      "Use the directed edges of Wiki-Vote and implement PageRank with uniform redistribution from nodes with no outgoing links.",
    next: "Compare damping factors from 0.6 to 0.95 with the same convergence tolerance. Track rank correlation and overlap in the top 50.",
    output: "A sensitivity curve with the stopping rule and code.",
    url: "https://snap.stanford.edu/data/wiki-Vote.html",
    source: "Stanford SNAP · Wiki-Vote",
    art: "voters",
  },
  {
    id: "ai-paws",
    f: 2,
    title: "Word order and paraphrase detection in PAWS",
    topic: "Semantics",
    type: "Data study",
    question:
      "Do adjacent word pairs help a model tell when nearly identical sentences mean different things?",
    context:
      "A flight from Lima to Quito and its return trip share nearly every word. PAWS includes sentence pairs with unusually high word overlap, making the direction of a relationship particularly important.",
    start:
      "Use the labeled PAWS-Wiki training set to fit a classifier on word overlap and sentence lengths. Train a second model that also measures overlap between adjacent word pairs.",
    next: "Choose decision thresholds on development data. Compare test errors on reversed relationships and other pairs using a small hand-labeled sample.",
    output:
      "A reproducible comparison and a catalog of errors involving word order.",
    url: "https://github.com/google-research-datasets/paws",
    source: "PAWS-Wiki",
    art: "diff",
  },
  {
    id: "a-white-dwarfs",
    f: 3,
    title: "The white dwarf cooling sequence",
    topic: "Stellar evolution",
    type: "Data study",
    question:
      "How clearly does the nearby white dwarf sequence split into two branches in Gaia data?",
    context:
      "White dwarfs are the cooling remains of stars. Their colors and luminosities can reveal differences in mass and atmospheric composition.",
    start:
      "Select Gaia DR3 stars with parallaxes above 10 milliarcseconds and parallax signal-to-noise above 20. Use the parallax and G magnitude to calculate absolute magnitude.",
    next: "Plot absolute magnitude against BP minus RP color. Examine the faint blue sequence in narrow color slices and repeat with stricter photometry cuts.",
    output:
      "A color–magnitude diagram and measured branch separations where two peaks persist.",
    url: "https://gaia.aip.de/metadata/gaiadr3/gaia_source/",
    source: "Gaia DR3 · Gaia source table",
    art: "clusters",
  },
  {
    id: "m-hadwiger-nelson",
    f: 0,
    title: "Hadwiger–Nelson problem",
    topic: "Discrete geometry",
    type: "Open problem",
    question:
      "How many colors do you need to color the plane so that points exactly one unit apart always have different colors?",
    context:
      "A finite arrangement of points can force a lower bound for the entire plane. An upper bound requires a coloring rule that covers every point.",
    start:
      "Rebuild the seven-point Moser spindle from its two diamonds. Prove that a three-coloring forces the endpoints of each diamond to match.",
    next: "Compare that argument with one of the published five-color examples in the source. Look for a small set of repeated constraints and document them.",
    output: "An annotated graph showing which color choices force others.",
    url: "https://mathworld.wolfram.com/Hadwiger-NelsonProblem.html",
    source: "MathWorld · Hadwiger–Nelson problem",
    art: "colour",
  },
  {
    id: "cs-citation",
    f: 1,
    title: "Citation growth in high-energy physics",
    topic: "Bibliometrics",
    type: "Data study",
    question:
      "How much of the eventual citation ranking can we recover from a paper’s first year?",
    context:
      "Older papers have had longer to gather citations. Comparing publications from the same year gives a more informative baseline.",
    start:
      "Join cit-HepTh edges to submission dates. Choose a cohort with five complete years of later records and document missing dates.",
    next: "Rank by citations after one and five years. Compare with a shuffled ranking and report the effect of excluding undated papers.",
    output: "A cohort table and a rank comparison with uncertainty estimates.",
    url: "https://snap.stanford.edu/data/cit-HepTh.html",
    source: "Stanford SNAP · cit-HepTh",
    art: "undo",
  },
  {
    id: "a-kepler-binaries",
    f: 3,
    title: "Orbital periods of contact binaries",
    topic: "Binary stars",
    type: "Data study",
    question:
      "At what orbital periods do contact-like light curves become common among Kepler binaries?",
    context:
      "Two closely orbiting stars can distort each other and share an outer envelope. The shape of the brightness curve is a clue to their geometry.",
    start:
      "Download periods, morphology scores and Kepler magnitudes from the binary catalog. Inspect light curves at both ends of the morphology scale.",
    next: "Measure the fraction with high morphology scores in logarithmic period bins. Vary the threshold and compare bright and faint stars without treating the score as a physical classification.",
    output: "A period distribution with a gallery of borderline cases.",
    url: "https://keplerebs.villanova.edu/",
    source: "Kepler Eclipsing Binary Catalog",
    art: "twins",
  },
  {
    id: "m-pi-normal",
    f: 0,
    title: "Normality of π",
    topic: "Number theory",
    type: "Open problem",
    question:
      "Does every decimal digit block of length k occur in π with limiting frequency 1 in 10ᵏ?",
    context:
      "Equal counts for single digits would leave the behavior of longer blocks undecided. A repeating sequence can have perfectly balanced digits and miss most pairs entirely.",
    start:
      "Use a documented digit expansion of π. Count overlapping pairs and triples in successive prefixes, keeping leading zeros.",
    next: "Repeat the count for the decimal formed by concatenating the positive integers, which is known to be normal in base ten. Compare how the frequencies approach their targets.",
    output:
      "A frequency dataset with digit provenance and an explanation of what finite counts can establish.",
    url: "https://mathworld.wolfram.com/NormalNumber.html",
    source: "MathWorld · Normal Number",
    art: "digits",
  },
  {
    id: "cs-temporal",
    f: 1,
    title: "Reachability in temporal networks",
    topic: "Network science",
    type: "Data study",
    question:
      "How many paths disappear when every edge must occur in chronological order?",
    context:
      "An undated network can suggest a route that no message could have followed. This archive includes a timestamp for every directed interaction.",
    start:
      "Sort CollegeMsg by time and pick 50 source nodes active in the first week. Define how to handle simultaneous events.",
    next: "Compare reachable sets in a static graph and in a time-respecting traversal over identical windows. Keep results aggregated.",
    output: "A plot of the gap in reachability across window lengths.",
    url: "https://snap.stanford.edu/data/CollegeMsg.html",
    source: "Stanford SNAP · CollegeMsg",
    art: "length",
  },
  {
    id: "ai-fashion",
    f: 2,
    title: "Class-specific learning curves on Fashion-MNIST",
    topic: "Computer vision",
    type: "Data study",
    question:
      "Which clothing categories still benefit most from extra labeled images after overall accuracy levels off?",
    context:
      "A single accuracy curve hides differences between visually similar categories. A shirt and a pullover may demand many more examples than a shoe and a bag.",
    start:
      "Draw nested, class-balanced subsets of the training images at four sizes. Fit the same small convolutional network at each size for a fixed number of updates.",
    next: "Repeat with five random seeds and track test recall per class. Compare the most common confusions at the smallest and largest sizes.",
    output: "Ten class learning curves with variation across seeds.",
    url: "https://www.tensorflow.org/datasets/catalog/fashion_mnist",
    source: "Fashion-MNIST",
    art: "order",
  },
  {
    id: "a-sunspot-phase",
    f: 3,
    title: "Solar activity in the two hemispheres",
    topic: "Solar physics",
    type: "Data study",
    question:
      "Do sunspots peak in the north and south at different times during each solar cycle?",
    context:
      "The Sun’s magnetic activity waxes and wanes over roughly eleven years. A global total can hide two hemispheres reaching their peaks months apart.",
    start:
      "Download the monthly northern and southern sunspot numbers. Isolate the complete cycles between the minima in 1996, 2008 and 2019.",
    next: "Compare the dates of the highest 13-month smoothed counts. Repeat using the center of activity weighted by monthly counts to account for double peaks.",
    output: "A paired timeline with the measured lag for each cycle.",
    url: "https://www.sidc.be/SILSO/datafiles",
    source: "SILSO · Hemispheric sunspot numbers",
    art: "rotation",
  },
  {
    id: "m-lonely-runner",
    f: 0,
    title: "Lonely runner conjecture",
    topic: "Diophantine approximation",
    type: "Open problem",
    question:
      "If n runners start together at distinct constant speeds, does each eventually get at least 1/n of a lap from every other runner?",
    context:
      "On a circular track the separation is measured along the shorter arc. Subtracting the speed of one runner turns their personal question into a problem about distances to whole numbers.",
    start:
      "Read the integer-speed formulation. Derive the exact intervals when every moving runner is far enough from a stationary runner for speeds 1, 2, 3 and 4.",
    next: "Replace the final speed by successive larger integers. Track the speed pairs that set the endpoints of the feasible intervals.",
    output:
      "An exact interval table and a proof for a recurring family of speeds.",
    url: "https://mathworld.wolfram.com/LonelyRunnerConjecture.html",
    source: "MathWorld · Lonely runner conjecture",
    art: "timing",
  },
  {
    id: "cs-simplex",
    f: 1,
    title: "Linear programming on the NETLIB collection",
    topic: "Optimization",
    type: "Data study",
    question:
      "Which benchmark problems benefit most from simplifying the constraints before solving?",
    context:
      "Solvers can remove redundant rows and fix variables in advance. The cost of that work may exceed the time it saves on small problems.",
    start:
      "Select five NETLIB linear programs including AFIRO. Record dimensions, sparsity and the objective from the reference solution when available.",
    next: "Use the same solver and tolerances with presolve on and off. Check feasibility and objective agreement before timing repeated runs.",
    output: "A solver comparison with residuals and timings per instance.",
    url: "https://www.netlib.org/lp/data/",
    source: "NETLIB · Linear programming collection",
    art: "matrix",
  },
  {
    id: "ai-cifar-retest",
    f: 2,
    title: "Revisiting CIFAR-10 accuracy on fresh images",
    topic: "Dataset shift",
    type: "Replication",
    question:
      "Do the same object categories lose accuracy when a classifier faces a second test set?",
    context:
      "CIFAR-10.1 was collected as a fresh test of models built for CIFAR-10. Comparing the two sets can reveal whether an apparent accuracy drop comes from a few difficult categories.",
    start:
      "Freeze a public CIFAR-10 classifier and reproduce its original test score using the documented preprocessing. Evaluate the same weights on CIFAR-10.1 v6.",
    next: "Resample within each class to estimate uncertainty in the score changes. Compare the overall drop with a score that weights every class equally.",
    output:
      "A class-by-class replication of the test-set gap with confidence intervals.",
    url: "https://github.com/modestyachts/CIFAR-10.1",
    source: "CIFAR-10.1",
    art: "pixels",
  },
  {
    id: "a-kirkwood",
    f: 3,
    title: "Kirkwood gaps in the asteroid belt",
    topic: "Solar system",
    type: "Data study",
    question:
      "How does the scarcity of asteroids near Jupiter’s 3-to-1 resonance vary with orbital inclination?",
    context:
      "An asteroid near this resonance orbits the Sun three times for each orbit of Jupiter. Repeated gravitational tugs can push objects out of this region.",
    start:
      "Query the JPL database for numbered main-belt asteroids with semimajor axes from 2.35 to 2.65 astronomical units. Include inclination and absolute magnitude.",
    next: "Compare counts around 2.50 astronomical units with neighboring intervals for low and high inclinations. Repeat for bright objects to check discovery bias.",
    output: "A map of asteroid density and a table of gap depths.",
    url: "https://ssd.jpl.nasa.gov/tools/sbdb_query.html",
    source: "JPL · Small-Body Database Query",
    art: "resonance",
  },
  {
    id: "m-magic-squares",
    f: 0,
    title: "Magic square of squares",
    topic: "Recreational mathematics",
    type: "Open problem",
    question:
      "Can nine distinct positive squares fill a 3 × 3 grid with the same sum in every row, column and main diagonal?",
    context:
      "Opposite entries must add up to twice the center. That fact turns the grid into four linked arithmetic progressions of squares.",
    start:
      "Derive the two-offset form of the grid given in the source. List candidate pairs of opposite entries for centers up to 1,000².",
    next: "Keep only centers with four disjoint pairs. Check the remaining row and column conditions and record the first obstruction for each center.",
    output:
      "A catalog of candidate centers and the exact constraint that eliminated each one.",
    url: "https://mathworld.wolfram.com/MagicSquareofSquares.html",
    source: "MathWorld · Magic Square of Squares",
    art: "matrix",
  },
  {
    id: "cs-sparse",
    f: 1,
    title: "Fill-in during sparse factorization",
    topic: "Numerical methods",
    type: "Data study",
    question:
      "Can changing the order of variables reduce the memory needed to solve a structural model?",
    context:
      "A mostly empty matrix can become much denser during factorization. The order of elimination controls which new entries appear.",
    start:
      "Load bcsstk14 from SuiteSparse. Visualize its sparsity pattern and factor it in the original order.",
    next: "Apply reverse Cuthill–McKee and a minimum-degree ordering separately. Disable automatic reordering and check the residual for each solution.",
    output: "Three sparsity plots and a count of nonzero factor entries.",
    url: "https://sparse.tamu.edu/HB/bcsstk14",
    source: "SuiteSparse · HB/bcsstk14",
    art: "tiles",
  },
  {
    id: "ai-mnist",
    f: 2,
    title: "Weight pruning in handwritten digit recognition",
    topic: "Model compression",
    type: "Data study",
    question:
      "How many weights can a digit classifier lose before its least reliable digit becomes noticeably harder to read?",
    context:
      "Small models can fit on devices with tight memory limits. Counting the weights left after pruning gives one measure of sparsity, while actual file size depends on how the weights are stored.",
    start:
      "Train a two-layer network on MNIST and reserve part of the training set for validation. Remove successively larger fractions of the smallest weights by absolute value.",
    next: "Compare with random removal at the same sparsity. Measure per-digit recall on the test set and record the size of each sparse representation including its indices.",
    output: "A chart of recall and stored bytes at each pruning level.",
    url: "https://github.com/cvdfoundation/mnist",
    source: "MNIST handwritten digits",
    art: "digits",
  },
  {
    id: "a-close-approaches",
    f: 3,
    title: "Uncertainty in near-Earth asteroid flybys",
    topic: "Planetary defense",
    type: "Data study",
    question:
      "Which historical asteroid flybys have the largest relative uncertainty in their closest distance to Earth?",
    context:
      "A cataloged miss distance comes from a fitted orbit. The range of plausible distances can matter when comparing two apparently close approaches.",
    start:
      "Export past asteroid approaches within 0.05 astronomical units over a fixed ten-year interval. Keep the nominal, minimum and maximum distances and the date of the download.",
    next: "Divide each distance range by the nominal distance. Compare the ranking with one based on absolute range and inspect repeated visits by the same asteroid.",
    output:
      "A ranked list of historical flybys with distance ranges and units.",
    url: "https://cneos.jpl.nasa.gov/ca/",
    source: "NASA CNEOS · Earth close approaches",
    art: "orbits",
  },
  {
    id: "m-happy-ending",
    f: 0,
    title: "Erdős–Szekeres conjecture",
    topic: "Combinatorial geometry",
    type: "Open problem",
    question:
      "Do 2ⁿ⁻² + 1 points in the plane, with no three on one line, always contain the corners of a convex n-gon for n ≥ 3?",
    context:
      "A point strictly inside the polygon cannot serve as one of its corners. The challenge is to force enough corners even when many points are hidden inside other polygons.",
    start:
      "Reconstruct an eight-point arrangement with no convex pentagon from the source. Check all 56 five-point choices using signed areas.",
    next: "Find the regions where a ninth point could go without creating three collinear points. For each region, identify a pentagon that the new point completes.",
    output:
      "An annotated map with a checkable convex pentagon for every region.",
    url: "https://mathworld.wolfram.com/HappyEndProblem.html",
    source: "MathWorld · Happy End Problem",
    art: "walk",
  },
  {
    id: "cs-suffix",
    f: 1,
    title: "Substring indexes across languages",
    topic: "Text indexing",
    type: "Data study",
    question:
      "How does the language of a corpus affect the space needed to index repeated text?",
    context:
      "A suffix array lets a computer search a text without scanning it from the beginning. Text normalization and repeated markup can change the apparent cost.",
    start:
      "Choose equal byte budgets of Spanish, Catalan and English from WikiCorpus. Strip markup consistently and preserve document boundaries.",
    next: "Build suffix arrays and measure common prefix lengths. Repeat after normalizing Unicode and report any change in rank order.",
    output: "A multilingual index comparison with the preprocessing script.",
    url: "https://www.cs.upc.edu/~nlp/wikicorpus/",
    source: "Universitat Politècnica de Catalunya · WikiCorpus",
    art: "context",
  },
  {
    id: "ai-corruptions",
    f: 2,
    title: "Image degradation on CIFAR-10-C",
    topic: "Visual robustness",
    type: "Data study",
    question:
      "Does a classifier that tolerates blur also cope well with digital compression?",
    context:
      "CIFAR-10-C applies several kinds of degradation at graded intensities to the same test images. Matching images across conditions makes it possible to see which individual predictions fail first.",
    start:
      "Choose a published CIFAR-10 checkpoint and save its clean predictions. Evaluate defocus blur and JPEG compression at each of the five severity levels.",
    next: "Among clean images classified correctly, count failures unique to each condition and failures shared by both. Compare conditions at similar overall error rates.",
    output:
      "A paired error analysis with severity curves for both distortions.",
    url: "https://github.com/hendrycks/robustness",
    source: "CIFAR-10-C",
    art: "noise",
  },
  {
    id: "a-bolides",
    f: 3,
    title: "Peak brightness altitudes of fireballs",
    topic: "Meteors",
    type: "Data study",
    question:
      "Do the most energetic recorded fireballs reach peak brightness deeper in Earth’s atmosphere?",
    context:
      "A bright meteor can release much of its energy when it fragments. Reports contain estimated energies, but altitude measurements are missing for some events.",
    start:
      "Export the fireball table and retain each event’s date, altitude and total radiated energy. Tabulate missing altitudes by year and energy range.",
    next: "Compare median altitude across equal-count energy groups. Repeat within a single decade and check how much the largest events affect the result.",
    output:
      "An altitude–energy plot with a companion table of missing observations.",
    url: "https://cneos.jpl.nasa.gov/fireballs/",
    source: "NASA CNEOS · Fireballs",
    art: "comet",
  },
  {
    id: "m-odd-perfect",
    f: 0,
    title: "Odd perfect number problem",
    topic: "Number theory",
    type: "Open problem",
    question:
      "Can an odd positive integer equal the sum of its positive divisors smaller than itself?",
    context:
      "Six is perfect because 1 + 2 + 3 equals 6. Every known example is even, and the divisor sum places severe restrictions on the prime powers in any odd example.",
    start:
      "Read Euler’s necessary condition for an odd perfect number. Derive the parity restriction on exponents from the divisor sums of odd prime powers.",
    next: "Starting from a proposed divisor such as 3², trace which further prime divisors are forced if the exponent is exactly two. Track each assumption explicitly.",
    output:
      "A diagram of implications with a proof or an unresolved branch at every endpoint.",
    url: "https://mathworld.wolfram.com/OddPerfectNumber.html",
    source: "MathWorld · Odd Perfect Number",
    art: "packing",
  },
  {
    id: "cs-astar",
    f: 1,
    title: "Tie-breaking in A* pathfinding",
    topic: "Pathfinding",
    type: "Data study",
    question:
      "When paths have equal estimated cost, which one should a search algorithm follow first?",
    context:
      "A* can visit a different number of grid cells depending on which tied position it expands. Published maps and scenarios make the difference measurable.",
    start:
      "Choose two Dragon Age maps and their scenario files. Match the benchmark movement rules and verify shortest path costs.",
    next: "Keep the heuristic fixed and reverse the tie-breaking order. Compare expansions on short and long paths separately.",
    output:
      "A plot of node expansions on matched paths with equal final costs.",
    url: "https://movingai.com/benchmarks/dao/index.html",
    source: "Moving AI · Dragon Age benchmarks",
    art: "mesh",
  },
  {
    id: "ai-spoken",
    f: 2,
    title: "Speaker generalization in digit recognition",
    topic: "Speech recognition",
    type: "Data study",
    question:
      "How much does spoken digit accuracy fall when the test speaker has never been heard during training?",
    context:
      "A classifier can pick up a person’s accent or recording setup alongside the sound of a digit. The Free Spoken Digit Dataset identifies the speaker for each clip, making that effect measurable.",
    start:
      "Summarize each recording with the mean and spread of mel-frequency cepstral coefficients. Train a linear classifier while holding out one speaker at a time.",
    next: "Compare against random splits of the same size balanced by digit. Check which pairs of digits account for the largest change across speakers.",
    output: "A speaker-level accuracy table and digit confusion matrices.",
    url: "https://github.com/Jakobovski/free-spoken-digit-dataset",
    source: "Free Spoken Digit Dataset",
    art: "budget",
  },
  {
    id: "a-rotation-curves",
    f: 3,
    title: "The radial acceleration relation",
    topic: "Galaxy dynamics",
    type: "Data study",
    question:
      "Where do galaxy rotation speeds differ most from predictions based on visible matter?",
    context:
      "Stars and gas orbit their galaxy at speeds that depend on the gravity they feel. SPARC provides separate estimates for how much each visible component contributes.",
    start:
      "Choose ten well-measured galaxies across a range of surface brightness. Extract observed speeds and the gas, disk and bulge contributions at matching radii.",
    next: "Follow the SPARC mass model conventions to combine the components. Plot observed and predicted squared speed divided by radius, varying the assumed stellar mass per unit light.",
    output: "An acceleration plot and a sensitivity check for each galaxy.",
    url: "https://astroweb.cwru.edu/SPARC/",
    source: "SPARC · Galaxy mass models",
    art: "galaxies",
  },
  {
    id: "m-opaque-square",
    f: 0,
    title: "Opaque square problem",
    topic: "Geometry",
    type: "Open problem",
    question:
      "What is the shortest barrier that intersects every straight line meeting a unit square?",
    context:
      "A barrier can consist of separate pieces, even outside the square. A single line slipping between pieces is enough to disqualify a proposed construction.",
    start:
      "Redraw the barrier from Dumitrescu and Jiang’s paper and derive its length from the segment endpoints.",
    next: "Shorten one segment and use the paper’s projection method to find a line that passes through the square without touching the new barrier.",
    output:
      "A construction with exact lengths and a witness line for each failed modification.",
    url: "https://arxiv.org/abs/1311.3323",
    source: "Dumitrescu and Jiang · The opaque square",
    art: "tiles",
  },
  {
    id: "cs-mapf",
    f: 1,
    title: "Congestion in multi-agent pathfinding",
    topic: "Pathfinding",
    type: "Data study",
    question:
      "How quickly do planning delays grow as more agents share one city map?",
    context:
      "Two individually shortest routes can demand the same intersection at the same time. A coordinated plan must resolve these conflicts.",
    start:
      "Use Berlin_1_256 scenarios. Run a prioritized planner for increasing prefixes of the same list of agents.",
    next: "Reverse the agent ordering and compare completion rates, total travel and wait times. Check vertex collisions and opposing edge traversals.",
    output: "Collision-checked paths and a graph of delays at each density.",
    url: "https://www.movingai.com/benchmarks/mapf/index.html",
    source: "Moving AI · Multi-agent benchmarks",
    art: "sorting",
  },
  {
    id: "ai-librispeech",
    f: 2,
    title: "Speech recognition errors on rare words",
    topic: "Speech recognition",
    type: "Data study",
    question:
      "Do uncommon words explain most of the transcription errors in a small speech model?",
    context:
      "A transcript can have a low overall error rate and still lose the words that carry the most information. LibriSpeech pairs audiobook recordings with reference text that can be aligned to a model’s output.",
    start:
      "Count words in the dev-clean transcripts. Transcribe a fixed sample from test-clean with a small open speech model, using one normalization rule for references and predictions.",
    next: "Align the words and count substitutions and deletions by frequency band. Compare words of similar length and report insertions separately.",
    output:
      "An error breakdown by word frequency with a reproducible alignment script.",
    url: "https://www.openslr.org/12",
    source: "LibriSpeech ASR corpus",
    art: "context",
  },
  {
    id: "a-galactic-bars",
    f: 3,
    title: "Bar visibility in disk galaxies",
    topic: "Galaxy structure",
    type: "Data study",
    question:
      "Are observers less likely to spot a central bar when a disk galaxy looks smaller in the sky?",
    context:
      "A straight band of stars across a galaxy can help channel gas toward its center. A bar may disappear from view when an image contains too little detail.",
    start:
      "Join Galaxy Zoo 2 votes to the matching size and redshift table. Select disks viewed nearly face-on with enough votes on the bar question.",
    next: "Compare bar vote fractions across angular sizes within narrow redshift and luminosity ranges. Repeat with the bias-corrected votes.",
    output:
      "A chart of bar visibility and a list of galaxies whose classifications change.",
    url: "https://data.galaxyzoo.org/",
    source: "Galaxy Zoo 2 · Classifications and metadata",
    art: "dust",
  },
  {
    id: "m-erdos-straus",
    f: 0,
    title: "Erdős–Straus conjecture",
    topic: "Egyptian fractions",
    type: "Open problem",
    question:
      "Can every fraction 4/n with integer n ≥ 2 be written as the sum of three reciprocals of positive integers?",
    context:
      "For n = 5 one answer is 1/2 + 1/4 + 1/20. A single formula can sometimes supply a solution for infinitely many denominators at once.",
    start:
      "Derive formulas for even n and for n leaving remainder 2 on division by 3. Check that all three denominators stay positive and integral.",
    next: "Compare the formulas with published identities linked in the source. Mark the residue classes covered by each identity using a common modulus.",
    output:
      "A coverage table with a verified fraction identity for each marked class.",
    url: "https://mathworld.wolfram.com/Erdos-StrausConjecture.html",
    source: "MathWorld · Erdős–Straus conjecture",
    art: "fair",
  },
  {
    id: "cs-orientation",
    f: 1,
    title: "Robust orientation in computational geometry",
    topic: "Geometry",
    type: "Replication",
    question:
      "How close can three points get to a straight line before a floating-point test gives the wrong turn?",
    context:
      "A sign error in an orientation test can alter a whole triangulation. Shewchuk’s adaptive predicates provide a reference for comparing near-collinear inputs.",
    start:
      "Generate families of almost collinear dyadic points at several scales. Compute the orientation of the stored coordinates with exact rational arithmetic.",
    next: "Compare a direct determinant with the adaptive orient2d predicate. Save the smallest cases where the direct method disagrees.",
    output: "A portable set of regression cases with exact expected signs.",
    url: "https://www.cs.cmu.edu/~quake/robust.html",
    source: "Jonathan Shewchuk · Robust predicates",
    art: "triangles",
  },
  {
    id: "ai-esc",
    f: 2,
    title: "Temporal structure in environmental sound recognition",
    topic: "Audio classification",
    type: "Data study",
    question:
      "Which everyday sounds are hardest to identify when a model loses the order of short audio segments?",
    context:
      "A dog bark and a ticking clock have distinctive rhythms. The ESC-10 subset includes both sounds and provides folds that keep clips from the same original recording together.",
    start:
      "Extract short-time frequency features for clips marked ESC-10. Compare a classifier using one average per clip with one using separate averages for successive time windows.",
    next: "Evaluate on the five provided folds. Shuffle the window order within each held-out clip and check which categories lose accuracy consistently.",
    output: "Per-class scores for ordered and shuffled audio windows.",
    url: "https://github.com/karolpiczak/ESC-50/blob/master/README.md?plain=1",
    source: "ESC-10 audio collection",
    art: "prompt",
  },
  {
    id: "a-aperture",
    f: 3,
    title: "Star formation beyond the SDSS fiber",
    topic: "Galaxy evolution",
    type: "Data study",
    question:
      "How often does a galaxy’s central spectrum give a different picture of star formation from the estimate for the whole galaxy?",
    context:
      "A telescope fiber collects light from a small patch of sky. For a nearby galaxy this can leave out much of its star-forming disk.",
    start:
      "Select reliable MPA-JHU galaxy measurements with both central and total star formation rates per unit stellar mass. Match the spectra to their redshifts.",
    next: "Plot the difference in log rates against redshift at fixed stellar mass. Inspect outliers and document how the catalog estimates activity outside the fiber.",
    output:
      "A comparison of central and total activity with examples of large discrepancies.",
    url: "https://www.sdss4.org/dr17/spectro/galaxy_mpajhu/",
    source: "SDSS · MPA-JHU galaxy properties",
    art: "crowding",
  },
  {
    id: "m-hadamard",
    f: 0,
    title: "Hadamard conjecture",
    topic: "Combinatorial design",
    type: "Open problem",
    question:
      "For every positive multiple of four, can a square grid of plus and minus signs make every pair of rows agree in half the columns?",
    context:
      "Such a grid is a Hadamard matrix. Its rows separate overlapping signals because the products of corresponding signs sum to zero for each pair of rows.",
    start:
      "Reconstruct the order-12 example in the source and count row agreements independently. Compare its structure with an order-8 matrix built by doubling.",
    next: "Prove which orders the doubling method reaches from each starting matrix. Compare that list with a published construction of a different order.",
    output:
      "A checked collection of matrices and a chart of the orders each construction covers.",
    url: "https://mathworld.wolfram.com/HadamardMatrix.html",
    source: "MathWorld · Hadamard Matrix",
    art: "triangles",
  },
  {
    id: "cs-rocks",
    f: 1,
    title: "Write amplification in RocksDB",
    topic: "Storage systems",
    type: "Replication",
    question:
      "How much extra data gets written when a key-value store reorganizes its files?",
    context:
      "Compaction trades future read speed for additional writes. A short benchmark may end before all background work has finished.",
    start:
      "Use db_bench on a local database with a fixed key count and value size. Save statistics for sequential and random fills.",
    next: "Wait for compaction to finish. Compare bytes written per input byte with two write buffer sizes, repeating from a clean database.",
    output:
      "A breakdown of logical and physical writes with configuration files.",
    url: "https://github.com/facebook/rocksdb/wiki/Benchmarking-tools",
    source: "RocksDB · Benchmarking tools",
    art: "cache",
  },
  {
    id: "ai-adult",
    f: 2,
    title: "False negative disparities in the Adult dataset",
    topic: "Algorithmic fairness",
    type: "Data study",
    question:
      "How much do missing occupation records change measured error gaps in an income classifier?",
    context:
      "The historical Adult dataset records income bands and work details with some entries missing. Dropping incomplete records can alter who remains in the evaluation sample and shift the reported gap.",
    start:
      "Train a logistic model with an explicit missing category, excluding the recorded sex field from prediction. Keep the published train and test split and fix the decision threshold.",
    next: "Compare false negative rates by recorded sex on the full test set and on rows with known occupation. Report group sizes and uncertainty, and avoid causal interpretations.",
    output: "An aggregate audit of error rates under two reporting rules.",
    url: "https://archive.ics.uci.edu/dataset/2/adult",
    source: "UCI Adult",
    art: "confidence",
  },
  {
    id: "a-quasar-shifts",
    f: 3,
    title: "Disputed quasar redshifts in DR16Q",
    topic: "Spectroscopy",
    type: "Data study",
    question:
      "Where do human and automated estimates of quasar redshift disagree most?",
    context:
      "Redshift measures how far spectral features have moved toward longer wavelengths. Confusing one emission line with another can put a quasar at a very different distance.",
    start:
      "Select DR16Q quasars with valid visual and pipeline redshifts. Calculate the absolute difference divided by one plus the visual redshift.",
    next: "Plot the discrepancy against visual redshift and inspect spectra for ten outliers. Report how objects were selected for visual review before generalizing.",
    output: "A catalog of discrepant redshifts with annotated spectral lines.",
    url: "https://www.sdss4.org/dr16/algorithms/qso_catalog/",
    source: "SDSS · DR16Q quasar catalog",
    art: "twins",
  },
  {
    id: "m-euler-gamma",
    f: 0,
    title: "Irrationality of the Euler–Mascheroni constant",
    topic: "Analysis",
    type: "Open problem",
    question:
      "Can the Euler–Mascheroni constant γ be expressed as a ratio of two integers?",
    context:
      "Add the reciprocals of the first n positive integers and subtract the natural logarithm of n. The difference settles toward γ, but a decimal approximation alone cannot settle its arithmetic nature.",
    start:
      "Choose two convergent expressions for γ from the source. Derive a rigorous bound for the uncomputed tail of each.",
    next: "Use those bounds to enclose γ between rational endpoints and prove which small denominators the interval rules out. Include the error from approximating logarithms.",
    output:
      "A reproducible rational interval and an explicit denominator exclusion.",
    url: "https://mathworld.wolfram.com/Euler-MascheroniConstant.html",
    source: "MathWorld · Euler–Mascheroni Constant",
    art: "budget",
  },
  {
    id: "cs-sqlite",
    f: 1,
    title: "Covering indexes in SQLite",
    topic: "Databases",
    type: "Replication",
    question: "When does storing an extra column in an index pay for itself?",
    context:
      "A covering index can serve a query without visiting the table. It also increases storage and can slow down updates.",
    start:
      "Recreate the fruit and state example in the SQLite planner guide at several table sizes. Record query plans with and without the price column in the index.",
    next: "Measure repeated reads and updates at different read-to-write ratios. Report index size and check returned rows for equality.",
    output: "A workload chart showing where the preferred index changes.",
    url: "https://www.sqlite.org/queryplanner.html",
    source: "SQLite · Query planning",
    art: "bins",
  },
  {
    id: "ai-bikes",
    f: 2,
    title: "Forecasting hourly bike demand across seasons",
    topic: "Time series",
    type: "Data study",
    question:
      "When does a learned forecast beat simply reusing the rental count from the same hour last week?",
    context:
      "A model can predict typical commuting patterns and still miss seasonal changes. The hourly bike rental records allow a forecast to be tested strictly in time order.",
    start:
      "Forecast the next day from calendar features and counts lagged by a week. Train on the first year and withhold same-day weather and rental totals from the inputs.",
    next: "Advance the forecast by one day at a time through the second year. Compare absolute errors with the weekly baseline by month and workday status.",
    output:
      "A month-by-month forecast comparison and a calendar of large misses.",
    url: "https://archive.ics.uci.edu/dataset/275/bike+sharing+dataset",
    source: "UCI Bike Sharing Dataset",
    art: "routing",
  },
  {
    id: "a-jades",
    f: 3,
    title: "Photometric redshifts in the JWST deep fields",
    topic: "Early universe",
    type: "Data study",
    question:
      "Which distant galaxies have the largest disagreement between color-based and spectroscopic redshifts?",
    context:
      "Colors offer a quick estimate of a galaxy’s redshift when a full spectrum is unavailable. Different patterns in the spectrum can produce similar colors.",
    start:
      "Match JADES photometry and secure spectroscopic redshifts in one GOODS field. Use published identifiers where available and inspect ambiguous position matches.",
    next: "Measure the difference in redshifts divided by one plus the spectroscopic value. Compare the outlier rate across brightness ranges and inspect the filter measurements for each extreme case.",
    output: "A matched sample with redshift errors and a gallery of outliers.",
    url: "https://archive.stsci.edu/hlsp/jades",
    source: "JWST · JADES data releases",
    art: "galaxies",
  },
  {
    id: "m-thrackle",
    f: 0,
    title: "Conway’s thrackle conjecture",
    topic: "Topological graph theory",
    type: "Open problem",
    question:
      "If every pair of edges in a drawing meets exactly once, can the drawing have more edges than vertices?",
    context:
      "Edges are simple arcs, and a shared endpoint counts as the one meeting allowed for that pair. Otherwise they must cross once, much as the nonadjacent edges of a five-pointed star do.",
    start:
      "Draw the five-pointed star and a seven-pointed star using every third vertex. Record the order in which each edge crosses the others.",
    next: "Try adding a chord to either drawing. Use the regions cut out by the original edges to prove which crossing orders are impossible without moving the original arcs.",
    output:
      "A crossing table and a proof for a family of forbidden chord placements.",
    url: "https://mathworld.wolfram.com/ConwayThrackleConjecture.html",
    source: "MathWorld · Conway’s thrackle conjecture",
    art: "knots",
  },
  {
    id: "cs-zstd",
    f: 1,
    title: "Zstandard dictionaries for small records",
    topic: "Compression",
    type: "Replication",
    question:
      "How many training records does a compression dictionary need before it saves space?",
    context:
      "Short messages provide little local repetition. A shared dictionary can help, but sending the dictionary also costs bytes.",
    start:
      "Build a collection of small JSON records from a public software repository. Split chronologically and train Zstandard dictionaries on earlier records only.",
    next: "Compare compressed bytes on later records with and without each dictionary. Include its size once per batch and vary the batch length.",
    output: "A break-even curve for dictionary size and batch length.",
    url: "https://github.com/facebook/zstd",
    source: "Zstandard · Dictionary compression",
    art: "compression",
  },
  {
    id: "ai-activity",
    f: 2,
    title: "Participant leakage in activity recognition",
    topic: "Sensor learning",
    type: "Data study",
    question:
      "How much does sharing participants between training and testing inflate activity recognition scores?",
    context:
      "The smartphone dataset contains many overlapping measurements from each volunteer. A random split can put nearly identical movements from the same person on both sides of the evaluation.",
    start:
      "Train a linear classifier on the provided features using the original participant split. Repeat with random rows while matching the training size and activity proportions.",
    next: "Repeat the comparison across several participant partitions. Inspect errors for sitting and standing, and separate the effects of participant overlap and neighboring time windows where possible.",
    output:
      "A reproducible audit of evaluation splits and per-activity errors.",
    url: "https://archive.ics.uci.edu/dataset/240/human+activity+recognition+using+smartphones",
    source: "UCI Human Activity Recognition Using Smartphones",
    art: "walk",
  },
  {
    id: "a-infrared",
    f: 3,
    title: "Infrared source counts near the Galactic plane",
    topic: "Milky Way",
    type: "Data study",
    question:
      "How much do faint infrared source counts change as a line of sight approaches the Milky Way’s central plane?",
    context:
      "Infrared surveys can detect stars behind clouds of dust. In dense fields, nearby stars can also make faint objects hard to measure separately.",
    start:
      "Query equal-area AllWISE fields at fixed Galactic longitude and several positive and negative latitudes. Record W1 magnitudes, signal-to-noise ratios and contamination flags.",
    next: "Plot source counts per square degree in magnitude bins. Compare the turnover in each field under two quality cuts and repeat at a second longitude.",
    output:
      "A set of source-count curves and a reproducible list of sky coordinates.",
    url: "https://irsa.ipac.caltech.edu/data/WISE/docs/release/AllWISE/",
    source: "NASA IRSA · AllWISE Source Catalog",
    art: "clusters",
  },
  {
    id: "m-legendre",
    f: 0,
    title: "Legendre’s conjecture",
    topic: "Prime distribution",
    type: "Open problem",
    question:
      "Is there a prime strictly between n² and (n + 1)² for every positive integer n?",
    context:
      "The intervals grow by two numbers at each step. A proof must still rule out a completely prime-free interval, even where primes are sparse.",
    start:
      "From Landau’s list, distinguish the claim about a prime between squares from the weaker result allowing two prime factors. Tabulate the first prime after each square up to a stated limit.",
    next: "Measure how far the first prime lies through each interval. For record values, give a small divisor for each preceding composite number.",
    output:
      "A table of extreme intervals with independently checkable evidence for each gap.",
    url: "https://mathworld.wolfram.com/LandausProblems.html",
    source: "MathWorld · Landau’s Problems",
    art: "gaps",
  },
  {
    id: "cs-json",
    f: 1,
    title: "Selective parsing with simdjson",
    topic: "Parsing",
    type: "Replication",
    question:
      "How much time is saved by reading just one field in a large JSON document?",
    context:
      "A parser can build the whole document or visit values on demand. The position of a requested field may matter as much as document size.",
    start:
      "Use the simdjson sample files. Specify fields to read and a reference output for each document.",
    next: "Compare DOM and On-Demand access for one field and a full scan. Separate file loading from parsing and verify equal output.",
    output: "A benchmark script and per-file throughput table.",
    url: "https://github.com/simdjson/simdjson",
    source: "simdjson · Official repository",
    art: "parser",
  },
  {
    id: "ai-wine",
    f: 2,
    title: "Stability of feature rankings in quality prediction",
    topic: "Interpretability",
    type: "Data study",
    question:
      "Do importance rankings agree when several measured features carry similar information?",
    context:
      "Models trained on the same chemical measurements can use different combinations of features to predict sensory scores. A single importance ranking can hide that uncertainty.",
    start:
      "Fit a random forest regressor on the white wine data and reserve a fixed evaluation set. Estimate importance by shuffling one feature at a time and measuring the increase in absolute error.",
    next: "Refit on repeated bootstrap samples. Compare rankings for individual features and for correlated pairs shuffled together using the same row permutation.",
    output:
      "A ranking with uncertainty intervals for individual and paired features.",
    url: "https://archive.ics.uci.edu/dataset/186/wine+quality",
    source: "UCI Wine Quality",
    art: "fair",
  },
  {
    id: "a-frb-widths",
    f: 3,
    title: "Pulse widths of repeating fast radio bursts",
    topic: "Radio astronomy",
    type: "Data study",
    question:
      "Are radio pulses from known repeating sources wider than pulses from sources seen only once?",
    context:
      "Fast radio bursts last only a fraction of a second. A few frequent repeaters can dominate a comparison that treats every burst as independent.",
    start:
      "Use CHIME Catalog 1 and collapse multiple components of the same burst to one event. Record its boxcar width, signal-to-noise ratio and repeating source identifier.",
    next: "Compare widths using one randomly chosen burst per source, then repeat the selection many times. Check whether matching signal strength changes the result.",
    output: "A source-weighted width comparison with uncertainty intervals.",
    url: "https://chime-frb.ca/catalogs/catalog1",
    source: "CHIME/FRB · Catalog 1",
    art: "timing",
  },
  {
    id: "m-graceful-tree",
    f: 0,
    title: "Graceful tree conjecture",
    topic: "Graph labeling",
    type: "Open problem",
    question:
      "Can every tree with m edges use labels 0 through m exactly once so that its absolute edge differences are 1 through m?",
    context:
      "A tree is a connected network without loops or cycles. Proofs for sufficiently large trees leave the challenge of covering all sizes without an explicit cutoff.",
    start:
      "Reconstruct a known graceful labeling of a caterpillar tree, whose vertices form a path once the leaves are removed. Track the differences along the path.",
    next: "Extend one leaf by a new vertex. Derive the condition for preserving every old label, then explore whether reflecting all labels first changes the outcome.",
    output:
      "A criterion for extending a labeling, illustrated on a named family of trees.",
    url: "https://mathworld.wolfram.com/GracefulTreeConjecture.html",
    source: "MathWorld · Graceful tree conjecture",
    art: "parser",
  },
  {
    id: "cs-unicode",
    f: 1,
    title: "Unicode grapheme boundaries",
    topic: "Text processing",
    type: "Replication",
    question: "Do text libraries agree on where a user-visible character ends?",
    context:
      "A single displayed symbol may consist of several code points. Text editors depend on consistent boundary rules for cursor movement.",
    start:
      "Parse the break markers in Unicode 16’s GraphemeBreakTest. Record the Unicode version supported by each library before comparing outputs.",
    next: "Test two segmenters on the file. Group mismatches by rule and distinguish changes in Unicode versions from implementation errors.",
    output: "A conformance report with minimal reproducible strings.",
    url: "https://www.unicode.org/Public/16.0.0/ucd/auxiliary/GraphemeBreakTest.txt",
    source: "Unicode Consortium · GraphemeBreakTest 16.0",
    art: "digits",
  },
  {
    id: "ai-movielens",
    f: 2,
    title: "Popularity bias in MovieLens recommendations",
    topic: "Recommender systems",
    type: "Data study",
    question:
      "Do personalized rankings surface less popular films that viewers later rate highly?",
    context:
      "A recommender can look effective by suggesting the same popular films to everyone. MovieLens provides timestamps, so a ranking can be compared with ratings collected later.",
    start:
      "Split MovieLens 100K at a single time cutoff. Build a popularity baseline and an item-similarity model using only earlier ratings and exclude previously rated films from candidates.",
    next: "Evaluate top-ten recall for later ratings of four or five stars, grouped by each film’s earlier rating count. Report how many later films had no earlier ratings.",
    output:
      "A chart of recommendation recall and catalog coverage by popularity.",
    url: "https://grouplens.org/datasets/movielens/100k/",
    source: "MovieLens 100K",
    art: "length",
  },
  {
    id: "a-afterglows",
    f: 3,
    title: "Swift gamma-ray burst afterglows",
    topic: "Transient astronomy",
    type: "Data study",
    question:
      "Does the delay before Swift’s first X-ray observation affect how often it detects an afterglow?",
    context:
      "After a burst of gamma rays, a fading glow can remain at other wavelengths. An early observation might capture an X-ray source that a later observation misses.",
    start:
      "Export Swift bursts with XRT observations, including first observation time, BAT duration and fluence. Match the separate XRT detection list by burst name.",
    next: "Compare detection fractions across delay ranges within groups of similar fluence. Separate short and long bursts and record how many lack a measured delay.",
    output:
      "A detection curve with the number of observed bursts in each interval.",
    url: "https://swift.gsfc.nasa.gov/archive/grb_table/",
    source: "NASA Swift · Gamma-ray burst table",
    art: "dust",
  },
  {
    id: "m-kissing-five",
    f: 0,
    title: "Kissing number in five dimensions",
    topic: "Discrete geometry",
    type: "Open problem",
    question:
      "How many equal balls can touch a central ball of the same size in five dimensions without overlapping?",
    context:
      "A contact arrangement can be described by points on a sphere. The minimum angle separating the points determines whether the surrounding balls overlap.",
    start:
      "Rebuild the 40-point arrangement from all coordinate permutations and sign choices of (1, 1, 0, 0, 0). Verify the minimum angle using exact dot products.",
    next: "Identify all pairs that meet the angle bound exactly. Compare the contact graph with a second published arrangement from the paper A note on five dimensional kissing arrangements.",
    output:
      "A pair of verified coordinate tables and a structural comparison of their contact graphs.",
    url: "https://mathworld.wolfram.com/KissingNumber.html",
    source: "MathWorld · Kissing Number",
    art: "union",
  },
  {
    id: "cs-latency",
    f: 1,
    title: "Tail latency in PostgreSQL",
    topic: "Databases",
    type: "Replication",
    question:
      "At what point does adding clients increase waiting time more than throughput?",
    context:
      "Averages can hide delays experienced by the slowest requests. Individual transaction logs let us recover the whole distribution.",
    start:
      "Run pgbench on a local test database. Fix the scale and run length and record per-transaction latency for several client counts.",
    next: "Compare median and 99th-percentile delays against throughput. Repeat with a read-only workload and document warm-up and resource limits.",
    output: "A latency versus throughput plot with repeat runs.",
    url: "https://www.postgresql.org/docs/current/pgbench.html",
    source: "PostgreSQL · pgbench documentation",
    art: "queue",
  },
  {
    id: "ai-cora",
    f: 2,
    title: "Citation links and topic prediction on Cora",
    topic: "Graph learning",
    type: "Data study",
    question:
      "Which research topics become easier to predict when a classifier can use neighboring papers?",
    context:
      "Cora represents papers through their words and citation links. Averaging the words of nearby papers can add useful context, but citations can also cross subject boundaries.",
    start:
      "Fit a regularized classifier on the Cora public split using paper features alone. Fit a second model that adds the mean features of adjacent papers without using their labels.",
    next: "Select settings on the validation split. Compare test accuracy by topic and node degree, then repeat with degree-preserving shuffled edges as a control.",
    output:
      "A topic-level comparison of text, observed links and shuffled links.",
    url: "https://pytorch-geometric.readthedocs.io/en/latest/generated/torch_geometric.datasets.Planetoid.html",
    source: "PyTorch Geometric · Planetoid Cora",
    art: "graph",
  },
  {
    id: "a-fermi",
    f: 3,
    title: "Unassociated gamma-ray sources in 4FGL",
    topic: "High-energy astrophysics",
    type: "Data study",
    question:
      "Where in the sky does Fermi find the largest fraction of gamma-ray sources without a known counterpart?",
    context:
      "Gamma-ray telescopes can locate a source without revealing what produced the light. Crowded fields and diffuse emission can complicate the search for a counterpart.",
    start:
      "Download the 4FGL-DR4 source table. Use its association fields to identify sources without a counterpart and group them by absolute Galactic latitude.",
    next: "Compare fractions within similar detection significance ranges. Repeat after excluding flagged sources and mark sky regions where the result changes most.",
    output: "A sky map and latitude profile of unassociated sources.",
    url: "https://fermi.gsfc.nasa.gov/ssc/data/access/lat/14yr_catalog/",
    source: "Fermi LAT · 4FGL-DR4",
    art: "crowding",
  },
  {
    id: "m-landau-four",
    f: 0,
    title: "Primes of the form n² + 1",
    topic: "Prime distribution",
    type: "Open problem",
    question:
      "Are there infinitely many primes of the form n² + 1 for positive integers n?",
    context:
      "The first examples include 2, 5, 17 and 37. A prime lying somewhere between consecutive squares need not sit immediately after the first square.",
    start:
      "Check the values against OEIS A002496 linked in the source. Count prime values and products of two primes separately over equal intervals of n.",
    next: "Derive which remainders of n make n² + 1 divisible by 5 or 13. Measure how the counts change after removing these classes, keeping the prime exceptions.",
    output:
      "A documented dataset distinguishing prime values from values with two prime factors.",
    url: "https://mathworld.wolfram.com/LandausProblems.html",
    source: "MathWorld · Landau’s Problems",
    art: "roots",
  },
  {
    id: "cs-rtree",
    f: 1,
    title: "Spatial indexing with SQLite R*Tree",
    topic: "Spatial databases",
    type: "Replication",
    question:
      "When is a spatial index faster than scanning a table of map features?",
    context:
      "A spatial index can quickly discard distant objects. A query covering nearly the whole map may get little benefit from that filtering.",
    start:
      "Follow SQLite’s R*Tree example and build matching ordinary and indexed tables of bounding boxes. Document the coordinate precision.",
    next: "Vary query area and clustering. Compare time and candidate counts, then check both answers against an exact overlap test.",
    output: "A map of the query sizes where an index helps.",
    url: "https://www.sqlite.org/rtree.html",
    source: "SQLite · R*Tree module",
    art: "packing",
  },
  {
    id: "ai-lime",
    f: 2,
    title: "Stability of LIME text explanations",
    topic: "Interpretability",
    type: "Data study",
    question:
      "Does LIME highlight the same words each time it explains a fixed prediction?",
    context:
      "LIME approximates a prediction by sampling nearby versions of a document. Two explanations may give different accounts of the same decision even when the classifier never changes.",
    start:
      "Use the LIME text tutorial to fit a classifier and select twenty held-out documents spanning a range of scores. Repeat explanations with ten random seeds for one fixed class.",
    next: "Measure overlap between the top five words at several sampling budgets. Compare stability with the local fit score returned by the explainer.",
    output:
      "A stability plot and examples of predictions with conflicting explanations.",
    url: "https://github.com/marcotcr/lime",
    source: "LIME text explanation tutorial",
    art: "transfer",
  },
  {
    id: "a-merger-masses",
    f: 3,
    title: "Mass ratios of compact binary mergers",
    topic: "Gravitational waves",
    type: "Data study",
    question:
      "How robust is the ranking of unequal-mass mergers in the second half of LIGO and Virgo’s third observing run?",
    context:
      "Gravitational waves carry information about the masses of two colliding objects. The two mass estimates are linked, so independent error bars can misrepresent their ratio.",
    start:
      "Rank GWTC-3 confident O3b events by the smaller reported mass divided by the larger. Keep events with both mass estimates and flag those with wide uncertainty intervals.",
    next: "For the most unequal cases, use the linked event releases to obtain paired mass samples. Recalculate the ratio in each pair and compare its median and range with the initial ranking.",
    output:
      "A ranked event table with mass-ratio intervals and links to the underlying samples.",
    url: "https://gwosc.org/eventapi/html/GWTC-3-confident/",
    source: "GWOSC · GWTC-3 confident events",
    art: "limb",
  },
  {
    id: "m-ramsey-five",
    f: 0,
    title: "Ramsey number R(5, 5)",
    topic: "Ramsey theory",
    type: "Open problem",
    question:
      "How many people guarantee five mutual acquaintances or five mutual strangers in every possible pattern of acquaintances?",
    context:
      "Give each pair one of two colors according to whether the people know each other. An arrangement avoiding both groups of five establishes a lower bound on the answer.",
    start:
      "Recover an explicit 42-vertex example from the Exoo construction cited in the source. Verify every group of five and publish the exact edge list.",
    next: "Count how many forbidden groups result from changing each individual edge. Identify which changes are equivalent under symmetries of the example.",
    output:
      "An independently checked coloring and an analysis of its sensitivity to single-edge changes.",
    url: "https://mathworld.wolfram.com/RamseyNumber.html",
    source: "MathWorld · Ramsey Number",
    art: "billiards",
  },
  {
    id: "cs-snappy",
    f: 1,
    title: "Compression throughput across file formats",
    topic: "Systems",
    type: "Replication",
    question:
      "Does a fast compressor keep its speed advantage across different types of data?",
    context:
      "A compressor optimized for speed can leave more bytes to transfer. Whether it saves time depends on both the input and the connection.",
    start:
      "Use the test files in the Snappy repository. Record compression and decompression throughput with identical buffer sizes.",
    next: "Compare against zlib at a fixed level. Verify byte-for-byte round trips and model total transfer time at three stated bandwidths.",
    output:
      "A reproducible comparison of file size and end-to-end transfer time.",
    url: "https://github.com/google/snappy",
    source: "Google · Snappy",
    art: "sorting",
  },
  {
    id: "ai-newsgroups",
    f: 2,
    title: "Metadata leakage in topic classification",
    topic: "Text classification",
    type: "Replication",
    question:
      "How much of a topic classifier’s accuracy comes from message headers and quoted replies?",
    context:
      "Old discussion posts carry traces of their authors and the groups where they appeared. A model can use those clues to predict a topic even when the message itself gives little away.",
    start:
      "Load the standard 20 Newsgroups train and test splits. Fit the same word-based classifier with and without the loader’s header, footer and quote filters.",
    next: "Evaluate both pipelines on matched post IDs. Remove each component separately and inspect the words with the largest coefficient changes for three groups.",
    output: "A per-topic accuracy comparison with an audit of metadata cues.",
    url: "https://scikit-learn.org/stable/modules/generated/sklearn.datasets.fetch_20newsgroups.html",
    source: "scikit-learn · 20 Newsgroups",
    art: "revision",
  },
  {
    id: "a-supernovae",
    f: 3,
    title: "Nearby supernovae and the Hubble diagram",
    topic: "Cosmology",
    type: "Data study",
    question:
      "How much does the scatter in supernova distances change when nearby events are excluded?",
    context:
      "Type Ia supernovae provide distance estimates across the expanding universe. Nearby galaxies also move under local gravitational forces, which can complicate the link between distance and redshift.",
    start:
      "Use Pantheon+ distance data for a low-redshift sample with one entry per supernova. Record the redshift convention and exclude calibration objects.",
    next: "Compare distance residuals against the same published reference cosmology for several lower redshift limits. Check the result with the supplied covariance matrix and report the sample size after each cut.",
    output:
      "A residual plot and a table showing the effect of each redshift cut.",
    url: "https://github.com/PantheonPlusSH0ES/DataRelease",
    source: "Pantheon+ · Supernova data release",
    art: "flares",
  },
];
problems.push(...briefs);
// Enrich the original questions without changing notebook IDs.
for (const [id, details] of Object.entries({
  transit: {
    source: "NASA Exoplanet Archive",
    next: "Use a light curve from the same system to compare transit depths before and after detrending. Explain which points you removed.",
    output:
      "A transit plot with measured depth, uncertainty and the observation identifier.",
  },
  timing: {
    source: "NASA Exoplanet Archive",
    next: "Fit a linear ephemeris on the earliest observations. Compare its predicted uncertainty with the scatter of later timing residuals.",
    output:
      "A residual plot showing which transits fell outside the predicted windows.",
  },
  orbits: {
    source: "NASA Exoplanet Archive",
    next: "Propagate a shared stellar mass uncertainty through every orbit. Check which ratios are independent of the mass assumption.",
    output:
      "An uncertainty table for one multiplanet system and a derivation of its distance ratios.",
  },
  sums: {
    source: "Erdős Problems · #1",
    next: "Compare your best sets with published constructions and check all subset sums with an independent implementation.",
    output:
      "A checked set of weights, the verification code and a statement of what the search rules out.",
  },
  collatz: {
    source: "OEIS · A006577",
    next: "Compare stopping times against A006577. Record the effect of memoizing previously visited values and test for integer overflow.",
    output:
      "A reproducible trajectory table with exact arithmetic and a clear limit on the range checked.",
  },
  union: {
    source: "A constant lower bound for the union-closed sets conjecture",
    next: "For each equality case, remove one generator at a time and recompute closure. Identify which deletions change the maximum frequency.",
    output:
      "A classification of the smallest equality cases, up to relabeling.",
  },
  sorting: {
    source: "OEIS · A036604",
    next: "Compare the resulting decision tree depths with the published minima. Provide a witness tree or an explanation for each mismatch.",
    output:
      "A decision tree certificate and a separate verifier for a specified input size.",
  },
  graph: {
    source: "Graph Isomorphism in Quasipolynomial Time",
    next: "Measure which pairs remain indistinguishable after adding counts of short cycles. Check each example by exhaustive relabeling on small graphs.",
    output:
      "An annotated collection of graph pairs and the invariants that distinguish them.",
  },
  matrix: {
    source: "Faster Matrix Multiplication via Asymmetric Hashing",
    next: "Count scalar additions as well as multiplications and derive the cost of recursively composing the identity.",
    output:
      "A symbolic verification and a cost comparison with the standard block product.",
  },
  revision: {
    source: "Large Language Models Cannot Self-Correct Reasoning Yet",
    next: "Separate questions by initial confidence and compare net accuracy changes at each level. Report how you chose the threshold.",
    output:
      "A paired transition table and the prompts used to generate both responses.",
  },
  length: {
    source:
      "The Impact of Positional Encoding on Length Generalization in Transformers",
    next: "Separate strings by both length and number of ones. Check whether the encoding comparison changes after matching the target counts.",
    output:
      "An accuracy plot for each length range with uncertainty across runs.",
  },
  compute: {
    source:
      "Scaling LLM Test-Time Compute Optimally can be More Effective than Scaling Model Parameters",
    next: "Use a validation set to choose a routing rule. Compare it with a uniform token allocation on untouched questions at the same total cost.",
    output:
      "A cost–accuracy curve with policy settings and the raw per-question scores.",
  },
}))
  Object.assign(
    problems.find((p) => p.id === id),
    details,
  );

// Background reading and suggested work for the guided projects.
const guidedSources = {
  confidence: {
    source: "On Calibration of Modern Neural Networks",
    url: "https://arxiv.org/abs/1706.04599",
    output:
      "A reliability diagram with the number of predictions behind each point.",
    tip: "Use the same confidence bins for both phrasings. Compare the answers in pairs so a change in the mix of questions cannot explain the gap.",
  },
  order: {
    source:
      "Large Language Models Sensitivity to The Order of Options in Multiple-Choice Questions",
    url: "https://arxiv.org/abs/2308.11483",
    output:
      "A table of accuracy by position and a list of choices that changed after rotation.",
    tip: "Map each letter back to its answer text before counting switches. Exclude options like “all of the above” whose meaning depends on order.",
  },
  forget: {
    source: "Overcoming catastrophic forgetting in neural networks",
    url: "https://arxiv.org/abs/1612.00796",
    output:
      "A pair of learning curves and the identities of the first examples each method loses.",
    tip: "Use an untouched test set from the first task. Count replay examples toward the update budget and report their storage cost.",
  },
  digits: {
    source:
      "Reasoning or Reciting? Exploring the Capabilities and Limitations of Language Models Through Counterfactual Tasks",
    url: "https://arxiv.org/abs/2307.02477",
    output: "A table of errors by base and carry count, with worked examples.",
    tip: "Convert the inputs back to integers to check each pair. An addition can require a carry in one base and none in the other.",
  },
  noise: {
    source: "Classification with Asymmetric Label Noise",
    url: "https://arxiv.org/abs/1303.1208",
    output:
      "A comparison of test errors by distance from the decision boundary, with variation across runs.",
    tip: "Keep the test labels clean. Flip the same number of training labels in each condition and reuse the same split.",
  },
  prompt: {
    source:
      "Quantifying Language Models’ Sensitivity to Spurious Features in Prompt Design",
    url: "https://arxiv.org/abs/2310.11324",
    output:
      "A set of prompt pairs with their predictions and the fraction of answers that changed.",
    tip: "Repeat the original prompt unchanged. This gives you a baseline for how often the model changes its answer on its own.",
  },
  budget: {
    source:
      "Self-Consistency Improves Chain of Thought Reasoning in Language Models",
    url: "https://arxiv.org/abs/2203.11171",
    output:
      "An accuracy versus cost curve with the vote counts for questions where the winner changed.",
    tip: "Decide how to handle ties before scoring. Include every sampled answer in the cost, even when it cannot be parsed.",
  },
  shortcut: {
    source: "Shortcut Learning in Deep Neural Networks",
    url: "https://arxiv.org/abs/2004.07780",
    output: "A breakdown of accuracy for each shape and color combination.",
    tip: "Balance the test set across combinations. Compare two copies of each image that differ only in color.",
  },
  context: {
    source: "Lost in the Middle",
    url: "https://arxiv.org/abs/2307.03172",
    output:
      "A retrieval curve by position with exact input lengths and example misses.",
    tip: "Check the actual token positions after formatting. Confirm that every passage fits inside the context window.",
  },
  abstain: {
    source: "Selective Classification for Deep Neural Networks",
    url: "https://arxiv.org/abs/1705.08500",
    output:
      "A plot of accuracy against coverage with the number of examples kept at each cutoff.",
    tip: "Choose the cutoff on validation data. Report how many questions the model skips for each class on a separate test set.",
  },
  transfer: {
    source: "Generalization without systematicity",
    url: "https://arxiv.org/abs/1711.00350",
    output:
      "A grid of exact-match rates by alphabet and sequence length, with example reversals.",
    tip: "Keep string lengths and repetition patterns fixed across alphabets. Check whether the model can copy each new symbol before testing reversal.",
  },
  judges: {
    source: "Judging LLM-as-a-Judge with MT-Bench and Chatbot Arena",
    url: "https://arxiv.org/abs/2306.05685",
    output:
      "A paired table of winners before and after swapping the order, including ties.",
    tip: "Track winners by answer identity. Repeat a few pairs without swapping to estimate how often the judge disagrees with itself.",
  },
  packing: {
    source: "University of Szeged · Packing 11 Equal Circles in a Square",
    url: "https://www.inf.u-szeged.hu/~pszabo/Packings/Circles11.html",
    output:
      "A coordinate file for eleven centers and a diagram marking the pairs and walls that limit the radius.",
    tip: "The reference lists both a point separation and a disk radius. Check that your coordinates use the same square before comparing them. In a unit square, each center must clear every wall by at least one radius.",
  },
  triangles: {
    source: "MathWorld · Heilbronn Triangle Problem",
    url: "https://mathworld.wolfram.com/HeilbronnTriangleProblem.html",
    output:
      "A ten-point layout with all 120 triangle areas and the smallest triangles highlighted.",
    tip: "Reversing the order of three points flips the sign of the determinant. Take the absolute value before finding the minimum, and keep any zero areas.",
  },
  walk: {
    source: "University of Notre Dame · Random walk, problem 5",
    url: "https://sites.nd.edu/bei-hu/files/2025/02/Final17-ans.pdf#page=6",
    output:
      "A plot of mean and median steps to absorption by starting position, with the exact mean overlaid.",
    tip: "The worked example puts the reflecting wall on the left. Reverse the positions to compare it with your walk and check whether hitting the wall forces a step inward or allows a pause.",
  },
  knots: {
    source: "Hard Diagrams of the Unknot",
    url: "https://arxiv.org/abs/2104.14076",
    output:
      "A sequence of labeled diagrams showing where crossing removal stalls and which move lets it continue.",
    tip: "A move can leave the crossing count unchanged while opening up a new simplification. Before declaring a diagram stuck, check the possible type III moves and preserve the overpasses.",
  },
  tiles: {
    source: "Tilings Encyclopedia · Chair",
    url: "https://tilings.math.uni-bielefeld.de/substitution/chair/",
    output:
      "An illustrated catalog of chair patches with counts of distinct continuations at each radius.",
    tip: "A patch near the edge of a finite drawing may look unique because a neighbor is missing. Count only patches with a complete outer ring and repeat on a larger drawing.",
  },
  gaps: {
    source: "MathWorld · Prime Gaps",
    url: "https://mathworld.wolfram.com/PrimeGaps.html",
    output:
      "A comparison of the longest observed prime gaps with the range from repeated random samples in each interval.",
    tip: "A gap can cross an interval boundary. Assign each gap to the interval containing its smaller prime, and include the next prime beyond the final boundary.",
  },
  fair: {
    source:
      "Cake Cutting Algorithms for Piecewise Constant and Piecewise Uniform Valuations",
    url: "https://arxiv.org/abs/1307.2908",
    output:
      "A table of every player’s value for each slice before and after a cut moves, with the largest envy marked.",
    tip: "Normalize each person’s total value to one. If a cut crosses a change in value density, calculate the value transferred on each side of that change separately.",
  },
  billiards: {
    source: "Masur and Tabachnikov · Rational Billiards and Flat Structures",
    url: "https://math.uchicago.edu/~masur/handbook1.pdf#page=5",
    output:
      "An unfolded diagram of three trajectories with their return directions and bounce counts.",
    tip: "A ball can return to its starting point while traveling in a different direction. Check both coordinates and direction, and flag corner hits where the reflection rule is ambiguous.",
  },
  roots: {
    source: "Pritsker · Zero Distribution of Random Polynomials",
    url: "https://arxiv.org/abs/1409.1631",
    output:
      "A pair of root plots on the same axes and a comparison of typical distances from the unit circle.",
    tip: "Count repeated roots with multiplicity and check for eight roots per polynomial. Resample whole polynomials when estimating uncertainty because roots from one polynomial are related.",
  },
  colour: {
    source: "NetworkX · greedy_color",
    url: "https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.coloring.greedy_color.html",
    output:
      "A histogram of colors used across all 720 orders of the six-vertex path and two contrasting orders for a larger graph family.",
    tip: "The default NetworkX strategy chooses its own order. Supply the permutation explicitly and verify that the two endpoints of every edge receive different colors.",
  },
  spiral: {
    source: "MathWorld · Prime Spiral",
    url: "https://mathworld.wolfram.com/PrimeSpiral.html",
    output:
      "A labeled spiral with formulas for all four diagonals and a residue table explaining one stripe.",
    tip: "Record the first step and the direction of each turn. Align the corners before comparing spirals so a rotation of the drawing does not look like a new pattern.",
  },
  voters: {
    source: "Holliday and Pacuit · Split Cycle",
    url: "https://arxiv.org/abs/2004.02350",
    output:
      "A comparison of reversal rates under two voting rules and a small set of ballots that changes the winner.",
    tip: "Remove the added candidate from each ballot without reordering the remaining names. Count a new candidate’s own victory separately from a reversal between the original candidates.",
  },
  cache: {
    source: "OSTEP · Beyond Physical Memory, Policies",
    url: "https://pages.cs.wisc.edu/~remzi/OSTEP/vm-beyondphys-policy.pdf",
    output:
      "A pair of request traces showing when each policy wins, with a hit or miss recorded for every request.",
    tip: "On a cache hit, LRU moves the item to the most recent position. FIFO leaves its place in line unchanged. Check this distinction on a short trace with repeated requests.",
  },
  routing: {
    source:
      "Aaron Bernstein · Maintaining Shortest Paths Under Deletions in Weighted Directed Graphs",
    url: "https://aaronbernstein.cs.rutgers.edu/wp-content/uploads/sites/43/2018/12/STOC_2013_decremental_APSP.pdf",
    output:
      "A map of detours and unreachable destinations with repair costs for each closure.",
    tip: "Two shortest paths can have the same length. Count changes in distance separately from changes in the chosen predecessor, and restore each road before testing the next closure.",
  },
  parser: {
    source: "Cornell CS 2112 · Grammars and Parsing",
    url: "https://www.cs.cornell.edu/courses/cs2112/2022fa/lectures/parsing/",
    output:
      "A pair of distinct parse trees for the shortest ambiguous expression and a count of ambiguous strings at each length.",
    tip: "Expanding independent branches in different orders can give the same tree. Compare the finished trees and count each distinct structure once.",
  },
  queue: {
    source: "OSTEP · Scheduling, Introduction",
    url: "https://pages.cs.wisc.edu/~remzi/OSTEP/cpu-sched.pdf",
    output:
      "A plot of all twelve waiting times under each policy, with the mean and maximum marked for each workload.",
    tip: "At every decision, choose only among jobs that have arrived. Check that each job’s waiting time excludes the time spent running it.",
  },
  compression: {
    source: "Microsoft · Bitmap Compression",
    url: "https://learn.microsoft.com/en-us/windows/win32/gdi/bitmap-compression",
    output:
      "A chart of encoded byte counts by image and traversal order, with a decoder that recovers every original image.",
    tip: "Fix the maximum run length and include row markers, padding and any traversal metadata. Decode a striped image to catch mistakes at the boundaries.",
  },
  mesh: {
    source: "Shapely · simplify",
    url: "https://shapely.readthedocs.io/en/stable/reference/shapely.simplify.html",
    output:
      "An overlay of original and simplified silhouettes with vertex counts, area changes and the largest corner errors.",
    tip: "An area gain on one side can cancel an equal loss on the other. Measure the area covered by exactly one outline and check for self-intersections.",
  },
  consensus: {
    source:
      "DISC 2025 · Towards Constant Time Multi-Call Rumor Spreading on Small-Set Expanders",
    url: "https://drops.dagstuhl.de/storage/00lipics/lipics-vol356-disc2025/html/LIPIcs.DISC.2025.26/LIPIcs.DISC.2025.26.html",
    output:
      "A distribution of completion times for each network shape, split by starting position.",
    tip: "Freeze the informed set at the start of every round so a message cannot travel twice in one round. Report node and edge counts because matching edges alone changes the number of nodes in a ring and a star.",
  },
  undo: {
    source:
      "IETF · RFC 3284, The VCDIFF Generic Differencing and Compression Data Format",
    url: "https://www.rfc-editor.org/rfc/rfc3284.html",
    output:
      "A plot of stored bytes against reconstruction time for each checkpoint interval, accompanied by a replayable edit log.",
    tip: "Include the space occupied by checkpoints and edit positions. Compare every restored version byte for byte with its saved snapshot.",
  },
  bins: {
    source: "Dósa and Sgall · First Fit bin packing, a tight analysis",
    url: "https://iuuk.mff.cuni.cz/~sgall/ps/FFabs.pdf",
    output:
      "A pair of orderings of the same parcels with bin contents and a verified minimum bin count.",
    tip: "Rounding total size up to whole bins gives only a lower bound. For a short sequence, check every feasible assignment or exhibit a packing that reaches the bound.",
  },
  pixels: {
    source: "Physically Based Rendering · Sampling Theory",
    url: "https://pbr-book.org/4ed/Sampling_and_Reconstruction/Sampling_Theory",
    output:
      "A strip of ten frames and a plot of brightness and frame-to-frame variation for each sampling pattern.",
    tip: "Equal total brightness can hide flicker in individual pixels. Track the absolute change at each pixel in linear light and keep the line away from the image boundary.",
  },
  searchtree: {
    source: "Carnegie Mellon 15-451 · Splay Trees",
    url: "https://www.cs.cmu.edu/~15451-f25/lectures/lecture23.pdf",
    output:
      "A per-lookup trace of comparisons and rotations before and after the popular key changes.",
    tip: "Single rotations to the root and splaying can produce different trees. Draw the tree after the first lookup and verify that an in-order walk still returns sorted keys.",
  },
  diff: {
    source: "Git · git-diff documentation",
    url: "https://git-scm.com/docs/git-diff",
    output:
      "A side-by-side comparison of five revisions with edit counts, fragment scores and the scoring rule.",
    tip: "A fragment score is only a proposed measure of readability. Ask readers to identify the change without seeing the score and record where their judgments differ.",
  },
  twins: {
    source: "Villanova · Kepler Eclipsing Binary Catalog",
    url: "https://keplerebs.villanova.edu/",
    output:
      "A folded light curve at both trial periods and a table of odd and even eclipse depths with uncertainties.",
    tip: "A gap near one eclipse can make it seem shallower. Overlay the individual eclipses and compare only phases sampled in both groups.",
  },
  dust: {
    source:
      "Bonatto et al. · Mapping the differential reddening in globular clusters",
    url: "https://arxiv.org/abs/1307.3935",
    output:
      "A map of relative colour shifts across the cluster with a matched pair of colour–magnitude diagrams.",
    tip: "A crowded region may be missing its faintest stars. Repeat the comparison using only the magnitude range that both regions sample well.",
  },
  rotation: {
    source:
      "McQuillan et al. · Rotation Periods of 34,030 Kepler Main-Sequence Stars",
    url: "https://arxiv.org/abs/1402.5694",
    output:
      "A comparison of rotation periods from two observation windows with a plot marking the repeated peaks.",
    tip: "Two groups of spots can produce two dips per rotation. Fold the light curve at twice the suspected period and look for alternating dip shapes.",
  },
  moon: {
    source: "Lunar Reconnaissance Orbiter Camera · QuickMap",
    url: "https://quickmap.lroc.asu.edu/",
    output:
      "A pair of annotated crater images with depth estimates, illumination angles and measurement uncertainties.",
    tip: "Measure along the direction of the shadow from the rim that casts it. Move the shadow endpoint by one pixel each way to see how sensitive the depth is.",
  },
  galaxies: {
    source: "ESA/Hubble · Pinwheel Galaxy mosaic",
    url: "https://esahubble.org/images/heic0602a/",
    output:
      "An annotated spiral arm with separate pitch fits for its inner and outer sections.",
    tip: "A branching arm can look like a change in pitch. Mark each fork before tracing and repeat the fit along the other branch.",
  },
  flares: {
    source: "Davenport et al. · Kepler Flares II",
    url: "https://arxiv.org/abs/1411.3723",
    output:
      "A flare recovery chart by duration, amplitude and sampling interval with the detection rule and code.",
    tip: "A peak near the boundary of two time bins can be split between them. Randomize the flare start time within each bin and repeat the recovery test.",
  },
  clusters: {
    source: "Gaia@AIP · Gaia DR3 source catalogue",
    url: "https://gaia.aip.de/metadata/gaiadr3/gaia_source/",
    output:
      "A proper-motion diagram and a table of membership changes after applying a parallax cut.",
    tip: "A larger comparison region naturally contains more background stars. Use an equal-area annulus or scale the counts by sky area before comparing them.",
  },
  resonance: {
    source: "NASA Exoplanet Archive · Planetary Systems",
    url: "https://exoplanetarchive.ipac.caltech.edu/cgi-bin/TblView/nph-tblView?app=ExoTbls&config=PS",
    output:
      "A histogram of adjacent orbital period ratios with a shuffled comparison and the list of systems used.",
    tip: "The archive can list several published solutions for the same planet. Keep one record per planet before sorting by period. A near-integer ratio alone cannot establish resonance.",
  },
  limb: {
    source: "batman · Transit light curve tutorial",
    url: "https://lkreidberg.github.io/batman/docs/html/tutorial.html",
    output:
      "A comparison of the input and recovered planet radii for each stellar brightness profile.",
    tip: "Hold the orbital geometry and exposure time fixed in both fits. First verify that the uniform model recovers the input radius on a noiseless uniform disk.",
  },
  seasons: {
    source:
      "Méndez and Rivera-Valentín · The Equilibrium Temperature of Planets in Elliptical Orbits",
    url: "https://arxiv.org/abs/1702.07314",
    output:
      "A plot of peak and time-averaged stellar flux against orbital eccentricity at a fixed semimajor axis.",
    tip: "Equal angular steps give too much weight to the fast part of the orbit near the star. Check that a circular orbit gives identical peak and average flux.",
  },
  comet: {
    source: "Crni Vrh Observatory · Comet Observation Database",
    url: "https://cobs.si/",
    output:
      "A plot of brightness residuals before and after perihelion over the same range of distances from the Sun.",
    tip: "Different apertures capture different amounts of the comet’s diffuse glow. Compare measurements made with similar apertures and methods, then check whether the pattern survives.",
  },
  crowding: {
    source: "Astropy Photutils · Image Segmentation",
    url: "https://docs.astropy.org/projects/photutils/en/stable/user_guide/segmentation.html",
    output:
      "A map of two-star detection rates across different separations and brightness ratios with sample images near the boundary.",
    tip: "One noise spike can mimic a faint companion. Repeat each separation with fresh noise and use single-star images to estimate the false detection rate.",
  },
};
for (const project of prompts)
  Object.assign(project, guidedSources[project.id]);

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
const ids = [
  ...briefs.map((p) => p.id),
  ...calculators,
  ...prompts.map((p) => p.id),
];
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
      source: p.source,
      check: p.tip,
      output: p.output,
      reference:
        p.url ||
        "https://scholar.google.com/scholar?q=" + encodeURIComponent(p.title),
      url,
      tasks: [
        ...(p.next ? [p.start, p.next] : spec.tasks),
        p.output || "Check a result independently.",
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
