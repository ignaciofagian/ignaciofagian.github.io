// Private visit count (GoatCounter): no cookies, people only
(() => {
  const end = 'https://ifagian.goatcounter.com/count', key = 'skipgc', d = document;
  let skip = false, from = d.referrer;
  try {
    if (location.hash == '#skip-me') {
      localStorage.getItem(key) ? localStorage.removeItem(key) : localStorage.setItem(key, 't');
      alert(localStorage.getItem(key) ? 'Visits from this browser are not counted.' : 'Visits from this browser are counted again.');
    }
    skip = localStorage.getItem(key) == 't';
    // The language redirect hides the real referrer
    const kept = sessionStorage.getItem('from');
    if (kept !== null) { from = kept; sessionStorage.removeItem('from'); }
  } catch {}
  if (skip || location.hostname != 'ignaciofagian.github.io' || navigator.webdriver || /headless|bot|crawl|spider/i.test(navigator.userAgent)) return;

  const send = (p, t, e) => {
    const q = new URLSearchParams({ p, t, r: from, s: screen.width, b: 0, rnd: Math.random().toString(36).slice(2, 7) });
    if (e) q.set('e', 'true');
    try { navigator.sendBeacon(end + '?' + q); } catch {}
  };
  let human = false, seen = 0, done = false;
  const visit = () => { if (!done) { done = true; clearInterval(timer); send(location.pathname, d.title); } };
  const timer = setInterval(() => { if (!d.hidden) seen++; if (human && seen >= 5) visit(); }, 1000);
  for (const n of ['pointermove', 'pointerdown', 'touchstart', 'wheel', 'keydown'])
    addEventListener(n, e => { if (e.isTrusted) human = true; }, { passive: true, capture: true });

  const open = e => {
    if (!e.isTrusted || e.button > 1) return;
    const a = e.target.closest?.('a[href^="http"],#addr');
    if (!a) return;
    const u = a.id == 'addr' ? 'email' : a.host + a.pathname;
    visit();
    send('open ' + u, a.textContent.trim().slice(0, 80), true);
  };
  addEventListener('click', open, true);
  addEventListener('auxclick', open, true);
})();
