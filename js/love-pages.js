/* Upgrades for "Reasons I love you" and "Open when". Load after letter.js */
{
  const page = $("s7"), mail = $("when");
  [page, mail].forEach(s => {
    const sky = make("div", { className: "sky", ariaHidden: "true" }, s);
    s.prepend(sky);
    for (let n = 0; n < 18; n++)
      make("i", { textContent: n % 3 ? "♥" : "✦" }, sky).style.cssText =
        `left:${Math.random() * 100}%;font-size:${9 + Math.random() * 14}px;animation-duration:${8 + Math.random() * 8}s;animation-delay:${-Math.random() * 16}s`;
  });

  /* Reasons: each card opens big, and all six unlock a last line */
  const cards = [...page.querySelectorAll(".card")], seen = new Set();
  const count = make("p", { className: "count", role: "status", textContent: `Tap a card. 0 of ${cards.length} opened` }, page);
  cards.forEach((c, i) => {
    c.querySelector(".f").dataset.n = `Reason ${i + 1}`;
    c.onclick = () => {
      c.classList.add("flip");
      seen.add(i);
      const r = c.getBoundingClientRect();
      burst(r.x + r.width / 2, r.y + r.height / 2, 14);
      const big = make("button", { className: "big", ariaLabel: "Close reason" }, app), sheet = make("div", {}, big);
      make("small", { textContent: `Reason ${i + 1}` }, sheet);
      make("p", { textContent: extras.reasons[i] }, sheet);
      make("b", { textContent: "♥" }, sheet);
      big.onclick = e => {
        e.stopPropagation();
        big.remove();
        c.focus({ preventScroll: true });
        const all = seen.size === cards.length;
        const text = all ? "…and a million more. I love you, Crista." : `${seen.size} of ${cards.length} opened`;
        if (all && count.textContent !== text) confetti(page);
        count.textContent = text;
      };
      big.onkeydown = e => { if (e.key === "Escape") big.click(); };
      big.focus({ preventScroll: true });
    };
  });

  /* Open when: the seal pops, the flap lifts, then the letter appears */
  const icons = ["♥", "☁", "☾", "★", "❀", "☀"];
  let busy = false;
  mail.querySelectorAll(".env").forEach((env, i) => {
    make("i", { textContent: icons[i % icons.length], ariaHidden: "true" }, env);
    const show = env.onclick;
    env.onclick = () => {
      if (busy) return;
      busy = true;
      env.classList.add("opening");
      navigator.vibrate?.(40);
      const r = env.getBoundingClientRect();
      burst(r.x + r.width / 2, r.y + r.height / 2, 16);
      setTimeout(() => {
        show();
        app.querySelector(".popup:last-of-type").classList.add("letter-pop");
        env.classList.remove("opening");
        busy = false;
      }, 750);
    };
  });
}
