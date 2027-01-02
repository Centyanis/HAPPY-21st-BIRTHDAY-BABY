/* The letter: wax-sealed envelope, then ink that appears word by word */
{
  const btn = $("openLetter"), paper = btn.parentElement;
  btn.innerHTML = '<span class="back"></span><span class="flap"></span><span class="peek"></span><span class="front"></span><span class="seal"></span>';
  const seal = btn.querySelector(".seal");
  seal.textContent = bouquetName[0];
  make("h3", { className: "env-h", textContent: "I wrote you something" }, paper);
  const tip = make("p", { className: "env-p", textContent: "Tap to break the seal" }, paper);

  const read = () => {
    const c = letterContent;
    const o = make("div", { id: "love", role: "dialog", ariaModal: "true", ariaLabel: c.title }, app);
    const sheet = make("article", { tabIndex: 0 }, o);
    const words = [];
    const write = (tag, text, className = "") => {
      const el = make(tag, { className }, sheet);
      text.split(/(\s+)/).forEach(t => {
        if (!t.trim()) return el.append(t);
        words.push(make("span", { textContent: t, className: /mahal|love|proud/i.test(t) ? "dear" : "" }, el));
      });
    };
    write("h2", c.title);
    write("p", `Dear ${c.recipient},`);
    /* breaks the long message into short paragraphs; the words stay the same */
    c.message.split(/\n+/).forEach(block => {
      let part = "";
      (block.match(/[^.!?]+[.!?]*\s*/g) || [block]).forEach(s => {
        part += s;
        if (part.length > 170) { write("p", part.trim()); part = ""; }
      });
      if (part.trim()) write("p", part.trim());
    });
    write("p", `${c.closing}\n${c.sender}`, "end");
    make("i", { className: "stamp", textContent: "\u2665" }, sheet);
    [1, 5, 9].forEach((n, i) => make("img", { className: `f${i}`, src: `assets/flowers/b${n}.png`, alt: "" }, sheet));
    app.classList.add("reading");

    let i = 0, follow = true, timer;
    const finish = () => {
      if (o.classList.contains("done")) return;
      clearTimeout(timer);
      words.forEach(w => w.classList.add("on"));
      o.classList.add("done");
      confetti(app);
      app.lastElementChild.style.zIndex = 27;
    };
    const step = () => {
      const w = words[i++];
      if (!w) return finish();
      w.classList.add("on");
      const over = w.getBoundingClientRect().bottom - o.getBoundingClientRect().top - o.clientHeight * .75;
      if (follow && over > 0) o.scrollBy({ top: over + 32, behavior: "smooth" });
      timer = setTimeout(step, /[.!?]$/.test(w.textContent) ? 500 : 150); // pauses between sentences
    };
    timer = setTimeout(step, 1200);
    o.ontouchmove = o.onwheel = () => { follow = false; }; // she is scrolling herself
    sheet.onclick = finish;

    const x = make("button", { id: "shut", textContent: "\u2715", ariaLabel: "Close letter" }, app);
    x.onclick = () => {
      clearTimeout(timer);
      o.remove(); x.remove();
      app.classList.remove("reading");
      paper.classList.remove("open");
      btn.disabled = false;
      tip.textContent = "Tap to read it again";
      btn.focus({ preventScroll: true });
    };
    o.onkeydown = e => { if (e.key === "Escape") x.click(); };
    sheet.focus({ preventScroll: true });
  };

  btn.onclick = () => {
    const r = seal.getBoundingClientRect();
    btn.disabled = true;
    paper.classList.add("open");
    navigator.vibrate?.(60);
    burst(r.x + r.width / 2, r.y + r.height / 2, 24);
    setTimeout(read, 1600);
  };
}

/* ===== Super upgrade: petals, 3D tilt, cracking seal, chime, reading bar ===== */
{
  const btn = $("openLetter"), paper = btn.parentElement, seal = btn.querySelector(".seal"), front = btn.querySelector(".front");
  make("span", { className: "to", textContent: "For Crista" }, front);
  make("span", { className: "post", textContent: "♥" }, front);

  const sky = make("div", { id: "sky" });
  $("s6").prepend(sky);
  for (let n = 0; n < 34; n++) {
    const petal = n < 16, size = 4 + Math.random() * 14;
    make(petal ? "i" : "b", {}, sky).style.cssText = `left:${Math.random() * 100}%;animation-delay:${-Math.random() * 14}s;` +
      (petal ? `animation-duration:${9 + Math.random() * 8}s` : `top:${Math.random() * 100}%;width:${size}px;height:${size}px`);
  }

  const tilt = (x, y) => {
    paper.style.setProperty("--ry", `${x * 14}deg`);
    paper.style.setProperty("--rx", `${-y * 14}deg`);
  };
  $("s6").addEventListener("pointermove", e => {
    const r = app.getBoundingClientRect();
    tilt((e.clientX - r.left) / r.width - .5, (e.clientY - r.top) / r.height - .5);
  });
  $("s6").addEventListener("pointerleave", () => tilt(0, 0));

  const chime = () => {
    try {
      const ac = new (window.AudioContext || window.webkitAudioContext)();
      [523, 659, 784, 1047].forEach((f, i) => {
        const o = ac.createOscillator(), v = ac.createGain(), t = ac.currentTime + i * .14;
        o.frequency.value = f;
        v.gain.setValueAtTime(.12, t);
        v.gain.exponentialRampToValueAtTime(.001, t + 1.2);
        o.connect(v).connect(ac.destination);
        o.start(t); o.stop(t + 1.2);
      });
      setTimeout(() => ac.close(), 2200);
    } catch (e) { /* no sound is fine */ }
  };

  const open = btn.onclick;
  btn.onclick = () => {
    const r = seal.getBoundingClientRect(), a = app.getBoundingClientRect();
    [["polygon(0 0,58% 0,42% 45%,56% 100%,0 100%)", -1], ["polygon(58% 0,100% 0,100% 100%,56% 100%,42% 45%)", 1]].forEach(([clip, side]) => {
      const h = make("i", { className: "half" }, app);
      h.style.cssText = `left:${r.left - a.left}px;top:${r.top - a.top}px;clip-path:${clip};--x:${side * 70}px;--r:${side * 80}deg`;
      setTimeout(() => h.remove(), 1000);
    });
    chime();
    tilt(0, 0);
    open();
  };

  /* while the letter is open: petals float over it and a bar shows how far she has read */
  new MutationObserver(() => {
    const love = $("love");
    sky.classList.toggle("over", !!love);
    // petals move over the open letter, then back behind the envelope
    if (love && sky.parentElement !== app) app.appendChild(sky);
    if (!love && sky.parentElement === app) $("s6").prepend(sky);
    if (!love) return $("bar")?.remove();
    if ($("bar")) return;
    const bar = make("div", { id: "bar" }, app);
    love.addEventListener("scroll", () => {
      bar.style.width = `${love.scrollTop / Math.max(1, love.scrollHeight - love.clientHeight) * 100}%`;
    });
  }).observe(app, { childList: true });
}
