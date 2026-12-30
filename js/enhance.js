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

/* Last page: hold the heart */
const s8 = make("section", { id: "s8" }, scroller);
const ask = make("div", { id: "ask" }, s8);
const q = make("h3", { textContent: "One last surprise" }, ask);
const heart = make("button", { id: "heart", textContent: "\u2665", ariaLabel: "Press and hold the heart" }, ask);
const holdTip = make("p", { textContent: "Press and hold my heart" }, ask);
let holding;
const release = () => { clearTimeout(holding); heart.classList.remove("holding"); };
const open = () => {
  release();
  q.textContent = extras.ending;
  heart.remove(); holdTip.remove();
  make("button", { className: "pill", textContent: "See the fireworks again", onclick: finale }, ask);
  make("button", { id: "replay", textContent: "Read it again", onclick: () => location.reload() }, ask);
  finale();
};
heart.onpointerdown = () => { release(); heart.classList.add("holding"); holding = setTimeout(open, 2500); };
heart.onpointerup = heart.onpointerleave = heart.onpointercancel = release;
heart.oncontextmenu = e => e.preventDefault();
heart.onclick = e => { if (!e.detail) open(); }; // keyboard and screen readers

/* Garden along the bottom of the last page */
const garden = make("div", { id: "garden" }, s8);
for (let n = 1; n <= 7; n++)
  make("img", { src: `assets/flowers/s${n}.png`, alt: "" }, garden).style.animationDelay = `${-n * .6}s`;

/* ===== Shared pop-up ===== */
function popup(label) {
  const back = document.activeElement;
  const o = make("div", { className: "popup", role: "dialog", ariaModal: "true", ariaLabel: label }, app);
  const card = make("div", { className: "note" }, o);
  const close = () => { o.remove(); back.focus({ preventScroll: true }); };
  const x = make("button", { className: "pill", textContent: "Close" }, o);
  x.onclick = close;
  o.onclick = e => { if (e.target === o) close(); };
  o.onkeydown = e => { if (e.key === "Escape") close(); };
  x.focus({ preventScroll: true });
  return card;
}

const newPage = (id, title, sub) => {
  const s = make("section", { id });
  scroller.insertBefore(s, s8);
  make("h2", { className: "title", textContent: title }, s);
  make("p", { className: "sub", textContent: sub }, s);
  return s;
};

/* ===== New page: 21 wishes ===== */
const wishes = newPage("wishes", `${extras.wishes.length} wishes for you`, "Tap the jar to take one out");
const jar = make("button", { id: "jar", ariaLabel: "Take a wish from the jar" }, wishes);
jar.innerHTML = '<svg viewBox="0 0 200 230" aria-hidden="true"><rect x="52" y="8" width="96" height="26" rx="7" fill="#ad855b"/>' +
  '<path d="M60 34h80v14q42 14 42 52v92q0 32-32 32H50q-32 0-32-32v-92q0-38 42-52z" fill="#fff8" stroke="#8fa9b5" stroke-width="4"/>' +
  '<g id="slips"></g><path d="M34 104v78" stroke="#fff" stroke-width="8" stroke-linecap="round"/></svg>';
const slips = jar.querySelector("#slips");
extras.wishes.forEach((w, i) => {
  const x = 38 + (i % 5) * 27 + (i % 2) * 5, y = 190 - Math.floor(i / 5) * 24;
  const r = document.createElementNS("http://www.w3.org/2000/svg", "rect");
  Object.entries({ x, y, width: 24, height: 14, rx: 4, fill: ["#f4a9bb", "#c9a7e0", "#ffc59a", "#f7d96b", "#8fbfe0"][i % 5],
    transform: `rotate(${(i * 47) % 50 - 25} ${x + 12} ${y + 7})` }).forEach(([k, v]) => r.setAttribute(k, v));
  slips.appendChild(r);
});
const wishCard = make("p", { className: "wish", role: "status", textContent: "Your wishes are waiting \u2665" }, wishes);
let opened = 0;
jar.onclick = () => {
  if (opened === extras.wishes.length) return;
  slips.lastChild.remove(); // takes one slip from the top
  wishCard.textContent = extras.wishes[opened++];
  make("small", { textContent: `${opened} of ${extras.wishes.length}` }, wishCard);
  wishCard.classList.remove("new");
  void wishCard.offsetWidth; // restarts the animation
  wishCard.classList.add("new");
  if (opened === extras.wishes.length) confetti(wishes);
};

/* ===== New page: open when... ===== */
const when = newPage("when", "Open when\u2026", "Come back here any time you need me");
const mail = make("div", { className: "mail" }, when);
extras.openWhen.forEach(([label, message]) => {
  const b = make("button", { className: "env" }, mail);
  make("span", { textContent: label }, b);
  b.onclick = () => {
    b.classList.add("read");
    const card = popup(`Open when ${label}`);
    make("h4", { textContent: `Open when ${label}` }, card);
    make("p", { textContent: message }, card);
    make("p", { className: "sign", textContent: letterContent.sender }, card);
  };
});

/* ===== New page: birthday cake ===== */
const cakePage = newPage("cake", "Make a wish", "Then blow out your candles");
const NS = "http://www.w3.org/2000/svg";
const draw = (tag, attrs, parent) => {
  const el = document.createElementNS(NS, tag);
  for (const k in attrs) el.setAttribute(k, attrs[k]);
  parent.appendChild(el);
  return el;
};
const cake = draw("svg", { viewBox: "0 0 300 250", class: "cake", role: "img", "aria-label": `Birthday cake with ${extras.age} candles` }, cakePage);
draw("ellipse", { cx: 150, cy: 226, rx: 146, ry: 18, fill: "#e9dfd0" }, cake);
draw("path", { d: "M25 110V215Q150 250 275 215V110Z", fill: "#e8a7b4" }, cake);
draw("path", { d: "M25 165Q150 198 275 165V180Q150 213 25 180Z", fill: "#fff3f0" }, cake);
draw("ellipse", { cx: 150, cy: 110, rx: 125, ry: 30, fill: "#fff3f0" }, cake);
for (let n = 0; n < 11; n++) {
  const x = 25 + n * 25, y = 110 + 30 * Math.sqrt(Math.max(0, 1 - ((x - 150) / 125) ** 2));
  draw("circle", { cx: x, cy: y + 3, r: n % 2 ? 9 : 13, fill: "#fff3f0" }, cake);
}
/* candles: back row first so the front row overlaps it */
const back = Math.floor(extras.age / 2), flames = [];
[[back, 101, 52], [extras.age - back, 124, 30]].forEach(([count, y, h]) => {
  for (let n = 0; n < count; n++) {
    const x = 150 + (n - (count - 1) / 2) * Math.min(20, 200 / count);
    draw("rect", { x: x - 3, y: y - h, width: 6, height: h, rx: 2, fill: ["#c9a7e0", "#8fbfe0", "#f7d96b", "#d9607c"][n % 4] }, cake);
    const f = draw("g", { class: "flame" }, cake);
    draw("circle", { cx: x, cy: y - h - 11, r: 11, fill: "#ffb84d", opacity: .22 }, f);
    draw("path", { d: `M${x} ${y - h - 23}q8 12 4 18q-4 5-8 0q-4-6 4-18z`, fill: "#ffc247" }, f);
    draw("ellipse", { cx: x, cy: y - h - 8, rx: 2, ry: 4, fill: "#fff6c9" }, f);
    f.style.animationDelay = `${-Math.random()}s`;
    flames.push(f);
  }
});

const status = make("p", { className: "status", role: "status" }, cakePage);
const blowBtn = make("button", { className: "pill", id: "blow", textContent: "Blow the candles \u{1F3A4}" }, cakePage);
const tip = make("p", { className: "tip", textContent: "No mic? Just tap the cake." }, cakePage);
let lit = flames.length, mic = null, resumeSong = false;

function stopMic() {
  if (!mic) return;
  cancelAnimationFrame(mic.frame);
  mic.stream.getTracks().forEach(t => t.stop());
  mic.ctx.close();
  mic = null;
  if (resumeSong) playMusic();
}

function blowOut(n) {
  if (!lit) return;
  for (; n > 0 && lit > 0; n--) {
    const left = flames.filter(f => !f.classList.contains("out"));
    left[Math.floor(Math.random() * left.length)].classList.add("out");
    lit--;
  }
  if (lit) return;
  stopMic();
  cakePage.classList.add("wished");
  status.textContent = extras.wish;
  blowBtn.hidden = tip.hidden = true;
  confetti(cakePage);
}

cake.addEventListener("click", () => blowOut(4));

blowBtn.onclick = async () => {
  if (mic) return;
  blowBtn.disabled = true;
  let ctx;
  try {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } });
    resumeSong = !audio.paused;
    audio.pause(); // so the song is not mistaken for blowing
    await ctx.resume();
    const meter = ctx.createAnalyser();
    meter.fftSize = 1024;
    ctx.createMediaStreamSource(stream).connect(meter);
    mic = { ctx, stream, frame: 0 };
    status.textContent = "Close your eyes, wish\u2026 then blow!";
    const data = new Float32Array(meter.fftSize), start = performance.now();
    let strong = 0;
    const listen = now => {
      meter.getFloatTimeDomainData(data);
      const loud = Math.sqrt(data.reduce((s, v) => s + v * v, 0) / data.length);
      strong = loud > .13 && now - start > 500 ? strong + 1 : 0;
      if (strong > 4 && strong % 4 === 0) blowOut(3);
      if (mic) mic.frame = requestAnimationFrame(listen);
    };
    mic.frame = requestAnimationFrame(listen);
  } catch (e) {
    if (ctx) ctx.close();
    status.textContent = "The mic isn't available. Tap the cake instead!";
  }
  blowBtn.disabled = false;
};
/* stop listening if she swipes away */
new IntersectionObserver(([en]) => { if (en.intersectionRatio < .5) stopMic(); }, { root: scroller, threshold: .5 }).observe(cakePage);

function confetti(parent) {
  const colors = ["#f4a9bb", "#c9a7e0", "#ffc59a", "#f7d96b", "#8fbfe0", "#fff3f0"];
  const box = make("div", { className: "confetti" }, parent);
  for (let n = 0; n < 70; n++)
    make("i", {}, box).style.cssText = `left:${Math.random() * 100}%;background:${colors[n % 6]};` +
      `animation-duration:${2.5 + Math.random() * 3}s;animation-delay:${Math.random() * 1.5}s`;
  setTimeout(() => box.remove(), 7500);
}

/* Next-page buttons and position dots */
[["s6", "s7", "ONE MORE THING"], ["s7", "wishes", "MY WISHES"], ["wishes", "when", "FOR LATER"],
 ["when", "cake", "YOUR CAKE"], ["cake", "s8", "ONE LAST THING"]].forEach(([from, to, label]) => {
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
