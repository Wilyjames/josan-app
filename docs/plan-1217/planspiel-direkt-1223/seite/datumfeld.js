/* ---------- DATUMF: unser Kalender statt dem des Browsers ----------
   Jedes <input type="date"> der Seite bekommt einen Knopf mit dem Datum in Worten und denselben Monat wie im Verlauf (Aussehen: stil-w9-tage.css, stil-zzb-wahl.css).
   Das Feld bleibt unsichtbar im Blatt und hält den Wert: Wer es zeichnet, liest oder setzt, ändert nichts. min und max gelten.
   Tastatur: Enter, Leertaste oder Pfeil runter öffnet ; Pfeile gehen Tag und Woche, Bild auf und ab einen Monat ; Enter wählt ; Esc schließt nur den Kalender. */
const DATUMF = (() => {
  let L = null, F = null, KN = null, m = '', tag = '', nr = 0; const K = TAGWAHL, isoOk = t => /^\d{4}-\d\d-\d\d$/.test(t || ''), felder = () => document.querySelectorAll('input[type=date]');
  const knopf = f => (f.previousElementSibling && f.previousElementSibling.classList.contains('dknopf') ? f.previousElementSibling : null), geht = t => (!F.min || t >= F.min) && (!F.max || t <= F.max), wtag = t => (new Date(t + 'T12:00:00Z').getUTCDay() + 6) % 7;
  function schreib(f) { const b = knopf(f); if (!b) return; const t = isoOk(f.value) ? K.WT[wtag(f.value)] + ' ' + K.de(f.value) : 'Tag wählen'; if (b.firstChild.textContent !== t) b.firstChild.textContent = t; b.classList.toggle('wkohne', !f.value); b.disabled = f.disabled; }
  function ruest(f) {
    const b = document.createElement('button'), n = 'dk' + ++nr, t = f.parentElement && f.parentElement.querySelector(':scope>span'); b.type = 'button'; b.className = 'wknopf dknopf'; b.id = f.id ? f.id + '-dk' : n; b.innerHTML = '<span></span>' + ico('cal'); b.firstChild.id = n + 'w';
    if (t) { t.id = t.id || n + 't'; b.setAttribute('aria-labelledby', t.id + ' ' + n + 'w'); } b.setAttribute('aria-haspopup', 'dialog'); b.setAttribute('aria-expanded', 'false'); f.hidden = true; f.before(b); schreib(f);
  }
  function setz() { const r = KN.getBoundingClientRect(), w = Math.min(320, innerWidth - 24), h = L.offsetHeight, u = innerHeight - r.bottom - 12, hoch = u < h && r.top - 12 > u; L.style.width = w + 'px'; L.style.left = Math.max(12, Math.min(r.left, innerWidth - w - 12)) + 'px'; L.style.top = Math.max(12, Math.min(innerHeight - h - 12, hoch ? r.top - h - 6 : r.bottom + 6)) + 'px'; }
  function mal(fokus) {
    const [j, k] = m.split('-').map(Number), n = new Date(Date.UTC(j, k, 0)).getUTCDate(), leer = wtag(m + '-01'), H = K.heute(), erst = m + '-01', letzt = m + '-' + n, z = [];
    for (let i = -leer; i < n; i += 7) { const T = Array.from({ length: 7 }, (_, q) => (i + q >= 0 && i + q < n ? m + '-' + String(i + q + 1).padStart(2, '0') : '')); z.push(`<small class="kw" title="Kalenderwoche ${K.kwVon(T.find(Boolean))}">${K.kwVon(T.find(Boolean))}</small>` + T.map(t => { if (!t) return '<span></span>'; const fe = K.fest(t), kl = `${t === H ? 'heute ' : ''}${wtag(t) > 4 ? 'we ' : ''}${fe ? 'fest' : ''}`; return `<button type="button" class="s0 ${kl}${t === F.value ? ' an' : ''}" data-d="${t}" tabindex="${t === tag ? 0 : -1}"${geht(t) ? '' : ' disabled'} aria-label="${K.voll(t)}${fe ? ', ' + fe : ''}"${t === F.value ? ' aria-current="date"' : ''}${fe ? ` title="${fe}"` : ''}>${+t.slice(8)}</button>`; }).join('')); }
    const pf = (d, t, zu, l) => `<button type="button" class="vtp${l}" data-m="${d}" title="${t}" aria-label="${t}"${zu ? ' disabled' : ''}>${ico('next')}</button>`;
    L.innerHTML = `<div class="vkal"><div class="vkk"><b aria-live="polite">${K.MONAT[k - 1]} <span>${j}</span></b>${pf(-1, 'Monat davor', !!F.min && erst <= F.min, ' l')}${pf(1, 'Monat danach', !!F.max && letzt >= F.max, '')}</div><div class="vkg"><small class="kw" title="Kalenderwoche">KW</small>${K.WT.map(t => `<small aria-hidden="true">${t}</small>`).join('')}${z.join('')}</div></div>`; setz();
    if (fokus) { const e = L.querySelector(`[data-d="${tag}"]:not(:disabled)`) || L.querySelector('.vkg button:not(:disabled)'); if (e) { e.tabIndex = 0; e.focus({ preventScroll: true }); } }
  }
  function zu(fokus) { if (!L) return; const k = KN; L.remove(); L = F = KN = null; if (k.isConnected) { k.setAttribute('aria-expanded', 'false'); if (fokus) k.focus({ preventScroll: true }); } }
  function auf(f) { zu(); F = f; KN = knopf(f); const H = K.heute(); tag = isoOk(f.value) ? f.value : H; if (f.min && tag < f.min) tag = f.min; if (f.max && tag > f.max) tag = f.max; m = tag.slice(0, 7); L = document.createElement('div'); L.className = 'wliste dliste vtag'; L.setAttribute('popover', 'manual'); L.setAttribute('role', 'dialog'); L.setAttribute('aria-label', 'Tag wählen'); (KN.closest('dialog') || document.body).append(L); if (L.showPopover) L.showPopover(); KN.setAttribute('aria-expanded', 'true'); mal(true); }
  function nimm(t) { const f = F, id = KN.id; if (!geht(t)) return; const neu = f.value !== t; zu(true); if (!neu) return; f.value = t; schreib(f); f.dispatchEvent(new Event('input', { bubbles: true })); f.dispatchEvent(new Event('change', { bubbles: true })); ruesten(); const k = document.getElementById(id); if (k && document.activeElement !== k) k.focus({ preventScroll: true }); }
  const blaettern = n => { const x = K.plusM(m, n); m = x; const t = x + tag.slice(7), l = x + '-' + new Date(Date.UTC(+x.slice(0, 4), +x.slice(5), 0)).getUTCDate(); tag = t > l ? l : t; if (F.min && tag < F.min) tag = F.min; if (F.max && tag > F.max) tag = F.max; };
  /* Das Blatt wurde neu gezeichnet: Der offene Kalender gehört zum neuen Knopf desselben Felds */
  function ruesten() { for (const f of felder()) if (!knopf(f)) ruest(f); else schreib(f); if (L && !KN.isConnected) { const k = document.getElementById(KN.id); if (k && k.nextElementSibling && k.nextElementSibling.type === 'date') { KN = k; F = k.nextElementSibling; k.setAttribute('aria-expanded', 'true'); setz(); } else zu(); } }
  document.addEventListener('click', e => { const q = s => e.target.closest && e.target.closest(s), b = q('.dknopf'); if (b) { e.preventDefault(); e.stopImmediatePropagation(); if (L && KN === b) zu(true); else auf(b.nextElementSibling); return; } if (!L || !L.contains(e.target)) return; e.preventDefault(); e.stopPropagation(); const d = q('[data-d]'), p = q('[data-m]'); if (d) nimm(d.dataset.d); else if (p) { const n = +p.dataset.m; blaettern(n); mal(); const x = L.querySelector(`[data-m="${n}"]:not(:disabled)`); if (x) x.focus({ preventScroll: true }); } }, true);
  document.addEventListener('pointerdown', e => { if (L && !L.contains(e.target) && !KN.contains(e.target)) zu(); }, true);
  document.addEventListener('keydown', e => {
    if (e.ctrlKey || e.metaKey || e.altKey) return; const halt = () => { e.preventDefault(); e.stopImmediatePropagation(); };
    if (!L) { const b = e.target.closest && e.target.closest('.dknopf'); if (b && /^Arrow(Up|Down)$/.test(e.key)) { halt(); auf(b.nextElementSibling); } return; }
    if (e.key === 'Escape') { halt(); return zu(true); } if (e.key === 'Tab') { zu(true); return; } const d = document.activeElement && document.activeElement.dataset && document.activeElement.dataset.d; if (!d) { e.stopImmediatePropagation(); return; }
    if (e.key === 'Enter' || e.key === ' ') { halt(); return nimm(d); } const s = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[e.key]; tag = d;
    if (s) { halt(); const t = plusT(d, s); if (geht(t)) { tag = t; m = t.slice(0, 7); mal(true); } } else if (/^Page(Up|Down)$/.test(e.key)) { halt(); blaettern(e.key === 'PageUp' ? -1 : 1); mal(true); }
  }, true);
  document.addEventListener('change', e => { if (e.target.type === 'date') schreib(e.target); }, true);
  const mit = () => { if (!L) return; const r = KN.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) zu(); else setz(); }; addEventListener('resize', mit); document.addEventListener('scroll', e => { if (L && !L.contains(e.target)) mit(); }, true);
  new MutationObserver(() => ruesten()).observe(document.body, { childList: true, subtree: true }); ruesten();
  return { auf, zu };
})();
