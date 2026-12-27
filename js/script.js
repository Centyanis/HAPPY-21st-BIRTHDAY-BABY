/* ===== EDIT YOUR TEXT HERE ===== */
const songTitle = "Dear - Ben&Ben";
const letterContent = {
  title: "Happy 21st birthday, baby!",  // title of the letter
  recipient: "To my love, Crista",          // use capitals ("CRISTA") if you like
  message: `I'm so thankful to have you in my life.\n\nI hope baby alam mo yun kung gaano ka sobrang mahalaga sakin, super proud akong nakilala ka at nakasama kita hanggang ngayun. Ngayung birthday mo gusto kong malaman mo na sobang mahal na mahal padin kita tulad nung ilang araw na magkakilala na tayo at hanggang ngayun hindi nag babago yung pagmamahal ko sayo. Gusto koding malaman mo na proud ako sayo parati and the person you’re becoming this "palakas jisontitum para sa next season" haha i know na hindi naging madali satin ng kauntian yung last year na pinag daanan natin but this year we keep develop our relationship this year and tayong dalawa lang, and i'll always be here para suportahan ka palagi sa mga matang desisyon molang ha HAHA and i'll be always here para I comfort ka and ipaalala sayo na hindi ka nag iisa baby ha. And thankyou for all the happiness you’ve brought into my nagpupuot hapding poso HAHA Kahit maliliit na bagay paman yun. Sorry din sa mga time na nahihirapan ka sakin, patuloy kopadin ginagawa best ko para mas maging okay tayo love you mwuahhh. Kung hindi paman ako perfect na bf para sayao sana piliin mopadin ako huhu love na love kita e nahihirapan nga ako pag dikona alam kung pano ka susuyoin hihi. And i hope we get to celebrate many more birthdays together and gumawa ng masasaya at masasarap na memories HIHI, and I want to see you achieve your dreams and be there to celebrate every little success with you baby. Enjoy your special day. You deserve all the love and happiness in this world. I'm so lucky to have you, and I'll always be proud of you mwuahhh!!`,
   closing: "Again, I love you so much Baby Happy Birthday!!",
  sender: "-Dencent"
};
const bouquetName = "CRISTA";   // name in the big heading
const extras = {
  startDate: "",               // your anniversary as "YYYY-MM-DD" (leave "" to hide the counter)
  captions: ["My favorite smile","That day with you","Us","I still think about this","My happy place","More of these, please"],
  reasons: [                   // make these about her: the more specific, the better
    "The way you smile when you're trying not to.",
    "You make ordinary days feel special.",
    "How you care about the little things.",
    "Your laugh. Every single time.",
    "You believe in me, even when I don't.",
    "Because you're you, and that's enough."
  ],
  question: "Will you keep choosing me?",
  answer: "Then I'm the luckiest. I love you, Crista."
};

const $ = id => document.getElementById(id);
const app = $("app"), audio = $("audio"), player = $("player"), playBtn = $("playBtn");

/* Names and song title */
$("songTitle").textContent = songTitle;
document.querySelector('[data-name="sender"]').textContent = letterContent.sender;
document.querySelector('[data-name="recipient"]').textContent = bouquetName;

/* Music */
function playMusic() {
  audio.play().catch(e => { if (e.name === "NotSupportedError") $("songTitle").textContent = "Add our-song.mp3"; });
}
playBtn.onclick = () => audio.paused ? playMusic() : audio.pause();
function updatePlayer() {
  const on = !audio.paused;
  player.classList.toggle("playing", on);
  playBtn.textContent = on ? "❚❚" : "▶";
  playBtn.setAttribute("aria-label", on ? "Pause music" : "Play music");
}
audio.onplay = audio.onpause = updatePlayer;

/* Fade a screen out, then remove it */
function leave(screen) {
  screen.classList.add("gone");
  setTimeout(() => screen.hidden = true, 900);
}

/* 1 -> 2 : after the 3-second loading bar */
const loadingBar = document.querySelector(".bar i");
loadingBar.style.animationPlayState = "paused"; // waits until the music can start
function startLoading() {
  loadingBar.style.animationPlayState = "running";
  setTimeout(() => {
    $("s2").hidden = false;
    player.hidden = false;
    leave($("s1"));
    playMusic();
  }, 3200);
}

/* 2 -> 3 : open envelope (first tap also starts the music) */
$("envelope").onclick = function () {
  this.disabled = true;
  playMusic();
  this.classList.add("open");
  $("s3").hidden = false;
  makeBlooms();
  makeRain();
  setTimeout(() => leave($("s2")), 1600);
};

/* Screen 3: a cluster blooms in the middle, then spreads to fill the screen */
const blooms = Array.from({ length: 28 }, (_, i) => Object.assign(new Image(), { src: `assets/flowers/b${i + 1}.png`, alt: "" }));
function makeBlooms() {
  const spots = [];
  for (let row = 0; row < 10; row++)
    for (let col = 0; col < 5; col++) {
      const x = col * 25 + (row % 2 ? 6 : -4), y = row * 11.2;
      spots.push({ x, y, d: Math.hypot(x - 50, (y - 50) * 1.5) });
    }
  const wall = document.createElement("div");
  wall.id = "blooms";
  spots.sort((a, b) => a.d - b.d).forEach((p, i) => {
    const img = blooms[i % blooms.length].cloneNode();
    const delay = 1.6 + (i < 9 ? i * .12 : 1.4 + (p.d - 25) * .025);
    img.style.cssText = `left:${p.x}%;top:${p.y}%;width:${32 + Math.random() * 12}cqw;z-index:${50 - i};` +
      `animation-delay:${delay}s;--r:${Math.random() * 60 - 30}deg;--dx:${(p.x - 50) * 2}cqw;--dy:${(p.y - 50) * 1.6}cqh`;
    wall.append(img);
  });
  $("s3").prepend(wall);
}

/* Falling petals and small flowers */
function makeRain() {
  const colors = ["#f4a9bb", "#c9a7e0", "#ffc59a", "#f7d96b", "#8fbfe0", "#fff3f0"];
  for (let n = 0; n < 32; n++) {
    const p = document.createElement("i");
    if (n % 4) p.className = "petal"; else p.textContent = "✿";
    p.style.cssText = `left:${Math.random() * 100}%;color:${colors[n % 6]};` +
      `font-size:${14 + Math.random() * 18}px;animation-duration:${5 + Math.random() * 6}s;` +
      `animation-delay:${-Math.random() * 10}s`;
    $("rain").appendChild(p);
  }
}

/* 3 -> 4 */
$("reveal").onclick = () => {
  leave($("s3"));
  $("scroller").inert = false;
  setTimeout(() => $("rain").replaceChildren(), 900);
};

/* Scroll only the pages, never the whole screen */
const goTo = id => $("scroller").scrollTo({ top: $(id).offsetTop, behavior: "smooth" });

/* Down arrows (swiping and mouse-wheel scrolling work natively) */
document.querySelectorAll("[data-next]").forEach(btn =>
  btn.onclick = () => goTo(btn.dataset.next));

/* Missing photo -> placeholder like the reference */
const placeholder = "data:image/svg+xml," + encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 300"><rect width="320" height="300" fill="#d5efff"/>' +
  '<path d="M100 75q-5-25 25-25 15-35 50-10 35-5 25 30z" fill="#fff"/>' +
  '<path d="M0 230q80-25 160-5t160-25v100H0z" fill="#c5df80"/><path d="M0 280q70 0 110-35t210-20v75H0z" fill="#88a305"/>' +
  '<g fill="none" stroke="#ad855b" stroke-width="6"><rect x="132" y="120" width="56" height="56" rx="10"/><path d="M160 134v28M146 148h28"/></g></svg>');
document.querySelectorAll("figure img").forEach(img => {
  const fail = () => { img.onerror = null; img.src = placeholder; };
  img.onerror = fail;
  if (img.complete && !img.naturalWidth) fail();
});

/* Letter */
$("openLetter").onclick = function () {
  const box = $("letter"), c = letterContent;
  const add = (tag, text, cls = "") => {
    const el = document.createElement(tag);
    el.textContent = text; el.className = cls; box.appendChild(el);
  };
  add("h2", c.title);
  add("p", `Dear ${c.recipient},`);
  add("p", c.message);
  add("p", `${c.closing}\n${c.sender}`, "end");
  box.hidden = false;
  this.hidden = true;
};

/* Play as soon as the page opens. If the browser blocks it, show a "Tap to start" screen first */
function showStartScreen() {
  const gate = document.createElement("button");
  gate.textContent = "Tap to start \u{1F48C}";
  gate.style.cssText = "position:absolute;inset:0;width:100%;z-index:50;background:var(--pink);color:#7b2338;font:500 32px 'Dancing Script',cursive";
  gate.onclick = () => { playMusic(); gate.remove(); startLoading(); };
  app.appendChild(gate);
}
audio.play().then(startLoading).catch(e => {
  if (e.name === "NotAllowedError") return showStartScreen();
  if (e.name === "NotSupportedError") $("songTitle").textContent = "Add our-song.mp3";
  startLoading();
});
