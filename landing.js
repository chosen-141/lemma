// A single selected scene and project collection survive Back within the tab.
let focusField = -1,
  featureIndex = 0,
  pickRound = 0;
function slideIcon(right) {
  return `<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${right ? "M3 12H21m-7-7 7 7-7 7" : "M21 12H3m7-7-7 7 7 7"}"/></svg>`;
}
function photoContent(i) {
  return i
    ? picture(i - 1)
    : '<img src="images/horizon.webp?v=10" width="2400" height="1597" alt="Gulf Coast city lights seen from the International Space Station" fetchpriority="high">';
}
function photoRoute(i) {
  return "#" + (i ? fieldRoute(i - 1) : "credits");
}
function photoCaption(i) {
  return i
    ? jump(fieldRoute(i - 1), "Explore " + fields[i - 1] + " →", "")
    : '<a href="https://www.nasa.gov/image-article/u-s-gulf-coast-night/" rel="noopener" target="_blank">Gulf Coast at night · NASA ' +
        arrow +
        "</a>";
}
function featurePanel() {
  return `<div class="feature" role="region" aria-roledescription="carousel" aria-label="Earth and research fields">
 <figure>
 <a class="featureImage" href="${photoRoute(featureIndex)}"><span class="scene">${photoContent(featureIndex)}</span></a>
 <figcaption>
 <span class="sceneText" aria-live="polite" aria-atomic="true">${photoCaption(featureIndex)}</span>
 <span class="sceneTabs" role="group" aria-label="Choose photograph">${["Earth", ...fields].map((name, i) => `<button data-desk="scene" data-value="${i}" aria-pressed="${featureIndex === i}" aria-label="Show ${name}" title="${name}"></button>`).join("")}</span>
 <span class="cycles"><button aria-label="Previous photograph" data-desk="photo" data-value="-1">${slideIcon(false)}</button><button aria-label="Next photograph" data-desk="photo" data-value="1">${slideIcon(true)}</button></span>
 </figcaption></figure></div>`;
}
function switchScene(index, direction) {
  const frame = $(".featureImage");
  if (!frame || index === featureIndex) return;
  const dir = direction || Math.sign(index - featureIndex);
  featureIndex = index;
  frame.href = photoRoute(index);
  const old = frame.lastElementChild;
  frame.replaceChildren(old);
  old.setAttribute("aria-hidden", "true");
  const fresh = document.createElement("span");
  fresh.className = "scene";
  fresh.innerHTML = photoContent(index);
  frame.append(fresh);
  $(".sceneText").innerHTML = photoCaption(index);
  document
    .querySelectorAll(".sceneTabs button")
    .forEach((b, i) => b.setAttribute("aria-pressed", i === index));
  if (reduceMotion.matches) {
    old.remove();
    return;
  }
  const opts = { duration: 680, easing: "cubic-bezier(.2,.7,.14,1)" };
  const fade = fresh.animate(
    [
      { opacity: 0, transform: `translateX(${dir * 3}%) scale(1.07)` },
      { opacity: 1, transform: "none" },
    ],
    opts,
  );
  fade.finished.then(
    () => old.remove(),
    () => old.remove(),
  );
  reveal($(".sceneText"));
}
function turnPhoto(dir) {
  switchScene((featureIndex + dir + 5) % 5, dir);
}
function bindPhotographs() {
  const area = $(".feature"),
    frame = $(".featureImage");
  if (!area) return;
  area.onkeydown = (e) => {
    if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(e.key)) return;
    e.preventDefault();
    if (e.key === "Home" || e.key === "End")
      switchScene(e.key === "Home" ? 0 : 4);
    else turnPhoto(e.key === "ArrowRight" ? 1 : -1);
    if (e.target.closest(".sceneTabs"))
      $(".sceneTabs [aria-pressed=true]").focus({ preventScroll: true });
  };
  let startX,
    startY,
    swiped = false;
  frame.ontouchstart = (e) => {
    swiped = false;
    const touch = e.touches[0];
    startX = e.touches.length === 1 ? touch.clientX : null;
    startY = touch.clientY;
  };
  frame.ontouchend = (e) => {
    if (startX === null || e.touches.length) return;
    const t = e.changedTouches[0],
      dx = t.clientX - startX,
      dy = t.clientY - startY;
    if (Math.abs(dx) > 42 && Math.abs(dx) > Math.abs(dy) * 1.4) {
      swiped = true;
      turnPhoto(dx < 0 ? 1 : -1);
    }
  };
  frame.ontouchcancel = () => {
    startX = null;
    swiped = false;
  };
  frame.onclick = (e) => {
    if (swiped && e.detail) e.preventDefault();
    swiped = false;
  };
  frame.onpointerdown = () => {
    swiped = false;
  };
}

// Draw field-specific diagrams directly, so all four follow the active theme.
function fieldDrawing(f) {
  const each = (n, paint) =>
    Array.from({ length: n }, (_, i) => paint(i)).join("");
  const dot = (x, y, r = 2.5) =>
    `<circle cx="${x}" cy="${y}" r="${r}" fill="currentColor" stroke="none"/>`;
  const drawing = [
    () =>
      each(
        15,
        (i) =>
          `<ellipse cx="90" cy="48" rx="41" ry="16" transform="rotate(${12 * i} 90 48)"/>`,
      ),
    () =>
      each(6, (i) => `<path d="M26 ${18 + i * 12}H154" opacity=".5"/>`) +
      [
        [38, 0, 1],
        [38, 2, 3],
        [38, 4, 5],
        [58, 0, 2],
        [58, 3, 5],
        [74, 1, 4],
        [91, 0, 3],
        [105, 2, 5],
        [120, 1, 2],
        [120, 3, 4],
        [141, 2, 3],
      ]
        .map(
          ([x, a, b]) =>
            `<path d="M${x} ${18 + a * 12}V${18 + b * 12}"/>${dot(x, 18 + a * 12)}${dot(x, 18 + b * 12)}`,
        )
        .join(""),
    () =>
      each(
        13,
        (i) =>
          `<path d="M16 72 C48 72 50 ${8 + i * 6} 72 ${8 + i * 6} S102 ${80 - i * 5} 124 ${80 - i * 5} Q143 ${80 - i * 5} 164 33"/>`,
      ),
    () =>
      each(
        5,
        (i) =>
          `<g transform="rotate(-22 90 48)"><ellipse cx="90" cy="48" rx="${18 + i * 13}" ry="${7 + i * 5}"/>${dot(90 + (18 + i * 13) * Math.cos(1.7 * i), 48 + (7 + i * 5) * Math.sin(1.7 * i), 2.8)}</g>`,
      ) + dot(90, 48, 5),
  ][f]();
  return `<svg viewBox="0 0 180 96" aria-hidden="true" class="subjectArt sketch${f}" fill="none" stroke="currentColor" stroke-width=".92" stroke-linecap="round"><g>${drawing}</g></svg>`;
}
function subjectIndex() {
  const list = projectList();
  return `<section class="fieldIndex">${section("Browse by field")}<div class="worldFields">${disciplines.map(([slug, title], f) => `<a href="#field/${slug}">${fieldDrawing(f)}<span>${title} ${slideIcon(true)}</span><small>${list.filter((p) => p.f === f).length} projects</small></a>`).join("")}</div></section>`;
}
// A concrete path from a first visit to sharing a small contribution.
const walkthrough = [
  [
    "Choose a question",
    "Does the order of answers affect an AI model’s choice?",
    "Take a multiple-choice question with a known answer. Write a second version with the same choices in a different order.",
    "project/order",
    "Read the project",
  ],
  [
    "Work on one step",
    "Try both versions and compare the answers.",
    "Give each version to the same model in a fresh chat. Record the answer text, because the right letter changes when the choices move. Keep your notes private in the research plan.",
    "project/order/tasks",
    "Open the plan",
  ],
  [
    "Share what you found",
    "Show the questions, the answers and what changed.",
    "A single example can start a discussion. Include the model you used and explain what you would check next. You can ask for feedback before writing a longer article.",
    "project/order/discussion",
    "Open the discussion",
  ],
];
function samplePath(n) {
  const [, title, body, url, cta] = walkthrough[n];
  return `<h3>${title}</h3><p>${body}</p>${jump(url, cta + " →", "textlink")}`;
}
function firstSteps() {
  return `<section class="firstSteps">${section("How it works", jump("about", "About Lemma →", "textlink"))}
 <div class="orientation"><div role="group" aria-label="Example project steps">${walkthrough.map(([label], i) => `<button data-step-view="${i}" aria-pressed="${i === 0}" aria-controls="stepExample"><span>0${i + 1}</span>${label}</button>`).join("")}</div>
 <article><small>Example · AI and machine learning</small><div id="stepExample" aria-live="polite">${samplePath(0)}</div></article></div></section>`;
}
function bindWalkthrough() {
  const choices = main.querySelectorAll("[data-step-view]");
  choices.forEach(
    (button, i) =>
      (button.onclick = () => {
        if (button.getAttribute("aria-pressed") === "true") return;
        choices.forEach((b) => b.setAttribute("aria-pressed", b === button));
        $("#stepExample").innerHTML = samplePath(i);
        reveal($("#stepExample"));
      }),
  );
}
