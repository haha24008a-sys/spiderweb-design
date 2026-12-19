// Automation section: pick a business type, the flow plays step by step and the phone shows what the customer gets.
(() => {
  const root = document.getElementById('auto');
  if (!root) return;
  const FLOWS = {
    salon: { who: 'Your salon', steps: [
      ['Books online', 'Picks a stylist, service and time on your site.', 'New booking: Cut + colour with Yvonne, Sat 2:00pm.'],
      ['Instant confirmation', 'A WhatsApp confirmation goes out by itself.', "You're booked ✓ Sat 2:00pm with Yvonne. See you then!"],
      ['Reminder, one tap', 'The day before, they confirm or move it.', 'See you tomorrow at 2:00pm.', ['Confirm', 'Reschedule']],
      ['Review request', 'After the visit, a polite ask for a Google review.', 'How was your colour today? A quick review helps us a lot ★★★★★'],
      ['Bring a friend', 'Happy clients bring friends, both get a discount.', 'Bring a friend next time and you both get 15% off.'],
      ['Membership card', 'Stamps and perks keep regulars coming back.', 'You have 4 of 5 stamps. One more for a free treatment.'],
      ['Win-back', 'Quiet clients get a nudge when they are due.', "It's been 6 weeks. Time for a touch-up?", ['Book now']],
    ]},
    food: { who: 'Your café', steps: [
      ['Orders on your site', 'Menu, cart and PayNow, no app fees.', 'Order #24: 2 iced lattes, 1 croissant. Paid by PayNow.'],
      ['Kitchen dashboard', 'The order pops up on your phone with a sound.', 'New order #24 · pickup 12:30pm · S$14.50'],
      ['Ready message', 'One tap tells the customer to come.', 'Your order #24 is ready for pickup ☕'],
      ['Customer saved', 'Name, number and favourites are kept for you.', 'Saved: Mei · usual: iced latte, less sweet.'],
      ['Loyalty card', 'Every order adds a stamp automatically.', 'Stamp 6 of 10. Your 10th drink is on us.'],
      ['Win-back after 7 days', 'Regulars who go quiet get a reason to return.', 'We miss you! 10% off your next order this week.', ['Order again']],
      ['24/7 answers', 'A chatbot answers questions while you sleep.', 'Q: Are you open on Sunday?  A: Yes, 9am to 6pm.'],
    ]},
    home: { who: 'Your aircon service', steps: [
      ['Quote request', 'The form sorts job type, address and photos.', 'New job: 3 aircon units, Tampines, photos attached.'],
      ['Instant reply', 'Every lead gets an answer in seconds.', "Thanks! We'll send your price within the hour."],
      ['Booking + reminder', 'Customers confirm or move the slot in one tap.', 'Technician arrives tomorrow at 10:00am.', ['Confirm', 'Reschedule']],
      ['Job report', 'Photos and a checklist go out after the job.', 'Job done ✓ 3 units cleaned. Report and photos attached.'],
      ['Auto invoice', 'A PayNow invoice is sent without paperwork.', 'Invoice #1042 · S$120 · Pay by PayNow.', ['Pay now']],
      ['Review request', 'Happy customers are asked for a review.', 'Thanks for choosing us! Mind leaving a quick review?'],
      ['Service reminder', 'Repeat jobs come back on their own.', "It's been 3 months since your service. Book the next one?", ['Book']],
    ]},
  };
  const list = root.querySelector('.au-steps'), phone = root.querySelector('.au-msgs'), who = root.querySelector('.au-who');
  const tabs = [...root.querySelectorAll('[role=tab]')];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let flow = 'salon', i = 0, timer = 0, auto = !reduce, seen = false;

  function render() {
    const f = FLOWS[flow];
    who.textContent = f.who;
    list.innerHTML = f.steps.map((s, k) => `<li><button type="button" data-k="${k}"><b>${String(k + 1).padStart(2, '0')}</b><span><strong>${s[0]}</strong><em>${s[1]}</em></span></button></li>`).join('');
    show(0);
  }
  function show(k) {
    i = k;
    const s = FLOWS[flow].steps[k];
    [...list.children].forEach((li, n) => { li.classList.toggle('on', n === k); li.classList.toggle('past', n < k); });
    const acts = s[3] ? `<span class="au-acts">${s[3].map(a => `<span>${a}</span>`).join('')}</span>` : '';
    phone.innerHTML = `<p class="au-b"><small>${String(k + 1).padStart(2, '0')} · ${s[0]}</small>${s[2]}${acts}</p>`;
  }
  function tick() { if (auto && seen) show((i + 1) % FLOWS[flow].steps.length); }
  tabs.forEach(t => t.addEventListener('click', () => {
    tabs.forEach(x => x.setAttribute('aria-selected', x === t));
    flow = t.dataset.flow; render();
  }));
  list.addEventListener('click', e => { const b = e.target.closest('button'); if (b) { auto = false; show(+b.dataset.k); } });
  new IntersectionObserver(es => { seen = es[0].isIntersecting; }, { threshold: 0.35 }).observe(root);
  render();
  timer = setInterval(tick, 2600);
  window.__auto = { FLOWS, get i() { return i; }, get flow() { return flow; } };
})();
