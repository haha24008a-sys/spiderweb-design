// scribble page transition on every page change: leaving covers the screen with a scribble,
// the next page starts covered and the scribble draws away (CSS in style.css, see .scrib)
(() => {
  const SCRIB = '<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path pathLength="1" d="M-15 8L115-2L-15 26L115 18L-15 46L115 38L-15 66L115 58L-15 86L115 78L-15 106L115 98"/></svg>';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const cover = cls => { const o = document.createElement('div'); o.className = 'scrib ' + cls; o.setAttribute('aria-hidden', 'true'); o.innerHTML = SCRIB; document.documentElement.append(o); };
  let came = false;
  try { came = sessionStorage.scrib === '1'; sessionStorage.removeItem('scrib'); } catch (e) {}
  if (came && !reduce) cover('arrive');

  document.addEventListener('click', e => {
    const a = e.target.closest('a[href]');
    if (!a || reduce || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button || a.target === '_blank' || a.hasAttribute('download')) return;
    const u = new URL(a.href, location.href);
    if (u.origin !== location.origin || u.pathname === location.pathname) return; // other sites, mailto, same-page jumps
    e.preventDefault();
    try { sessionStorage.scrib = '1'; } catch (err) {}
    cover('leave');
    setTimeout(() => { location.href = u.href; }, 620);
  });
  addEventListener('pageshow', e => { if (e.persisted) document.querySelectorAll('.scrib.leave').forEach(o => o.remove()); });
})();
