// Check collinearity by an exact integer cross product. Never trust a submitted score.
const sizes = [8, 12, 16];
function conflicts(points, n, onLine) {
  const bad = new Set();
  for (let i = 0; i < points.length; i++) {
    const a = points[i],
      x = a % n,
      y = Math.floor(a / n);
    for (let j = 0; j < i; j++) {
      const b = points[j],
        dx = (b % n) - x,
        dy = Math.floor(b / n) - y;
      for (let k = 0; k < j; k++) {
        const c = points[k];
        if (((c % n) - x) * dy === (Math.floor(c / n) - y) * dx) {
          bad.add(a).add(b).add(c);
          onLine?.(a, b, c);
        }
      }
    }
  }
  return bad;
}
function valid(n, points) {
  return (
    sizes.includes(n) &&
    Array.isArray(points) &&
    points.length > 0 &&
    points.length <= 2 * n &&
    new Set(points).size === points.length &&
    points.every((x) => Number.isInteger(x) && x >= 0 && x < n * n) &&
    !conflicts(points, n).size
  );
}
let n = 8,
  points = [];
function arena(size) {
  n = sizes.includes(+size) ? +size : 8;
  points = state.boards[n] || [];
  const eligible = posts
    .filter((p) => p.kind === "Grid" && p.n === n && valid(n, p.points))
    .sort((a, b) => b.points.length - a.points.length);
  return (
    intro(
      "Grid challenge",
      "No three in a line",
      "Place as many dots as you can without putting three on any straight line. Tap a square to add or remove a dot.",
    ) +
    '<div class="grid"><div><div class="split"><div class="tabs">' +
    sizes
      .map(
        (k) =>
          '<button data-act="size:' +
          k +
          '" aria-pressed="' +
          (k === n) +
          '">' +
          k +
          " × " +
          k +
          "</button>",
      )
      .join("") +
    '</div><span class="score"></span></div><div class="board" style="grid-template-columns:repeat(' +
    n +
    ',1fr)">' +
    Array.from(
      { length: n * n },
      (_, i) =>
        '<button aria-label="Row ' +
        (Math.floor(i / n) + 1) +
        ", column " +
        ((i % n) + 1) +
        '" data-act="point:' +
        i +
        '"></button>',
    ).join("") +
    '<svg class="hit" aria-hidden="true" viewBox="0 0 ' +
    n +
    " " +
    n +
    '"></svg></div><p id="check" aria-live="polite"></p><div class="row">' +
    action("undo", "Undo") +
    action("clear", "Clear") +
    action("hint", "Show a hint", "textlink") +
    '</div></div><div class="panel prose"><h2>How to play</h2><p>Try placing four dots first. If three line up, a red line shows the problem. A line can have any slope, even when the dots are far apart.</p><p>Each row can hold at most two dots. That gives you a target of <strong>' +
    2 * n +
    " dots</strong> on this grid.</p>" +
    go("problem/grid", "Why this problem matters") +
    '<div class="actions">' +
    action("submit", "Share my grid", "pill solid") +
    "</div><small>Your grid saves here automatically. Share it through GitHub to join the leaderboard.</small></div></div>" +
    '<section class="panel">' +
    section(n + " × " + n + " leaderboard") +
    '<p class="muted">' +
    esc(status) +
    " · Ranked by valid point count. Ties share a rank.</p>" +
    (eligible
      .map(
        (p, i) =>
          '<div class="panel split"><span>#' +
          (1 + eligible.findIndex((q) => q.points.length === p.points.length)) +
          "　" +
          link(p.url, "@" + p.user) +
          "</span><strong>" +
          p.points.length +
          " pts</strong>" +
          action("load:" + p.id, "Try position") +
          "</div>",
      )
      .join("") || empty("No scores to show for this grid size yet.")) +
    "</section>"
  );
}
function paint() {
  let line = "";
  const bad = conflicts(points, n, (a, b, c) => {
    if (line) return;
    const [start, , end] = [a, b, c].sort((x, y) => x - y);
    line =
      '<line x1="' +
      ((start % n) + 0.5) +
      '" y1="' +
      (Math.floor(start / n) + 0.5) +
      '" x2="' +
      ((end % n) + 0.5) +
      '" y2="' +
      (Math.floor(end / n) + 0.5) +
      '"/>';
  });
  $(".hit").innerHTML = line;
  document.querySelectorAll(".board button").forEach((b, i) => {
    b.setAttribute("aria-pressed", points.includes(i));
    b.classList.toggle("bad", bad.has(i));
    b.classList.remove("suggest");
    b.setAttribute(
      "aria-label",
      "Row " +
        (Math.floor(i / n) + 1) +
        ", column " +
        ((i % n) + 1) +
        (bad.has(i) ? ", conflict" : ""),
    );
  });
  $(".score").textContent = points.length + " / " + 2 * n;
  $("#check").textContent = bad.size
    ? bad.size +
      " dots break the rule. Remove a red square on the highlighted line."
    : points.length === 2 * n
      ? "You did it! Each row has two dots and no three line up."
      : points.length
        ? "Valid so far. Try adding another point."
        : "Choose a square to begin.";
  $('[data-act="submit"]').disabled = !points.length || !!bad.size;
  $('[data-act="undo"]').disabled = !points.length;
}
function updateBoard() {
  state.boards[n] = points;
  save();
  paint();
}
function hint() {
  paint();
  const bad = conflicts(points, n);
  const move = bad.size
    ? Array.from(bad)[0]
    : Array.from({ length: n * n }, (_, i) => i).find(
        (i) => !points.includes(i) && !conflicts([...points, i], n).size,
      );
  if (move === undefined) {
    $("#check").textContent =
      points.length === 2 * n
        ? "You already reached the maximum."
        : "No more dots fit. Move an existing dot to make space.";
    return;
  }
  document
    .querySelector('[data-act="point:' + move + '"]')
    .classList.add("suggest");
  $("#check").textContent =
    (bad.size ? "Try removing the dot" : "Try placing a dot") +
    " in row " +
    (Math.floor(move / n) + 1) +
    ", column " +
    ((move % n) + 1) +
    ".";
}
