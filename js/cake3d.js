/* 3D birthday cake for the "Make a wish" page. Load after three.js */
{
const cakePage = $("cake");
const COLORS = ["#f4a9bb", "#c9a7e0", "#ffc59a", "#f7d96b", "#8fbfe0", "#fff3f0"];
const rnd = (a, b) => a + Math.random() * (b - a);
const svg = make("canvas", { className: "cake", role: "img", ariaLabel: `3D birthday cake with ${extras.age} candles. Drag to turn it, tap to blow.` }, cakePage);
const AGE = extras.age;
const T = THREE, calm = matchMedia("(prefers-reduced-motion:reduce)").matches;
const renderer = new T.WebGLRenderer({ canvas: svg, antialias: true, alpha: true });
renderer.setPixelRatio(Math.min(2, devicePixelRatio));
renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap;
renderer.outputEncoding = T.sRGBEncoding; renderer.toneMapping = T.ACESFilmicToneMapping;
const scene = new T.Scene(), camera = new T.PerspectiveCamera(32, 1, .1, 100), cake = new T.Group();
scene.add(cake);
const col = c => new T.Color(c).convertSRGBToLinear();
const mat = (c, rough = .6, metal = 0) => new T.MeshStandardMaterial({ color: col(c), roughness: rough, metalness: metal });
const glaze = c => new T.MeshPhysicalMaterial({ color: col(c), roughness: .35, clearcoat: .7, clearcoatRoughness: .25 });
const add = (geo, m, x = 0, y = 0, z = 0, p = cake) => {
  const o = new T.Mesh(geo, m); o.position.set(x, y, z);
  o.castShadow = o.receiveShadow = true; p.add(o); return o;
};
const paint = (w, h, fn) => {
  const c = document.createElement("canvas"); c.width = w; c.height = h; fn(c.getContext("2d"));
  const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; t.anisotropy = 8; return t;
};
const ball = new T.SphereGeometry(1, 16, 12);
const dot = (r, m, x, y, z, p) => add(ball, m, x, y, z, p).scale.setScalar(r);
const ring = (n, r, fn) => { for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; fn(Math.sin(a) * r, Math.cos(a) * r, i, a); } };

/* stand */
const gold = mat("#e3b65c", .28, .65), pearl = glaze("#fff2ec");
add(new T.LatheGeometry([[0,-1.7],[1.9,-1.7],[1.7,-1.45],[.55,-1.15],[.45,-.55],[1.2,-.3],[3.6,-.22],[3.75,-.05],[3.6,0],[0,0]].map(p => new T.Vector2(...p)), 72), gold);

const tiers = [];
function tier(y, r, h, base, icing, label, ink, delay) {
  const p = new T.Group(); cake.add(p); tiers.push({ p, delay });
  const W = Math.round(256 * 2 * Math.PI * r / h);
  const draw = () => paint(W, 256, c => {
    const shade = c.createLinearGradient(0, 0, 0, 256);
    shade.addColorStop(0, "#0002"); shade.addColorStop(.3, "#fff1"); shade.addColorStop(1, "#0003");
    c.fillStyle = base; c.fillRect(0, 0, W, 256); c.fillStyle = shade; c.fillRect(0, 0, W, 256);
    for (let i = 0; i < 5000; i++) { c.fillStyle = i % 2 ? "#ffffff18" : "#00000009"; c.fillRect(rnd(0, W), rnd(0, 256), 3, 3); }
    c.fillStyle = ink; c.textAlign = "center"; c.textBaseline = "middle"; c.font = "500 112px 'Dancing Script',cursive";
    c.fillText(label, W / 2, 160);
  });
  const side = new T.MeshStandardMaterial({ map: draw(), roughness: .55 });
  document.fonts.load("500 112px 'Dancing Script'").then(() => { side.map = draw(); }).catch(() => {});
  add(new T.CylinderGeometry(r, r, h, 96, 1, true, Math.PI), side, 0, y + h / 2, 0, p);
  const ice = glaze(icing);
  add(new T.CylinderGeometry(r, r, .1, 96), ice, 0, y + h, 0, p);
  add(new T.TorusGeometry(r, .09, 12, 96), ice, 0, y + h, 0, p).rotation.x = Math.PI / 2;
  ring(Math.round(r * 13), r + .02, (x, z, i) => {
    const len = .12 + ((i * 7) % 11) * .035;
    add(new T.CylinderGeometry(.08, .065, len, 10), ice, x, y + h - len / 2, z, p);
    dot(.075, ice, x, y + h - len, z, p);
  });
  ring(Math.round(r * 30), r + .04, (x, z) => dot(.1, pearl, x, y + .08, z, p));
}
tier(0, 3.1, 1.4, "#e58ba4", "#fff3ee", "BABY", "#fff8e1", .1);
tier(1.4, 2.4, 1.3, "#f7e6d2", "#b4234a", "BIRTHDAY", "#a8385c", .45);
tier(2.7, 1.7, 1.2, "#c59bd6", "#fff8f6", "HAPPY 21st", "#5b2a6e", .8);

/* layered roses */
function rose(x, y, z, color, p) {
  const g3 = new T.Group(); g3.position.set(x, y, z); p.add(g3);
  const m = glaze(color); m.side = T.DoubleSide;
  [[.27, 6, .5], [.19, 5, .62], [.11, 3, .75]].forEach(([r, n, cut], k) => ring(n, 0, (a0, b0, i, a) => {
    const petal = add(new T.SphereGeometry(r, 12, 8, 0, 2.5, Math.PI * (1 - cut), Math.PI * cut * .8), m, 0, r * .8 + k * .03, 0, g3);
    petal.rotation.y = a + k;
  }));
  dot(.07, m, 0, .2, 0, g3);
}
[[1.4, 2.75, 1, 8], [2.7, 2.05, 2, 6]].forEach(([y, r, t, n]) => [-2.5, -1.9, -1.3, 1.3, 1.9, 2.5, 3.14].forEach((a, i) => rose(Math.sin(a) * r, y, Math.cos(a) * r, COLORS[i % 2], tiers[t - 1].p)));

/* candles and flames */
const holder = new T.Group(); cake.add(holder); tiers.push({ p: holder, delay: 1.15 });
const flames = [], smokes = [], TOP = 3.95;
const soft = rgb => paint(64, 64, c => {
  const gr = c.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, `rgba(${rgb},.8)`); gr.addColorStop(1, `rgba(${rgb},0)`);
  c.fillStyle = gr; c.fillRect(0, 0, 64, 64);
});
const sprite = (map, size, blending, p) => {
  const o = new T.Sprite(new T.SpriteMaterial({ map, blending, depthWrite: false }));
  o.scale.setScalar(size); p.add(o); return o;
};
const halo = soft("255,180,80"), haze = soft("220,220,230");
const drop = new T.LatheGeometry([[0,0],[.07,.05],[.085,.12],[.05,.22],[0,.36]].map(p => new T.Vector2(...p)), 16);
const outer = new T.MeshBasicMaterial({ color: 0xffa522, transparent: true, opacity: .85 }), inner = new T.MeshBasicMaterial({ color: 0xfff6c8 });
const waxes = ["#ff8fab", "#7ec8e3", "#f7c948", "#b98ad6"].map(c => new T.MeshStandardMaterial({ roughness: .4, map: paint(64, 256, q => {
  q.fillStyle = c; q.fillRect(0, 0, 64, 256); q.strokeStyle = "#fff"; q.lineWidth = 11;
  for (let y = -64; y < 320; y += 48) { q.beginPath(); q.moveTo(0, y); q.lineTo(64, y - 48); q.stroke(); }
}) }));
const candle = (x, z) => {
  const h = .8 + rnd(-.04, .04);
  add(new T.CylinderGeometry(.07, .07, h, 16), waxes[flames.length % 4], x, TOP + h / 2, z, holder);
  add(new T.CylinderGeometry(.012, .012, .1, 6), mat("#33241f"), x, TOP + h + .05, z, holder);
  const f = new T.Group(); f.position.set(x, TOP + h + .07, z); holder.add(f);
  f.add(new T.Mesh(drop, outer));
  const core = new T.Mesh(drop, inner); core.scale.set(.55, .55, .55); core.position.y = .02; core.renderOrder = 1; core.material.depthTest = false; f.add(core);
  sprite(halo, .65, T.AdditiveBlending, f).position.y = .14;
  flames.push(f);
};
const back = AGE - 7;
ring(back, 1.3, candle); ring(AGE - back, .65, candle);

/* sprinkles, gold beads and floating sparkles */
const bit = new T.CylinderGeometry(.022, .022, .13, 6), bits = COLORS.slice(0, 5).map(c => glaze(c));
for (let i = 0; i < 140; i++) {
  const r = Math.sqrt(Math.random()) * 1.55, a = rnd(0, 6.283);
  add(bit, bits[i % 5], Math.sin(a) * r, 3.96, Math.cos(a) * r, tiers[2].p).rotation.set(Math.PI / 2, 0, rnd(0, 3.14));
}
[[1.43, 2.43, 1], [2.73, 1.73, 2]].forEach(([y, r, t]) => ring(Math.round(r * 40), r, (x, z) => dot(.055, gold, x, y + .05, z, tiers[t].p)));
const spark = soft("255,215,150"), sparks = [];
for (let i = 0; i < 30; i++) {
  const o = sprite(spark, rnd(.08, .2), T.AdditiveBlending, scene);
  o.position.set(rnd(-4.5, 4.5), rnd(0, 7), rnd(-3, 3)); sparks.push(o);
}

scene.add(new T.HemisphereLight(0xffe6f0, 0x2a1030, .65));
const key = new T.DirectionalLight(0xfff1e0, 1.1);
key.position.set(-6, 11, 8); key.castShadow = true; key.shadow.mapSize.set(1024, 1024); key.shadow.bias = -.001;
Object.assign(key.shadow.camera, { left: -6, right: 6, top: 8, bottom: -6 }); scene.add(key);
const rim = new T.DirectionalLight(0xff7fb0, .7); rim.position.set(7, 4, -6); scene.add(rim);
const glow = new T.PointLight(0xffa046, 1.4, 11, 2); glow.position.set(0, 5.7, 0); cake.add(glow);

let wind = 0, turn = 0, dragged = false, last = null;
const setWind = v => { wind = v; };
svg.addEventListener("pointerdown", e => { last = e.clientX; dragged = false; });
svg.addEventListener("pointermove", e => {
  if (last === null || (!dragged && Math.abs(e.clientX - last) < 6)) return;
  dragged = true; turn += (e.clientX - last) * .01; last = e.clientX;
});
svg.addEventListener("pointerup", () => { last = null; });
svg.addEventListener("pointercancel", () => { last = null; });

new ResizeObserver(() => {
  const w = svg.clientWidth, h = svg.clientHeight;
  renderer.setSize(w, h, false); camera.aspect = w / h;
  const d = Math.max(16, 14.5 / camera.aspect);
  camera.position.set(0, 2 + d * .4, d * .92); camera.lookAt(0, 1.9, 0); camera.updateProjectionMatrix();
}).observe(svg);

let t0 = 0;
const frame = now => {
  t0 ||= now;
  const t = (now - t0) / 1000;
  cake.rotation.y = turn + (calm ? 0 : Math.sin(t * .4) * .22);
  tiers.forEach(({ p, delay }) => { const k = calm ? 1 : Math.max(0, Math.min(1, (t - delay) / .6)); p.visible = k > 0; p.position.y = (1 - k) ** 3 * 5; });
  flames.forEach((f, i) => {
    const on = calm ? 1 : Math.max(0, Math.min(1, (t - 1.7 - i * .1) / .3));
    const q = calm ? 0 : Math.sin(t * 13 + i * 2) * .08 + Math.sin(t * 7 + i) * .05;
    f.scale.set(1 - q * .5, (1 + q) * (1 - wind * .5), 1 - q * .5); f.scale.multiplyScalar(on || .001); f.rotation.z = q * .6 - wind * 1.1;
  });
  glow.intensity = 1.6 * lit / flames.length * (calm ? 1 : .93 + Math.sin(t * 11) * .07);
  for (let i = smokes.length - 1; i >= 0; i--) {
    const s = smokes[i]; s.position.y += .012; s.scale.addScalar(.007); s.material.opacity -= .011;
    if (s.material.opacity <= 0) { holder.remove(s); s.material.dispose(); smokes.splice(i, 1); }
  }
  if (!calm) sparks.forEach((o, i) => { o.material.opacity = .5 + Math.sin(t * 2 + i) * .4; o.position.y = (o.position.y + .004) % 7; });
  renderer.render(scene, camera);
};


/* light the candles and animate only while she is on this page */
new IntersectionObserver(([en]) => {
  const seen = en.intersectionRatio >= .5;
  renderer.setAnimationLoop(seen ? frame : null);
  if (!seen) stopMic();
}, { root: scroller, threshold: .5 }).observe(cakePage);

const status = make("p", { className: "status", role: "status" }, cakePage);
const blowBtn = make("button", { className: "pill", id: "blow", textContent: "Blow the candles \u{1F3A4}" }, cakePage);
const tip = make("p", { className: "tip", textContent: "Drag to turn the cake. No mic? Tap it." }, cakePage);
let lit = flames.length, mic = null, resumeSong = false;

function stopMic() {
  if (!mic) return;
  cancelAnimationFrame(mic.frame);
  mic.stream.getTracks().forEach(t => t.stop());
  mic.ctx.close();
  mic = null;
  setWind(0);
  if (resumeSong) playMusic();
}
function blowOut(n) {
  if (!lit) return;
  for (; n > 0 && lit > 0; n--, lit--) {
    const left = flames.filter(f => f.visible);
    const f = left[Math.floor(Math.random() * left.length)];
    f.visible = false;
    const puff = sprite(haze, .25, T.NormalBlending, holder);
    puff.position.copy(f.position); smokes.push(puff);
  }
  if (lit) { status.textContent = `${lit} to go\u2026`; return; }
  stopMic();
  cakePage.classList.add("wished");
  status.textContent = extras.wish;
  blowBtn.hidden = tip.hidden = true;
  confetti(cakePage);
}
svg.addEventListener("click", () => { if (!dragged) blowOut(3); });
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
    const analyser = ctx.createAnalyser();
    analyser.fftSize = 1024;
    ctx.createMediaStreamSource(stream).connect(analyser);
    mic = { ctx, stream, frame: 0 };
    status.textContent = "Close your eyes, wish… then blow!";
    const data = new Float32Array(analyser.fftSize), began = performance.now();
    let strong = 0;
    const listen = now => {
      if (!mic) return;
      analyser.getFloatTimeDomainData(data);
      const loud = Math.sqrt(data.reduce((s, v) => s + v * v, 0) / data.length);
      setWind(Math.min(1, loud * 5));
      strong = loud > .13 && now - began > 500 ? strong + 1 : 0;
      if (strong > 4 && strong % 4 === 0) blowOut(loud > .22 ? 3 : 2);
      if (mic) mic.frame = requestAnimationFrame(listen);
    };
    mic.frame = requestAnimationFrame(listen);
  } catch (e) {
    if (ctx) ctx.close();
    status.textContent = "The mic isn't available. Tap the cake instead!";
  }
  blowBtn.disabled = false;
};
}
