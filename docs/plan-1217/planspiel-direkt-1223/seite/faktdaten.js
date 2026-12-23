/* ---------- Die Daten eines Fakts (L16): passiert, gemeldet, eingetragen, gültig ----------
   Daten: ZUSATZ.daten (Bauer `bau-zeitreise`). d[Nummer in OBJ] = [[Name, z, Text, Zusatz] …] ; z: da · leer (Feld leer) · nie (hält die App nicht fest) · ng (nicht gelesen).
   Ein fehlendes Datum wird gesagt, nie durch ein anderes ersetzt. */
const FAKTD = (() => {
  const Z = () => (typeof ZUSATZ !== 'undefined' && ZUSATZ && ZUSATZ.daten) || null, E = t => String(t == null ? '' : t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const F = { da: C.ink, leer: C.gelb, nie: C.soft, ng: C.soft };
  const zeile = ([n, z, t, was]) => `<div class="fakd f-${z}"><small>${E(n)}</small><b style="color:${F[z] || C.soft}">${z === 'da' ? E(t) : z === 'leer' ? 'nicht eingetragen' : z === 'ng' ? 'nicht gelesen' : 'hält die App nicht fest'}</b>${was ? `<span>${E(was)}</span>` : ''}</div>`;
  const karte = d => { const l = Z() && Z().d[d]; return l && l.length ? `<h4>Wann war was?</h4><div class="fakdl">${l.map(zeile).join('')}</div>` : ''; };
  return { karte, setzen(neu) { if (typeof ZUSATZ !== 'undefined' && ZUSATZ) ZUSATZ.daten = neu || null; }, da: () => !!Z() };
})();
{ const alt = karteDing; karteDing = (d, wo) => { const h = alt(d, wo), x = FAKTD.karte(d); if (!x) return h; const i = ['<h4>Bedingungen', '<h4>Weg der Stunde', '<h4>Schritte', '<div class="frz">'].map(q => h.indexOf(q)).filter(q => q >= 0).sort((p, q) => p - q)[0]; return i == null ? h + x : h.slice(0, i) + x + h.slice(i); }; }
window.FAKTD = FAKTD;
/* Was an dieser Schicht korrigiert wurde, steht gleich unter den Daten des Fakts (korrektur.js) */
{ const alt = karteDing; karteDing = (d, wo) => { const h = alt(d, wo), x = KORREKTUR.karte(d); if (!x) return h; const i = ['<h4>Bedingungen', '<h4>Weg der Stunde', '<h4>Schritte', '<div class="frz">'].map(q => h.indexOf(q)).filter(q => q >= 0).sort((p, q) => p - q)[0]; return i == null ? h + x : h.slice(0, i) + x + h.slice(i); }; }
