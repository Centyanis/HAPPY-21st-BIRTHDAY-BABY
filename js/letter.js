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
