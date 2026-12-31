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
