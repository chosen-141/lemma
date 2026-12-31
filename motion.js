// Keep links native so browser Back, new tabs and shared experiments keep working.
const systemMotion = matchMedia("(prefers-reduced-motion: reduce)");
const reduceMotion = {
  get matches() {
    return systemMotion.matches || !!state.still;
  },
};
function setMotionPreference() {
  document.documentElement.classList.toggle("still", reduceMotion.matches);
  if (reduceMotion.matches) document.getAnimations().forEach((a) => a.cancel());
}
systemMotion.addEventListener("change", () => {
  setMotionPreference();
  shell();
});
function sequenceIn(parent) {
  if (reduceMotion.matches || !parent) return;
  Array.from(parent.children)
    .slice(0, 6)
    .forEach((el, i) =>
      el.animate(
        [
          { opacity: 0.12, transform: "translateY(13px)" },
          { opacity: 1, transform: "none" },
        ],
        {
          duration: 420,
          delay: 48 * i,
          fill: "backwards",
          easing: "cubic-bezier(.22,.75,.22,1)",
        },
      ),
    );
}
function confirmMotion(el) {
  if (!el || reduceMotion.matches) return;
  el.animate(
    [
      { transform: "scale(.84)" },
      { transform: "scale(1.23)", offset: 0.44 },
      { transform: "scale(1)" },
    ],
    { duration: 380, easing: "ease-out" },
  );
}

let moving = false;
function reveal(el) {
  if (!reduceMotion.matches)
    el.animate(
      [
        { opacity: 0.35, transform: "translateY(5px)" },
        { opacity: 1, transform: "none" },
      ],
      { duration: 265, easing: "ease-out" },
    );
}
function navigateWithCover() {
  const [route, id, section] = location.hash.slice(1).split("/");
  const opening = route === "project" && (!section || section === "overview");
  const destination = opening ? location.hash : history.state?.gallery?.hash;
  const card = () =>
    Array.from(main.querySelectorAll(".card"))
      .find((a) => a.hash === destination)
      ?.querySelector(".cover");
  const hero = () => $(".projectHead:not(.compact) .cover");
  const before = opening ? card() : destination && hero();
  if (
    !before ||
    moving ||
    reduceMotion.matches ||
    !document.startViewTransition
  )
    return render();
  const rect = before.getBoundingClientRect();
  if (
    rect.bottom < 0 ||
    rect.top > innerHeight ||
    rect.left > innerWidth ||
    rect.right < 0
  )
    return render();
  const target = location.hash;
  moving = true;
  before.style.viewTransitionName = "project-cover";
  document.documentElement.classList.add("crossing");
  let after;
  const transition = document.startViewTransition(() => {
    if (location.hash !== target) return;
    render();
    after = opening ? hero() : card();
    if (after) after.style.viewTransitionName = "project-cover";
  });
  transition.finished.finally(() => {
    moving = false;
    document.documentElement.classList.remove("crossing");
    for (const el of [before, after])
      if (el) el.style.removeProperty("view-transition-name");
  });
}
function interactiveGallery(dispose) {
  const rail = $(".rail"),
    planet = $(".planet");
  rail.setAttribute("aria-label", "Featured projects");
  rail.setAttribute("role", "region");
  rail.onkeydown = (e) => {
    if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(e.key)) return;
    const index = Array.from(rail.children).indexOf(e.target.closest(".card"));
    if (index < 0) return;
    e.preventDefault();
    const to =
      e.key === "Home"
        ? 0
        : e.key === "End"
          ? rail.children.length - 1
          : index + (e.key === "ArrowRight" ? 1 : -1);
    const next = rail.children[to];
    if (!next) return;
    next.focus({ preventScroll: true });
    next.scrollIntoView({
      block: "nearest",
      inline: "nearest",
      behavior: reduceMotion.matches ? "instant" : "smooth",
    });
  };
  let press,
    dragged = false;
  rail.ondragstart = (e) => e.preventDefault();
  rail.onpointerdown = (e) => {
    dragged = false;
    if (e.pointerType !== "mouse" || e.button !== 0) return;
    press = { x: e.clientX, left: rail.scrollLeft };
  };
  rail.onpointermove = (e) => {
    if (!press || !e.buttons) return;
    const dx = e.clientX - press.x;
    if (!dragged && Math.abs(dx) < 7) return;
    if (!dragged) {
      rail.setPointerCapture(e.pointerId);
      rail.classList.add("dragging");
      dragged = true;
    }
    rail.scrollLeft = press.left - dx;
  };
  const finish = () => {
    press = null;
    rail.classList.remove("dragging");
  };
  rail.onpointerup = rail.onpointercancel = rail.onlostpointercapture = finish;
  rail.onpointerleave = () => {
    if (!dragged) finish();
  };
  rail.addEventListener(
    "click",
    (e) => {
      if (dragged && e.detail) {
        e.preventDefault();
        dragged = false;
      }
    },
    true,
  );
  // Shift only the photographic background, so text and hit targets stay fixed.
  planet.onpointermove = (e) => {
    if (reduceMotion.matches || e.pointerType !== "mouse") return;
    const b = planet.getBoundingClientRect();
    planet.style.setProperty(
      "--x",
      ((e.clientX - b.left) / b.width) * 100 + "%",
    );
    planet.style.setProperty(
      "--y",
      ((e.clientY - b.top) / b.height) * 100 + "%",
    );
    planet.classList.add("tracking");
  };
  planet.onpointerleave = () => planet.classList.remove("tracking");
  return dispose;
}

// A comparison stays in memory for this tab. Never send pinned inputs to GitHub.
const pinnedRuns = new Map();
function pinComparison(id, spec, values, headline, boxes, calculate) {
  const out = $(".output"),
    pinned = pinnedRuns.get(id);
  const button = document.createElement("button");
  button.className = "textlink";
  button.textContent = pinned ? "Clear comparison" : "Pin for comparison";
  button.onclick = () => {
    if (pinned) pinnedRuns.delete(id);
    else pinnedRuns.set(id, { values, headline });
    calculate();
    const panel = $(".baseline");
    if (panel) reveal(panel);
    $(".pinControl").focus({ preventScroll: true });
  };
  button.classList.add("pinControl");
  out.querySelector(".actions").append(button);
  if (!pinned) return;
  const changes = spec.inputs
    .map(({ label }, i) =>
      String(pinned.values[i]) !== String(values[i])
        ? `<li>${esc(label)} · ${esc(pinned.values[i])} → ${esc(values[i])}</li>`
        : "",
    )
    .join("");
  out.insertAdjacentHTML(
    "beforeend",
    `<div class="baseline"><div class="tag">Pinned result</div><h3>${esc(pinned.headline)}</h3>${changes ? "<ul>" + changes + '</ul><button class="textlink" id="restoreInputs">Restore pinned inputs</button>' : "<p>Change an input or choose another example to compare results.</p>"}</div>`,
  );
  if (changes)
    $("#restoreInputs").onclick = () => {
      boxes.forEach((box, i) => (box.value = pinned.values[i]));
      calculate();
      reveal(out);
    };
}
function sliders(id, spec, boxes) {
  // Practical exploration ranges only. The number fields keep their full limits.
  const settings = {
    collatz: [[0, 1000]],
    matrix: [[0, 14]],
    transit: [
      [0, 30],
      [1, 20000],
    ],
    orbits: [
      [0, 1000],
      [1, 10],
    ],
    timing: [
      [2, 120],
      [3, 500],
    ],
    length: [
      [1, 100],
      [3, 100],
    ],
    revision: [
      [1, 100],
      [2, 100],
      [3, 100],
    ],
    compute: [[3, 100]],
  };
  const controls = (settings[id] || []).map(([index, limit]) => {
    const input = boxes[index],
      slider = document.createElement("input");
    slider.type = "range";
    slider.min = input.min;
    slider.step = input.step;
    slider.className = "scrubber";
    slider.setAttribute("aria-label", "Adjust " + spec.inputs[index].label);
    input.closest("label").after(slider);
    slider.oninput = () => {
      input.value = slider.value;
    };
    return () => {
      let max = limit;
      const nums = boxes.map((b) => b.valueAsNumber);
      if (id === "revision")
        max = [0, nums[0], nums[0] - nums[1], nums[1]][index];
      if (id === "length") max = nums[index - 1];
      if (id === "compute") max = nums[1];
      slider.max = Math.min(
        +input.max,
        Math.max(max || 0, nums[index] || 0, +input.min),
      );
      slider.disabled = +slider.max <= +slider.min;
      slider.value = input.value;
    };
  });
  return () => controls.forEach((sync) => sync());
}

// Inspect the same samples that generated the line. Slider controls support touch and arrow keys.
function chartViewer(values, label) {
  const logScale = label.includes("log₂");
  const readings = logScale ? values.map((x) => Math.round(2 ** x)) : values;
  return (
    '<div class="probe"><input type="range" value="0" min="0" max="' +
    (values.length - 1) +
    '" aria-label="' +
    (logScale ? "Inspect Collatz step" : "Inspect brightness sample") +
    '" data-log="' +
    logScale +
    '" data-series="' +
    esc(JSON.stringify(readings)) +
    '"><span></span><output></output></div>'
  );
}
function showPoint(input, index) {
  const layer = input.parentNode;
  const i = Math.min(+input.max, Math.max(0, index));
  input.value = i;
  const pos = layer.previousElementSibling
    .querySelector("polyline")
    .points.getItem(i);
  const reading = JSON.parse(input.dataset.series)[i];
  const label =
    input.dataset.log === "true"
      ? "Step " + i + " · " + count(reading)
      : "Sample " + (i + 1) + " · " + count(reading);
  layer.style.setProperty("--left", pos.x / 6 + "%");
  layer.style.setProperty("--top", pos.y / 1.5 + "%");
  layer.lastElementChild.style.top = pos.y > 75 ? "0" : "calc(100% - 25px)";
  layer.lastElementChild.textContent = label;
  input.setAttribute("aria-valuetext", label);
}
document.addEventListener("pointermove", (event) => {
  const input = event.target.closest(".probe input");
  if (!input || event.pointerType !== "mouse") return;
  const box = input.getBoundingClientRect();
  showPoint(
    input,
    Math.round(
      (+input.max * (((event.clientX - box.left) / box.width) * 600 - 10)) /
        580,
    ),
  );
});
for (const name of ["focusin", "input"])
  document.addEventListener(name, (event) => {
    const input = event.target.closest(".probe input");
    if (input) showPoint(input, +input.value);
  });
function alignProjectTabs() {
  const tabs = $(".projectTabs");
  if (!tabs) return;
  const current = tabs.querySelector("[aria-current]");
  const { left, width } = current.getBoundingClientRect();
  tabs.scrollLeft =
    left - tabs.getBoundingClientRect().left + (width - tabs.clientWidth) / 2;
  const edges = () => {
    tabs.classList.toggle("canLeft", tabs.scrollLeft > 2);
    tabs.classList.toggle(
      "canRight",
      tabs.scrollLeft + tabs.clientWidth < tabs.scrollWidth - 2,
    );
  };
  edges();
  tabs.onscroll = edges;
  tabs.onkeydown = (e) => {
    if (!["ArrowLeft", "ArrowRight"].includes(e.key)) return;
    e.preventDefault();
    const next =
      e.key === "ArrowRight"
        ? e.target.nextElementSibling
        : e.target.previousElementSibling;
    next?.focus();
  };
}
