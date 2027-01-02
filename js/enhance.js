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

/* ===== New page: 21 wishes in a glass jar ===== */
{
  const total = extras.wishes.length;
  const page = newPage("wishes", `${total} wishes for you`, "Tap the jar to take one out");
  const sub = page.querySelector(".sub");
  const jar = make("button", { id: "jar", ariaLabel: "Take a wish from the jar" }, page);
  jar.innerHTML = `<svg viewBox="0 0 300 360" aria-hidden="true">
      <defs>
        <linearGradient id="j-glass"><stop stop-color="#bfe6ff" stop-opacity=".45"/><stop offset=".2" stop-color="#fff" stop-opacity=".06"/><stop offset=".8" stop-color="#fff" stop-opacity=".04"/><stop offset="1" stop-color="#bfe6ff" stop-opacity=".4"/></linearGradient>
        <linearGradient id="j-paper" x2="0" y2="1"><stop stop-color="#fffaf0"/><stop offset="1" stop-color="#d6b47a"/></linearGradient>
        <linearGradient id="j-gold"><stop stop-color="#8a5f22"/><stop offset=".35" stop-color="#ffe9a8"/><stop offset="1" stop-color="#9a6b27"/></linearGradient>
        <linearGradient id="j-cork"><stop stop-color="#7a4f2a"/><stop offset=".4" stop-color="#d5a46c"/><stop offset="1" stop-color="#6d4322"/></linearGradient>
        <radialGradient id="j-light"><stop stop-color="#ffd98a" stop-opacity=".7"/><stop offset="1" stop-color="#ffb347" stop-opacity="0"/></radialGradient>
      </defs>
      <ellipse cx="150" cy="350" rx="130" ry="12" fill="#0007"/>
      <ellipse cx="150" cy="250" rx="115" ry="105" fill="url(#j-light)"/>
      <g id="j-slips"></g>
      <g id="j-flies"></g>
      <path d="M92 66h116v24q62 22 62 82v128q0 48-50 48H80q-50 0-50-48V172q0-60 62-82z" fill="url(#j-glass)" stroke="#d8f1ff" stroke-opacity=".7" stroke-width="3"/>
      <path d="M52 170v120q0 22 14 32M248 180v70" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="8" stroke-linecap="round"/>
      <rect x="84" y="58" width="132" height="16" rx="8" fill="url(#j-glass)" stroke="#e8f8ff" stroke-width="2"/>
      <rect x="88" y="80" width="124" height="14" rx="4" fill="#b4234a"/>
      <path d="M150 87q-45-30-40 0t40 0q45-30 40 0t-40 0l-18 38m18-38l20 36" fill="#d9436a" stroke="#b4234a" stroke-width="6" stroke-linejoin="round"/>
      <g transform="rotate(-6 150 190)"><rect x="92" y="160" width="116" height="62" rx="8" fill="#fff8ea" stroke="url(#j-gold)" stroke-width="4"/>
        <text x="150" y="187" text-anchor="middle" font-size="22" font-weight="700" fill="#8a1c38">21 wishes</text>
        <text x="150" y="210" text-anchor="middle" font-size="19" fill="#8a1c38">for Crista ♥</text></g>
      <g id="j-lid"><rect x="102" y="30" width="96" height="36" rx="8" fill="url(#j-cork)"/><rect x="94" y="22" width="112" height="18" rx="9" fill="url(#j-gold)"/><circle cx="150" cy="18" r="10" fill="url(#j-gold)"/></g>
    </svg>`;
  const colors = ["#f4a9bb", "#c9a7e0", "#ffc59a", "#f7d96b", "#8fbfe0"];
  const draw = (tag, attrs, parent) => {
    const el = document.createElementNS("http://www.w3.org/2000/svg", tag);
    for (const k in attrs) el.setAttribute(k, attrs[k]);
    return parent.appendChild(el);
  };
  const slips = extras.wishes.map((wish, i) => {
    const x = 52 + (i % 4) * 50 + (i % 3) * 5, y = 318 - Math.floor(i / 4) * 24;
    const g = draw("g", { transform: `rotate(${(i * 47) % 44 - 22} ${x + 22} ${y + 9})` }, jar.querySelector("#j-slips"));
    draw("rect", { x, y, width: 46, height: 18, rx: 9, fill: "url(#j-paper)" }, g);
    draw("circle", { cx: x + 39, cy: y + 9, r: 5, fill: "none", stroke: "#a8834c" }, g);
    draw("rect", { x: x + 18, y, width: 8, height: 18, fill: colors[i % 5] }, g);
    return g;
  });
  for (let n = 0; n < 16; n++)
    draw("circle", { class: "fly", cx: 55 + Math.random() * 190, cy: 120 + Math.random() * 200, r: 1.5 + Math.random() * 2, fill: "#ffe9a8" }, jar.querySelector("#j-flies"))
      .style.animationDelay = `${-Math.random() * 3}s`;

  const scroll = make("div", { className: "scroll" }, page);
  const card = make("div", { className: "wishcard", role: "status" }, page);
  const text = make("p", { textContent: "Your wishes are waiting \u2665" }, card);
  const starBox = make("div", { className: "stars" }, page);
  let opened = 0, busy = false, sound;
  try { opened = Math.min(total, Number(localStorage.getItem("wishes-opened")) || 0); } catch (e) {}

  const show = i => {
    text.textContent = extras.wishes[i];
    make("small", { textContent: `Wish ${i + 1} of ${total}` }, text);
    card.scrollTop = 0;
    card.classList.remove("new");
    void card.offsetWidth;
    card.classList.add("new");
  };
  const stars = extras.wishes.map((wish, i) =>
    make("button", { textContent: "\u2605", ariaLabel: `Read wish ${i + 1} again`, onclick: () => show(i) }, starBox));
  const refresh = () => {
    slips.forEach((g, i) => g.style.display = i < total - opened ? "" : "none");
    stars.forEach((b, i) => { b.classList.toggle("on", i < opened); b.disabled = i >= opened; });
    sub.textContent = opened === total ? "All yours. Tap the jar to fill it again"
      : opened ? `${total - opened} wishes left in the jar` : "Tap the jar to take one out";
    try { localStorage.setItem("wishes-opened", opened); } catch (e) {}
  };
  const chime = () => {
    try {
      sound ||= new (window.AudioContext || window.webkitAudioContext)();
      sound.resume();
      [659, 880, 1319].forEach((f, i) => {
        const o = sound.createOscillator(), v = sound.createGain(), t = sound.currentTime + i * .12;
        o.frequency.value = f;
        v.gain.setValueAtTime(.1, t);
        v.gain.exponentialRampToValueAtTime(.001, t + 1);
        o.connect(v).connect(sound.destination);
        o.start(t); o.stop(t + 1);
      });
    } catch (e) {}
  };
  jar.onclick = () => {
    if (busy) return;
    if (opened === total) {
      opened = 0;
      text.textContent = "Your wishes are waiting \u2665";
      return refresh();
    }
    busy = true;
    jar.classList.add("shake");
    setTimeout(() => {
      jar.classList.replace("shake", "open");
      scroll.classList.add("go");
      chime();
      const r = jar.getBoundingClientRect();
      burst(r.x + r.width / 2, r.y + r.height / 4, 16);
      opened++;
      refresh();
    }, 700);
    setTimeout(() => {
      show(opened - 1);
      jar.classList.remove("open");
      scroll.classList.remove("go");
      busy = false;
      if (opened === total) confetti(page);
    }, 1500);
  };
  page.addEventListener("pointermove", e => {
    const r = page.getBoundingClientRect();
    jar.style.setProperty("--ry", `${((e.clientX - r.left) / r.width - .5) * 24}deg`);
  });
  refresh();
}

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
newPage("cake", "Make a wish", "Then blow out your candles");
/* the 3D cake itself is built in cake3d.js */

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
