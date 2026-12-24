/* JUMEAU-1 + ZWILLING-SMART-4 · 24.12.2026 — „Das habe ich gelernt“, aus dem Haus des Gedächtnisses heraus (Schalter zwilling:ein_gedaechtnis_1224, in der App).
   Die App gibt ZUSATZ.gelerntEins = { an: true, n: 12 } ; fehlt das Feld, steht hier nichts. Eine ruhige Zeile: „12 Sachen gelernt. · Ansehen“.
   Hin  : parent.postMessage({ art: 'gelernt-oeffnen' })   → die App öffnet Wily mit „Was hast du gelernt?“ im Feld (derselbe Weg wie „Frage an Wily“).
   Her  : { art: 'gelernt-antwort', ok }. Ohne Antwort in 3 Sekunden sagt die Seite es. Nichts wird von hier aus gesendet oder ausgeführt. */
var GELERNTEINS = (() => {
  let WART = 0, SAGT = '';   /* die Meldung überlebt das Neuzeichnen der Tafel */
  const feld = () => { const g = typeof ZUSATZ !== 'undefined' && ZUSATZ ? ZUSATZ.gelerntEins : null; return g && g.an === true && Number.isInteger(g.n) && g.n >= 0 ? g : null; };
  const sagt = t => { SAGT = t; const e = document.getElementById('gelerntEinsSagt'); if (e) e.textContent = t; else if (t) toast(t); };
  function zeile() { const g = feld(); if (!g) return ''; return `<p class="geins" data-gelernt-eins="${g.n}"><span>${g.n === 1 ? '1 Sache gelernt.' : g.n + ' Sachen gelernt.'}</span>${g.n ? ` <button class="mini" data-do="gelerntApp">Ansehen${ico('next')}</button>` : ''}<small id="gelerntEinsSagt" role="status">${SAGT}</small></p>`; }
  function oeffnen() {
    if (!feld()) return;
    if (parent === window) return sagt('Wily antwortet in der App. Diese Seite ist ohne die App geöffnet.');
    clearTimeout(WART); sagt('Wily wird geöffnet …'); WART = setTimeout(() => sagt('Die App hat nicht geantwortet.'), 3000);
    parent.postMessage({ art: 'gelernt-oeffnen' }, location.origin);
  }
  addEventListener('message', e => { if (parent === window || e.source !== parent || e.origin !== location.origin || !e.data || e.data.art !== 'gelernt-antwort') return; clearTimeout(WART); sagt(e.data.ok ? '' : 'Wily ließ sich nicht öffnen.'); });
  ACT.gelerntApp = () => oeffnen();
  return { zeile, oeffnen, feld };
})();
