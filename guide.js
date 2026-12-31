// Each example has an exact, checkable answer. It illustrates the larger question.
const examples = {
  grid: {
    plain:
      "How many dots can fit on a square grid if no straight line can pass through three of them?",
    prompt:
      "Two dots already sit on a diagonal. Add one more dot without putting all three on a straight line.",
    note: "A rule for placing the next dot",
    cue: "Which positions did you rule out? Does the same rule work on a bigger grid?",
  },
  sorting: {
    plain:
      "If you can only compare two items at a time, how many comparisons do you need to put a list in order?",
    prompt:
      "Three distinct cards can be arranged in six orders. Can two yes-or-no questions always identify the right order?",
    choices: ["Yes", "No"],
    answer: 1,
    why: "Each question can split the possibilities in two. Two questions give at most four outcomes. You need at least three questions to tell six orders apart.",
    note: "Sorting three cards",
    cue: "What would you compare first? Describe a case that forces you to ask a third question.",
  },
  length: {
    plain:
      "Can a model trained on short strings of zeros and ones still count the ones in much longer strings?",
    prompt:
      "A model trains on strings up to 32 digits long. Which test checks whether it can handle a new length?",
    choices: ["An unseen 24-digit string", "An unseen 64-digit string"],
    answer: 1,
    why: "A new 24-digit example tests the model within its training range. A 64-digit string also tests whether the counting rule carries over to longer inputs.",
    note: "A test for longer inputs",
    cue: "Which lengths would you test, and what would stay the same between runs?",
  },
  sums: {
    plain:
      "Pick different positive whole numbers so that every group you can make from them has a different sum. How small can the biggest number be?",
    prompt:
      "You have 1 and 2. Which number can you add without making two different groups with the same sum?",
    choices: ["3", "4"],
    answer: 1,
    why: "The group {1, 2} already adds to 3. Choosing 4 instead gives every sum from 0 to 7 exactly once, counting the empty group as 0.",
    note: "Avoiding duplicate sums",
    cue: "List the sums you tested. What changed when you added a fourth number?",
  },
  matrix: {
    plain:
      "How much arithmetic can we avoid when multiplying two square tables of numbers?",
    prompt:
      "Compare (a × b) + (a × c) with a × (b + c). How many multiplications does the second expression save?",
    choices: ["None", "One", "Two"],
    answer: 1,
    why: "Factoring out a replaces two multiplications with one. Matrix algorithms also look for ways to share intermediate calculations.",
    note: "Reusing a calculation",
    cue: "Write down the original and shorter expressions. Count the additions as well as the multiplications.",
  },
  revision: {
    plain:
      "Can an AI tell when changing its first answer will help, even before it knows the correct answer?",
    prompt:
      "On a second attempt a model fixes six wrong answers but spoils four correct ones. How many more answers are correct?",
    choices: ["2", "6", "10"],
    answer: 0,
    why: "Six gains minus four losses leaves two more correct answers. Counting only the fixes would overstate the benefit.",
    note: "When a revision backfires",
    cue: "Give an example of a good answer that got worse. Include the original question and both answers.",
  },
  union: {
    plain:
      "Suppose combining any two sets always gives another set in the collection. Must some item appear in at least half the sets?",
    prompt: "Consider the sets {a}, {b} and {a, b}. How many contain a?",
    choices: ["One", "Two", "Three"],
    answer: 1,
    why: "Both {a} and {a, b} contain a. Combining any two sets keeps us inside this collection, so it is a small example of the rule.",
    note: "Checking a family of sets",
    cue: "List the sets, check every pair, then count how often each element appears.",
  },
  graph: {
    plain:
      "If you change the names of all the points in a network, how quickly can a computer recognize the same pattern of connections?",
    prompt:
      "A ring of six points and two separate triangles both have two connections at each point. Can renaming the points turn one into the other?",
    choices: ["Yes", "No"],
    answer: 1,
    why: "The ring has a path between every pair of points. The triangles are separate. Changing names cannot change which points can reach each other.",
    note: "A case where counting neighbors fails",
    cue: "Describe your two networks. Which property distinguishes them?",
  },
  compute: {
    plain:
      "If an AI has a fixed budget for thinking, how should it decide which questions get more time?",
    prompt:
      "Two models answer the same ten questions. Model A uses 100 tokens per question. Which budget makes the comparison fair for model B?",
    choices: ["1,000 tokens in total", "1,000 tokens per question"],
    answer: 0,
    why: "Model A used 10 × 100 tokens. With the same total, model B can spend less on easy questions and more on hard ones. A token is a small piece of text.",
    note: "A rule for spending extra tokens",
    cue: "Which signal would make the model spend more time? How would you compare that rule to an equal split?",
  },
};
const forward =
  '<svg class="forward" aria-hidden="true" width="17" height="17" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M2 10H17M11 4L17 10L11 16"/></svg>';
const go = (id, title, cls = "route") =>
  '<a class="' +
  cls +
  '" href="#' +
  esc(id) +
  '">' +
  esc(title) +
  forward +
  "</a>";
function example(id, standalone = false) {
  const e = examples[id];
  if (!e) return "";
  const grid = id === "grid";
  const puzzle = grid
    ? '<div class="sample">' +
      Array.from(
        { length: 16 },
        (_, i) =>
          '<button data-act="demo:' +
          i +
          '" aria-label="Row ' +
          (1 + Math.floor(i / 4)) +
          ", column " +
          (1 + (i % 4)) +
          '" ' +
          ([0, 5].includes(i) ? 'disabled class="fixed"' : "") +
          "></button>",
      ).join("") +
      "</div>"
    : '<div class="choices">' +
      e.choices.map((c, i) => action("answer:" + id + ":" + i, c)).join("") +
      "</div>";
  return (
    '<section class="practice ' +
    (grid ? "with-grid" : "") +
    '"><div><div class="tag">' +
    (standalone ? "Try it here" : "A quick example") +
    "</div><h2>" +
    esc(e.prompt) +
    "</h2>" +
    (grid ? "" : puzzle) +
    '<div role="status" id="feedback">' +
    (grid
      ? "Tap an empty square. You can try as many times as you like."
      : "Choose an answer to see why.") +
    '</div><div id="nextStep" hidden>' +
    (standalone
      ? go("arena", "Try the full grid") +
        go("problem/grid", "See the research question")
      : action("exampleNote:" + id, "Write a note about this", "route")) +
    "</div></div>" +
    (grid ? puzzle : "") +
    "</section>"
  );
}
function explain(act, id, k) {
  let ok, reason;
  if (act === "demo") {
    const i = Number(id);
    ok = !conflicts([0, 5, i], 4).size;
    document.querySelectorAll(".sample button").forEach((b, j) => {
      b.classList.toggle("picked", j === i);
      b.setAttribute("aria-pressed", String(j === i || j === 0 || j === 5));
      b.classList.toggle("diagonal", !ok && j % 5 === 0);
    });
    reason = ok
      ? "You placed three dots without a straight line. Each pair of dots rules out a line for the next one."
      : "That makes three on the diagonal. Try any square off the marked line.";
  } else {
    const e = examples[id];
    ok = Number(k) === e.answer;
    document
      .querySelectorAll(".choices button")
      .forEach((b, j) =>
        b.setAttribute("aria-pressed", String(j === Number(k))),
      );
    reason = (ok ? "Exactly. " : "Try again. ") + e.why;
  }
  $("#feedback").textContent = reason;
  $("#nextStep").hidden = !ok;
}
function about() {
  return (
    '<div class="guide">' +
    intro(
      "How Lemma works",
      "Start with a small example.",
      "Researchers often start by testing one case of a much bigger question. Try it below. You don’t need an account.",
    ) +
    example("grid", true) +
    '<div class="guideSteps">' +
    [
      [
        "Choose a question",
        "Find a problem in math, computer science or AI. Each starter problem has an example you can try before you read the technical details.",
        "explore",
        "Browse problems",
      ],
      [
        "Write down what you tried",
        "A useful note can be a small example, a failed attempt or a correction. Choose “Write a note” on any problem. Save it in your notebook on this browser.",
        "notebook",
        "Open notebook",
      ],
      [
        "Share when you’re ready",
        "Choose “Share draft” to preview your note. Sign in on GitHub and submit the prefilled issue to publish. Others can discuss it or build on it with a link back to you.",
        "collective",
        "Visit this month’s project",
      ],
    ]
      .map(
        ([title, text, id, cta], i) =>
          '<article class="step"><span>0' +
          (i + 1) +
          "</span><div><h3>" +
          title +
          "</h3><p>" +
          text +
          "</p>" +
          go(id, cta) +
          "</div></article>",
      )
      .join("") +
    "</div></div>"
  );
}
