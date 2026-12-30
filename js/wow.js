/* Wow layer: entrances, finger trail, night sky, finale */
{
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  app.classList.add("wow");
  $("s4").dataset.age = extras.age;
  document.querySelector('[data-name="sender"]').textContent = letterContent.sender.replace(/^-/, "");

  ["figure", ".card", ".env"].forEach(sel => document.querySelectorAll(sel).forEach((el, i) =>
    el.style.setProperty("--d", `${.3 + i * .18}s`)));
  flames.forEach((f, i) => { f.style.animationDelay = ""; f.style.setProperty("--d", `${.6 + i * .12}s`); });

  $("reveal").addEventListener("click", () => {
    const io = new IntersectionObserver(list => list.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
    }), { root: scroller, threshold: .55 });
    [...scroller.children].forEach(s => io.observe(s));
  });

  const lights = make("div", { id: "lights" }, $("s5"));
  for (let n = 0; n <= 10; n++)
    make("i", {}, lights).style.cssText = `left:${3 + n * 9.4}%;top:${29 * Math.sqrt(1 - ((n - 5) / 5) ** 2) - 2}px;animation-delay:${-Math.random() * 2}s`;

  for (let n = 0; n < 45; n++) {
    const star = make("i", { className: "star" });
    star.style.cssText = `left:${Math.random() * 100}%;top:${Math.random() * 75}%;animation-delay:${-Math.random() * 3}s`;
    s8.prepend(star);
  }

  /* Hearts follow her finger */
  let last = 0;
  const trail = e => {
    const p = e.touches ? e.touches[0] : e;
    if (calm || e.timeStamp - last < 70) return;
    last = e.timeStamp;
    burst(p.clientX, p.clientY, 1);
  };
  app.addEventListener("touchmove", trail, { passive: true });
  app.addEventListener("mousemove", trail);

  /* Holding the heart pulls little hearts in and buzzes like a heartbeat */
  heart.addEventListener("pointerdown", () => {
    navigator.vibrate?.([40, 500, 40, 400, 40, 300, 40, 200, 40, 120, 80]);
    const timer = setInterval(() => {
      if (!heart.isConnected || !heart.classList.contains("holding")) { clearInterval(timer); navigator.vibrate?.(0); return; }
      if (calm) return;
      const h = heart.getBoundingClientRect(), r = app.getBoundingClientRect(), a = Math.random() * 6.28;
      const p = make("i", { className: "pull", textContent: "\u2665" }, app);
      p.style.cssText = `left:${h.x + h.width / 2 - r.x}px;top:${h.y + h.height / 2 - r.y}px;--dx:${Math.cos(a) * 200}px;--dy:${Math.sin(a) * 200}px`;
      setTimeout(() => p.remove(), 700);
    }, 60);
  });
}

/* Finale: stardust becomes a heart, then her name, then 21 */
function finale() {
  const o = make("div", { id: "finale", role: "dialog", ariaModal: "true", ariaLabel: extras.ending }, app);
  const cv = make("canvas", { ariaHidden: "true" }, o), g = cv.getContext("2d");
  make("p", { textContent: extras.ending }, o);
  const x = make("button", { className: "pill", textContent: "Close" }, o);
  let frame;
  x.onclick = () => { cancelAnimationFrame(frame); o.remove(); $("replay").focus({ preventScroll: true }); };
  o.onkeydown = e => { if (e.key === "Escape") x.click(); };
  x.focus({ preventScroll: true });

  const W = app.clientWidth, H = app.clientHeight, dpr = Math.min(2, window.devicePixelRatio || 1);
  cv.width = W * dpr; cv.height = H * dpr;
  g.scale(dpr, dpr);

  const tg = make("canvas", { width: W, height: H }).getContext("2d", { willReadFrequently: true });
  const heartXY = a => [16 * Math.sin(a) ** 3, -(13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a))];
  const points = (step, paint) => {
    tg.clearRect(0, 0, W, H);
    paint();
    const px = tg.getImageData(0, 0, W, H).data, out = [];
    for (let y = 0; y < H; y += step)
      for (let u = 0; u < W; u += step)
        if (px[(y * W + u) * 4 + 3] > 128) out.push([u, y]);
    return out.sort(() => Math.random() - .5);
  };
  const word = (text, max) => points(4, () => {
    tg.textAlign = "center"; tg.textBaseline = "middle";
    tg.font = "700 100px Georgia, serif";
    tg.font = `700 ${Math.min(max, 8600 * W / 100 / tg.measureText(text).width)}px Georgia, serif`;
    tg.fillText(text, W / 2, H * .42);
  });
  const shapes = [
    points(6, () => {
      tg.beginPath();
      for (let a = 0; a < 6.3; a += .1) { const [u, v] = heartXY(a); tg.lineTo(W / 2 + u * W / 40, H * .42 + v * W / 40); }
      tg.fill();
    }),
    word(bouquetName, 130),
    word(String(extras.age), 220)
  ];

  if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
    g.fillStyle = "#ff9db5";
    shapes[1].forEach(([u, v]) => g.fillRect(u, v, 3, 3));
    return;
  }

  const dust = Array.from({ length: Math.max(...shapes.map(s => s.length)) }, (_, i) =>
    ({ x: W / 2, y: H * .42, vx: (Math.random() - .5) * 30, vy: (Math.random() - .5) * 30, c: i % 4 ? "#ff9db5" : "#ffd27a" }));
  const colors = ["#ff9db5", "#ffd27a", "#c9a7ff", "#8fd8ff", "#ffffff"];
  let sparks = [], next = 0, start = 0, count = 0;
  const loop = now => {
    start ||= now;
    const shape = shapes[Math.floor((now - start) / 3200) % shapes.length];
    g.globalCompositeOperation = "source-over";
    g.globalAlpha = 1;
    g.fillStyle = "rgba(20,10,28,.32)";
    g.fillRect(0, 0, W, H);
    g.globalCompositeOperation = "lighter";
    if (now > next) {
      next = now + 500;
      const cx = W * (.15 + Math.random() * .7), cy = H * (.1 + Math.random() * .55), c = colors[Math.floor(Math.random() * 5)];
      const isHeart = count++ % 3 === 0;
      for (let n = 0; n < 60; n++) {
        const a = n / 60 * 6.283, v = 1 + Math.random() * 3;
        const [vx, vy] = isHeart ? heartXY(a).map(k => k * .2) : [Math.cos(a) * v, Math.sin(a) * v];
        sparks.push({ x: cx, y: cy, vx, vy, life: 1, c });
      }
    }
    sparks = sparks.filter(s => s.life > 0);
    sparks.forEach(s => {
      s.x += s.vx; s.y += s.vy; s.vy += .03; s.vx *= .98; s.life -= .016;
      g.globalAlpha = Math.max(0, s.life); g.fillStyle = s.c; g.fillRect(s.x, s.y, 2.5, 2.5);
    });
    g.globalCompositeOperation = "source-over";
    g.globalAlpha = 1;
    dust.forEach((p, i) => {
      const [tx, ty] = shape[i % shape.length];
      p.vx = (p.vx + (tx - p.x) * .014) * .86;
      p.vy = (p.vy + (ty - p.y) * .014) * .86;
      p.x += p.vx; p.y += p.vy;
      g.fillStyle = p.c;
      g.fillRect(p.x, p.y, 2.6, 2.6);
    });
    frame = requestAnimationFrame(loop);
  };
  frame = requestAnimationFrame(loop);
}
