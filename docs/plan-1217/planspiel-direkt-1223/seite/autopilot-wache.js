/* GEBAUT aus src/modules/planspielFassung/direkt/autopilotWache.js (scripts/planspiel-direkt-autopilot-1223/seite-bauen.mjs). Nicht von Hand ändern. */
const WACHE = (() => {
// ============================================================
//  PLANSPIEL-FASSUNG, DIRECT (23.12.2026) — die Wache des Autopiloten.
//  Vertrag, Zeile 36 (Kontrolle 3 der Durchsicht des Chefs):
//   . das Alter kommt von der wirklichen letzten Lesung, nie von einem Knopf ;
//   . sind die Daten zu alt, oder fehlt ein Teil, setzt er sich selbst aus ;
//   . er macht erst weiter, wenn neuere Daten da sind UND danach ein Mensch es erlaubt ; neue Daten allein genügen nie ;
//   . jede Aussetzung, jede Lesung, jede Freigabe und jede abgelehnte Freigabe steht in der Spur.
//  Reine Regel ohne Bildschirm, ohne Netz, ohne Uhr: Der Aufrufer gibt `jetzt` (ms). Kein Eintrag wird je geändert, jeder Schritt gibt einen neuen Stand zurück.
//  Die Seite benutzt GENAU diese Datei (seite/autopilot-wache.js wird aus ihr gebaut: scripts/planspiel-direkt-autopilot-1223/seite-bauen.mjs).
//  `vor` (ms) ist der Vorsprung der Probe-Uhr: Stellt jemand sie weiter, altern die Daten mit.
// ============================================================
const WACHE_REGEL = Object.freeze({ frischMin: 5, veraltetMin: 60, vorausMs: 60000, spurMax: 300 })
const istZeit = (x) => typeof x === 'number' && Number.isFinite(x)
const namen = (l) => [...new Set((Array.isArray(l) ? l : []).map(String))]

/** Alter der letzten Lesung in ganzen Minuten ; null = nicht bewertbar (nie gelesen, oder die Lesung läge in der Zukunft). */
function alterMin(w, jetzt, vor = 0) {
  if (!istZeit(w.lesung) || !istZeit(jetzt)) return null
  const ms = jetzt - w.lesung + (vor - w.vor)
  return ms < -w.regel.vorausMs ? null : Math.max(0, Math.floor(ms / 60000))
}
/** 'frisch' | 'alternd' | 'veraltet' | 'unbekannt' : dieselben Grenzen wie in der App. */
function frischeVon(w, jetzt, vor = 0) {
  const a = alterMin(w, jetzt, vor)
  return a == null ? 'unbekannt' : a <= w.regel.frischMin ? 'frisch' : a < w.regel.veraltetMin ? 'alternd' : 'veraltet'
}
/** Warum er gerade nichts tun darf ; null = die Daten tragen eine Entscheidung. */
function hindernis(w, jetzt, vor = 0) {
  if (w.fehlt.length) return { art: 'luecke', text: `Nicht gelesen: ${w.fehlt.join(', ')}.` }
  const f = frischeVon(w, jetzt, vor)
  if (f === 'unbekannt') return { art: 'unbekannt', text: 'Es gibt keine gültige Lesung. Das Alter der Daten ist nicht bekannt.' }
  if (f === 'veraltet') return { art: 'veraltet', text: `Die Daten sind ${alterMin(w, jetzt, vor)} Min. alt. Erlaubt sind weniger als ${w.regel.veraltetMin} Min.` }
  return null
}
const spur = (w, e) => ({ ...w, spur: [...w.spur, { nr: (w.spur.length ? w.spur[w.spur.length - 1].nr : 0) + 1, ...e }].slice(-w.regel.spurMax) })

/** Ein neuer Stand. Ohne gültige, junge Lesung ist er von Anfang an ausgesetzt. */
function wacheNeu({ jetzt, lesung = null, fehlt = [], vor = 0, regel = {} } = {}) {
  const w = { regel: { ...WACHE_REGEL, ...regel }, lesung: istZeit(lesung) ? lesung : null, fehlt: namen(fehlt), vor, laeuft: true, art: '', grund: '', seit: jetzt, wer: '', lesungBeimStopp: null, spur: [] }
  return pruefen(w, jetzt, vor)
}
/** Er hält an. Ein zweiter Grund überschreibt den ersten nicht, steht aber in der Spur. */
function aussetzen(w, { art, grund, wer = 'Autopilot' }, jetzt) {
  const e = { um: jetzt, was: 'ausgesetzt', art, grund, wer, lesung: w.lesung }
  if (!w.laeuft) return art === w.art ? w : spur(w, e)
  return spur({ ...w, laeuft: false, art, grund, wer, seit: jetzt, lesungBeimStopp: w.lesung }, e)
}
/** Die Runde der Uhr: Sind die Daten inzwischen zu alt, setzt er sich aus. Sie gibt ihn nie wieder frei. */
function pruefen(w, jetzt, vor = 0) {
  if (!w.laeuft) return w
  const h = hindernis(w, jetzt, vor)
  return h ? aussetzen(w, { art: h.art, grund: h.text.replace('Die Daten sind', 'Die Daten waren') }, jetzt) : w   // Der Grund bleibt stehen, das Alter läuft weiter
}
/**
 * Eine Lesung ist angekommen: { gelesen: ms oder null, fehlt: [Namen] }. `neuer` = sie ist wirklich jünger als die letzte.
 * Keine Antwort (gelesen null, ohne Namen): Die Daten auf dem Bildschirm sind dieselben, sie altern weiter ; das steht in der Spur.
 * Dieselbe Kopie noch einmal macht die Daten nicht jünger. Eine Lesung aus der Zukunft gilt nicht. Er bleibt ausgesetzt, bis ein Mensch ihn freigibt.
 */
function lesungAn(w, { gelesen = null, fehlt = [] } = {}, jetzt, vor = 0) {
  const f = namen(fehlt), gut = istZeit(gelesen) && gelesen - jetzt <= w.regel.vorausMs
  if (gut && istZeit(w.lesung) && gelesen < w.lesung) return { w, neuer: false }            // eine überholte Antwort, die spät ankommt
  const neuer = gut && (!istZeit(w.lesung) || gelesen > w.lesung), anders = f.join('|') !== w.fehlt.join('|')
  let n = { ...w, fehlt: f, ...(neuer ? { lesung: gelesen, vor } : {}) }
  /* Lesungen kommen im Takt der Änderungen: Läuft er, steht nur in der Spur, was etwas ändert ; mehrere gleiche hintereinander sind EIN Eintrag (`mal`). */
  if (!w.laeuft || anders || !gut) {
    const e = { um: jetzt, was: neuer ? 'gelesen' : gut ? 'gleiche Kopie' : 'nicht gelesen', art: '', grund: n.fehlt.length ? `Nicht gelesen: ${n.fehlt.join(', ')}.` : '', wer: 'Lesung', lesung: n.lesung }, l = n.spur[n.spur.length - 1]
    n = l && l.wer === 'Lesung' && l.was === e.was && l.grund === e.grund ? { ...n, spur: [...n.spur.slice(0, -1), { ...l, ...e, mal: (l.mal || 1) + 1 }] } : spur(n, e)
  }
  return { w: pruefen(n, jetzt, vor), neuer }
}
/** Ein Mensch gibt ihn frei: { wer, darf }. Beides muss stimmen, die Daten und das Recht ; sonst bleibt er ausgesetzt, und die Ablehnung steht in der Spur. */
function freigeben(w, { wer = '', darf = false } = {}, jetzt, vor = 0) {
  if (w.laeuft) return { w, ok: true, text: '' }
  const nein = (text) => ({ w: spur(w, { um: jetzt, was: 'Freigabe abgelehnt', art: w.art, grund: text, wer: wer || 'unbekannt', lesung: w.lesung }), ok: false, text })
  if (!wer) return nein('Es ist nicht bekannt, wer freigibt. Nur ein angemeldeter Mensch darf das.')
  if (darf !== true) return nein('Das darfst du mit deinem Profil nicht freigeben.')
  const h = hindernis(w, jetzt, vor)
  if (h) return nein(h.text + ' Erst neu lesen.')
  // auch wenn die Uhr des Geräts zurückgestellt wurde: Nach zu alten Daten braucht es eine wirklich jüngere Lesung
  if ((w.art === 'veraltet' || w.art === 'unbekannt') && istZeit(w.lesungBeimStopp) && w.lesung <= w.lesungBeimStopp) return nein('Seit der Unterbrechung gibt es keine neuere Lesung. Erst neu lesen.')
  const n = { ...w, laeuft: true, art: '', grund: '', wer, seit: jetzt, lesungBeimStopp: null }
  return { w: spur(n, { um: jetzt, was: 'freigegeben', art: w.art, grund: `Daten ${alterMin(w, jetzt, vor)} Min. alt.`, wer, lesung: w.lesung }), ok: true, text: '' }
}
/** Zum Behalten über ein Neuladen der Seite hinweg, und zurück. Ein unlesbarer Rest zählt nicht als Erlaubnis: null. */
const wacheText = (w) => JSON.stringify(w)
function wacheAus(text) {
  try { const w = JSON.parse(text); return w && typeof w === 'object' && typeof w.laeuft === 'boolean' && Array.isArray(w.spur) && Array.isArray(w.fehlt) && w.regel ? { ...w, regel: { ...WACHE_REGEL } } : null } catch { return null }
}
return { WACHE_REGEL, alterMin, frischeVon, hindernis, wacheNeu, aussetzen, pruefen, lesungAn, freigeben, wacheText, wacheAus };
})();
