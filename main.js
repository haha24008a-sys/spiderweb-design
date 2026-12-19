(() => {
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const CFG = window.FW || {};
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;

/* ---------- personalised link: ?for=jia-li-coffee ---------- */
const q = new URLSearchParams(location.search);
let lead = (q.get('for') || sessionStorage.getItem('fw-for') || '').trim().slice(0, 40);
if (lead) {
  sessionStorage.setItem('fw-for', lead);
  lead = lead.replace(/[-_]+/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
  const h = $('#hello'); h.textContent = `Hi ${lead}, this page was made for you`; h.hidden = false;
}

/* ---------- headline letters fade in left to right ---------- */
$$('.letters').forEach(el => {
  if (reduce) return;
  const words = el.textContent.split(' ');
  el.setAttribute('aria-label', el.textContent);
  el.innerHTML = '';
  let i = 0;
  words.forEach((w, wi) => {
    const ws = document.createElement('span'); ws.style.whiteSpace = 'nowrap'; ws.setAttribute('aria-hidden', 'true');
    [...w].forEach(c => { const s = document.createElement('span'); s.className = 'ch'; s.textContent = c; s.style.animationDelay = (0.15 + i++ * 0.035) + 's'; ws.append(s); });
    el.append(ws); if (wi < words.length - 1) el.append(' ');
  });
});

/* ---------- mood engine ---------- */
const MOODS = [
  { k: 'cin', bg: [10,15,30], fg: [228,240,246], mute: [150,168,182], acc: [236,138,111], onAcc: [10,15,30], card: [18,26,46], font: 'var(--f-cin)', rad: 2, rb: 2, logo: '<span class="wm" aria-hidden="true">Sp<span class="fi">ı<svg class="fi-sp" viewBox="0 -14 24 38" aria-hidden="true"><path d="M12 -14V7" stroke="currentColor" stroke-width=".5" opacity=".5"/><path d="M9.6 11.6 6 8.4 4.6 4.2M9.2 13.2 4.4 12.4 1.8 9.4M9.2 15 4.8 17.2 3 21M9.8 16.8 7.4 20.4 7.2 23.4M14.4 11.6 18 8.4 19.4 4.2M14.8 13.2 19.6 12.4 22.2 9.4M14.8 15 19.2 17.2 21 21M14.2 16.8 16.6 20.4 16.8 23.4" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/><ellipse cx="12" cy="15" rx="3.3" ry="4.2" fill="currentColor"/><circle cx="12" cy="9.2" r="2.3" fill="currentColor"/></svg></span>derweb<svg class="f-web" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 12L22.16 16.21M12 12L16.21 22.16M12 12L7.79 22.16M12 12L1.84 16.21M12 12L1.84 7.79M12 12L7.79 1.84M12 12L16.21 1.84M12 12L22.16 7.79M15.33 13.38 13.38 15.33 10.62 15.33 8.67 13.38 8.67 10.62 10.62 8.67 13.38 8.67 15.33 10.62ZM18.65 14.76 14.76 18.65 9.24 18.65 5.35 14.76 5.35 9.24 9.24 5.35 14.76 5.35 18.65 9.24ZM21.98 16.13 16.13 21.98 7.87 21.98 2.02 16.13 2.02 7.87 7.87 2.02 16.13 2.02 21.98 7.87Z" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/></svg></span><span class="vh">Spiderweb </span><span class="lg-d">Design</span>', eyebrow: 'Design studio, Singapore', theme: '#121419' },
  { k: 'edi', bg: [250,250,247], fg: [17,17,17], mute: [107,107,107], acc: [122,31,43], onAcc: [250,250,247], card: [240,238,233], font: 'var(--f-edi)', rad: 2, rb: 2, logo: '<span class="wm" aria-hidden="true">Sp<span class="fi">ı<svg class="fi-sp" viewBox="0 -14 24 38" aria-hidden="true"><path d="M12 -14V7" stroke="currentColor" stroke-width=".5" opacity=".5"/><path d="M9.6 11.6 6 8.4 4.6 4.2M9.2 13.2 4.4 12.4 1.8 9.4M9.2 15 4.8 17.2 3 21M9.8 16.8 7.4 20.4 7.2 23.4M14.4 11.6 18 8.4 19.4 4.2M14.8 13.2 19.6 12.4 22.2 9.4M14.8 15 19.2 17.2 21 21M14.2 16.8 16.6 20.4 16.8 23.4" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/><ellipse cx="12" cy="15" rx="3.3" ry="4.2" fill="currentColor"/><circle cx="12" cy="9.2" r="2.3" fill="currentColor"/></svg></span>derweb<svg class="f-web" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 12L22.16 16.21M12 12L16.21 22.16M12 12L7.79 22.16M12 12L1.84 16.21M12 12L1.84 7.79M12 12L7.79 1.84M12 12L16.21 1.84M12 12L22.16 7.79M15.33 13.38 13.38 15.33 10.62 15.33 8.67 13.38 8.67 10.62 10.62 8.67 13.38 8.67 15.33 10.62ZM18.65 14.76 14.76 18.65 9.24 18.65 5.35 14.76 5.35 9.24 9.24 5.35 14.76 5.35 18.65 9.24ZM21.98 16.13 16.13 21.98 7.87 21.98 2.02 16.13 2.02 7.87 7.87 2.02 16.13 2.02 21.98 7.87Z" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/></svg></span><span class="vh">Spiderweb </span><span class="lg-d">Design</span>', eyebrow: 'An independent digital atelier', theme: '#f3eee6' },
  { k: 'coz', bg: [230,237,223], fg: [36,65,47], mute: [84,104,90], acc: [176,83,47], onAcc: [255,255,255], card: [217,227,208], font: 'var(--f-coz)', rad: 6, rb: 99, logo: '<span class="wm" aria-hidden="true">Sp<span class="fi">ı<svg class="fi-sp" viewBox="0 -14 24 38" aria-hidden="true"><path d="M12 -14V7" stroke="currentColor" stroke-width=".5" opacity=".5"/><path d="M9.6 11.6 6 8.4 4.6 4.2M9.2 13.2 4.4 12.4 1.8 9.4M9.2 15 4.8 17.2 3 21M9.8 16.8 7.4 20.4 7.2 23.4M14.4 11.6 18 8.4 19.4 4.2M14.8 13.2 19.6 12.4 22.2 9.4M14.8 15 19.2 17.2 21 21M14.2 16.8 16.6 20.4 16.8 23.4" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/><ellipse cx="12" cy="15" rx="3.3" ry="4.2" fill="currentColor"/><circle cx="12" cy="9.2" r="2.3" fill="currentColor"/></svg></span>derweb<svg class="f-web" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 12L22.16 16.21M12 12L16.21 22.16M12 12L7.79 22.16M12 12L1.84 16.21M12 12L1.84 7.79M12 12L7.79 1.84M12 12L16.21 1.84M12 12L22.16 7.79M15.33 13.38 13.38 15.33 10.62 15.33 8.67 13.38 8.67 10.62 10.62 8.67 13.38 8.67 15.33 10.62ZM18.65 14.76 14.76 18.65 9.24 18.65 5.35 14.76 5.35 9.24 9.24 5.35 14.76 5.35 18.65 9.24ZM21.98 16.13 16.13 21.98 7.87 21.98 2.02 16.13 2.02 7.87 7.87 2.02 16.13 2.02 21.98 7.87Z" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/></svg></span><span class="vh">Spiderweb </span><span class="lg-d">Design</span>', eyebrow: 'Web design with a human side', theme: '#fbf3e8' }
];
// image frame per mood: inset top,right,bottom,left (%) + radius top/bottom (px)
const FRAME_D = [[0,0,0,0,0,0],[0,0,0,0,0,0],[12,6,9,57,300,26]];
const FRAME_M = [[0,0,0,0,0,0],[0,0,0,0,0,0],[64,12,9,12,160,20]];
const root = document.documentElement.style, body = document.body;
const imgs = $$('#heroImg img'), heads = $$('#hl > *'), steps = $$('#steps span');
const shade = $('#shade'), heroImg = $('#heroImg'), hero = $('#hero'); const cta = $('.hero-cta'), veil = $('#veil');
const meta = $('meta[name=theme-color]');
let shownMood = -1, picked = null;

function setVars(p) {
  const i = Math.min(1, Math.floor(p)), t = p - i, a = MOODS[i], b = MOODS[i + 1];
  for (const [v, key] of [['--bg','bg'],['--fg','fg'],['--mute','mute'],['--acc','acc'],['--on-acc','onAcc'],['--card','card']])
    root.setProperty(v, a[key].map((c, j) => Math.round(lerp(c, b[key][j], t))).join(' '));
  const n = Math.round(p);
  if (n !== shownMood) {
    shownMood = n; const m = MOODS[n];
    body.dataset.mood = m.k; root.setProperty('--display', m.font);
    root.setProperty('--rad', m.rad + 'px'); root.setProperty('--rb', m.rb + 'px');
    $('#logo').innerHTML = m.logo; $('#eyebrow').textContent = m.eyebrow; meta.content = m.theme;
    $$('.moods button').forEach(btn => btn.setAttribute('aria-pressed', btn.dataset.set === m.k));
    steps.forEach((s, j) => s.classList.toggle('on', j === n));
  }
}
function setHero(p) {
  imgs.forEach((im, j) => im.style.opacity = clamp(1 - Math.abs(p - j), 0, 1));
  heads.forEach((h, j) => { const o = clamp(1 - Math.abs(p - j) * 1.6, 0, 1); h.style.opacity = o; h.style.transform = `translateY(${(p - j) * -18}px)`; h.style.visibility = o ? 'visible' : 'hidden'; });
  shade.style.opacity = clamp(1 - p * 1.4, 0, 1);
  veil.style.opacity = clamp(1 - Math.abs(p - 1) * 1.6, 0, 1); // editorial mood: full-screen photo, light veil keeps the dark text readable
  const F = innerWidth < 760 ? FRAME_M : FRAME_D, i = Math.min(1, Math.floor(p)), t = p - i;
  const f = F[i].map((v, j) => lerp(v, F[i + 1][j], t));
  if (F === FRAME_M && i === 1) { const ctaTop = (cta.getBoundingClientRect().bottom - heroImg.getBoundingClientRect().top) / heroImg.offsetHeight * 100 + 3; f[0] = Math.max(f[0], ctaTop * t); } // phones: image starts below the button, whatever the text height
  heroImg.style.clipPath = `inset(${f[0]}% ${f[1]}% ${f[2]}% ${f[3]}% round ${f[4]}px ${f[4]}px ${f[5]}px ${f[5]}px)`;
}
// hold each mood for a beat, blend in between
const ease = x => x * x * (3 - 2 * x);
function heroProgress() {
  const r = hero.getBoundingClientRect(), t = clamp(-r.top / (r.height - innerHeight), 0, 1);
  if (t < .14) return 0; if (t < .42) return ease((t - .14) / .28);
  if (t < .58) return 1; if (t < .86) return 1 + ease((t - .58) / .28); return 2;
}
$$('.moods button').forEach(btn => btn.addEventListener('click', () => {
  const n = MOODS.findIndex(m => m.k === btn.dataset.set);
  const r = hero.getBoundingClientRect();
  if (r.bottom > innerHeight * .5) { // in the hero: scroll to that mood's resting spot
    const span = hero.offsetHeight - innerHeight, t = [0.05, 0.5, 0.95][n];
    scrollTo({ top: hero.offsetTop + span * t, behavior: reduce ? 'auto' : 'smooth' });
  } else { picked = n; body.classList.add('mood-anim'); setVars(n); setTimeout(() => body.classList.remove('mood-anim'), 600); }
}));

/* ---------- scroll loop ---------- */
const top = $('#top'), prog = $('#prog');
let ticking = false;
function onScroll() {
  ticking = false;
  const inHero = hero.getBoundingClientRect().bottom > 0;
  const p = inHero ? heroProgress() : (picked ?? 2);
  if (inHero) { picked = null; setHero(p); }
  setVars(p);
  top.classList.toggle('solid', scrollY > 40);
  prog.style.transform = `scaleX(${scrollY / (document.documentElement.scrollHeight - innerHeight || 1)})`;
}
addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });

// "Why a website": the big lines light up word by word as you scroll through them
const whyBig = $('.why-big');
if (whyBig) {
  const ws = $$('span', whyBig);
  const lightWhy = () => {
    const r = whyBig.getBoundingClientRect();
    const p = reduce ? 1 : Math.min(1, Math.max(0, (innerHeight * 0.8 - r.top) / (r.height + innerHeight * 0.25)));
    const n = Math.round(p * ws.length);
    ws.forEach((w, i) => w.classList.toggle('lit', i < n));
  };
  addEventListener('scroll', lightWhy, { passive: true });
  lightWhy();
}

// "What happens next": pin the section and slide the cards sideways with vertical scroll
const hz = $('#next');
if (hz) {
  const track = $('.hz-track', hz), view = $('.hz-view', hz);
  let dist = 0, hzOn = false;
  const size = () => {
    hzOn = !reduce && innerWidth > 860;
    hz.classList.toggle('flat', !hzOn);
    track.style.transform = '';
    dist = Math.max(0, track.scrollWidth - view.clientWidth + parseFloat(getComputedStyle(view).paddingLeft) * 2);
    hz.style.height = hzOn ? `${innerHeight + dist}px` : '';
    move();
  };
  const move = () => {
    if (!hzOn) return;
    const p = Math.min(1, Math.max(0, -hz.getBoundingClientRect().top / (hz.offsetHeight - innerHeight || 1)));
    track.style.transform = `translateX(${-p * dist}px)`;
    view.style.setProperty('--p', p);
  };
  addEventListener('scroll', move, { passive: true });
  addEventListener('resize', size);
  size();
}
addEventListener('resize', onScroll);
onScroll();

/* ---------- reveal, rail ---------- */
const rv = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); rv.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
$$('.rv').forEach((el, i) => { el.style.transitionDelay = (i % 4) * 70 + 'ms'; rv.observe(el); });
const rail = $$('#rail a');
const secIO = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) rail.forEach(a => a.classList.toggle('on', a.hash === '#' + e.target.id)); }), { rootMargin: '-45% 0px -50% 0px' });
rail.forEach(a => { const s = document.getElementById(a.hash.slice(1)); if (s) secIO.observe(s); });

/* ---------- touch versions of hover effects (button lab ones live in buttons.js) ---------- */
document.addEventListener('pointerdown', e => {
  if (e.pointerType !== 'touch') return;
  const el = e.target.closest('.wk');
  if (!el) return;
  el.classList.add('tap'); clearTimeout(el._t); el._t = setTimeout(() => el.classList.remove('tap'), 900);
});

/* ---------- AI concierge ---------- */
const log = $('#log'), form = $('#chatForm'), input = $('#chatIn');
const history = [];
const FAQ = [
  [/portfolio|resume|cv|student|freelanc|personal site|my work/i, "Portfolio sites for students, designers, writers and freelancers: Starter from S$150 is one page with up to 12 pieces of work. Pro from S$250 adds a page per project, a CV download and a contact form. Signature from S$400 adds a custom intro animation, up to 10 project pages and a blog. See the demos under Portfolio sites."],
  [/add.?on|extra page|more page|another page|logo|language|chinese|malay|rush|extra feature/i, "You can add extras to any plan: extra pages S$40 each, online booking S$60, online orders with PayNow S$80, owner dashboard S$100, AI chatbot S$80, membership card S$60, logo design S$50, Google Business Profile S$30, a Chinese or Malay version S$50, photo touch-up S$30, and a 3-day rush launch S$50. Try the add-ons builder under Pricing to see your total."],
  [/style|look|design|theme|feel/i, "There are three house styles: Cinematic (dark and dramatic), Luxury editorial (ivory, gold, magazine feel) and Cozy & welcoming (warm and friendly). See them all on the Styles page. Don't love any? Send a link to a site you like in the free quote and I'll design yours in that spirit."],
  [/price|cost|how much|budget|\$|fee|charge|plan|bronze|silver|gold|platinum/i, "Four plans: Bronze from S$150 is a 1-page site, best for new home businesses and stalls. Silver from S$200 is up to 3 pages, best for cafés, salons and clinics with a menu. Gold from S$300 adds an owner dashboard for sales and bookings. Platinum from S$400 adds online orders, PayNow, an AI chatbot and a membership card. You see a free demo of your own site before paying anything."],
  [/how long|time|fast|when|days|weeks/i, "A first demo is usually ready in 2–3 days. Once you're happy, going live on your domain takes about a day."],
  [/order|pay|paynow|checkout|stripe|shop|sell/i, "Yes. Customers can add to cart and pay by PayNow QR, and you get an alert for every new order. Jia Li Coffee uses exactly this."],
  [/book|reserv|appointment|table/i, "Yes. Customers pick a date, time and party size or service, and you see every booking in one place. Have a look at the Northline Barbers and Maison Lune demos."],
  [/need|send|provide|photo|logo|content/i, "Just your logo, a few photos (phone photos are fine), your menu or services, and hours. No logo? I can help with that too."],
  [/chat ?bot|\bai\b|concierge/i, "Your site can have its own assistant like me, trained on your menu, prices and FAQs and speaking in your tone. It answers 24/7 and hands tricky questions to you on WhatsApp."],
  [/domain|host|email|maintain|upkeep|update|edit/i, "You own your domain (about S$15–25 a year). Hosting is included. Upkeep with small edits is from S$40 a month, or pay per change."],
  [/dashboard|report|sales|analytics/i, "The dashboard shows today's orders or bookings, sales by day, best-sellers and busiest hours, and works on your phone."],
  [/where|singapore|meet|located/i, "Spiderweb Design is based in Singapore. Most projects run over WhatsApp, and I can meet in person if you prefer."],
  [/revision|change|don'?t like/i, "Every plan includes a revision round, and the free demo means you know what you're getting before you pay."],
  [/hi|hello|hey|yo\b/i, "Hi! Ask me about prices, timelines, ordering, bookings or what I need from you."]
];
function faq(t) { const hit = FAQ.find(([re]) => re.test(t)); return hit ? hit[1] : "Good question. Haziq can answer that one personally: tap the WhatsApp button (+65 8731 1188) or fill in the free quote below."; }
function bubble(text, who) { const d = document.createElement('div'); d.className = 'msg ' + who; d.textContent = text; log.append(d); log.scrollTop = log.scrollHeight; return d; }
function typing() { const d = document.createElement('div'); d.className = 'msg bot typing'; d.innerHTML = '<i></i><i></i><i></i>'; log.append(d); log.scrollTop = log.scrollHeight; return d; }
bubble(lead ? `Hi ${lead}! I'm the Spiderweb Design assistant. Want a price, a timeline, or to see a site like yours?` : "Hi! I'm the Spiderweb Design assistant. Ask me about prices, timelines, bookings or online orders.", 'bot');
let busy = false;
async function ask(text) {
  text = text.trim(); if (!text || busy) return;
  openChat();
  busy = true; bubble(text, 'me'); history.push({ role: 'user', content: text }); input.value = '';
  const t = typing(); let reply;
  try {
    if (!CFG.supabaseUrl) throw 0;
    const r = await fetch(CFG.supabaseUrl + '/functions/v1/concierge', {
      method: 'POST', headers: { 'Content-Type': 'application/json', apikey: CFG.supabaseAnon, Authorization: 'Bearer ' + CFG.supabaseAnon },
      body: JSON.stringify({ messages: history.slice(-12), lead })
    });
    if (!r.ok) throw 0;
    reply = (await r.json()).reply;
    if (!reply) throw 0;
  } catch { await new Promise(r => setTimeout(r, 600)); reply = faq(text); }
  t.remove(); bubble(reply, 'bot'); history.push({ role: 'assistant', content: reply }); busy = false;
}
form.addEventListener('submit', e => { e.preventDefault(); ask(input.value); });
// docked chat bar: focus opens the panel, minimise folds it, then shrinks to a round button
const dock = $('#chatdock'), panel = $('#cdPanel');
function openChat() { dock.classList.remove('mini'); panel.hidden = false; }
input.addEventListener('focus', openChat);
if (innerWidth < 600) input.placeholder = 'Ask me anything…';
$('#cdOpen').addEventListener('click', () => { openChat(); input.focus(); });
$('#cdMin').addEventListener('click', () => { if (!panel.hidden) panel.hidden = true; else dock.classList.add('mini'); input.blur(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && !panel.hidden) panel.hidden = true; });
$('#cdX').addEventListener('click', () => { panel.hidden = true; input.blur(); });
// tap anywhere outside the chat to close it
document.addEventListener('pointerdown', e => { if (!panel.hidden && !dock.contains(e.target)) { panel.hidden = true; input.blur(); } });
$$('[data-open-chat]').forEach(a => a.addEventListener('click', e => { e.preventDefault(); openChat(); input.focus(); }));
$$('#chips button').forEach(b => b.addEventListener('click', () => ask(b.textContent)));

/* ---------- quote ---------- */
const qf = $('#qForm'), qsteps = $$('.qstep', qf), err = $('#qErr');
const last = qsteps.length - 2; // final input step index (the one before "done")
let qi = 0;
const nameIn = $('#qName'), phoneIn = $('#qPhone');
nameIn.value = localStorage.getItem('fw-name') || (lead || '');
phoneIn.value = localStorage.getItem('fw-phone') || '';
const need = { type: 'Pick your business type', does: 'Pick at least one', assets: 'Pick one', when: 'Pick one', budget: 'Pick one' };
function showQ(i) {
  qi = i; qsteps.forEach((s, j) => s.classList.toggle('on', j === i));
  $('#qBar').style.width = Math.round((Math.min(i, last) + 1) / (last + 1) * 100) + '%';
  $('#qCount').textContent = `${Math.min(i, last) + 1} / ${last + 1}`;
  $('#qBack').style.visibility = i ? 'visible' : 'hidden';
  $('#qNext').innerHTML = i === last ? 'Send on WhatsApp <span class="arr">↗</span>' : 'Next <span class="arr">→</span>';
  $('#qNav').hidden = i > last; err.textContent = '';
}
function vals(k) { return $$(`[name="${k}"]:checked`, qf).map(x => x.value); }
function valid() {
  const k = qsteps[qi].dataset.k;
  if (need[k] && !vals(k).length) return need[k];
  if (k === 'look' && vals('look')[0] === 'Own link' && !/^(https?:\/\/)?[^\s.\/]+(\.[^\s.\/]+)+(\/\S*)?$/i.test($('#qRef').value.trim())) { $('#qRef').focus(); return 'Paste a website link, like www.somecafe.com'; }
  if (k === 'you') {
    if (nameIn.value.trim().length < 2) { nameIn.focus(); return 'Enter your name'; }
    const ph = phoneIn.value.replace(/[\s-]/g, '');
    if (!/^(\+65)?[3689]\d{7}$/.test(ph) && !/^\+\d{8,15}$/.test(ph)) { phoneIn.focus(); return 'Enter an 8-digit SG number, or +country code'; }
  }
  return '';
}
// portfolio visitors get portfolio features in the "what should it do" step
function syncDoes() {
  const pf = vals('type')[0] === 'Portfolio / personal';
  $$('[data-k=does] .opts label', qf).forEach(l => { const hide = l.classList.contains('pf-opt') !== pf; l.hidden = hide; if (hide) l.firstElementChild.checked = false; });
}
qf.addEventListener('change', e => { if (e.target.name === 'type') syncDoes(); });
syncDoes();
qf.addEventListener('input', () => { err.textContent = ''; });
qf.addEventListener('change', e => { // single-choice steps auto-advance
  const st = e.target.closest('.qstep');
  if (st && $('[data-single]', st) && qi < last && !reduce) setTimeout(() => valid() || showQ(qi + 1), 260);
  if (e.target === $('#qPick input') && !e.target.value) { e.target.checked = false; $('#qPick').click(); return; } // keyboard landed on the empty tile
  if (e.target.name === 'look') {
    const own = e.target.value === 'Own link';
    $('#qRefWrap').hidden = !own;
    if (own) $('#qRef').focus(); else setTimeout(() => showQ(qi + 1), 260);
  }
});
$('#qBack').addEventListener('click', () => showQ(Math.max(0, qi - 1)));
qf.addEventListener('submit', e => {
  e.preventDefault();
  const m = valid(); if (m) { err.textContent = m; return; }
  if (qi < last) return showQ(qi + 1);
  const d = { type: vals('type')[0], does: vals('does').join(', '), look: (vals('look')[0] === 'Own link' ? 'None of these, sent a link' : vals('look')[0]) || 'Not sure yet', site: $('#qSite').value.trim() || '-', liked: vals('look')[0] === 'Own link' ? $('#qRef').value.trim().slice(0, 300) : '-', assets: vals('assets')[0], when: vals('when')[0], budget: vals('budget')[0], plan: qf.dataset.plan || '-', addons: qf.dataset.addons || '-', estimate: qf.dataset.estimate || '-', name: nameIn.value.trim(), phone: phoneIn.value.trim() };
  localStorage.setItem('fw-name', d.name); localStorage.setItem('fw-phone', d.phone);
  const msg = `Hi Haziq, I'd like a free quote.\n\nName: ${d.name}\nBusiness: ${d.type}\nSite should: ${d.does}\nLook I like: ${d.look}\nSite I like: ${d.liked}\nCurrent site/IG: ${d.site}\nLogo + photos: ${d.assets}\nTimeline: ${d.when}\nBudget: ${d.budget}\nPlan: ${d.plan}\nAdd-ons: ${d.addons}\nEstimate: ${d.estimate}\nWhatsApp: ${d.phone}`;
  const wa = `https://wa.me/${CFG.phone}?text=${encodeURIComponent(msg)}`;
  $('#qWa').href = wa; $('#qMail').href = `mailto:${CFG.email}?subject=${encodeURIComponent('Free quote: ' + d.name)}&body=${encodeURIComponent(msg)}`;
  if (CFG.supabaseUrl) fetch(CFG.supabaseUrl + '/rest/v1/quotes', { method: 'POST', headers: { 'Content-Type': 'application/json', apikey: CFG.supabaseAnon, Authorization: 'Bearer ' + CFG.supabaseAnon, Prefer: 'return=minimal' }, body: JSON.stringify({ ...d, lead: lead || null }) }).catch(() => {});
  window.open(wa, '_blank', 'noopener');
  showQ(qsteps.length - 1);
});
showQ(0);
// "More designs" tile: opens a picker with every demo + live site (data in library-data.js)
const pickTile = $('#qPick'), pickR = $('input', pickTile), picker = $('#qPicker');
const PICKS = [...LIB.LIVE, ...LIB.D], TAGS = { live: 'Live sites', ...LIB.TYPES };
function applyPick(p) {
  pickR.value = p.value; pickTile.classList.add('picked');
  let im = $('.pk-sel', pickTile); if (!im) { im = document.createElement('img'); im.className = 'pk-sel'; im.alt = ''; $('.stack', pickTile).append(im); }
  im.src = p.img; $('em', pickTile).textContent = p.name; $('small', pickTile).textContent = 'Change design →';
  pickR.checked = true;
}
function setLook(v) { // returns true when the value matched an option
  const r = $$('[name=look]', qf).find(x => x.value === v);
  if (r) { r.checked = true; return true; }
  const p = PICKS.find(x => x.value === v); if (p) { applyPick(p); return true; }
  return false;
}
$('#pkGrid').innerHTML = PICKS.map((p, i) => `<button type="button" data-i="${i}" data-t="${p.t}"><img src="${p.img}" alt="" loading="lazy" width="720" height="480"><b>${p.name}</b><small>${TAGS[p.t].toUpperCase()}</small></button>`).join('');
const pkCount = PICKS.reduce((c, p) => (c[p.t] = (c[p.t] || 0) + 1, c), {});
$('#pkChips').innerHTML = `<button type="button" data-f="all" aria-pressed="true">All<b>${PICKS.length}</b></button>` +
  Object.entries(TAGS).map(([k, v]) => `<button type="button" data-f="${k}" aria-pressed="false">${v}<b>${pkCount[k]}</b></button>`).join('');
$('.pick-opt small').textContent = `${PICKS.length} more →`;
$('#pkChips').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  $$('#pkChips button').forEach(x => x.setAttribute('aria-pressed', x === b));
  $$('#pkGrid button').forEach(x => x.hidden = b.dataset.f !== 'all' && x.dataset.t !== b.dataset.f);
});
pickTile.addEventListener('click', e => { // the tile opens the picker instead of selecting itself
  e.preventDefault();
  $$('#pkGrid button').forEach(x => x.setAttribute('aria-current', PICKS[x.dataset.i].value === pickR.value && pickR.checked));
  picker.showModal();
});
$('#pkGrid').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  applyPick(PICKS[b.dataset.i]); picker.close();
  pickR.dispatchEvent(new Event('change', { bubbles: true })); // same auto-advance as the other looks
});
$('#pkX').addEventListener('click', () => picker.close());
picker.addEventListener('click', e => { if (e.target === picker) picker.close(); });
// style picked on styles.html / library.html arrives via sessionStorage
{
  const look = sessionStorage.getItem('fw-look'), ref = sessionStorage.getItem('fw-ref');
  if (look && setLook(look)) { $('#qRefWrap').hidden = look !== 'Own link'; if (ref) $('#qRef').value = ref; }
}
// "Make mine like this" + plan buttons prefill the quote
$$('[data-like]').forEach(b => b.addEventListener('click', () => {
  setLook(b.dataset.like);
  $('#quote').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
}));
// plan cards: 3D tilt that follows the mouse
if (fine && !reduce) $$('.pc').forEach(c => {
  c.addEventListener('pointermove', e => {
    const r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
    c.classList.add('tilting');
    c.style.setProperty('--ry', (x - .5) * 14 + 'deg'); c.style.setProperty('--rx', (.5 - y) * 12 + 'deg');
    c.style.setProperty('--gx', x * 100 + '%'); c.style.setProperty('--gy', y * 100 + '%');
  });
  c.addEventListener('pointerleave', () => { c.classList.remove('tilting'); c.style.setProperty('--rx', '0deg'); c.style.setProperty('--ry', '0deg'); });
});
// add-ons builder: plan + extra pages + features -> live estimate, carried into the quote
const aoBox = $('#addons');
let aoPages = 0;
function aoCalc() {
  const plan = $('[name=aoplan]:checked', aoBox), feats = [];
  let total = +plan.dataset.price + aoPages * 40;
  aoBox.dataset.plan = plan.value; // add-ons panel takes the plan's metal colour
  $$('.ao input[type=checkbox]', aoBox).forEach(c => {
    const inc = c.dataset.in.split(',').includes(plan.value);
    c.disabled = inc; if (inc) c.checked = false;
    c.nextElementSibling.lastElementChild.textContent = inc ? `Included in ${plan.value}` : `+S$${c.dataset.price}`;
    if (c.checked) { total += +c.dataset.price; feats.push(c.value); }
  });
  if (aoPages) feats.unshift(`${aoPages} extra page${aoPages > 1 ? 's' : ''}`);
  $('#aoPages').textContent = aoPages;
  $('#aoTotal').textContent = 'S$' + total;
  $('#aoSum').textContent = `${plan.value} plan` + (feats.length ? ' + ' + feats.join(', ') : '');
  qf.dataset.plan = plan.value; qf.dataset.addons = feats.join(', ') || '-'; qf.dataset.estimate = `from S$${total}`;
  showPlan();
}
// the chosen plan shows as a card at the top of the quote form
function showPlan() {
  const p = qf.dataset.plan; $('#qPlan').hidden = !p; if (!p) return;
  $('#qpDot').className = 'qp-dot m-' + p.toLowerCase().split(' ')[0]; // 'Portfolio Pro' -> m-portfolio
  $('#qpName').textContent = p + ' plan';
  $('#qpAdd').textContent = qf.dataset.addons && qf.dataset.addons !== '-' ? ' + ' + qf.dataset.addons : '';
  $('#qpEst').textContent = qf.dataset.estimate;
}
$('#qpX').addEventListener('click', () => { delete qf.dataset.plan; delete qf.dataset.addons; delete qf.dataset.estimate; showPlan(); });
aoBox.addEventListener('change', aoCalc);
$$('[data-step]', aoBox).forEach(b => b.addEventListener('click', () => { aoPages = Math.min(10, Math.max(0, aoPages + +b.dataset.step)); aoCalc(); }));
$$('[data-plan]').forEach(a => a.addEventListener('click', () => { const r = $(`[name=aoplan][value="${a.dataset.plan}"]`, aoBox); if (r) r.checked = true; aoCalc(); }));
// portfolio tiers skip the add-ons builder: plan + price go straight into the quote
function pfApply() { const a = this;
  qf.dataset.plan = a.dataset.pf; qf.dataset.addons = '-'; qf.dataset.estimate = a.dataset.est || `from S$${a.dataset.price}`;
  const t = $(`[name=type][value="${a.dataset.type ?? 'Portfolio / personal'}"]`, qf); if (t) { t.checked = true; syncDoes(); }
  if (a.dataset.does) { const c = $(`[name=does][value="${a.dataset.does}"]`, qf); if (c) c.checked = true; }
  showPlan();
}
$$('[data-pf]').forEach(a => a.addEventListener('click', pfApply));
aoCalc();
$('#aoGo').addEventListener('click', aoCalc);
delete qf.dataset.plan; delete qf.dataset.addons; delete qf.dataset.estimate; // only fill the quote once the visitor touches pricing
showPlan();
// plan picked on portfolios.html / automation.html
{ const pf = JSON.parse(sessionStorage.getItem('fw-pf') || 'null'); if (pf) { sessionStorage.removeItem('fw-pf'); const a = document.createElement('a'); Object.assign(a.dataset, pf); pfApply.call(a); } }
})();

// mailto does nothing on computers with no mail app: open Gmail compose there instead, and copy the address
const toast = msg => {
  let t = document.getElementById('toast');
  if (!t) { t = document.createElement('p'); t.id = 'toast'; t.setAttribute('role', 'status'); document.body.append(t); }
  t.textContent = msg; t.classList.add('on'); clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove('on'), 4000);
};
document.addEventListener('click', e => {
  const a = e.target.closest('a[href^="mailto:"]');
  if (!a || !matchMedia('(pointer:fine)').matches) return;
  e.preventDefault();
  const u = new URL(a.href), to = decodeURIComponent(u.pathname), q = u.searchParams;
  open(`https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(to)}&su=${encodeURIComponent(q.get('subject') || '')}&body=${encodeURIComponent(q.get('body') || '')}`, '_blank', 'noopener');
  navigator.clipboard?.writeText(to).catch(() => {});
  toast(`Opening Gmail. Address copied: ${to}`);
});


// quick travel: a panel that drops in from the right with every section and page
(() => {
  const qt = document.getElementById('qt'); if (!qt) return;
  const open = document.getElementById('qtOpen');
  open.addEventListener('click', () => { qt.showModal(); open.setAttribute('aria-expanded', 'true'); });
  qt.addEventListener('close', () => open.setAttribute('aria-expanded', 'false'));
  document.getElementById('qtClose').addEventListener('click', () => qt.close());
  qt.addEventListener('click', e => { if (e.target === qt || e.target.closest('a')) qt.close(); }); // backdrop or any link
})();

// arriving from another page with #quote etc.: jump there once layout has settled
if (location.hash.length > 1) addEventListener('load', () => { const t = document.getElementById(location.hash.slice(1)); let n = 0; const go = () => { if (!t || n++ > 20) return; const y = t.getBoundingClientRect().top; if (Math.abs(y) > 40) { scrollTo({ top: y + scrollY, behavior: 'instant' }); setTimeout(go, 120); } }; setTimeout(go, 60); });
