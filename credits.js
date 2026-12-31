// Cover photographs and editorial illustrations. Keep IDs aligned with catalog.js.
const photoSources = {
  sums: "rusty-set-of-iron-weights-for-scale-in-close-up-view-8545561",
  transit: "view-of-a-total-solar-eclipse-21336648",
  revision: "reflection-of-a-person-in-a-glass-window-12572818",
  sorting: "aerial-view-of-containers-and-machinery-in-a-port-24244232",
  union: "colorful-abstract-circles-art-in-vibrant-hues-34906950",
  matrix: "modern-building-facade-with-repetitive-windows-37522397",
  compute: "chipset-computer-cyber-hardware-2105927",
  orbits: "crescent-moon-in-the-blue-sky-11764980",
  collatz: "intricate-spiral-staircase-in-lighthouse-30007522",
  graph: "iconic-geodesic-dome-under-cloudy-sky-36922947",
  length: "a-time-lapse-photography-of-a-highway-at-night-4599217",
  timing: "milky-way-galaxy-over-mountain-observatory-35109022",
  field0: "orange-sand-dunes-9045042",
  field1: "aerial-view-of-a-landscape-3591553",
  field2: "aerial-view-of-ocean-waves-7017462",
  field3: "stars-in-night-sky-over-radio-telescope-18071664",
  packing: "vibrant-collection-of-colorful-glass-marbles-31198340",
  cache: "black-computer-microchip-6636500",
  confidence: "close-up-of-vintage-dial-indicator-in-use-37660313",
  twins: "beautiful-starry-night-sky-with-nebula-29990225",
  triangles: "diamond-shape-glass-roof-reflecting-the-sky-10144314",
  routing: "dubai-s-intricate-highway-interchange-from-above-32090472",
  order: "rows-of-multicolored-beads-13677915",
  dust: "abstract-colorful-cosmic-dust-clouds-25752810",
  walk: "aerial-photo-of-sand-with-footprints-2580352",
  parser: "silhouette-of-tree-1603726",
  forget: "silhouette-of-man-in-mountains-in-fog-18773846",
  rotation: "detailed-solar-surface-with-sunspots-close-up-29598850",
  knots: "close-up-of-hanging-rope-node-5156155",
  queue: "aerial-view-of-cargo-container-ships-4103156",
  digits: "close-up-shot-of-an-abacus-6692914",
  moon: "crisp-detailed-close-up-of-the-moon-40460670",
  tiles: "blue-and-white-mosaic-tile-design-pattern-31253595",
  compression: "colourful-fabric-straps-11604964",
  noise: "old-television-5197107",
  galaxies: "mesmerizing-view-of-andromeda-galaxy-33776331",
  gaps: "desert-sand-dune-ripples-in-soft-light-36076391",
  mesh: "folded-white-paper-7233373",
  prompt: "captivating-water-droplet-with-ripples-29633279",
  flares: "sun-with-solar-flares-and-sunspots-in-space-36054502",
  fair: "sliced-orange-fruits-on-white-table-3943201",
  consensus: "stunning-aerial-view-of-a-city-at-night-37771394",
  budget: "a-flashing-light-in-the-dark-17194838",
  clusters: "stunning-display-of-the-milky-way-galaxy-36633066",
  billiards: "billiard-ball-on-billiard-table-11541118",
  undo: "layers-of-paper-sheets-20062956",
  shortcut: "a-photo-of-wooden-toys-6692927",
  resonance: "planet-jupiter-12498752",
  roots: "macro-shot-of-a-white-dandelion-7731692",
  bins: "stack-of-carton-boxes-for-parcels-4464483",
  context: "sunlit-on-open-book-20106361",
  limb: "view-of-a-partial-solar-eclipse-21337318",
  colour: "colorful-abstract-geometric-playground-from-above-35678277",
  pixels: "colorful-abstract-geometric-pattern-design-36574209",
  abstain: "flour-in-sieve-on-weighing-scale-5953766",
  seasons: "abstract-planet-with-orbits-in-space-36008923",
  spiral: "vibrant-closeup-of-sunflower-center-pattern-30104425",
  searchtree: "aerial-view-of-river-delta-with-branching-streams-32395648",
  transfer: "close-up-of-a-rainbow-light-reflection-on-a-wall-7456500",
  comet: "star-flying-through-the-sky-20891449",
  voters: "photo-of-person-dropping-a-vote-5935742",
  diff: "colorful-striped-pattern-on-paper-sheets-34438576",
  judges: "justice-scales-and-gavel-on-wooden-surface-5668882",
  crowding: "night-sky-stargazing-with-telescope-and-stars-34180947",
};
function credits() {
  return (
    intro(
      "Lemma",
      "Image credits",
      "Our homepage shows the U.S. Gulf Coast at night, photographed from the International Space Station.",
      link(
        "https://www.nasa.gov/image-article/u-s-gulf-coast-night/",
        "NASA · ISS040-E-090540",
      ),
    ) +
    '<div class="split"><h2>Project and field covers</h2>' +
    link("https://www.pexels.com/license/", "Pexels license") +
    '</div><p class="muted">Select an image to see the original and its creator on Pexels. The covers illustrate research topics and are not experimental data.</p><section class="photoList">' +
    Object.entries(photoSources)
      .map(([id, slug]) => {
        const p = find(id),
          f = Number(id.slice(-1));
        return (
          '<a rel="noopener" target="_blank" href="https://www.pexels.com/photo/' +
          slug +
          '/">' +
          (p ? cover(p) : picture(f)) +
          "<span>" +
          esc(p ? projectName(p) : fields[f]) +
          "</span></a>"
        );
      })
      .join("") +
    "</section>"
  );
}
