/* Extra surprises. Edit the words in the "extras" block at the top of script.js */
const make = (tag, props = {}, parent) => {
  const el = Object.assign(document.createElement(tag), props);
  if (parent) parent.appendChild(el);
  return el;
};

/* Gentle petals behind the pages */
const ambient = make("div", { id: "ambient" }, app);
for (let n = 0; n < 10; n++)
  make("i", {}, ambient).style.cssText = `left:${Math.random() * 100}%;animation-duration:${9 + Math.random() * 8}s;animation-delay:${-Math.random() * 15}s`;

/* Hearts wherever she taps */
function burst(x, y, count = 6) {
  const r = app.getBoundingClientRect();
  for (let n = 0; n < count; n++) {
    const h = make("i", { className: "spark", textContent: "♥" }, app);
    const a = Math.random() * 6.28, d = 30 + Math.random() * (count > 6 ? 200 : 40);
    h.style.cssText = `left:${x - r.left}px;top:${y - r.top}px;font-size:${12 + Math.random() * 16}px;--dx:${Math.cos(a) * d}px;--dy:${Math.sin(a) * d}px`;
    setTimeout(() => h.remove(), 900);
  }
}
app.addEventListener("click", e => { if (e.detail) burst(e.clientX, e.clientY); }); // not on swipes or keys

/* Music fades in */
let fade;
audio.addEventListener("play", () => {
  clearInterval(fade);
  audio.volume = 0;
  fade = setInterval(() => {
    audio.volume = Math.min(1, audio.volume + .05);
    if (audio.volume === 1) clearInterval(fade);
  }, 120);
});

/* Days together */
if (extras.startDate) {
  const days = Math.floor((Date.now() - new Date(extras.startDate + "T00:00")) / 864e5);
  if (days >= 0) make("p", { id: "days", textContent: `${days.toLocaleString()} days of us` }, $("s4"));
}

/* Photo zoom */
document.querySelectorAll("figure").forEach((fig, i) => {
  fig.tabIndex = 0;
  const open = () => {
    const z = make("button", { id: "zoom", ariaLabel: "Close photo" }, app), card = make("div", {}, z);
    make("img", { src: fig.querySelector("img").src, alt: "" }, card);
    make("span", { textContent: extras.captions[i] || "" }, card);
    z.onclick = () => { z.remove(); fig.focus({ preventScroll: true }); };
    z.onkeydown = e => { if (e.key === "Escape") z.click(); };
    z.focus({ preventScroll: true });
  };
  fig.onclick = open;
  fig.onkeydown = e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); open(); } };
});

/* Letter types itself; tap it to show everything */
const openBtn = $("openLetter"), showLetter = openBtn.onclick;
openBtn.onclick = function () {
  showLetter.call(this);
  const box = $("letter");
  const parts = [...box.children].map(el => ({ el, chars: [...el.textContent] }));
  parts.forEach(p => p.el.textContent = "");
  let i = 0, j = 0;
  const finish = () => { clearInterval(timer); box.onclick = null; parts.forEach(p => p.el.textContent = p.chars.join("")); };
  const timer = setInterval(() => {
    const p = parts[i];
    if (!p) return finish();
    p.el.textContent += p.chars[j++] || "";
    box.scrollTop = box.scrollHeight; // follow the typing
    if (j >= p.chars.length) { i++; j = 0; }
  }, 35);
  box.onclick = finish;
};

/* New page: reasons */
const scroller = $("scroller");
const s7 = make("section", { id: "s7" }, scroller);
make("h2", { className: "title", textContent: "Reasons I love you" }, s7);
const cards = make("div", { className: "cards" }, s7);
extras.reasons.forEach(text => {
  const c = make("button", { className: "card" }, cards);
  make("span", { className: "f", textContent: "♥", ariaLabel: "Turn over" }, c);
  make("span", { className: "b", textContent: text }, c);
  c.onclick = () => c.classList.toggle("flip");
});

/* New page: the question */
const s8 = make("section", { id: "s8" }, scroller);
const ask = make("div", { id: "ask" }, s8);
const q = make("h3", { textContent: extras.question }, ask);
const yes = make("button", { className: "pill", textContent: "Yes" }, ask);
const no = make("button", { className: "pill", id: "no", textContent: "No" }, ask);
let tries = 0;
const dodge = () => {
  tries++;
  no.style.transform = `translate(${(Math.random() - .5) * 150}px,${Math.random() * 90}px)`;
  yes.style.transform = `scale(${1 + Math.min(tries, 6) * .12})`;
  no.textContent = ["Are you sure?", "Think again", "Really?", "Try the other one"][tries % 4];
};
no.onpointerenter = e => { if (e.pointerType === "mouse") dodge(); };
no.onclick = dodge;
yes.onclick = e => {
  q.textContent = extras.answer;
  yes.remove(); no.remove();
  make("button", { id: "replay", textContent: "Read it again", onclick: () => location.reload() }, ask);
  for (let n = 0; n < 6; n++) setTimeout(() => {
    const r = app.getBoundingClientRect();
    burst(r.left + Math.random() * r.width, r.top + Math.random() * r.height, 25);
  }, n * 350);
};

/* Garden along the bottom of the last page */
const garden = make("div", { id: "garden" }, s8);
for (let n = 1; n <= 7; n++)
  make("img", { src: `assets/flowers/s${n}.png`, alt: "" }, garden).style.animationDelay = `${-n * .6}s`;

/* Next-page buttons and position dots */
[["s6", "s7", "ONE MORE THING"], ["s7", "s8", "LAST PAGE"]].forEach(([from, to, label]) => {
  const b = make("button", { className: "hint", textContent: label }, $(from));
  make("b", { textContent: "↓" }, b);
  b.onclick = () => goTo(to);
});
const pages = [...scroller.children], dots = make("div", { id: "dots" }, app);
pages.forEach(() => make("i", {}, dots));
const mark = () => [...dots.children].forEach((d, i) =>
  d.classList.toggle("on", i === Math.round(scroller.scrollTop / scroller.clientHeight)));
scroller.addEventListener("scroll", mark);
mark();
