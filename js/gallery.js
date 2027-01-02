/* Photo wall upgrade: captions, 3D board, full-screen viewer and slideshow. Load after love-pages.js */
{
  const s5 = $("s5"), board = s5.querySelector(".board"), figs = [...board.querySelectorAll("figure")];

  const view = (start, auto) => {
    const back = document.activeElement;
    let i = start, timer, playing = !!auto, x = null;
    const o = make("div", { id: "gallery", role: "dialog", ariaModal: "true", ariaLabel: "Our photos" }, app);
    const blur = make("div", { className: "blur" }, o), line = make("i", { className: "time" }, o);
    const shot = make("div", { className: "shot" }, o), frame = make("div", { className: "frame" }, shot);
    const img = make("img", { alt: "" }, frame), cap = make("p", {}, shot), num = make("small", {}, shot);
    const nav = make("div", { className: "nav" }, o);
    const button = (textContent, ariaLabel, onclick) => make("button", { textContent, ariaLabel, onclick }, nav);

    const schedule = () => {
      clearTimeout(timer);
      line.classList.remove("run");
      if (!playing) return;
      void line.offsetWidth; // restarts the timer line
      line.classList.add("run");
      timer = setTimeout(() => show(i + 1), 4000);
    };
    const show = k => {
      i = (k + figs.length) % figs.length;
      img.src = figs[i].querySelector("img").src;
      blur.style.backgroundImage = `url("${img.src}")`;
      cap.textContent = extras.captions[i] || "";
      num.textContent = `${i + 1} of ${figs.length}`;
      shot.classList.remove("turn");
      void shot.offsetWidth;
      shot.classList.add("turn");
      schedule();
    };
    const close = () => { clearTimeout(timer); o.remove(); back.focus({ preventScroll: true }); };

    button("‹", "Previous photo", () => show(i - 1));
    const toggle = button(playing ? "❚❚" : "▶", "Play or pause slideshow", () => {
      playing = !playing;
      toggle.textContent = playing ? "❚❚" : "▶";
      schedule();
    });
    button("›", "Next photo", () => show(i + 1));
    button("✕", "Close photos", close);

    frame.onpointerdown = e => { x = e.clientX; };
    frame.onpointerup = e => {
      if (x !== null && Math.abs(e.clientX - x) > 40) show(i + (e.clientX < x ? 1 : -1));
      x = null;
    };
    o.onkeydown = e => {
      if (e.key === "Escape") close();
      if (e.key === "ArrowLeft") show(i - 1);
      if (e.key === "ArrowRight") show(i + 1);
    };
    show(i);
    toggle.focus({ preventScroll: true });
  };

  figs.forEach((f, i) => {
    make("figcaption", { textContent: extras.captions[i] || "" }, f);
    f.onclick = () => view(i);
    f.onkeydown = e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); view(i); } };
  });
  make("button", { className: "play", textContent: "▶ Play our memories", onclick: () => view(0, true) }, s5);

  /* the board leans toward her finger */
  const tilt = (x, y) => {
    board.style.setProperty("--ry", `${x * 12}deg`);
    board.style.setProperty("--rx", `${-y * 10}deg`);
  };
  s5.addEventListener("pointermove", e => {
    const r = s5.getBoundingClientRect();
    tilt((e.clientX - r.left) / r.width - .5, (e.clientY - r.top) / r.height - .5);
  });
  s5.addEventListener("pointerleave", () => tilt(0, 0));
}
