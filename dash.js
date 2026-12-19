// Owner dashboard demo for the automation section: orders, reservations + table map, mass message, features. Sample data only, nothing is sent.
(() => {
  const box = document.getElementById('od'); if (!box) return;
  const $ = s => box.querySelector(s), P = $('#odP');
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  const FLOW = ['New', 'Preparing', 'Ready', 'Served'];
  const orders = [
    { id: 1042, where: 'Table 4', items: '2× Nasi lemak, 1× Teh tarik', amt: 24.6, s: 0 },
    { id: 1041, where: 'Pickup · Mei', items: '1× Chicken rice set, 1× Iced milo', amt: 11.9, s: 1 },
    { id: 1040, where: 'Table 9', items: '3× Mee goreng, 3× Lime juice', amt: 32.7, s: 1 },
    { id: 1039, where: 'Pickup · Arjun', items: '2× Roti prata set', amt: 13.4, s: 2 },
    { id: 1038, where: 'Table 2', items: '1× Laksa, 1× Kopi', amt: 10.2, s: 3 },
  ];
  const TABLES = [2, 2, 4, 4, 2, 6, 4, 2, 4, 4, 2, 6]; // seats per table, T1..T12
  const bookings = [
    { t: '6:30pm', name: 'Tan family', pax: 5, table: 6, s: 'Seated' },
    { t: '6:45pm', name: 'Siti', pax: 2, table: 1, s: 'Seated' },
    { t: '7:00pm', name: 'Daniel', pax: 4, table: 3, s: 'Seated' },
    { t: '7:15pm', name: 'Hui Min', pax: 2, table: 8, s: 'Arriving' },
    { t: '7:30pm', name: 'Farah', pax: 4, table: 10, s: 'Confirmed' },
    { t: '8:00pm', name: 'Marcus', pax: 6, table: 12, s: 'Confirmed' },
  ];
  const walkIns = [4, 9, 2]; // tables with walk-in guests seated
  let pick = 3;

  const AUD = { all: ['All guests', 312], reg: ['Regulars (3+ visits)', 118], bday: ['December birthdays', 24], lapsed: ['Not back in 30 days', 87] };
  const DEALS = {
    bogo: 'Kampong Kitchen: Monday only, 3–6pm, buy one get one free on all mains. Show this text to your server.',
    dessert: 'A treat on us: free chendol with any main this week. Show this text when you order.',
    xmas: 'Christmas set for 4 at S$68, 24–26 Dec. Book your table: kampongkitchen.sg/book',
  };
  let aud = 'all', dealText = DEALS.bogo, sending = false;
  const past = [['Free dessert week', 'Regulars', 118, 41], ['1-for-1 Monday', 'All guests', 296, 63], ['Birthday treat', 'Nov birthdays', 21, 14]];

  const ADDONS = ['Online orders + PayNow', 'Online booking', 'Membership or points card', 'AI concierge chatbot', 'Second language'];
  const builderBox = v => document.querySelector(`#addons input[type=checkbox][value="${v}"]`);

  function kpis() {
    $('#odSeat').textContent = `${bookings.filter(b => b.s === 'Seated').length + walkIns.length} / ${TABLES.length}`;
    $('#odRev').textContent = 'S$' + (1412 + orders.filter(o => o.s === 3).reduce((a, o) => a + o.amt, 0)).toFixed(0);
    $('#odOpen').textContent = orders.filter(o => o.s < 3).length;
  }

  const panels = {
    orders() {
      P.innerHTML = `<p class="od-note">Orders from tables and your website land here. Moving one to Ready texts pickup customers on its own.</p><ul class="od-list">${orders.map((o, k) => `<li>
        <span class="od-id">#${o.id}</span><span class="od-main"><b>${o.where}</b><em>${o.items}</em></span><span class="od-amt">S$${o.amt.toFixed(2)}</span>
        <span class="od-st s${o.s}">${FLOW[o.s]}</span>${o.s < 3 ? `<button type="button" class="od-go" data-k="${k}">${FLOW[o.s + 1]} →</button>` : '<span class="od-go off">Done</span>'}</li>`).join('')}</ul><p class="od-toast" id="odToast" aria-live="polite"></p>`;
    },
    tables() {
      const tb = TABLES.map((n, k) => {
        const t = k + 1, b = bookings.find(x => x.table === t);
        const st = walkIns.includes(t) || b?.s === 'Seated' ? 'seated' : b ? 'booked' : 'free';
        return `<button type="button" class="od-t ${st}${b && bookings.indexOf(b) === pick ? ' pick' : ''}" data-t="${t}" style="--n:${n}" aria-label="Table ${t}, ${n} seats, ${st}"><b>T${t}</b><small>${n} seats</small></button>`;
      }).join('');
      const b = bookings[pick];
      P.innerHTML = `<div class="od-res"><ul class="od-list od-bk">${bookings.map((x, k) => `<li class="${k === pick ? 'on' : ''}"><button type="button" data-b="${k}"><span class="od-id">${x.t}</span><span class="od-main"><b>${esc(x.name)}</b><em>${x.pax} pax · Table ${x.table}</em></span><span class="od-st ${x.s === 'Seated' ? 's3' : x.s === 'Arriving' ? 's2' : 's0'}">${x.s}</span></button></li>`).join('')}</ul>
        <div><div class="od-floor">${tb}</div><div class="od-key"><span><i class="seated"></i>Seated</span><span><i class="booked"></i>Booked</span><span><i></i>Free</span></div>
        <p class="od-sel"><b>${esc(b.name)}</b> · ${b.pax} pax at Table ${b.table} · ${b.t}${b.s !== 'Seated' ? ` <button type="button" class="od-go" id="odSeatBtn">Seat now →</button>` : ''}</p></div></div>`;
    },
    message() {
      P.innerHTML = `<div class="od-msg"><div>
        <p class="od-lab">Send to</p><div class="od-chips" data-g="aud">${Object.entries(AUD).map(([k, [l, n]]) => `<button type="button" data-v="${k}" aria-pressed="${k === aud}">${l} <small>${n}</small></button>`).join('')}</div>
        <p class="od-lab">Deal</p><div class="od-chips" data-g="deal"><button type="button" data-v="bogo">1-for-1 Monday</button><button type="button" data-v="dessert">Free dessert</button><button type="button" data-v="xmas">Christmas set</button></div>
        <label class="od-lab" for="odText">Message</label><textarea id="odText" rows="3" maxlength="300"></textarea>
        <div class="od-send"><button type="button" class="btn solid" id="odSend"><span>Send to ${AUD[aud][1]} guests</span></button><small id="odSent">SMS + email · "Reply STOP to opt out" is added</small></div>
        <div class="od-bar"><i id="odBar"></i></div></div>
        <div><p class="od-lab">Past deals</p><ul class="od-list od-past">${past.map(([n, a, s, r]) => `<li><span class="od-main"><b>${esc(n)}</b><em>${esc(a)} · sent to ${s}</em></span><span class="od-amt">${r} redeemed</span></li>`).join('')}</ul></div></div>`;
      $('#odText').value = dealText;
      $('#odText').addEventListener('input', e => dealText = e.target.value);
    },
    features() {
      P.innerHTML = `<div class="od-feat"><div><p class="od-lab">In this dashboard</p><ul class="od-inc">
          <li>Live orders from tables and your website</li><li>Reservations with a table map</li><li>Guest list that grows from QR sign-ups</li><li>Mass texts and emails for new deals</li><li>Daily sales and busiest hours</li></ul>
          <p class="od-fine">Owner dashboard is included in Gold and Platinum, or +S$100 on other plans. Guest list and deals are part of the <a href="crm.html">restaurant growth system</a>.</p></div>
        <div><p class="od-lab">Add more</p><div class="od-ao">${ADDONS.map(v => { const c = builderBox(v), pr = c ? '+S$' + c.dataset.price : ''; return `<label><input type="checkbox" value="${v}"${c?.checked ? ' checked' : ''}><span><b>${v}</b><i>${pr}</i></span></label>`; }).join('')}</div>
          <a class="btn ghost" href="#addons" id="odAo">See my estimate <span class="arr">↓</span></a></div></div>`;
    },
  };

  let tab = 'orders';
  function show(t) {
    tab = t; box.querySelectorAll('.od-tabs [role=tab]').forEach(b => b.setAttribute('aria-selected', b.dataset.t === t));
    panels[t](); kpis();
  }
  box.querySelector('.od-tabs').addEventListener('click', e => { const b = e.target.closest('[data-t]'); if (b) show(b.dataset.t); });

  P.addEventListener('click', e => {
    const go = e.target.closest('.od-go[data-k]');
    if (go) { const o = orders[+go.dataset.k]; o.s++; show('orders'); if (o.s === 2 && o.where.startsWith('Pickup')) $('#odToast').textContent = `Sent to ${o.where.split('· ')[1]}: "Your order #${o.id} is ready for pickup."`; return; }
    const bk = e.target.closest('[data-b]'); if (bk) { pick = +bk.dataset.b; show('tables'); return; }
    const tb = e.target.closest('.od-t'); if (tb) { const k = bookings.findIndex(b => b.table === +tb.dataset.t); if (k >= 0) { pick = k; show('tables'); } return; }
    if (e.target.closest('#odSeatBtn')) { bookings[pick].s = 'Seated'; show('tables'); return; }
    const chip = e.target.closest('.od-chips button');
    if (chip && !sending) {
      if (chip.parentNode.dataset.g === 'aud') aud = chip.dataset.v; else dealText = DEALS[chip.dataset.v];
      show('message'); return;
    }
    if (e.target.closest('#odSend') && !sending && dealText.trim()) {
      sending = true; const n = AUD[aud][1], t0 = performance.now(), btn = $('#odSend'); btn.disabled = true;
      const step = now => { const p = Math.min(1, (now - t0) / 1600); $('#odBar').style.width = p * 100 + '%'; $('#odSent').textContent = `Delivering… ${Math.round(p * n)} of ${n}`;
        if (p < 1) return requestAnimationFrame(step);
        past.unshift([dealText.slice(0, 28) + (dealText.length > 28 ? '…' : ''), AUD[aud][0], n, 0]); sending = false;
        show('message'); $('#odSent').textContent = `Delivered to ${n} guests. Redemptions show up here as guests use the deal.`; };
      requestAnimationFrame(step); return;
    }
    if (e.target.closest('#odAo')) { const d = document.querySelector('.ao-wrap'); if (d) d.open = true; }
  });
  P.addEventListener('change', e => { // add-on ticks here tick the same box in the pricing builder
    const c = e.target.closest('.od-ao input'); if (!c) return;
    const b = builderBox(c.value); if (b) { b.checked = c.checked; b.dispatchEvent(new Event('change', { bubbles: true })); }
  });

  show('orders');
})();
