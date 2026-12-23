/* ---------- Das Telefon drehen ----------
   Quer bricht der Text der Tafel anders um: Dieselbe Rollhöhe zeigt dann eine andere Stelle. Darum merkt sich die Tafel ihre oberste lesbare Zeile, sobald der Finger ruht,
   und stellt sie nach dem Drehen wieder an denselben Platz. Ansicht, Gegenstand und Fenster bleiben ohnehin (S). Die Reiterzeile klebt oben und ist keine Stelle im Text. Eine Tastatur, die aufgeht, ändert nur die Höhe und zählt nicht. */
{
  const s = $('seite'), KLEIN = matchMedia('(max-width:950px),(pointer:coarse)'); let halt = null, uhr = 0, breit = innerWidth, sperre = 0;
  const oben = () => { const r = s.getBoundingClientRect(); for (const e of s.querySelectorAll('#tafelR :is(p,li,dt,dd,button,h2,h3,b)')) { const q = e.getBoundingClientRect(); if (q.width && q.height && q.top >= r.top + 24 && !e.closest('.uebnav')) return { e, y: q.top - r.top, k: e.tagName, t: e.textContent }; } return null; };
  /* Ist die Tafel inzwischen neu gezeichnet, zählt dieselbe Zeile mit demselben Text */
  const da = () => (halt.e.isConnected ? halt.e : (halt.e = [...s.querySelectorAll('#tafelR ' + halt.k)].find(e => e.textContent === halt.t) || halt.e));
  s.addEventListener('scroll', () => { if (!KLEIN.matches || performance.now() < sperre) return; clearTimeout(uhr); uhr = setTimeout(() => { halt = s.scrollTop > 40 ? oben() : null; }, 140); }, { passive: true });
  addEventListener('resize', () => {
    if (innerWidth === breit) return; breit = innerWidth; clearTimeout(uhr); if (!halt) return; sperre = performance.now() + 900;
    const zurueck = () => { const e = halt && da(); if (e && e.isConnected && e.offsetParent) s.scrollTop += e.getBoundingClientRect().top - s.getBoundingClientRect().top - halt.y; };
    requestAnimationFrame(() => { zurueck(); setTimeout(zurueck, 350); });   /* das Blatt gleitet noch in seine Höhe: danach einmal genau */
  });
}
