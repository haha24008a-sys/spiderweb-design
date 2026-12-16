// Spiderweb Design: a spider that performs as you scroll (no cursor tracking, no clicking).
// - on load it lowers itself on a silk thread at the right edge
// - scroll down: it lets out thread and drops, legs splayed, swinging with the scroll
// - scroll up: it climbs back up its thread, back legs reeling it in
// - stop scrolling: it settles and lowers itself back to its resting spot
// - each section heading that scrolls into view gets a small web: the spider shoots
//   a line to the heading and a web grows on its corner
// - a big web hangs in the hero corner, swaying slightly
(() => {
'use strict';
if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;

const cv = document.createElement('canvas');
cv.className = 'spider-layer'; cv.setAttribute('aria-hidden', 'true');
document.body.append(cv);
const g = cv.getContext('2d');
const root = document.documentElement;

let W = 0, H = 0, S = 1, AX = 0;
function resize() {
  const dpr = Math.min(2, devicePixelRatio || 1); W = innerWidth; H = innerHeight;
  cv.width = W * dpr; cv.height = H * dpr; g.setTransform(dpr, 0, 0, dpr, 0, 0);
  S = W < 600 ? 0.75 : 1;
  AX = W < 600 ? W - 26 : W - 110;     // thread hangs here (clear of the section rail)
  buildHeroWeb();
}

// ---------- colours follow the current mood ----------
let FG = '228 240 246', ACC = '236 138 111';
function readColours() {
  const cs = getComputedStyle(root);
  FG = cs.getPropertyValue('--fg').trim() || FG; ACC = cs.getPropertyValue('--acc').trim() || ACC;
}
const col = (c, a) => `rgb(${c} / ${a})`;

// ---------- scroll ----------
let lastSY = scrollY, vel = 0, velPrev = 0, idleT = 0, climbed = 0;
addEventListener('scroll', () => { idleT = 0; }, { passive: true });

// ---------- the hanging spider ----------
// L = thread length, th = swing angle from vertical (pendulum)
const sp = { L: 0, th: 0, w: 0, x: 0, y: 0, drop: 0, climb: 0 };
let introT = 0;

// ---------- heading webs ----------
const heads = [...document.querySelectorAll('main section:not(#hero) h2')].map(el => ({ el, state: 0, t: 0 }));
// state 0 = waiting, 1 = line flying, 2 = web landed
function textBox(el) {
  const rg = document.createRange(); rg.selectNodeContents(el);
  const rs = rg.getClientRects(); if (!rs.length) return el.getBoundingClientRect();
  return rs[0]; // first line of the heading
}
let shot = null; // the heading currently being webbed
const FLY = 0.09, GROW = 0.35; // web-shooter speed: line lands in 90 ms, web snaps open

// browsers only allow sound after a tap, click or key press, so the first shots may be silent
let AC = null;
for (const ev of ['pointerdown', 'keydown', 'touchstart']) addEventListener(ev, () => {
  try { AC = AC || new AudioContext(); AC.resume(); } catch (e) {}
}, { passive: true });
function thwip() {
  if (!AC || AC.state !== 'running') return;
  const t0 = AC.currentTime, len = 0.2;
  const buf = AC.createBuffer(1, AC.sampleRate * len, AC.sampleRate), d = buf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  const src = AC.createBufferSource(); src.buffer = buf;
  const bp = AC.createBiquadFilter(); bp.type = 'bandpass'; bp.Q.value = 4;
  bp.frequency.setValueAtTime(6000, t0); bp.frequency.exponentialRampToValueAtTime(700, t0 + 0.13);
  const ng = AC.createGain(); ng.gain.setValueAtTime(0.0001, t0);
  ng.gain.exponentialRampToValueAtTime(0.55, t0 + 0.006); ng.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.18);
  src.connect(bp).connect(ng).connect(AC.destination); src.start(t0); src.stop(t0 + len);
  const o = AC.createOscillator(); o.type = 'triangle';
  o.frequency.setValueAtTime(2400, t0); o.frequency.exponentialRampToValueAtTime(260, t0 + 0.07);
  const og = AC.createGain(); og.gain.setValueAtTime(0.12, t0); og.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.08);
  o.connect(og).connect(AC.destination); o.start(t0); o.stop(t0 + 0.09);
}

// ---------- hero corner web ----------
const hero = document.getElementById('hero');
const HW = { spokes: 14, rings: 9 };
function buildHeroWeb() { HW.cx = W * (W < 700 ? 0.97 : 0.9); HW.cy = 64; HW.R = Math.min(W, H) * (W < 700 ? 0.42 : 0.34); }
resize(); addEventListener('resize', resize);
readColours();

// ---------- drawing helpers ----------
function line(x1, y1, x2, y2, a, w = 0.9) {
  g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2);
  g.lineWidth = w; g.strokeStyle = col(FG, a); g.stroke();
}
// a radial web; grow 0..1 extends spokes first, then rings
function web(cx, cy, R, spokes, rings, a, grow = 1, rot = 0, sway = 0) {
  const sp1 = Math.min(1, grow * 2), rg = Math.max(0, grow * 2 - 1);
  const pt = (k, i) => {
    const ang = rot + i / spokes * Math.PI * 2, r = R * (k / rings) ** 1.1;
    return { x: cx + Math.cos(ang) * r + sway * (k / rings), y: cy + Math.sin(ang) * r + Math.abs(sway) * 0.3 * (k / rings) };
  };
  for (let i = 0; i < spokes; i++) { const p = pt(rings * sp1, i); line(cx, cy, p.x, p.y, a, 0.8); }
  const shown = Math.floor(rings * rg);
  for (let k = 1; k <= shown; k++) {
    g.beginPath(); let p = pt(k, 0); g.moveTo(p.x, p.y);
    for (let i = 1; i <= spokes; i++) {
      const q = pt(k, i), mx = (p.x + q.x) / 2, my = (p.y + q.y) / 2;
      g.quadraticCurveTo(mx + (cx - mx) * 0.12, my + (cy - my) * 0.12, q.x, q.y); p = q;
    }
    g.lineWidth = 0.8; g.strokeStyle = col(FG, a * (0.7 + 0.3 * k / rings)); g.stroke();
  }
}

// legs in the spider's own frame: u = toward its head (down the thread), v = to the side
const REST = [[14, 12], [7, 19], [-3, 19], [-11, 14]];
function drawSpider(t) {
  const fx = Math.sin(sp.th), fy = Math.cos(sp.th);      // head points away from the anchor
  const px = -fy, py = fx;                              // side vector
  const bx = sp.x, by = sp.y;
  const toW = (u, v) => ({ x: bx + (fx * u + px * v) * S, y: by + (fy * u + py * v) * S });
  g.strokeStyle = col(FG, 0.95); g.lineCap = 'round';
  const seg = 13.6 * S, phase = climbed / (10 * S);
  for (let i = 0; i < 4; i++) for (const side of [-1, 1]) {
    let [u, v] = REST[i];
    const splay = 1 + sp.drop * 0.35;                    // dropping: legs spread
    u *= splay; v *= splay;
    if (sp.climb > 0.05) {                               // climbing: back legs reel in the thread
      const ph = 0.5 + 0.5 * Math.sin(phase + (i + (side > 0 ? 2 : 0)) * Math.PI / 2);
      if (i >= 2) { u += (-16 - u) * sp.climb * ph; v += (3 - v) * sp.climb * ph; }
      else u += (ph - 0.5) * 8 * sp.climb;
    }
    v += Math.sin(t * 1.7 + i) * 0.8;                     // breathing
    const hip = toW(1.5 - i * 1.2, side * 2), foot = toW(u, v * side);
    let dx = foot.x - hip.x, dy = foot.y - hip.y;
    const n = Math.hypot(dx, dy) || 1, d = Math.min(n, seg * 1.98);
    dx = dx / n * d; dy = dy / n * d;
    const h = Math.sqrt(Math.max(0, seg * seg - (d / 2) ** 2));
    let nx = -dy / (d || 1), ny = dx / (d || 1);
    if (nx * (hip.x - bx) + ny * (hip.y - by) < 0) { nx = -nx; ny = -ny; }  // knees bend outward
    const kx = hip.x + dx / 2 + nx * h, ky = hip.y + dy / 2 + ny * h;
    g.beginPath(); g.moveTo(hip.x, hip.y); g.lineTo(kx, ky); g.lineWidth = 1.9 * S; g.stroke();
    g.beginPath(); g.moveTo(kx, ky); g.lineTo(hip.x + dx, hip.y + dy); g.lineWidth = 1.2 * S; g.stroke();
  }
  g.save(); g.translate(bx, by); g.rotate(Math.atan2(fy, fx));
  g.fillStyle = col(FG, 1);
  g.beginPath(); g.ellipse(-8.5 * S, 0, 8.5 * S, 6.6 * S, 0, 0, 7); g.fill();     // abdomen
  g.beginPath(); g.arc(2.5 * S, 0, 4.8 * S, 0, 7); g.fill();                         // head
  g.fillStyle = col(ACC, 1);
  g.beginPath(); g.ellipse(-9 * S, 0, 2.6 * S, 1.6 * S, 0, 0, 7); g.fill();         // mark
  g.beginPath(); g.arc(5.6 * S, -1.6 * S, 0.9 * S, 0, 7); g.arc(5.6 * S, 1.6 * S, 0.9 * S, 0, 7); g.fill(); // eyes
  g.restore();
}

// ---------- loop ----------
let last = performance.now() / 1000, frame = 0;
function tick(ms) {
  const t = ms / 1000, dt = Math.min(0.033, t - last); last = t;
  requestAnimationFrame(tick);
  if (document.hidden || dt <= 0) return;
  if (++frame % 30 === 1) readColours();

  // scroll speed, smoothed
  const dy = scrollY - lastSY; lastSY = scrollY;
  velPrev = vel; vel += (dy / dt - vel) * Math.min(1, dt * 10); idleT += dt;

  // thread length
  const Lrest = H * 0.36, Lmax = H * 0.66;
  introT += dt;
  if (introT < 2) sp.L += (Lrest - sp.L) * Math.min(1, dt * 2.2);                  // first descent
  else if (vel > 40) sp.L = Math.min(Lmax, sp.L + vel * 0.32 * dt);                // drop
  else if (vel < -40) { const c = Math.min(sp.L, (-vel * 0.5 + 90) * dt); sp.L -= c; climbed += c; } // climb
  else if (idleT > 0.6) sp.L += (Lrest - sp.L) * Math.min(1, dt * 1.1);           // settle back
  sp.drop += ((vel > 40 ? 1 : 0) - sp.drop) * Math.min(1, dt * 6);
  sp.climb += ((vel < -40 ? 1 : 0) - sp.climb) * Math.min(1, dt * 8);

  // pendulum: scroll changes give it a push, plus a faint breeze
  const L = Math.max(30, sp.L);
  const acc = (vel - velPrev) / dt;
  sp.w += (-(1400 / L) * Math.sin(sp.th) - 1.8 * sp.w - acc * 0.00012 + Math.sin(t * 0.6) * 0.05) * dt;
  sp.th = Math.max(-0.55, Math.min(0.55, sp.th + sp.w * dt));
  const tx = AX + Math.sin(sp.th) * sp.L, ty = Math.cos(sp.th) * sp.L;  // end of the thread
  sp.x = tx + Math.sin(sp.th) * 17 * S; sp.y = ty + Math.cos(sp.th) * 17 * S; // body hangs below it

  // heading webs: fire one when a heading comes into the upper part of the screen
  if (!shot) {
    const h = heads.find(o => { if (o.state) return false; const r = o.el.getBoundingClientRect(); return r.top < H * 0.6 && r.bottom > 40; });
    if (h) { h.state = 1; h.t = t; shot = h; thwip(); }
  }

  g.clearRect(0, 0, W, H);

  // hero web, fading out as the hero ends
  if (hero) {
    const end = hero.offsetTop + hero.offsetHeight - H;
    const fade = Math.max(0, Math.min(1, (end - scrollY) / (H * 0.5)));
    if (fade > 0) web(HW.cx, HW.cy, HW.R, HW.spokes, HW.rings, 0.24 * fade, 1, 0.1, Math.sin(t * 0.8) * 3);
  }

  // heading webs
  for (const o of heads) {
    if (!o.state) continue;
    const r = textBox(o.el);
    if (r.bottom < -60 || r.top > H + 60) continue;
    const cx = Math.min(W - 40, r.right + 26 * S), cy = r.top + 4;
    const k = Math.min(1, (t - o.t - FLY) / GROW);       // web snaps open after the line lands
    if (k > 0) web(cx, cy, 30 * S, 8, 5, 0.42, 1 - (1 - k) ** 3, 0.3);
    if (o === shot) {
      const f = Math.min(1, (t - o.t) / FLY), fl = 1 - (1 - f) ** 3;
      const a = 0.85 * Math.max(0, 1 - Math.max(0, (t - o.t - 0.35) / 0.4));
      if (a > 0) line(sp.x, sp.y, sp.x + (cx - sp.x) * fl, sp.y + (cy - sp.y) * fl, a, f < 1 ? 2 : 1.1);
      const sk = (t - o.t - FLY) / 0.22;                 // splat strands burst out on impact
      if (sk > 0 && sk < 1) for (let i = 0; i < 7; i++) {
        const ang = i / 7 * Math.PI * 2 + 0.4, r1 = 6 * S + sk * 34 * S, r0 = r1 * 0.45;
        line(cx + Math.cos(ang) * r0, cy + Math.sin(ang) * r0, cx + Math.cos(ang) * r1, cy + Math.sin(ang) * r1, 0.6 * (1 - sk), 1.2);
      }
      if (fl >= 1 && o.state === 1) {
        o.state = 2;
        try { o.el.animate([{ transform: 'translate(0,0)' }, { transform: 'translate(2px,-3px)' }, { transform: 'translate(0,0)' }], { duration: 420, easing: 'cubic-bezier(.3,1.6,.5,1)', composite: 'add' }); } catch (e) {}
      }
    }
  }

  if (shot && t - shot.t > 0.8) { shot.state = 2; shot = null; } // done (even if it scrolled away)

  // the thread and the spider
  line(AX, 0, tx, ty, 0.6, 1);
  drawSpider(t);
}
requestAnimationFrame(tick);
// let tests peek
window.__spider = { sp, heads, get vel() { return vel; } };
})();
