const CFG = window.FW || {};
const $ = s => document.querySelector(s);
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
const money = n => 'S$' + Number(n).toLocaleString('en-SG', { minimumFractionDigits: 0, maximumFractionDigits: 2 });
const date = d => new Date(d).toLocaleDateString('en-SG', { day: 'numeric', month: 'short' });

// Demo mode (no Supabase configured yet): a sample project so the page can be shown to clients.
const SAMPLE = {
  project: { id: 'demo', name: 'Mei’s Bakes website', stage: 1, progress: 45, next_step: 'Send 5–8 photos of your bakes and your logo on WhatsApp. I’ll drop them into the demo within a day.', preview_url: 'https://haha24008a-sys.github.io/jiali-demo/', live_url: null, updated_at: new Date().toISOString() },
  invoices: [{ label: 'Deposit (50%)', amount: 100, status: 'paid', due_date: null }, { label: 'Balance at launch', amount: 100, status: 'due', due_date: null }],
  requests: JSON.parse(localStorage.getItem('fw-demo-reqs') || '[]')
};

let sb = null, project = null;
if (CFG.supabaseUrl) {
  const { createClient } = await import('https://esm.sh/@supabase/supabase-js@2');
  sb = createClient(CFG.supabaseUrl, CFG.supabaseAnon);
}

async function boot() {
  if (!sb) return render(SAMPLE, true);
  const { data: { session } } = await sb.auth.getSession();
  const hashErr = new URLSearchParams(location.hash.slice(1)).get('error_description');
  if (location.hash) history.replaceState(null, '', location.pathname); // drop tokens/errors from the address bar
  if (!session) {
    $('#signin').hidden = false;
    // a used or expired email link lands here with an error instead of a session
    if (hashErr) $('#mailErr').textContent = 'That sign-in link has expired or was already used. Send a new one below.';
    return;
  }
  $('#who').textContent = session.user.email; $('#out').hidden = false;
  const { data: ps, error } = await sb.from('projects').select('*').order('updated_at', { ascending: false }).limit(1);
  if (error || !ps?.length) {
    $('#dash').hidden = false; $('#pName').textContent = 'No project yet';
    $('#next').textContent = 'Your project will show here once Haziq sets it up. Questions? WhatsApp +65 8731 1188.';
    return;
  }
  const p = ps[0];
  const [{ data: invoices }, { data: requests }] = await Promise.all([
    sb.from('invoices').select('*').eq('project_id', p.id).order('created_at'),
    sb.from('requests').select('*').eq('project_id', p.id).order('created_at', { ascending: false })
  ]);
  render({ project: p, invoices: invoices || [], requests: requests || [] }, false);
}

function render({ project: p, invoices, requests }, demo) {
  project = p;
  $('#dash').hidden = false; $('#demoTag').hidden = !demo;
  $('#pName').textContent = p.name;
  $$('#stages div').forEach((d, i) => d.className = i < p.stage ? 'done' : i === p.stage ? 'now' : '');
  requestAnimationFrame(() => $('#bar').style.width = p.progress + '%');
  $('#pct').textContent = p.progress + '%'; $('#upd').textContent = date(p.updated_at);
  $('#next').textContent = p.next_step || 'Nothing needed from you right now.';
  const links = $('#links'); links.replaceChildren();
  for (const [url, label, cls] of [[p.preview_url, 'Open your demo ↗', 'btn solid'], [p.live_url, 'Open live site ↗', 'btn ghost']]) {
    if (!url || !/^https:\/\//.test(url)) continue;
    const a = el('a', cls, label); a.href = url; a.target = '_blank'; a.rel = 'noopener'; links.append(a);
  }
  const inv = $('#inv'); inv.replaceChildren();
  if (!invoices.length) inv.append(el('p', 'muted', 'No invoices yet.'));
  invoices.forEach(i => {
    const r = el('div', 'row'), right = el('span');
    right.append(el('b', null, money(i.amount) + '  '), el('span', 'tag ' + (i.status === 'paid' ? 'paid' : 'due'), i.status === 'paid' ? 'PAID' : 'DUE'));
    r.append(el('span', null, i.label), right); inv.append(r);
  });
  drawReqs(requests);
}
function drawReqs(list) {
  const box = $('#reqs'); box.replaceChildren();
  list.forEach(r => { const row = el('div', 'row'); row.append(el('span', null, r.body), el('span', 'muted', date(r.created_at))); box.append(row); });
}
const $$ = s => [...document.querySelectorAll(s)];

$('#mailForm').addEventListener('submit', async e => {
  e.preventDefault();
  const mail = $('#mail').value.trim(), err = $('#mailErr');
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(mail)) { err.textContent = 'Enter a valid email'; return; }
  err.textContent = '';
  const { error } = await sb.auth.signInWithOtp({ email: mail, options: { shouldCreateUser: true, emailRedirectTo: location.origin + location.pathname } });
  if (error) console.error('sign-in link', error.status, error.code, error.message);
  err.textContent = !error ? 'Check your inbox for the sign-in link.'
    : error.status === 429 ? 'Too many sign-in emails just now. Wait a minute, then try again.'
    : `Couldn’t send the link: ${error.message}`;
});
$('#mail').addEventListener('input', () => $('#mailErr').textContent = '');
$('#out').addEventListener('click', async () => { await sb?.auth.signOut(); location.reload(); });

$('#reqForm').addEventListener('submit', async e => {
  e.preventDefault();
  const body = $('#req').value.trim(), err = $('#reqErr');
  if (body.length < 2) { err.textContent = 'Write what you’d like changed'; return; }
  err.textContent = '';
  if (!sb) {
    SAMPLE.requests.unshift({ body, created_at: new Date().toISOString() });
    localStorage.setItem('fw-demo-reqs', JSON.stringify(SAMPLE.requests.slice(0, 20)));
    drawReqs(SAMPLE.requests);
  } else {
    const { error } = await sb.from('requests').insert({ project_id: project.id, body });
    if (error) { err.textContent = 'Couldn’t send. Try again, or WhatsApp +65 8731 1188.'; return; }
    const { data } = await sb.from('requests').select('*').eq('project_id', project.id).order('created_at', { ascending: false });
    drawReqs(data || []);
  }
  $('#req').value = ''; err.textContent = 'Sent. I’ll reply on WhatsApp.';
});
$('#req').addEventListener('input', () => $('#reqErr').textContent = '');
boot();
