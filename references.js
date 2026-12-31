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
