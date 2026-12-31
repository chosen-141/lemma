// Parametric figures, drawn locally at display resolution.
function sculpture() {
  const canvas = document.querySelector("canvas"),
    ctx = canvas.getContext("2d");
  const { sin, cos, PI } = Math,
    tau = PI * 2;
  let running = !matchMedia("(prefers-reduced-motion: reduce)").matches;
  let time = 0,
    index = 3,
    drag = null,
    x = 0,
    y = 0,
    last = 0,
    frame;
  const names = [
    "Trefoil knot",
    "Twisted torus",
    "Harmonic orbit",
    "Wave field",
  ];
  function draw() {
    const w = canvas.width,
      h = canvas.height;
    ctx.clearRect(0, 0, w, h);
    if (index === 3) {
      // Project a slowly folding sheet of points. Skew each row with depth.
      const ratio = w / canvas.clientWidth,
        columns = Math.ceil(canvas.clientWidth / 7),
        rows = 54;
      for (let j = 0; j < rows; j++) {
        const v = j / (rows - 1),
          phase = 0.34 * time + x;
        ctx.fillStyle =
          "rgba(10,12,15," + (0.13 + 0.69 * Math.pow(v, 0.8)) + ")";
        const size = ratio * (0.6 + v * 0.82);
        ctx.beginPath();
        for (let i = -columns; i <= columns * 2; i++) {
          const u = i / columns;
          const a = u * (w / h > 2.2 ? 7.4 : 5.6) + phase;
          const X = u + 0.105 * sin(3 * v + a * 0.7 + time * 0.13) + v * 0.1;
          if (X < -0.005 || X > 1.005) continue;
          const Y =
            0.48 +
            (v - 0.5) * 0.4 +
            0.19 * sin(a + v * 3 + y) +
            0.105 * cos(1.91 * a - v * 4 + 0.5 * time) +
            0.045 * sin(2 * a + v * 7);
          ctx.moveTo(X * w + size, Y * h);
          ctx.arc(X * w, Y * h, size, 0, tau);
        }
        ctx.fill();
      }
      return;
    }
    const turn = 0.28 + sin(time * 0.39) * 0.33 + x,
      tilt = 0.45 + cos(time * 0.44) * 0.23 + y;
    ctx.strokeStyle = "rgba(0,0,0,.66)";
    ctx.lineWidth = Math.min(w, h * 1.4) / 820;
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
        const scale = Math.min(w, h) * (index === 0 ? 0.127 : 0.143);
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
  let visible = true;
  const visibility = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    cancelAnimationFrame(frame);
    if (visible && running) frame = requestAnimationFrame(tick);
  });
  visibility.observe(canvas);
  function tick(now) {
    if (now - last > 40) {
      if (running && !drag && visible) {
        time += Math.min(80, now - last) / 1000;
        draw();
      }
      last = now;
    }
    if (running && visible) frame = requestAnimationFrame(tick);
  }
  function controls() {
    document.querySelector("#fig").textContent = names[index];
    canvas.setAttribute(
      "aria-label",
      names[index] + ". Drag to turn, or use the figure controls.",
    );
    const pause = document.querySelector("#pause");
    pause.innerHTML =
      '<svg width="13" height="13" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="' +
      (running ? "M4 2h2v12H4zM10 2h2v12h-2z" : "M3 2v12l11-6z") +
      '"/></svg>';
    pause.setAttribute(
      "aria-label",
      running ? "Pause animation" : "Play animation",
    );
    cancelAnimationFrame(frame);
    if (running && visible) frame = requestAnimationFrame(tick);
  }
  document.querySelector("#pause").onclick = () => {
    running = !running;
    controls();
  };
  document.querySelectorAll("[data-rotate]").forEach(
    (b) =>
      (b.onclick = () => {
        index = (index + Number(b.dataset.rotate) + 4) % 4;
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
    visibility.disconnect();
    cancelAnimationFrame(frame);
  };
}
