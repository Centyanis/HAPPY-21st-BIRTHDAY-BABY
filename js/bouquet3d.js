/* Diamond art bouquet. Needs three.js r128 */
(() => {
'use strict';
const cv = document.getElementById('bouquet3d'), T3 = window.THREE, sec = cv.closest('section');
let R;
try { R = new T3.WebGLRenderer({canvas: cv, antialias: true, alpha: true}); }
catch (e) { // no 3D: keep the original picture
  const img = new Image(); img.className = 'bouquet'; img.src = 'assets/images/bouquet.png'; img.alt = 'Bouquet of pink flowers';
  cv.replaceWith(img); return;
}
R.setPixelRatio(Math.min(2, devicePixelRatio || 1));
const scene = new T3.Scene(), cam = new T3.PerspectiveCamera(36, 1, .1, 200), world = new T3.Group();
scene.add(world, new T3.HemisphereLight(0xfff2f6, 0x4a2a40, .8));
const sun = new T3.DirectionalLight(0xffffff, .55); sun.position.set(4, 7, 8);
const back = new T3.PointLight(0xffc27a, .8, 30); back.position.set(-6, 3, -4);
const rim = new T3.PointLight(0xff5fa2, .8, 30); rim.position.set(6, 1, -3);
const orbit = new T3.PointLight(0xffffff, .65, 18);
scene.add(sun, back, rim, orbit);

const V = (x, y, z) => new T3.Vector3(x, y, z), rnd = (a, b) => a + Math.random()*(b - a);
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const UP = V(0, 1, 0), PI = Math.PI;
const gemG = new T3.CylinderGeometry(.55, 1, .6, 8);
const gemM = new T3.MeshPhongMaterial({flatShading: true, shininess: 140, specular: 0xbbbbbb, emissive: 0x141014});
const uT = {value: 0};
gemM.onBeforeCompile = s => {
  s.uniforms.uT = uT;
  s.vertexShader = 'varying vec3 vP; varying float vH;\n' + s.vertexShader.replace('#include <project_vertex>', `#include <project_vertex>
    vP = (modelMatrix*instanceMatrix*vec4(transformed, 1.)).xyz;
    vH = fract(sin(dot(instanceMatrix[3].xyz, vec3(12.99, 78.23, 37.72)))*43758.55);`);
  s.fragmentShader = 'uniform float uT; varying vec3 vP; varying float vH;\n' + s.fragmentShader.replace('#include <dithering_fragment>', `#include <dithering_fragment>
    float band = smoothstep(.6, 0., abs(vP.x + vP.y*.5 - mod(uT*3.5, 22.) + 10.));
    float spark = step(.4, vH)*pow(max(0., sin(uT*2.2 + vH*60.)), 120.);
    float nd = abs(dot(normal, normalize(vViewPosition)));
    vec3 fire = .5 + .5*cos(6.283*(vH + nd*1.6 + vec3(0., .33, .67)));
    gl_FragColor.rgb += band*(.14 + fire*.18) + spark*mix(vec3(1.), fire, .6)*1.1 + pow(1. - nd, 3.)*fire*.25;`);
};

const THEME = [['#a80f3a','#ff7f96'], ['#e3568c','#ffd0df'], ['#e9ddff','#ffffff'], ['#8c6238','#f0d3a4'], ['#b81f52','#ff8fab']];
const FIXED = [['#17492a','#8fcf58'], ['#a9741a','#ffe9a6'], ['#e8e0f0','#ffffff'], ['#f2622e','#ffd9a0'], ['#ee7ea8','#fff0f5'], ['#5b6ee0','#d9c8ff']];
const meshes = [], tint = new T3.Color(), tint2 = new T3.Color(), dummy = new T3.Object3D();

function add(bag, p, n, s, t, r) {
  bag.push({p, n, s, r, t: clamp(t + rnd(-.14, .14)), at: rnd(0, .8), off: V(rnd(-1, 1), rnd(-1, 1), rnd(-1, 1)).normalize().multiplyScalar(rnd(5, 12))});
}
function bake(bag, parent, delay) {
  const m = new T3.InstancedMesh(gemG, gemM, bag.length);
  bag.forEach((d, i) => {
    dummy.position.copy(d.p); dummy.quaternion.setFromUnitVectors(UP, d.n); dummy.rotateY(rnd(0, 1));
    dummy.scale.setScalar(d.r); dummy.updateMatrix(); m.setMatrixAt(i, dummy.matrix);
    const c = d.s < 0 ? FIXED[-d.s - 1] : THEME[d.s];
    m.setColorAt(i, tint.set(c[0]).lerp(tint2.set(c[1]), d.t));
  });
  m.userData = bag; m.delay = delay; m.frustumCulled = false; parent.add(m); meshes.push(m);
}
// cover a surface f(u 0..1, v -1..1) with evenly spaced gems
function surf(bag, f, s, shade, step = .125, r = .074) {
  let L = 0;
  for (let k = 0; k < 8; k++) L += f(k/8, 0).distanceTo(f((k+1)/8, 0));
  const nu = Math.ceil(L/step);
  for (let i = 0; i <= nu; i++) {
    const u = i/nu; let W = 0;
    for (let k = 0; k < 12; k++) W += f(u, -1 + k/6).distanceTo(f(u, -1 + (k+1)/6));
    const n = Math.max(1, Math.round(W/step));
    for (let j = 0; j < n; j++) {
      const v = -1 + (j + .5 + (i%2 ? .2 : -.2))*2/n, p = f(u, v);
      const nm = f(u + .01, v).sub(p).cross(f(u, v + .01).sub(p)).normalize();
      if (nm.x*p.x + nm.z*p.z < 0) nm.negate();
      add(bag, p, nm, s, shade(u, v), r);
    }
  }
}

/* flowers */
const cup = (a0, Rr, H, open, wide) => (u, v) => {
  const a = a0 + v*wide*Math.sqrt(Math.max(0, 1 - u**4))*(.45 + .55*Math.min(1, u*3));
  const rad = Rr*(Math.sin(u*2.1 + .1)*.9 + open*u*u - v*v*.07);
  return V(Math.cos(a)*rad, H*(u - open*u*u*.6), Math.sin(a)*rad);
};
function flower(type) {
  const b = [];
  if (type === 0) for (let k = 0; k < 11; k++) { // rose
    const t = k/10;
    surf(b, cup(k*2.4, .3 + t*.72, 1.05 - t*.3, t*t*.6, 1.15 - t*.2), 0, (u, v) => u*u*.85 + Math.abs(v)*.15);
  }
  if (type === 1) { // tulip
    for (let k = 0; k < 6; k++) surf(b, cup(k*PI/3, k%2 ? .58 : .68, 1.45, k%2 ? 0 : .1, .66), 1, (u, v) => u*.8 + v*.2);
    for (let k = 0; k < 14; k++) add(b, V(rnd(-.12, .12), rnd(.8, 1.1), rnd(-.12, .12)), UP, -2, .7, .07);
  }
  if (type === 2) { // daisy
    for (let k = 0; k < 15; k++) surf(b, (u, v) => {
      const a = k*PI*2/15 + v*.19*Math.sin(PI*(u*.85 + .12)), rad = .2 + u*.82;
      return V(Math.cos(a)*rad, .35 + u*.35 - u*u*.3 + (k%2)*.05, Math.sin(a)*rad);
    }, 2, u => u + .2);
    for (let k = 0; k < 55; k++) {
      const q = Math.sqrt(k/55), a = k*2.4;
      add(b, V(Math.cos(a)*q*.3, .55 - q*q*.16, Math.sin(a)*q*.3), V(Math.cos(a)*q*.6, 1, Math.sin(a)*q*.6).normalize(), -2, 1 - q*.7, .065);
    }
  }
  if (type === 3) { // lily
    for (let k = 0; k < 6; k++) surf(b, (u, v) => {
      const a = k*PI/3 + v*.42*Math.sin(PI*(u*.8 + .15)), rad = .1 + u*1.15 - u*u*.1;
      return V(Math.cos(a)*rad, .88*Math.sin(u*2.2) + Math.abs(v)*.1 + (k%2)*.08, Math.sin(a)*rad);
    }, -4, (u, v) => u*.9 + (Math.abs(v) < .2 ? .4 : 0));
    for (let k = 0; k < 6; k++) for (let j = 1; j < 9; j++) {
      const q = j/8, tip = j > 6;
      add(b, V(Math.cos(k + .5)*q*q*.45, .2 + q*1.2, Math.sin(k + .5)*q*q*.45), UP, tip ? -2 : -1, tip ? .6 : .9, tip ? .09 : .045);
    }
  }
  if (type === 4) for (let k = 0; k < 14; k++) { // peony
    const t = k/13;
    surf(b, cup(k*2.4, .22 + t*.78, 1 - t*.45, t*t*.25, 1 - t*.15), -5, (u, v) => u*u + Math.abs(v)*.2 + (1 - t)*.2);
  }
  if (type === 5) for (let k = 0; k < 46; k++) { // hydrangea
    const y = 1 - k/50, q = Math.sqrt(1 - y*y), a = k*2.4, n = V(Math.cos(a)*q, y, Math.sin(a)*q);
    const c = n.clone().multiplyScalar(.7), e = V(-Math.sin(a), 0, Math.cos(a)), f = n.clone().cross(e);
    add(b, c.clone().addScaledVector(n, .05), n, -2, .8, .045);
    for (const d of [e, f]) for (const side of [-1, 1]) for (const o of [.09, .17])
      add(b, c.clone().addScaledVector(d, side*o), n, -6, y*.5 + (k%3)*.25, o > .1 ? .062 : .052);
  }
  return b;
}
const HEADS = [[0,0,3.7,.4],[0,-1.75,2.45,1],[0,1.75,2.55,.8],[0,0,2.75,-1.8],
  [1,-1.15,3.85,-.8],[1,1.25,3.75,-.6],[1,-2.45,3,-.7],[1,2.5,3.05,-.6],
  [2,0,1.95,1.9],[2,-1.05,3.15,1.35],[2,1.1,3.1,1.35],[2,-2.3,1.9,-.1],[2,2.3,1.9,-.1],
  [3,.15,4.7,-.6],[3,-2.2,3.6,.5],[3,2.25,3.65,.5],[4,-1.45,2.5,-1.55],[4,1.45,2.5,-1.55],
  [5,-1.35,1.55,1.6],[5,1.35,1.55,1.6],[5,0,1.9,-2.2]];
const blooms = [], stems = [];
HEADS.forEach(([type, x, y, z], i) => {
  const at = V(x, y, z), axis = at.clone().sub(V(0, -1, -.3)).normalize(), base = at.clone().addScaledVector(axis, -.6);
  const g = new T3.Group();
  g.position.copy(base); g.quaternion.setFromUnitVectors(UP, axis); g.userData = g.quaternion.clone();
  world.add(g); blooms.push(g); bake(flower(type), g, .9 + i*.1);
  const curve = new T3.QuadraticBezierCurve3(V(rnd(-.2, .2), -2.5, rnd(-.2, .2)), V(base.x*.25, .1, base.z*.25), base);
  for (let k = 0; k < 40; k++) for (let j = 0; j < 3; j++) {
    const a = j*2.1 + k*.4, n = V(Math.cos(a), 0, Math.sin(a));
    add(stems, curve.getPoint(k/39).addScaledVector(n, .05), n, -1, k/60, .065);
  }
});
bake(stems, world, .4);

/* leaves, baby’s breath, little five-petal blossoms */
const greens = [], minis = [];
for (let i = 0; i < 11; i++) {
  const a = i/11*PI*2 + .3, len = rnd(2.4, 3.1), lift = rnd(1.1, 2.2);
  surf(greens, (u, v) => {
    const w = .48*Math.sin(PI*u)*v, rad = .5 + u*len;
    return V(Math.cos(a)*rad - Math.sin(a)*w, .5 + u*lift - u*u*.6 + Math.abs(w)*.4, Math.sin(a)*rad + Math.cos(a)*w);
  }, -1, (u, v) => u*.4 + (Math.abs(v) < .2 ? .7 : .2), .14, .08);
}
const dome = (lo, hi) => {
  const n = V(rnd(-1, 1), rnd(-.15, 1), rnd(-1, 1)).normalize();
  return [n, n.clone().multiplyScalar(rnd(lo, hi)).add(V(0, 2, 0))];
};
for (let i = 0; i < 110; i++) {
  const [n, c] = dome(2.7, 3.5);
  for (let k = 0; k < 4; k++) add(greens, c.clone().add(V(rnd(-.12, .12), rnd(-.12, .12), rnd(-.12, .12))), n, -3, .8, .055);
}
for (let i = 0; i < 70; i++) {
  const [n, c] = dome(2.8, 3.3), a1 = V(-n.z, 0, n.x).normalize(), a2 = n.clone().cross(a1), col = [-4, -5, -6][i%3];
  for (let k = 0; k < 5; k++) for (const [d, da] of [[.1, 0], [.19, -.32], [.19, .32]]) {
    const a = k*PI*.4 + da;
    add(minis, c.clone().addScaledVector(a1, Math.cos(a)*d).addScaledVector(a2, Math.sin(a)*d), n, col, d*3, .067);
  }
  add(minis, c.clone().addScaledVector(n, .06), n, -2, .9, .072);
}
bake(greens, world, .7); bake(minis, world, 1.5);

/* wrap, ribbon, bow, heart charm */
const wrap = [], bow = [];
const edge = a => 1.75 - 1.5*Math.max(0, Math.cos(a))**3 + .25*Math.cos(a*9);
surf(wrap, (u, v) => {
  const a = v*PI, rad = .42 + 2.15*u + .08*Math.sin(a*14)*u;
  return V(Math.sin(a)*rad, -2.3 + u*(edge(a) + 2.3), Math.cos(a)*rad);
}, 3, (u, v) => u > .96 ? 1 : .35 + .35*Math.sin(v*22) + u*.2, .17, .105);
surf(wrap, (u, v) => {
  const a = v*PI, rad = .42 + u*u*.8 + .07*Math.sin(a*12)*u;
  return V(Math.sin(a)*rad, -2.35 - u*1.3, Math.cos(a)*rad);
}, 3, (u, v) => .4 + .35*Math.sin(v*19), .15, .09);
surf(bow, (u, v) => V(Math.sin(v*PI)*.56, -2.45 + u*.4, Math.cos(v*PI)*.56), 4, u => u, .11, .07);
for (const s of [-1, 1]) {
  surf(bow, (u, v) => {
    const a = u*PI*2, q = (1 - Math.cos(a))/2;
    return V(s*q*1.45, -2.25 + Math.sin(a)*.42 + q*.2 + v*.17*(.3 + q), .66 + .2*Math.sin(a));
  }, 4, (u, v) => .5 + v*.4, .1, .065);
  surf(bow, (u, v) => V(s*(u*.9 + .1) + v*.16, -2.3 - u*1.6, .7 + Math.sin(u*6)*.14 + u*.5), 4, u => 1 - u*.7, .1, .065);
}
for (let k = 1; k <= 5; k++) for (let i = 0; i < k*11; i++) {
  const a = i/(k*11)*PI*2, q = k/5*.022;
  add(bow, V(16*Math.sin(a)**3*q, -2.3 + (13*Math.cos(a) - 5*Math.cos(2*a) - 2*Math.cos(3*a) - Math.cos(4*a))*q, .95 - k*.02), V(0, 0, 1), -2, 1 - k*.15, .055);
}
bake(wrap, world, 0); bake(bow, world, 1.8);

/* two strands of real pearls */
const pearls = new T3.InstancedMesh(new T3.SphereGeometry(.085, 10, 8),
  new T3.MeshPhongMaterial({color: 0xfff1ea, shininess: 220, specular: 0xffffff, emissive: 0x4a3440}), 320);
let np = 0;
for (const [y0, sag, count] of [[-.15, .5, 170], [-.75, .4, 150]]) for (let i = 0; i < count; i++) {
  const a = i/count*PI*2, y = y0 - sag*Math.abs(Math.sin(a*4)), rad = .6 + 2.15*(y + 2.3)/(edge(a) + 2.3);
  dummy.position.set(Math.sin(a)*rad, y, Math.cos(a)*rad); dummy.scale.setScalar(1); dummy.updateMatrix();
  pearls.setMatrixAt(np++, dummy.matrix);
}
world.add(pearls);

/* butterflies */
const flies = [0, PI/2, PI, PI*1.5].map((ph, n) => {
  const g = new T3.Group(), wings = [-1, 1].map(side => {
    const w = new T3.Group(), b = [];
    for (const [z0, len, wid] of [[.18, .85, .34], [-.3, .6, .26]])
      surf(b, (u, v) => V(u*len, 0, z0 + v*wid*Math.sin(PI*(u*.8 + .12)) + u*z0*.8), [4, 1, -4, -6][n],
        (u, v) => u > .85 || Math.abs(v) > .7 ? 0 : 1 - u*.5, .1, .062);
    w.scale.x = side; g.add(w); bake(b, w, 2.5); return w;
  });
  const body = [];
  for (let k = 0; k < 9; k++) add(body, V(0, .02, -.4 + k*.1), UP, -2, .3, .07);
  bake(body, g, 2.5); world.add(g);
  return {g, wings, ph};
});

/* light: aura, sun rays, fairy lights, butterfly trails, glints, gold dust */
const tex = draw => {
  const c = document.createElement('canvas'); c.width = c.height = 128;
  draw(c.getContext('2d')); return new T3.CanvasTexture(c);
};
const halo = tex(x => {
  const g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, '#fff'); g.addColorStop(.3, '#fff6'); g.addColorStop(1, '#fff0'); x.fillStyle = g; x.fillRect(0, 0, 128, 128);
});
const rayTex = tex(x => {
  x.translate(64, 64);
  const g = x.createRadialGradient(0, 0, 8, 0, 0, 64); g.addColorStop(0, '#fff'); g.addColorStop(1, '#fff0'); x.fillStyle = g;
  for (let i = 0; i < 18; i++) { x.rotate(PI/9); x.beginPath(); x.moveTo(0, 0); x.lineTo(64, -4); x.lineTo(64, 4); x.fill(); }
});
const star = tex(x => {
  x.drawImage(halo.image, 32, 32, 64, 64); x.fillStyle = '#fff'; x.fillRect(0, 63, 128, 2); x.fillRect(63, 0, 2, 128);
});
const glow = {transparent: true, blending: T3.AdditiveBlending, depthWrite: false};
function sprite(map, color, opacity, size, parent) {
  const s = new T3.Sprite(new T3.SpriteMaterial({...glow, map, color, opacity}));
  s.scale.setScalar(size); parent.add(s); return s;
}
const rays = sprite(rayTex, 0xffd08a, .2, 22, scene); rays.position.set(0, 2, -6);
const aura = [sprite(halo, 0xff4f93, .4, 13, scene), sprite(halo, 0xffc36a, .2, 19, scene)];
aura.forEach(s => s.position.set(0, 1.6, -5));
const lights = Array.from({length: 80}, (_, i) => {
  const t = i/80, a = t*PI*7, r = 2.3 + Math.sin(t*PI)*1.5;
  const s = sprite(halo, i%3 ? 0xffd58a : 0xff9ec4, 1, 0, world);
  s.position.set(Math.cos(a)*r, -1.4 + t*6.8, Math.sin(a)*r); return s;
});
const trails = flies.map(() => Array.from({length: 9}, (_, i) => sprite(halo, 0xffd58a, .7 - i*.07, .36 - i*.032, world)));
const glints = Array.from({length: 70}, (_, i) => {
  const s = sprite(star, 0xffffff, 1, 0, world); s.phase = i/70; s.cycle = -1; return s;
});
const dustG = new T3.BufferGeometry().setFromPoints(Array.from({length: 420}, () => V(rnd(-10, 10), rnd(-7, 10), rnd(-9, 4))));
const dust = new T3.Points(dustG, new T3.PointsMaterial({...glow, map: star, size: .17, color: 0xffd58a})); scene.add(dust);

/* falling hearts and petals */
const hs = new T3.Shape(); hs.moveTo(0, -1);
hs.bezierCurveTo(-1.6, .1, -.8, 1.3, 0, .45); hs.bezierCurveTo(.8, 1.3, 1.6, .1, 0, -1);
const ps = new T3.Shape(); ps.moveTo(0, -1);
ps.bezierCurveTo(1, -.4, .9, .8, .2, 1); ps.lineTo(0, .75); ps.lineTo(-.2, 1); ps.bezierCurveTo(-.9, .8, -1, -.4, 0, -1);
const flat = color => new T3.MeshBasicMaterial({color, side: T3.DoubleSide, transparent: true, opacity: .8});
const kinds = [[new T3.ShapeGeometry(hs), flat('#ffd0df')], [new T3.ShapeGeometry(ps), flat('#ff6f9c')]];
function drift(kind, pos, size, vel) {
  const m = new T3.Mesh(...kinds[kind]); m.position.copy(pos); m.scale.setScalar(size); scene.add(m);
  return Object.assign(m, {vel, age: 0, seed: rnd(0, 7)});
}
const falling = Array.from({length: 80}, (_, i) => drift(i%2, V(rnd(-7, 7), rnd(-6, 9), rnd(-5, 4)), rnd(.07, .17), rnd(.3, .9)));
let bursts = [];

/* tap for a burst, drag sideways to turn; up and down swipes still scroll the page */
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
let T = calm ? 9 : 0, yaw = 0, drag = null, moved = 0, seen = false;
function magic(x, y) {
  const r = cv.getBoundingClientRect();
  const dir = V((x - r.left)/r.width*2 - 1, 1 - (y - r.top)/r.height*2, .5).unproject(cam).sub(cam.position).normalize();
  const pos = cam.position.clone().addScaledVector(dir, cam.position.length()*.7);
  for (let i = 0; i < 36; i++) bursts.push(drift(i%2, pos, rnd(.08, .24), V(rnd(-3, 3), rnd(-1, 5), rnd(-2, 2))));
}
cv.onpointerdown = e => { drag = e.clientX; moved = 0; };
cv.onpointermove = e => { if (drag === null) return; const dx = e.clientX - drag; drag = e.clientX; moved += Math.abs(dx); yaw += dx*.01; };
cv.onpointerup = e => { if (drag !== null && moved < 10) magic(e.clientX, e.clientY); drag = null; };
cv.onpointercancel = cv.onpointerleave = () => { drag = null; };
new IntersectionObserver(([en]) => { seen = en.isIntersecting; }, {threshold: .2}).observe(cv);

/* animation */
function size() {
  const w = cv.clientWidth, h = cv.clientHeight;
  if (!w || !h) return;
  R.setSize(w, h, false); cam.aspect = w/h; cam.updateProjectionMatrix();
}
new ResizeObserver(size).observe(cv); size();
let last = performance.now(), wasMoving = true;
function frame(now) {
  const dt = clamp((now - last)/1000, 0, .05); last = now; requestAnimationFrame(frame);
  if (!seen || !sec.classList.contains('in')) return; // gems gather when she arrives
  T += dt;
  const moving = T < 6;
  if (moving || wasMoving) for (const m of meshes) {
    const arr = m.instanceMatrix.array;
    m.userData.forEach((d, i) => {
      const k = (1 - clamp((T - m.delay - d.at)/1.5))**3;
      arr[i*16+12] = d.p.x + d.off.x*k; arr[i*16+13] = d.p.y + d.off.y*k; arr[i*16+14] = d.p.z + d.off.z*k;
    });
    m.instanceMatrix.needsUpdate = true;
  }
  wasMoving = moving;
  pearls.visible = T > 2.8;
  if (!calm && drag === null) yaw += dt*.22;
  world.rotation.set(0, yaw, Math.sin(T*.6)*.015); world.position.y = Math.sin(T*.9)*.08; uT.value = now/1000;
  blooms.forEach((g, i) => {
    let o = clamp((T - 2.6 - i*.1)/1.8); o = o*o*(3 - 2*o);
    const s = .45 + .55*o + Math.sin(T*1.3 + i)*.022;
    g.scale.set(s, 1.15 - .15*o, s);
    g.quaternion.copy(g.userData); g.rotateX(Math.cos(T*.8 + i)*.025); g.rotateZ(Math.sin(T + i)*.03);
  });
  flies.forEach((f, n) => {
    const at = (obj, t) => {
      const a = t*.5 + f.ph;
      obj.position.set(Math.cos(a)*3.7, 2.6 + Math.sin(t*.9 + f.ph)*1.5, Math.sin(a)*3.7);
    };
    at(f.g, T); f.g.rotation.y = -(T*.5 + f.ph);
    trails[n].forEach((s, i) => at(s, T - (i + 1)*.13));
    f.wings.forEach(w => w.rotation.z = w.scale.x*(.25 + Math.sin(T*11 + f.ph)*.75));
  });
  rays.material.rotation = T*.05;
  aura.forEach((s, i) => s.material.opacity = (i ? .2 : .38) + Math.sin(T*1.2 + i*2)*.07);
  lights.forEach((s, i) => s.scale.setScalar(T > 3 ? .14 + .36*Math.max(0, Math.sin(T*2.2 + i*.9))**3 : 0));

  const dist = Math.max(28, 15/cam.aspect); // bouquet sits low so the 21 shows above it
  cam.position.set(0, 2.9 + dist*.12, dist); cam.lookAt(0, 2.9, 0);
  orbit.position.set(Math.cos(T*.9)*6, 3, Math.sin(T*.9)*6);
  scene.updateMatrixWorld();

  for (const s of glints) {
    const c = T*.8 + s.phase, k = Math.floor(c);
    if (k !== s.cycle) {
      s.cycle = k;
      const m = meshes[Math.random()*meshes.length|0], d = m.userData[Math.random()*m.userData.length|0];
      s.position.copy(d.p).addScaledVector(d.n, .2); m.localToWorld(s.position); world.worldToLocal(s.position);
    }
    s.scale.setScalar(T > 3 ? Math.sin((c - k)*PI)**4 : 0);
  }
  dust.rotation.y = T*.03; dust.position.y = Math.sin(T*.3)*.4;
  for (const h of falling) {
    h.position.y -= h.vel*dt; h.position.x += Math.sin(T + h.seed)*dt*.3;
    if (h.position.y < -6) h.position.y = 12;
    h.rotation.set(Math.sin(T + h.seed)*.6, T*1.4 + h.seed, Math.sin(T*.7 + h.seed)*.5);
  }
  bursts = bursts.filter(h => {
    h.age += dt; h.vel.y -= 3*dt; h.position.addScaledVector(h.vel, dt); h.rotation.y += dt*4;
    h.scale.multiplyScalar(1 - dt*.7);
    if (h.age < 2) return true;
    scene.remove(h); return false;
  });
  R.render(scene, cam);
}
requestAnimationFrame(frame);
})();
