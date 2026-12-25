/* ---------- WAHLK: unsere Auswahl statt der Liste des Browsers ----------
   Jedes <select> der Seite bekommt einen Knopf und eine eigene Liste. Das <select> bleibt unsichtbar im Blatt und hält den Wert: Wer es zeichnet, liest oder setzt, ändert nichts.
   Tastatur: Enter, Leertaste oder Pfeil öffnet ; Pfeile, Pos1, Ende gehen durch die Liste ; Buchstaben springen ; Enter wählt ; Esc schließt nur die Liste. Ab 11 Einträgen steht oben eine Suche. */
const WAHLK = (() => {
  let L = null, SEL = null, KN = null, an = -1, tippt = '', uhr = 0, nr = 0, seite = null; const alle = document.getElementsByTagName('select'), VIEL = 10;
  const wort = s => { const o = s.options[s.selectedIndex]; return o ? o.textContent : ''; }, knopf = s => s.previousElementSibling && s.previousElementSibling.classList.contains('wknopf') ? s.previousElementSibling : null;
  /* „…, passt zum Blatt“ steht klein in einer eigenen Zeile (CSS-BUERO, 25.12.) */
  const setze = (e, t) => { const m = /^(.+), (passt zum Blatt)$/.exec(t); e.textContent = m ? m[1] : t; if (m) { const k = document.createElement('small'); k.textContent = m[2]; e.append(k); } };
  function schreib(s) { const b = knopf(s); if (!b) return; const t = wort(s), z = b.firstChild; if (z.dataset.w !== t) { z.dataset.w = t; setze(z, t); } b.classList.toggle('wkohne', !s.value); b.disabled = s.disabled; }
  function ruest(s) {
    const b = document.createElement('button'), n = 'wk' + ++nr, t = s.parentElement && s.parentElement.querySelector(':scope>span'); b.type = 'button'; b.className = 'wknopf'; b.id = s.id ? s.id + '-wk' : n; b.innerHTML = '<span></span>' + ico('next'); b.firstChild.id = n + 'w';
    if (t) { t.id = t.id || n + 't'; b.setAttribute('aria-labelledby', t.id + ' ' + n + 'w'); } b.setAttribute('aria-haspopup', 'listbox'); b.setAttribute('aria-expanded', 'false'); s.hidden = true; s.dataset.wk = 1; s.before(b); schreib(s);
  }
  const eintraege = () => [...L.querySelectorAll('[role=option]:not([hidden]):not([aria-disabled=true])')], feld = () => L.querySelector('input');
  function zeig(e, rolle) { L.querySelectorAll('.da').forEach(x => x.classList.remove('da')); an = e ? +e.dataset.i : -1; const w = feld() || L.querySelector('[role=listbox]'); if (!e) { w.removeAttribute('aria-activedescendant'); return; } e.classList.add('da'); w.setAttribute('aria-activedescendant', e.id); if (rolle !== false) e.scrollIntoView({ block: 'nearest' }); }
  function setz() { const r = KN.getBoundingClientRect(), u = innerHeight - r.bottom - 12, o = r.top - 12, hoch = seite == null ? (seite = u < Math.min(L.scrollHeight, 280) && o > u) : seite, w = Math.min(Math.max(r.width, 220), innerWidth - 24); L.style.width = w + 'px'; L.style.left = Math.max(12, Math.min(r.left, innerWidth - w - 12)) + 'px'; L.style.maxHeight = Math.min(380, hoch ? o : u) + 'px'; L.style.top = hoch ? 'auto' : r.bottom + 6 + 'px'; L.style.bottom = hoch ? innerHeight - r.top + 6 + 'px' : 'auto'; }
  function zu(fokus) { if (!L) return; const k = KN; L.remove(); L = SEL = KN = null; if (k.isConnected) { k.setAttribute('aria-expanded', 'false'); if (fokus) k.focus({ preventScroll: true }); } }
  function auf(s) {
    zu(); seite = null; SEL = s; KN = knopf(s); const viele = s.options.length > VIEL, id = KN.id; L = document.createElement('div'); L.className = 'wliste'; L.setAttribute('popover', 'manual');
    L.innerHTML = (viele ? `<input type="text" role="combobox" aria-expanded="true" aria-controls="${id}-l" aria-label="In der Liste suchen" placeholder="Suchen" autocomplete="off">` : '') + `<div role="listbox" id="${id}-l" tabindex="-1" aria-labelledby="${KN.getAttribute('aria-labelledby') || id}"></div><p hidden>Nichts gefunden.</p>`;
    const li = L.querySelector('[role=listbox]'); [...s.options].forEach((o, i) => { const e = document.createElement('div'); e.id = `${id}-${i}`; e.dataset.i = i; e.setAttribute('role', 'option'); e.setAttribute('aria-selected', String(i === s.selectedIndex)); if (o.disabled) e.setAttribute('aria-disabled', 'true'); const t = document.createElement('span'); setze(t, o.textContent.replace(/(\d) (?=\S)/g, '$1\u00a0')); e.append(t); if (i === s.selectedIndex) e.insertAdjacentHTML('beforeend', ico('check')); li.append(e); });
    (KN.closest('dialog') || document.body).append(L); if (L.showPopover) L.showPopover(); KN.setAttribute('aria-expanded', 'true'); setz(); zeig(li.children[s.selectedIndex]); const f = feld(); (f && !matchMedia('(pointer:coarse)').matches ? f : li).focus({ preventScroll: true });
    if (f) f.addEventListener('input', () => { const q = f.value.trim().toLowerCase(); let n = 0; [...li.children].forEach(e => { e.hidden = !!q && !e.textContent.replace(/\u00a0/g, ' ').toLowerCase().includes(q); if (!e.hidden) n++; }); L.querySelector('p').hidden = n > 0; zeig(eintraege()[0]); });
  }
  function nimm(i) { const s = SEL, id = KN.id, o = s.options[i]; if (!o || o.disabled) return; const neu = s.selectedIndex !== i; zu(true); if (!neu) return; s.selectedIndex = i; schreib(s); s.dispatchEvent(new Event('input', { bubbles: true })); s.dispatchEvent(new Event('change', { bubbles: true })); ruesten(); const k = document.getElementById(id); if (k && document.activeElement !== k) k.focus({ preventScroll: true }); }
  function ruesten() { for (const s of [...alle]) if (!knopf(s)) ruest(s); else schreib(s); /* Eine Rechnung ist fertig und das Blatt neu gezeichnet: Die offene Liste bleibt und gehört zum neuen Knopf, wenn er dieselbe Auswahl hat */
    if (L && !KN.isConnected) { const k = document.getElementById(KN.id), s = k && k.nextElementSibling; if (s && s.options.length === SEL.options.length && [...s.options].every((o, i) => o.value === SEL.options[i].value)) { KN = k; SEL = s; k.setAttribute('aria-expanded', 'true'); setz(); } else zu(); } }
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('.wknopf:not(.dknopf)'); if (b) { e.preventDefault(); e.stopPropagation(); if (L && KN === b) zu(true); else auf(b.nextElementSibling); return; } if (!L) return; const o = e.target.closest('.wliste [role=option]'); if (o) { e.preventDefault(); e.stopPropagation(); nimm(+o.dataset.i); } }, true);
  document.addEventListener('pointerdown', e => { if (L && !L.contains(e.target) && !KN.contains(e.target)) zu(); }, true);
  document.addEventListener('mousemove', e => { const o = L && e.target.closest && e.target.closest('.wliste [role=option]:not([aria-disabled=true])'); if (o && !o.classList.contains('da')) zeig(o, false); });
  document.addEventListener('keydown', e => {
    if (e.ctrlKey || e.metaKey || e.altKey) return; const halt = () => { e.preventDefault(); e.stopImmediatePropagation(); };
    if (!L) { const b = e.target.closest && e.target.closest('.wknopf:not(.dknopf)'); if (b && /^Arrow(Up|Down)$/.test(e.key)) { halt(); auf(b.nextElementSibling); } return; }
    if (e.key === 'Tab') { zu(true); return; } if (e.key === 'Escape') { halt(); zu(true); return; } const f = feld(), l = eintraege(), i = l.findIndex(x => +x.dataset.i === an);
    if (e.key === 'Enter' || (e.key === ' ' && document.activeElement !== f)) { halt(); if (an >= 0) nimm(an); return; }
    const z = { ArrowDown: Math.min(l.length - 1, i + 1), ArrowUp: Math.max(0, i - 1), PageDown: Math.min(l.length - 1, i + 8), PageUp: Math.max(0, i - 8), ...(document.activeElement === f ? {} : { Home: 0, End: l.length - 1 }) }[e.key]; if (z != null) { halt(); zeig(l[z]); return; }
    if (e.key.length === 1 && document.activeElement !== f) { halt(); clearTimeout(uhr); tippt += e.key.toLowerCase(); uhr = setTimeout(() => { tippt = ''; }, 700); const t = l.find(x => x.textContent.toLowerCase().startsWith(tippt)); if (t) zeig(t); } else e.stopImmediatePropagation();
  }, true);
  document.addEventListener('change', e => { if (e.target.tagName === 'SELECT') schreib(e.target); }, true);
  /* Rollt das Blatt, geht die Liste mit ; ist der Knopf nicht mehr im Bild, schließt sie */
  const mit = () => { if (!L) return; const r = KN.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) zu(); else setz(); }; addEventListener('resize', mit); document.addEventListener('scroll', e => { if (L && !L.contains(e.target)) mit(); }, true);
  new MutationObserver(() => { if (alle.length || L) ruesten(); }).observe(document.body, { childList: true, subtree: true }); ruesten();
  return { auf, zu };
})();
