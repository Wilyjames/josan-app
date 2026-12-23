/* ---------- Leiste links: das Menü der App ----------
   Liegt die Seite in der App, liest sie deren Menü (gleiche Adresse, nur ansehen): dieselben Einträge, dieselben Namen, dieselbe Reihenfolge,
   und nur, was dein Profil dort hat. Ohne die App gilt die Tafel M (aus src/modules/gemeinsam/zentralen.js und src/lib/navOrdnungPremium1214.js; Probe 29 vergleicht).
   Ein Klick öffnet den Bildschirm: Die Seite nennt der App den Ort (GESTEN.hin, wie bei den Handgriffen), die App prüft das Recht. „Zurück“ im Browser führt wieder hierher.
   Die Antwort kommt sofort: Erst leuchtet das Zeichen und sagt „Kraftstoff öffnet …“, dann geht die Nachricht hinaus. Seite und App teilen sich einen Rechenfaden: Umgekehrt sähe man den Klick erst, wenn die App fertig ist. */
const LEISTE = (() => {
  const HIER = 'mein_zwilling', LANG = 12000;
  /* Zentrale der App (ohne Zentrale: ihr Bildschirm) → [Zeichen, Name, Bildschirm, 1 = steht nur da, wenn das Menü der App es zeigt] */
  const M = {
    assistenz: ['home', 'Cockpit', 'lage'], koordination: ['users', 'Koordination', 'koord'], tagesberichte_team: ['chart', 'Digitaler Zwilling', 'tagesberichte_team'], mein_zwilling: ['city', 'Mein digitaler Zwilling', HIER],
    zwilling_regler: ['gear', 'Zwilling-Steuerung', 'zwilling_regler'], tagesbericht: ['idea', 'Mein Tagesbericht', 'tagesbericht', 1], tagesbericht_stand: ['idea', 'Tagesbericht · Stand', 'tagesbericht_stand', 1],
    planung: ['cal', 'Disposition', 'plan'], kraftstoff: ['fuel', 'Kraftstoff', 'fuel'], kommunikation: ['chat', 'Kommunikation', 'showroom'], lohn: ['lock', 'Lohn & Gehalt', 'lohnauto'],
    projekt: ['flag', 'Projekte', 'projekte'], projektierung: ['route', 'Projektierung', 'projektierung'], leistungsnachweise: ['doc', 'Leistungsnachweise', 'ln'], statistik: ['money', 'Controlling', 'rentab'],
    qualitaet: ['shield', 'Qualitätsmanagement', 'qmcockpit'], personal: ['book', 'Personal', 'dokumente'], material: ['stock', 'Material', 'material'], fuhrpark: ['car', 'Fuhrpark', 'fzliste'], fzteam: ['car', 'Fahrzeuge meines Teams', 'fzteam', 1],
    unterkunft: ['bed', 'Unterkunft', 'unterkunft'], fahrgemeinschaft: ['bus', 'Fahrgemeinschaften', 'fahrgemeinschaft'], protokoll: ['past', 'Protokoll & Archiv', 'dokumentation'], system: ['key', 'Verwaltung & System', 'stamm'], team: ['user', 'Mein Konto', 'konto'],
  };
  /* Die Zahl am Zeichen: Haus und Raum der Stadt, und was sie zählt */
  const Z = { kraftstoff: ['kraftstoff', 0, n => zahl(n, 'Tankanfrage wartet', 'Tankanfragen warten')], leistungsnachweise: ['berichte', 3, n => zahl(n, 'Nachweis fehlt', 'Nachweise fehlen')] };
  let L = [], SIG = '', AUF = null, UHR = 0, LISTEN = false, WOHER = null;
  const esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])), offen = () => $('rahmen').classList.contains('menue'), wo = k => document.querySelector(`#leiste li[data-lm="${k}"]`);
  /* das Menü der App: [[Zentrale oder Bildschirm, erster Bildschirm, Name]…] ; null, wenn die Seite allein steht */
  function ausApp() {
    try {
      for (let w = window; w.parent !== w;) {
        w = w.parent; const da = new Set(), l = [...w.document.querySelectorAll('#side-nav button[data-view]')].filter(b => !b.dataset.zentrale || b.dataset.zentraleKopf);
        if (l.length) return l.map(b => [b.dataset.zentrale || b.dataset.view, b.dataset.view, b.getAttribute('aria-label') || b.dataset.view]).filter(q => !da.has(q[0]) && da.add(q[0]));
      }
    } catch (e) { /* andere Adresse: Es gilt die Tafel */ }
    return null;
  }
  function liste() {
    const a = ausApp(), l = a ? a.map(([k, v, n]) => ({ k, v, n, i: M[k] ? M[k][0] : 'doc' })) : Object.keys(M).filter(k => !M[k][3]).map(k => ({ k, v: M[k][2], n: M[k][1], i: M[k][0] }));
    return l.map(q => ({ ...q, z: Z[q.k] && HAUS[Z[q.k][0]] ? nz(Z[q.k][0], Z[q.k][1]) : 0 }));
  }
  /* ---------- zeichnen (nur, wenn sich etwas geändert hat: Fokus und Antwort bleiben stehen) ---------- */
  function zeichnen() {
    L = liste(); const s = JSON.stringify([L, LISTEN]);
    if (s !== SIG) {
      SIG = s; const y = document.querySelector('.lmod'), oben = y ? y.scrollTop : 0, f = document.activeElement && document.activeElement.closest ? document.activeElement.closest('#leiste li') : null, fk = f && f.dataset.lm;
      $('leiste').innerHTML = `<img src="${LOGO}" alt="Josan"><ul class="lmod">${L.map(q => { const w = q.z ? Z[q.k][2](q.z) : '', da = q.v === HIER; return `<li data-lm="${esc(q.k)}"${da ? ' class="hier"' : ''}><button class="lm" data-do="modul:${esc(q.k)}" aria-label="${esc(q.n)}${w ? ', ' + w : ''}"${da ? ' aria-current="page"' : ''}>${ico(q.i)}<span class="lt">${esc(q.n)}<em> öffnet …</em></span></button>${!q.z ? '' : LISTEN ? `<button class="lz" data-do="zahl:m:${Z[q.k][0]}" aria-label="${w}: ansehen">${q.z}</button>` : `<span class="lz" aria-hidden="true">${q.z}</span>`}</li>`; }).join('')}</ul><button class="lauf" data-do="menue" aria-label="Menü öffnen oder schließen">${ico('menu')}<span class="lt">Menü schließen</span></button>`;
      const u = document.querySelector('.lmod'); u.scrollTop = oben; u.addEventListener('scroll', rand, { passive: true }); if (fk && wo(fk)) wo(fk).querySelector('.lm').focus({ preventScroll: true });
    }
    /* wo die schmale Leiste nicht steht (Telefon, Vollbild), öffnet dieser Knopf das Menü */
    const m = document.querySelector('.marke'); if (m && !m.querySelector('.lknopf')) m.insertAdjacentHTML('afterbegin', `<button class="lknopf" data-do="menue" aria-label="Menü der App öffnen">${ico('menu')}</button>`);
    stand();
  }
  let RAND = 0; const rand = () => { if (!RAND) RAND = requestAnimationFrame(() => { RAND = 0; const u = document.querySelector('.lmod'); if (u) u.classList.toggle('mehr', u.scrollHeight - u.clientHeight - u.scrollTop > 6); }); };   /* erst im nächsten Bild messen, sonst rechnet der Klick die Seite doppelt */
  const leuchten = () => document.querySelectorAll('#leiste li').forEach(e => e.classList.toggle('oeffnet', !!AUF && e.dataset.lm === AUF));   /* nur Klassen, nichts messen: Beim Klick zählt jede Millisekunde */
  function stand() {
    const an = offen(); leuchten();
    document.querySelectorAll('#leiste button.lz').forEach(e => { e.tabIndex = an ? 0 : -1; }); document.querySelectorAll('[data-do="menue"]').forEach(e => e.setAttribute('aria-expanded', String(an))); rand();
  }
  /* ---------- das Schild neben dem Zeichen: der Name, beim Öffnen die Antwort ---------- */
  const teil = (id, art) => $(id) || (() => { const e = document.createElement('div'); e.id = id; art(e); $('rahmen').append(e); return e; })();
  function schild(k, an) {
    const e = teil('leisteSag', x => { x.hidden = true; x.setAttribute('aria-hidden', 'true'); }), li = k && !offen() && wo(k), q = L.find(x => x.k === k), r = li && li.getBoundingClientRect(); if (!r || !r.width || !q) { e.hidden = true; return; }
    e.className = an ? 'an' : ''; e.innerHTML = an ? `<b>${esc(q.n)} öffnet …</b>` : `<b>${esc(q.n)}</b>${q.z ? `<small>${Z[q.k][2](q.z)}</small>` : ''}`; e.style.left = Math.round(r.right + 8) + 'px'; e.style.top = Math.round(r.top + r.height / 2) + 'px'; e.hidden = false;
  }
  const hoerbar = t => { teil('leisteStand', x => x.setAttribute('role', 'status')).textContent = t; };
  /* ---------- öffnen ---------- */
  const nachBild = f => { let da = 0; const g = () => { if (!da) { da = 1; f(); } }; requestAnimationFrame(() => setTimeout(g, 0)); setTimeout(g, 90); };   /* nach dem nächsten Bild ; steht die Seite im Hintergrund, nach 90 ms */
  const menueZu = () => { $('rahmen').classList.remove('menue'); };
  function ruhe() { clearTimeout(UHR); AUF = null; stand(); schild(null); hoerbar(''); }
  function auf(k) {
    const q = L.find(x => x.k === k); if (!q) return; const nein = t => { menueZu(); ruhe(); toast(t, null, 'w'); return true; };
    if (q.v === HIER) { menueZu(); ruhe(); return $('zurApp') ? ACT.modulZu() : toast('Du bist schon hier: Das Planspiel liegt in „Mein digitaler Zwilling“.', null, 'w'); }   /* In der App liegt dieser Bildschirm unter der Stadt: Der Knopf führt dorthin, die Stadt geht zu (COORD2, 23.12.2026). */
    $('toast').hidden = true; clearTimeout(UHR); AUF = k; leuchten(); schild(k, true); hoerbar(q.n + ' öffnet …');
    nachBild(() => { if (AUF === k) GESTEN.hin(['/' + q.v, q.n, 0], (ok, grund) => {
      if (AUF !== k) return true;
      if (!ok) return grund === 'datei' ? (ruhe(), false) : nein(grund === 'nicht_offen' ? `„${q.n}“ ist für dein Profil nicht offen.` : grund === 'still' ? `Die App hat nicht geantwortet. „${q.n}“ ist nicht aufgegangen.` : `„${q.n}“ ließ sich nicht öffnen. Es ist nichts passiert.`);
      UHR = setTimeout(() => nein(`„${q.n}“ lädt noch. Kommt nichts, tippe noch einmal.`), LANG); return true; }); });
  }
  /* ---------- das offene Menü mit allen Namen ---------- */
  function menue() {
    const an = !offen(); if (an) WOHER = document.activeElement; $('rahmen').classList.toggle('menue', an); schild(null); stand();
    if (an) { const h = document.querySelector('#leiste li.hier .lm') || document.querySelector('#leiste .lm'); if (h) { h.focus({ preventScroll: true }); h.scrollIntoView({ block: 'nearest' }); } } else { const z = WOHER && WOHER.isConnected && WOHER.dataset && WOHER.dataset.do === 'menue' ? WOHER : null; if (z) z.focus({ preventScroll: true }); WOHER = null; }
  }
  const b = $('leiste');
  b.addEventListener('pointerenter', () => { if (!AUF) zeichnen(); });   /* Rechte und Menü der App können sich geändert haben */
  b.addEventListener('pointerover', e => { if (e.pointerType !== 'mouse' || AUF) return; const li = e.target.closest('li'); schild(li ? li.dataset.lm : null); }); b.addEventListener('pointerleave', () => { if (!AUF) schild(null); });
  b.addEventListener('focusin', e => { const li = e.target.closest('li'); if (!AUF) schild(li && e.target.matches(':focus-visible') ? li.dataset.lm : null); }); b.addEventListener('focusout', () => { if (!AUF) schild(null); });
  b.addEventListener('keydown', e => {
    if (!/^(ArrowDown|ArrowUp|Home|End)$/.test(e.key)) return; const l = [...b.querySelectorAll('.lm, .lauf')], i = l.indexOf(e.target.closest('li') ? e.target.closest('li').querySelector('.lm') : e.target); if (i < 0) return;
    e.preventDefault(); e.stopPropagation(); const z = l[e.key === 'Home' ? 0 : e.key === 'End' ? l.length - 1 : (i + (e.key === 'ArrowDown' ? 1 : -1) + l.length) % l.length]; z.focus(); z.scrollIntoView({ block: 'nearest' });
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && offen() && !$('fenster').open) { e.preventDefault(); e.stopPropagation(); menue(); } }, true);
  document.addEventListener('click', () => setTimeout(stand, 0)); addEventListener('resize', () => { schild(null); rand(); });
  return { zeichnen, auf, menue, tafel: M, liste: () => L.map(q => ({ ...q })), fertig: () => { LISTEN = !!ACT.zahl; zeichnen(); } };
})();
BEW.push(() => {
  ACT.modul = (n, v) => LEISTE.auf(v); ACT.menue = () => LEISTE.menue(); ACT.modulZu = () => { $('toast').hidden = true; const a = $('zurApp'); if (a) a.click(); };
  LEISTE.fertig();
});
window.LEISTE = LEISTE;
