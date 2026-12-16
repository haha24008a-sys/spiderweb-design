// Spiderweb Design: button lab effects (home page highlights + the Button laboratory page)
(() => {
'use strict';
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const CFG = window.FW || {};

/* ---------- touch versions of hover effects ---------- */
document.addEventListener('pointerdown', e => {
  if (e.pointerType !== 'touch') return;
  const el = e.target.closest('.tapfx');
  if (!el) return;
  el.classList.add('tap'); clearTimeout(el._t); el._t = setTimeout(() => el.classList.remove('tap'), 900);
});

/* ---------- button lab ---------- */
// 01 magnetic (fine pointers only; capped pull)
if (fine && !reduce) $$('[data-mag]').forEach(b => {
  const cell = b.parentElement, t = $('.t', b);
  cell.addEventListener('pointermove', e => {
    const r = b.getBoundingClientRect(), x = e.clientX - (r.left + r.width / 2), y = e.clientY - (r.top + r.height / 2);
    b.style.transform = `translate(${clamp(x * .35, -22, 22)}px,${clamp(y * .35, -16, 16)}px)`;
    t.style.transform = `translate(${clamp(x * .15, -8, 8)}px,${clamp(y * .15, -6, 6)}px)`;
  });
  cell.addEventListener('pointerleave', () => { b.style.transform = t.style.transform = ''; });
});
// 02 sticky cursor: a dot follows the pointer and snaps onto the button
(() => {
  const cell = $('#stickCell'), dot = $('#stickDot'), btn = $('#stickBtn');
  if (!cell) return;
  if (!fine) { cell.classList.remove('cell-stick'); btn.style.cursor = 'pointer'; return; }
  cell.addEventListener('pointermove', e => {
    const c = cell.getBoundingClientRect(), r = btn.getBoundingClientRect();
    const near = e.clientX > r.left - 24 && e.clientX < r.right + 24 && e.clientY > r.top - 20 && e.clientY < r.bottom + 20;
    dot.classList.toggle('on', near);
    if (near) {
      const dx = (e.clientX - (r.left + r.width / 2)) * .12, dy = (e.clientY - (r.top + r.height / 2)) * .12;
      Object.assign(dot.style, { width: r.width + 8 + 'px', height: r.height + 8 + 'px', left: r.left - c.left + r.width / 2 + dx + 'px', top: r.top - c.top + r.height / 2 + dy + 'px' });
      btn.style.transform = `translate(${dx}px,${dy}px)`;
    } else {
      Object.assign(dot.style, { width: '14px', height: '14px', left: e.clientX - c.left + 'px', top: e.clientY - c.top + 'px' });
      btn.style.transform = '';
    }
  });
  cell.addEventListener('pointerleave', () => { btn.style.transform = ''; dot.classList.remove('on'); });
})();
// 03 liquid fill starts where the pointer enters
$$('.b-liq').forEach(b => b.addEventListener('pointerenter', e => { const r = b.getBoundingClientRect(), i = $('i', b); i.style.left = e.clientX - r.left + 'px'; i.style.top = e.clientY - r.top + 'px'; }));
// 07 text roll: each letter rolls with a small stagger
$$('[data-roll]').forEach(w => { [...w.dataset.roll].forEach((c, i) => { const b = document.createElement('b'); b.textContent = c === ' ' ? ' ' : c; b.dataset.c = b.textContent; b.style.transitionDelay = i * 18 + 'ms'; w.append(b); }); w.parentElement.setAttribute('aria-label', w.dataset.roll); });
// 08 ripple
$$('[data-rip]').forEach(b => b.addEventListener('pointerdown', e => { const r = b.getBoundingClientRect(), s = document.createElement('span'); s.className = 'rp'; s.style.left = e.clientX - r.left + 'px'; s.style.top = e.clientY - r.top + 'px'; b.append(s); setTimeout(() => s.remove(), 700); }));
// 13 confetti burst from the button
$$('[data-conf]').forEach(b => b.addEventListener('click', () => {
  const cell = b.parentElement, r = b.getBoundingClientRect(), c = cell.getBoundingClientRect();
  const cols = [`rgb(${getComputedStyle(document.documentElement).getPropertyValue('--acc')})`, `rgb(${getComputedStyle(document.documentElement).getPropertyValue('--fg')})`, '#f2c14e', '#5dcaa5'];
  for (let i = 0; i < 16; i++) {
    const p = document.createElement('i'); p.className = 'cf'; p.style.background = cols[i % 4];
    p.style.left = r.left - c.left + r.width / 2 + 'px'; p.style.top = r.top - c.top + r.height / 2 + 'px';
    cell.append(p);
    const a = Math.random() * Math.PI * 2, v = 50 + Math.random() * 60;
    p.animate([{ transform: 'translate(-50%,-50%) rotate(0)', opacity: 1 },
      { transform: `translate(calc(-50% + ${Math.cos(a) * v}px), calc(-50% + ${Math.sin(a) * v + 30}px)) rotate(${Math.random() * 540}deg)`, opacity: 0 }],
      { duration: 800 + Math.random() * 300, easing: 'cubic-bezier(.2,.7,.4,1)' }).onfinish = () => p.remove();
  }
}));
// 14 hold to confirm: keep pressing for 1.2 s
$$('[data-hold]').forEach(b => {
  const label = $('span', b), txt = label.textContent; let tm;
  const start = () => { if (b.classList.contains('done')) return; b.classList.add('holding'); tm = setTimeout(() => {
    b.classList.remove('holding'); b.classList.add('done'); label.textContent = 'Booked ✓';
    setTimeout(() => { b.classList.remove('done'); label.textContent = txt; }, 1800); }, 1200); };
  const stop = () => { clearTimeout(tm); b.classList.remove('holding'); };
  b.addEventListener('pointerdown', start); ['pointerup', 'pointerleave', 'pointercancel'].forEach(ev => b.addEventListener(ev, stop));
  b.addEventListener('keydown', e => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); start(); } });
  b.addEventListener('keyup', stop);
});
// 15 jelly squish
$$('[data-jelly]').forEach(b => b.addEventListener('click', () => { b.classList.remove('jel'); void b.offsetWidth; b.classList.add('jel'); }));
// 16 loading, then success
$$('[data-load]').forEach(b => b.addEventListener('click', () => {
  if (b.classList.contains('ld') || b.classList.contains('ok')) return;
  b.classList.add('ld'); setTimeout(() => { b.classList.replace('ld', 'ok'); setTimeout(() => b.classList.remove('ok'), 1800); }, 1100);
}));
// 18 copy the WhatsApp number
$$('[data-copy]').forEach(b => b.addEventListener('click', () => {
  const label = $('span', b), num = '+' + CFG.phone;
  navigator.clipboard?.writeText(num).catch(() => {});
  label.textContent = 'Copied ✓'; b.classList.add('ok');
  clearTimeout(b._t); b._t = setTimeout(() => { label.textContent = 'Copy number'; b.classList.remove('ok'); }, 1800);
}));

// 19 morph and 20 neon pulse are CSS only

// 21 slide to confirm: drag the knob to the end (or press Enter / arrow right)
$$('[data-slide]').forEach(tr => {
  const k = $('.knob', tr), label = $('.sl-t', tr), txt = label.textContent;
  let x0 = 0, dx = 0, drag = false;
  const max = () => tr.clientWidth - k.offsetWidth - 8;
  const set = v => { dx = clamp(v, 0, max()); k.style.transform = `translateX(${dx}px)`; tr.style.setProperty('--p', dx / max()); };
  const done = () => {
    set(max()); tr.classList.add('ok'); label.textContent = 'Confirmed ✓';
    setTimeout(() => { tr.classList.remove('ok'); label.textContent = txt; k.style.transition = 'transform .4s var(--ease)'; set(0); setTimeout(() => k.style.transition = '', 400); }, 1800);
  };
  k.addEventListener('pointerdown', e => { if (tr.classList.contains('ok')) return; drag = true; x0 = e.clientX - dx; k.setPointerCapture(e.pointerId); k.style.transition = ''; });
  k.addEventListener('pointermove', e => { if (drag) set(e.clientX - x0); });
  k.addEventListener('pointerup', () => {
    if (!drag) return; drag = false;
    if (dx > max() * 0.85) done(); else { k.style.transition = 'transform .35s var(--ease)'; set(0); }
  });
  k.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === 'ArrowRight') { e.preventDefault(); done(); } });
});

// 22 heart pop: like a demo, little hearts burst out
$$('[data-heart]').forEach(b => b.addEventListener('click', () => {
  const on = b.getAttribute('aria-pressed') !== 'true';
  b.setAttribute('aria-pressed', on); $('.hlab', b).textContent = on ? 'Loved' : 'Love it';
  if (!on || reduce) return;
  b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop');
  const cell = b.parentElement, r = $('.hrt', b).getBoundingClientRect(), c = cell.getBoundingClientRect();
  for (let i = 0; i < 8; i++) {
    const h = document.createElement('i'); h.className = 'hp'; h.textContent = '♥';
    h.style.left = r.left - c.left + r.width / 2 + 'px'; h.style.top = r.top - c.top + r.height / 2 + 'px';
    cell.append(h);
    const a = -Math.PI / 2 + (i - 3.5) * 0.32, v = 40 + Math.random() * 30;
    h.animate([{ transform: 'translate(-50%,-50%) scale(.4)', opacity: 1 },
      { transform: `translate(calc(-50% + ${Math.cos(a) * v}px), calc(-50% + ${Math.sin(a) * v}px)) scale(1)`, opacity: 0 }],
      { duration: 700, easing: 'cubic-bezier(.2,.7,.4,1)' }).onfinish = () => h.remove();
  }
}));

// 23 grows to the next screen: a circle grows from the button to fill the screen, then shrinks back
$$('[data-grow]').forEach(b => b.addEventListener('click', () => {
  if (reduce) return;
  const r = b.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
  const R = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
  const o = document.createElement('div'); o.className = 'grow-ov'; o.innerHTML = '<p>Next screen</p>';
  document.body.append(o);
  const fr = [{ clipPath: `circle(${r.height / 2}px at ${x}px ${y}px)` }, { clipPath: `circle(${R}px at ${x}px ${y}px)` }];
  o.animate(fr, { duration: 550, easing: 'cubic-bezier(.7,0,.3,1)', fill: 'forwards' }).onfinish = () =>
    setTimeout(() => o.animate(fr.slice().reverse(), { duration: 450, easing: 'cubic-bezier(.7,0,.3,1)', fill: 'forwards' }).onfinish = () => o.remove(), 650);
}));

// 24 copied with a tooltip: copies this page's link
$$('[data-copylink]').forEach(b => b.addEventListener('click', () => {
  navigator.clipboard?.writeText(location.href.split('#')[0]).catch(() => {});
  b.classList.add('ok'); clearTimeout(b._t); b._t = setTimeout(() => b.classList.remove('ok'), 1600);
}));

// 25 grey button that explains why: shake and show the reason
$$('[data-why]').forEach(b => b.addEventListener('click', () => {
  b.classList.remove('nope'); void b.offsetWidth; b.classList.add('nope', 'say');
  clearTimeout(b._t); b._t = setTimeout(() => b.classList.remove('say'), 2200);
}));

// 26 bouncy switch
$$('[data-switch]').forEach(s => s.addEventListener('click', () => {
  const on = s.getAttribute('aria-checked') !== 'true';
  s.setAttribute('aria-checked', on);
  $('.sw-t', s.parentElement).textContent = on ? 'Delivery on' : 'Delivery off';
}));

// 27 plus menu: the + turns into an x and three actions pop out
$$('[data-plus]').forEach(b => {
  const wrap = b.parentElement;
  b.addEventListener('click', () => { const open = !wrap.classList.contains('open'); wrap.classList.toggle('open', open); b.setAttribute('aria-expanded', open); });
  wrap.addEventListener('keydown', e => { if (e.key === 'Escape') { wrap.classList.remove('open'); b.setAttribute('aria-expanded', false); b.focus(); } });
});

// 28 liquid glass is CSS only

// scribble transition: links marked data-scribble get covered by a scribble before the next page loads;
// the Button laboratory page starts covered and the scribble draws away (pure CSS, see .scrib)
const SCRIB = '<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path pathLength="1" d="M-15 8L115-2L-15 26L115 18L-15 46L115 38L-15 66L115 58L-15 86L115 78L-15 106L115 98"/></svg>';
document.addEventListener('click', e => {
  const a = e.target.closest('a[data-scribble]');
  if (!a || reduce || e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
  e.preventDefault();
  const o = document.createElement('div'); o.className = 'scrib leave'; o.innerHTML = SCRIB; document.body.append(o);
  setTimeout(() => { location.href = a.href; }, 620);
});
addEventListener('pageshow', e => { if (e.persisted) $$('.scrib.leave').forEach(o => o.remove()); });
})();
