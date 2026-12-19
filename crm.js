// Restaurant growth system demo: QR sign-up -> contact in the CRM -> SMS blast fills seats. All data is fake and stays in the page.
(() => {
  const $ = id => document.getElementById(id);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const esc = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const NAMES = ['Mei Lin', 'Arjun', 'Siti', 'Daniel', 'Hui Min', 'Farah', 'Marcus', 'Priya', 'Jun Wei', 'Aisyah', 'Ethan', 'Rachel'];
  const contacts = Array.from({ length: 46 }, (_, k) => ({
    name: NAMES[k % NAMES.length], phone: `${k % 2 ? 9 : 8}••• ••${String(10 + (k * 37) % 89)}`,
    joined: `${1 + (k * 7) % 28} Nov`, visits: 1 + (k * 5) % 6, source: `QR · Table ${1 + k % 12}`, bday: k % 9 === 0 ? 12 : 1 + k % 11,
  }));
  let today = 0, revenue = 0, freshIdx = -1;

  const CAMPS = {
    slow: { label: 'Slow Monday', aud: () => contacts.length, target: 19, text: 'Kampong Kitchen: today only, 4–7pm, buy one get one free on all mains. Show this text to your server. Reply STOP to opt out.' },
    bday: { label: 'Birthdays', aud: () => contacts.filter(c => c.bday === 12).length, target: 9, text: 'Happy birthday from Kampong Kitchen! Dessert is on us any day this month. Reply STOP to opt out.' },
    week: { label: 'Weekend special', aud: () => contacts.length, target: 16, text: 'This weekend only: family set for 4 at S$68. Book a table: kampong.sg/book. Reply STOP to opt out.' },
    event: { label: 'Christmas', aud: () => contacts.length, target: 21, text: 'Christmas Eve live band + festive set at Kampong Kitchen. 30 seats left: kampong.sg/xmas. Reply STOP to opt out.' },
  };
  let camp = 'slow';

  // ---------- dashboard ----------
  function kpis() {
    $('kC').textContent = contacts.length;
    $('kT').textContent = today;
    $('kB').textContent = contacts.filter(c => c.bday === 12).length;
    $('kR').textContent = 'S$' + revenue.toLocaleString();
    $('aud').textContent = CAMPS[camp].aud();
  }
  function rows() {
    $('rows').innerHTML = contacts.slice(0, 6).map((c, k) => `<tr class="${k === freshIdx ? 'new' : ''}"><td>${esc(c.name)}</td><td>${c.phone}</td><td class="hide">${c.joined}</td><td class="hide">${c.visits}</td><td><span class="tag">${c.source}</span></td></tr>`).join('');
  }
  $('chips').innerHTML = Object.entries(CAMPS).map(([k, c]) => `<button type="button" data-c="${k}" aria-pressed="${k === camp}">${c.label}</button>`).join('');
  function msg() { $('msg').innerHTML = `<small>SMS + email · to ${CAMPS[camp].aud()} guests</small>${CAMPS[camp].text}`; }
  $('chips').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b || sending) return;
    camp = b.dataset.c; [...$('chips').children].forEach(x => x.setAttribute('aria-pressed', x === b));
    msg(); kpis(); resetFloor();
  });

  // ---------- floor ----------
  const SEATS = 24, BASE = 4;
  $('floor').innerHTML = Array.from({ length: 6 }, () => `<div class="tb">${'<i></i>'.repeat(4)}</div>`).join('');
  const dots = [...$('floor').querySelectorAll('i')];
  const order = [0, 5, 10, 15, 2, 7, 12, 17, 20, 1, 6, 11, 16, 21, 3, 8, 13, 18, 22, 4, 9, 14, 19, 23]; // fill across tables, not table by table
  function fill(n) { dots.forEach((d, k) => d.classList.toggle('on', order.indexOf(k) < n)); $('seats').textContent = `${n} / ${SEATS}`; }
  function resetFloor() { fill(BASE); $('bar').style.width = '0'; $('sent').textContent = 'Not sent yet'; $('clock').textContent = 'Mon, 3:58pm'; }

  let sending = false;
  $('send').addEventListener('click', () => {
    if (sending) return; sending = true; $('send').disabled = true;
    resetFloor();
    const n = CAMPS[camp].aud(), target = CAMPS[camp].target;
    const step = (t0, dur, f, done) => { const go = now => { const p = reduce ? 1 : Math.min(1, (now - t0) / dur); f(p); p < 1 ? requestAnimationFrame(go) : done(); }; requestAnimationFrame(go); };
    step(performance.now(), 1800, p => { $('bar').style.width = p * 100 + '%'; $('sent').textContent = `Delivered ${Math.round(p * n)} of ${n}`; }, () => {
      $('clock').textContent = 'Mon, 4:00pm';
      let filled = BASE;
      step(performance.now(), 6000, p => {
        const now = Math.round(BASE + p * (target - BASE));
        if (now !== filled) { revenue += (now - filled) * 28; filled = now; fill(now); kpis(); }
        const mins = Math.round(p * 90); $('clock').textContent = `Mon, ${4 + Math.floor(mins / 60)}:${String(mins % 60).padStart(2, '0')}pm`;
      }, () => { $('sent').textContent = `Delivered to ${n} guests · ${target - BASE} extra seats filled`; sending = false; $('send').disabled = false; });
    });
  });

  // ---------- guest phone ----------
  const ph = $('ph');
  const QR = '<svg class="qr" viewBox="0 0 21 21" aria-hidden="true">' + (() => { let r = ''; for (let y = 0; y < 21; y++) for (let x = 0; x < 21; x++) { const eye = (x < 7 && y < 7) || (x > 13 && y < 7) || (x < 7 && y > 13); const on = eye ? (Math.max(Math.abs(x % 14 - 3), Math.abs(y % 14 - 3)) !== 2) && !(x % 14 > 6 || y % 14 > 6) : ((x * 7 + y * 13 + x * y) % 5 < 2); if (on) r += `<rect x="${x}" y="${y}" width="1" height="1"/>`; } return r; })() + '</svg>';
  function tent() {
    ph.innerHTML = `<div class="tent"><small>Table 6 · Kampong Kitchen</small><b>Sign up for a<br>FREE appetizer</b>${QR}<p style="color:#cfc8bb;margin:0">Scan with your camera</p></div><button class="btn solid" type="button" id="scan" style="margin-top:16px">Scan the QR (demo)</button>`;
    $('scan').onclick = form;
  }
  function form() {
    ph.innerHTML = `<h3>Free appetizer,<br>on the house.</h3><p>Join Kampong Kitchen's guest list and get a free appetizer today.</p>
      <form class="pf" id="pf" novalidate>
        <label for="gN">First name</label><input type="text" id="gN" autocomplete="given-name" maxlength="30" placeholder="Mei">
        <label for="gP">Mobile number</label><input type="tel" id="gP" inputmode="tel" maxlength="9" placeholder="9123 4567">
        <label for="gE">Email (optional)</label><input type="text" id="gE" inputmode="email" maxlength="60" placeholder="mei@email.com">
        <label for="gB">Birthday month</label><select id="gB">${['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'].map((m, k) => `<option value="${k + 1}"${k === 11 ? ' selected' : ''}>${m}</option>`).join('')}</select>
        <label class="ck"><input type="checkbox" id="gC"> Send me offers by SMS and email. Reply STOP any time.</label>
        <p class="err" id="gErr" role="alert"></p>
        <button class="btn solid" type="submit">Claim my appetizer</button>
      </form>`;
    $('gN').focus({ preventScroll: true });
    $('pf').onsubmit = e => {
      e.preventDefault();
      const name = $('gN').value.trim(), phone = $('gP').value.replace(/\s/g, '');
      if (!name) return void ($('gErr').textContent = 'Please add your first name.');
      if (!/^[89]\d{7}$/.test(phone)) return void ($('gErr').textContent = 'Enter an 8-digit Singapore mobile number.');
      if (!$('gC').checked) return void ($('gErr').textContent = 'Tick the box so we can send your appetizer code.');
      contacts.unshift({ name, phone: `${phone[0]}••• ••${phone.slice(-2)}`, joined: 'Just now', visits: 1, source: 'QR · Table 6', bday: +$('gB').value });
      today++; freshIdx = 0; rows(); kpis(); msg(); freshIdx = -1;
      sms(name, $('gE').value.trim());
    };
  }
  function sms(name, email) {
    const code = 'APP-' + (1000 + Math.floor(Math.random() * 9000));
    ph.innerHTML = `<h3>You're in, ${esc(name)}!</h3><p>Check your messages.</p><div class="sms"><small>SMS · just now</small><p>Hi ${esc(name)}, welcome to Kampong Kitchen! Show code <b>${code}</b> to your server for a free appetizer today. Reply STOP to opt out.</p>${email ? `<small>Email · just now</small><p>Your free appetizer code: <b>${code}</b>. See you at the table!</p>` : ''}</div><button class="btn ghost" type="button" id="next" style="margin-top:16px;color:#1b1b1b;box-shadow:inset 0 0 0 1px #cfc8bb">Next guest scans →</button>`;
    $('next').onclick = tent;
  }

  tent(); rows(); msg(); kpis(); resetFloor();
  window.__crm = { contacts, get revenue() { return revenue; } };
})();
