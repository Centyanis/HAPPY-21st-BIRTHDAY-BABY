/* ===== EDIT YOUR TEXT HERE ===== */
const songTitle = "Dear - Ben&Ben";
const letterContent = {
  title: "Happy 21st birthday, baby!",  // title of the letter
  recipient: "my love, Crista",          // use capitals ("CRISTA") if you like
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
  age: 21,                     // number of candles on the cake
  wish: "Happy 21st, my love. I hope every wish comes true.",   // shown after she blows the candles

  wishes: [                    // 21 wishes for her 21st. Change them to your own words!
       "I wish you could see yourself the way I see you, even for one day.",
    "I wish you never forget how loved you are, especially on your quiet days.",
    "I wish that when life gets heavy, you let me help you carry it.",
    "I wish you a heart that feels safe, at home, and never alone.",
    "I wish every tear you've hidden gets replaced with a reason to smile.",
    "I wish you the courage to chase your dreams, with me cheering the loudest.",
    "I wish you gentle mornings that remind you life is still beautiful.",
    "I wish you nights of peaceful sleep, with nothing to worry about.",
    "I wish you always know that you don't have to be perfect to be loved.",
    "I wish you kindness, the same kind you give to others.",
    "I wish you patience with yourself, because you're doing better than you think.",
    "I wish you good health, so we get many more years of laughing together.",
    "I wish your family stays safe, happy, and close to your heart.",
    "I wish you friends who stay, and who are truly happy for you.",
    "I wish the little girl you once were would be so proud of you now.",
    "I wish all your hard work comes back to you as something wonderful.",
    "I wish that on bad days, you can hear me saying, \"I'm still here.\"",
    "I wish I could give you the world, but I'll start by giving you my time.",
    "I wish to hold your hand through every new chapter.",
    "I wish to be there on your next birthday, and the ones after that.",
    "And my biggest wish? That you're always happy, because you're my happiness too."
  ],

  ending: "Happy 21st birthday, baby. I love you so much, Crista.",

  openWhen: [                  // ["label on the envelope", "your message"]. Rewrite these in your own words!
    ["you miss me", "I'm probably missing you too. Look at our photos, play our song, then message me. I want to hear from you."],
    ["you're sad", "You don't have to be okay right now. Cry if you need to. I'm here, and I'm not going anywhere."],
    ["you can't sleep", "Close your eyes and think of our happiest day. Breathe slowly. I'll meet you in your dreams, baby."],
    ["you doubt yourself", "Remember how far you've come. I see how hard you try, and I'm so proud of you. You can do this."],
    ["you're mad at me", "I'm sorry. Even when we don't agree, I still choose you. Talk to me when you're ready."],
    ["you need a smile", "Somewhere right now, someone is thinking about how cute you are. Spoiler: it's me."]
  ]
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

/* Screen 3: flowers bloom one by one around circles that keep turning */
const blooms = Array.from({ length: 28 }, (_, i) => Object.assign(new Image(), { src: `assets/flowers/b${i + 1}.png`, alt: "" }));
function makeBlooms() {
  const wall = document.createElement("div");
  wall.id = "blooms";
  [1, 8, 14, 20, 26, 32].forEach((count, r) => {   // flowers in each circle, centre first
    const ring = document.createElement("div");
    ring.className = "ring";
    ring.style.cssText = `z-index:${6 - r};animation-duration:${22 + r * 7}s;animation-direction:${r % 2 ? "reverse" : "normal"}`;
    for (let k = 0; k < count; k++) {
      const a = k / count * 2 * Math.PI - Math.PI / 2, d = r * 20;
      const img = blooms[(r * 5 + k % 2) % blooms.length].cloneNode();
      img.style.cssText = `left:calc(50% + ${Math.cos(a) * d}cqw);top:calc(50% + ${Math.sin(a) * d}cqw);width:${r ? 27 : 42}cqw;` +
        `animation-delay:${1.6 + r * .6 + k / count * .8}s;--r:${k / count * 360}deg`;
      ring.append(img);
    }
    wall.append(ring);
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
  
