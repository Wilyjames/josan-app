// Das Haus QM, eingerichtet wie die sechs Räume der QM-Übersicht (src/modules/audit/qmLage.js, gleiche Wörter, gleiche Reihenfolge). Rein.
// Nichts wird neu gelesen und nichts zweimal beurteilt: jeder Raum zeigt, was die Häuser der Stadt zu seinen Regeln schon wissen, dasselbe Ding, nicht eine Kopie.
// Ein Haus, das dieses Profil nicht öffnen darf oder das nicht gelesen ist, liefert nichts ; der Raum sagt es.
const L = (x) => (Array.isArray(x) ? x : []), v = (o) => String(o.id || '').split(':')[0], offen = (o) => o.zustand === 'blockiert' || o.zustand === 'offen'
export const QM_STUFEN = Object.freeze([
  { id: 'einsatzbereitschaft', name: 'Einsatzbereitschaft', moebel: 'tafel', text: 'Hier steht, was vor den nächsten Schichten noch fehlt.', leer: 'Vor den nächsten Schichten fehlt nichts.' },
  { id: 'kontrollen', name: 'Baustellenkontrollen', moebel: 'schalter', text: 'Hier stehen begonnene Kontrollen, die noch nicht abgeschlossen sind.', leer: 'Offene Kontrollen zeigt nur die QM-Übersicht der App, die Stadt liest sie noch nicht.' },
  { id: 'abweichungen', name: 'Abweichungen und Maßnahmen', moebel: 'schreibtisch', text: 'Hier läuft jede Abweichung, bis ihre Maßnahme erledigt ist.', leer: 'Keine Abweichung ist offen.' },
  { id: 'qualifikationen', name: 'Qualifikationen und Entwicklung', moebel: 'besprechung', text: 'Hier stehen Nachweise, die fehlen oder ablaufen, und offene Bewertungen.', leer: 'Kein Nachweis fehlt oder läuft bald ab.' },
  { id: 'audits', name: 'Audits und Wirksamkeit', moebel: 'pult', text: 'Hier steht, was vor einem Audit bestehen muss: Leistungsnachweise, Mappen, die Wirkung der Maßnahmen.', leer: 'Kein Leistungsnachweis und keine Mappe wartet.' },
  { id: 'datenqualitaet', name: 'Datenqualität', moebel: 'regal', text: 'Hier steht, was die Stadt gerade nicht lesen konnte.', leer: '' },
])
/** Der Weg einer Abweichung (domaenen/qm.js) → der Raum der QM-Übersicht. */
const WEG = { vorher: 'einsatzbereitschaft', festgestellt: 'abweichungen', bewertet: 'abweichungen', massnahme: 'abweichungen', wirksamkeit: 'audits', geschlossen: 'audits' }
const ART = { schulung: 'qualifikationen', stellungnahme: 'qualifikationen', note: 'qualifikationen', notenpunkt: 'qualifikationen', audit: 'audits' }
/** Was die anderen Häuser beitragen: [Haus, Name, Raum, welche Dinge]. Die Regeln der App dazu stehen in qmLage.js. */
const AUS = [
  ['einsatzleitung', 'Einsatzleitung', 'einsatzbereitschaft', (o) => o.art === 'schicht' && ((o.stufe === 'besetzung' && o.zustand === 'blockiert') || (o.stufe === 'bestaetigung' && offen(o)))],
  ['material', 'Material', 'einsatzbereitschaft', (o) => v(o) === 'bedarf' && o.zustand === 'blockiert'],
  ['unterkunft', 'Unterkunft', 'einsatzbereitschaft', (o) => o.stufe === 'bedarf' && offen(o)],
  ['verwaltung', 'Verwaltung', 'qualifikationen', (o) => v(o) === 'dokument' && offen(o)],
  ['berichte', 'LN-Management', 'audits', (o) => v(o) === 'ln' && o.zustand === 'blockiert'],
]
/** Inhalte ohne eigenes Ding (Abläufe, Signale, Handgriffe): nach ihrem Namen, sonst nach ihrem alten Raum. */
const inhaltRaum = (x) => (/kontroll/i.test(x.name || '') ? 'kontrollen' : /schulung|nachweis|unterweisung/i.test(x.name || '') ? 'qualifikationen' : /audit|wirksam/i.test(x.name || '') ? 'audits' : WEG[x.stufe] || 'abweichungen')

/** @param m  das Modell des Hauses QM ; @param haus  (name) => Modell oder null ; @param namen  Haus → { n } (hausListe.js) */
export function qmSechs(m, haus, namen) {
  if (!m || !L(m.achse && m.achse.stufen).some((q) => q.id === 'festgestellt')) return m
  const eigen = L(m.objekte).map((o) => ({ ...o, stufe: ART[v(o)] || WEG[o.stufe] || o.stufe })), da = new Set(eigen.map((o) => o.id)), dazu = [], zu = []
  for (const [h, n, raum, nimmt] of AUS) { const q = haus(h); if (!q) { zu.push([raum, n]); continue } for (const o of L(q.objekte)) if (nimmt(o) && !da.has(o.id)) { da.add(o.id); dazu.push({ ...o, stufe: raum }) } }
  const luecken = Object.keys(namen).filter((h) => { const q = h === 'qm' ? m : haus(h); return q && L(q.nichtGelesen).length }).map((h) => namen[h].n)
  const stufen = QM_STUFEN.map(({ moebel, ...q }) => { const ohne = zu.filter(([r]) => r === q.id).map(([, n]) => n); return { ...q, raum: { name: q.name, moebel }, text: ohne.length ? `${q.text} Nicht dabei, weil hier nicht gelesen: ${ohne.join(', ')}.` : q.text, leer: q.id === 'datenqualitaet' ? (luecken.length ? `Etwas ist nicht gelesen in: ${luecken.join(', ')}. Das Haus sagt, was.` : 'Alles, was die Häuser brauchen, ist gelesen.') : ohne.length ? `Nicht vollständig gelesen: ${ohne.join(', ')}.` : q.leer } })
  return { ...m, achse: { ...m.achse, stufen }, objekte: [...eigen, ...dazu], inhalte: L(m.inhalte).map((x) => ({ ...x, stufe: inhaltRaum(x) })) }
}
