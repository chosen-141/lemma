// Parametric figures, drawn locally at display resolution.
function sculpture() {
  const canvas = document.querySelector("canvas"),
    ctx = canvas.getContext("2d");
  const { sin, cos, PI } = Math,
    tau = PI * 2;
  let running = !matchMedia("(prefers-reduced-motion: reduce)").matches;
  let time = 0,
    index = 0,
    drag = null,
    x = 0,
    y = 0,
    last = 0,
    frame;
  const names = ["Trefoil knot", "Twisted torus", "Harmonic orbit"];
  function draw() {
    const w = canvas.width,
      h = canvas.height;
    ctx.clearRect(0, 0, w, h);
    const turn = 0.28 + sin(time * 0.39) * 0.33 + x,
      tilt = 0.45 + cos(time * 0.44) * 0.23 + y;
    ctx.strokeStyle = "rgba(27,62,218,.84)";
    ctx.lineWidth = w / 870;
    const n = index === 0 ? 272 : 184;
    for (let i = 0; i < n; i++) {
      const t = (i * tau) / n;
      ctx.beginPath();
      for (let j = 0; j <= 80; j++) {
        const u = (j * tau) / 80;
        let a, b, c;
        if (index === 0) {
          const r = 0.68 + 0.14 * cos(3 * t + time * 0.3);
          a = sin(t) + 2 * sin(2 * t) + r * cos(u) * sin(2 * t);
          b = cos(t) - 2 * cos(2 * t) - r * cos(u) * cos(2 * t);
          c = -sin(3 * t) * 1.2 + r * sin(u);
        } else if (index === 1) {
          const r =
            2.22 + 0.96 * cos(u) * cos(1.5 * t) + 0.38 * sin(u) * sin(1.5 * t);
          a = r * cos(t);
          b = r * sin(t);
          c =
            1.05 * cos(u) * sin(1.5 * t) -
            0.38 * sin(u) * cos(1.5 * t) +
            0.65 * sin(3 * t);
        } else {
          a = 3.28 * cos(u);
          b = 2.48 * sin(u) * cos(t);
          c = 2.48 * sin(u) * sin(t) + 0.88 * cos(3 * t + 2 * u);
        }
        const B = b * cos(turn) + a * sin(turn),
          A = a * cos(turn) - b * sin(turn);
        const scale = h * (index === 0 ? 0.127 : 0.143);
        ctx.lineTo(
          w / 2 + A * scale,
          h * 0.5 + (B * cos(tilt) + c * sin(tilt)) * scale,
        );
      }
      ctx.stroke();
    }
  }
  function resize() {
    canvas.width = Math.round(
      canvas.clientWidth * Math.min(devicePixelRatio, 2),
    );
    canvas.height = Math.round(
      canvas.clientHeight * Math.min(devicePixelRatio, 2),
    );
    draw();
  }
  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  function tick(now) {
    if (now - last > 40) {
      if (running && !drag && canvas.getBoundingClientRect().bottom > 0) {
        time += Math.min(80, now - last) / 1000;
        draw();
      }
      last = now;
    }
    if (running) frame = requestAnimationFrame(tick);
  }
  function controls() {
    document.querySelector("#fig").textContent =
      "Fig. 0" + (index + 1) + "  /  " + names[index];
    canvas.setAttribute(
      "aria-label",
      names[index] + ". Drag to turn, or use the figure controls.",
    );
    const pause = document.querySelector("#pause");
    pause.textContent = running ? "Ⅱ" : "▶";
    pause.setAttribute(
      "aria-label",
      running ? "Pause animation" : "Play animation",
    );
    cancelAnimationFrame(frame);
    if (running) frame = requestAnimationFrame(tick);
  }
  document.querySelector("#pause").onclick = () => {
    running = !running;
    controls();
  };
  document.querySelectorAll("[data-rotate]").forEach(
    (b) =>
      (b.onclick = () => {
        index = (index + Number(b.dataset.rotate) + 3) % 3;
        x = y = 0;
        controls();
        draw();
      }),
  );
  canvas.onpointerdown = (e) => {
    drag = [e.clientX, e.clientY, x, y];
    canvas.setPointerCapture(e.pointerId);
  };
  canvas.onpointermove = (e) => {
    if (drag) {
      x = drag[2] + (e.clientX - drag[0]) * 0.008;
      y = drag[3] + (e.clientY - drag[1]) * 0.008;
      draw();
    }
  };
  canvas.onlostpointercapture = () => (drag = null);
  controls();
  return () => {
    observer.disconnect();
    cancelAnimationFrame(frame);
  };
}
function glyph(i) {
  let content = "";
  for (let j = 0; j < 12; j++) {
    const k = 15 * j;
    switch (i % 4) {
      case 0:
        content += '<ellipse rx="26" ry="10" transform="rotate(' + k + ')"/>';
        break;
      case 1:
        content +=
          '<path d="M-24 ' +
          (20 - 3.5 * j) +
          " Q0 " +
          (-60 + j * 10) +
          " 24 " +
          (20 - 3.5 * j) +
          '"/>';
        break;
      case 2:
        content +=
          '<rect x="-18" y="-18" width="36" height="36" transform="rotate(' +
          k * 0.48 +
          ')"/>';
        break;
      default:
        content += '<circle cx="11" r="15" transform="rotate(' + k * 2 + ')"/>';
    }
  }
  return (
    '<svg class="glyph" aria-hidden="true" viewBox="-31 -31 62 62" fill="none" stroke="currentColor" stroke-width=".8">' +
    content +
    "</svg>"
  );
}
