/* GEBAUT aus src/modules/planspielFassung/direkt/autopilotWache.js (scripts/planspiel-direkt-autopilot-1223/seite-bauen.mjs). Nicht von Hand ändern. */
const WACHE = (() => {
// ============================================================
//  PLANSPIEL-FASSUNG, DIRECT (23.12.2026) — die Wache des Autopiloten.
//  Vertrag, Zeile 36 (Kontrolle 3 der Durchsicht des Chefs), dazu Durchsicht 05, Seite 10:
//   . das Alter kommt von der wirklichen letzten Lesung, nie von einem Knopf ;
//   . fehlt ein Teil, oder gibt es gar keine gültige Lesung, setzt er sich selbst aus ;
//   . Anordnung des Chefs, 24.12.2026 (« aucun plafond inventé ») : Das ALTER der Daten hält ihn nicht mehr an, die Grenze von 60 Min. ist weg. Dafür liest er
//     direkt vor jedem Handeln neu (`vorHandeln`) und handelt nur, wenn diese Lesung wirklich gelungen ist ; sonst setzt er sich aus und sagt, was nicht gelesen wurde ;
//   . der Grund bleibt, bis die Quelle nachweislich wieder gelesen ist. Eine Antwort ohne gültige Uhrzeit oder ohne Liste der Quellen nimmt nichts weg:
//     Eine Liste, die nicht da ist, ist nie eine leere Liste ;
//   . er macht erst weiter, wenn neuere Daten da sind UND danach ein Mensch es erlaubt ; neue Daten allein genügen nie ;
//   . jede Aussetzung, jede Lesung, jede Freigabe und jede abgelehnte Freigabe steht in der Spur. Die Freigabe trägt den ersten Grund, die Quellen und den Nachweis.
//  Reine Regel ohne Bildschirm, ohne Netz, ohne Uhr: Der Aufrufer gibt `jetzt` (ms). Kein Eintrag wird je geändert, jeder Schritt gibt einen neuen Stand zurück.
//  Die Seite benutzt GENAU diese Datei (seite/autopilot-wache.js wird aus ihr gebaut: scripts/planspiel-direkt-autopilot-1223/seite-bauen.mjs).
//  `vor` (ms) ist der Vorsprung der Probe-Uhr: Stellt jemand sie weiter, altern die Daten mit.
// ============================================================
const WACHE_REGEL = Object.freeze({ frischMin: 5, vorausMs: 60000, spurMax: 300 })
const istZeit = (x) => typeof x === 'number' && Number.isFinite(x)
const namen = (l) => [...new Set((Array.isArray(l) ? l : []).map(String))]

/**
 * Was ist eine Antwort der App wert? Als Lesung zählt sie nur vollständig: mit gültiger Uhrzeit UND mit der Liste dessen, was fehlt.
 *   gelesen: ms, die ÄLTESTE Lesung von allem, worauf er steht ;  fehlt: [Namen], leer = nichts fehlt ;
 *   da: { Name: ms }, wann die App jede Quelle zuletzt wirklich gelesen hat (auch [Namen], dann gilt `gelesen`) ;  um: ms, Beginn dieses Durchgangs ;
 *   ganz: true = in diesem Durchgang wurde alles neu gelesen ;  seite: true = die Seite sagt es selbst, weil die App schweigt.
 */
function werten(d, jetzt, regel) {
  const a = d && typeof d === 'object' ? d : {}, gilt = (x) => istZeit(x) && x - jetzt <= regel.vorausMs, zeit = gilt(a.gelesen), liste = Array.isArray(a.fehlt)
  const da = Array.isArray(a.da) ? new Map(zeit ? a.da.map((n) => [String(n), a.gelesen]) : []) : a.da && typeof a.da === 'object' ? new Map(Object.entries(a.da).filter(([, z]) => gilt(z))) : null
  const mangel = [!zeit && 'keine gültige Uhrzeit', !liste && 'keine Liste der Quellen'].filter(Boolean).join(' und ')
  return { gut: zeit && liste, zeit, liste, gelesen: zeit ? a.gelesen : null, fehlt: namen(a.fehlt), da, um: gilt(a.um) ? a.um : null, ganz: a.ganz === true, seite: a.seite === true, mangel: mangel && `Die Antwort hat ${mangel}.` }
}
/**
 * Die Quellen, wegen derer er steht: { name, seit: gemeldet, weg: zuletzt sicher gefehlt, da: danach wirklich gelesen, sonst null }.
 * Belegt ist eine Quelle erst durch eine vollständige Antwort, in der sie nicht mehr fehlt und die sie MIT NAMEN als gelesen nennt, später als die Lücke.
 * Nennt die App gar keine Namen (oder hat sie alles neu gelesen), genügt, dass die älteste Lesung jünger ist als die Lücke: Dann ist auch diese Quelle neu gelesen.
 */
function quellenNach(w, a, jetzt) {
  const m = new Map(w.quellen.map((q) => [q.name, q])), weg = a.um ?? a.gelesen ?? jetzt
  for (const name of a.fehlt) { const q = m.get(name); m.set(name, { name, seit: q ? q.seit : jetzt, weg: q ? Math.max(q.weg, weg) : weg, da: null, ...(a.seite ? { seite: true } : {}) }) }
  if (a.gut) for (const q of [...m.values()]) if (!a.fehlt.includes(q.name)) {
    const genannt = a.da && !q.seite && !(a.ganz && !a.da.has(q.name)), z = genannt ? a.da.get(q.name) : a.gelesen
    if (istZeit(z) && z > q.weg) m.set(q.name, { ...q, da: z })
  }
  return [...m.values()]
}
/** Quellen, die noch nicht nachweislich wieder gelesen sind. */
const offeneQuellen = (w) => w.quellen.filter((q) => q.da == null).map((q) => q.name)

/** Alter der letzten Lesung in ganzen Minuten ; null = nicht bewertbar (nie gelesen, oder die Lesung läge in der Zukunft). */
function alterMin(w, jetzt, vor = 0) {
  if (!istZeit(w.lesung) || !istZeit(jetzt)) return null
  const ms = jetzt - w.lesung + (vor - w.vor)
  return ms < -w.regel.vorausMs ? null : Math.max(0, Math.floor(ms / 60000))
}
/** 'frisch' | 'alternd' | 'unbekannt'. Nur ein Wort für den Schirm: Kein Alter hält ihn an (24.12.). */
function frischeVon(w, jetzt, vor = 0) {
  const a = alterMin(w, jetzt, vor)
  return a == null ? 'unbekannt' : a <= w.regel.frischMin ? 'frisch' : 'alternd'
}
/** Warum er gerade nichts tun darf ; null = die Daten tragen eine Entscheidung. */
function hindernis(w, jetzt, vor = 0) {
  if (w.fehlt.length) return { art: 'luecke', text: `Nicht gelesen: ${w.fehlt.join(', ')}.` }
  const o = offeneQuellen(w); if (o.length) return { art: 'luecke', text: `Noch nicht bestätigt, dass es wieder gelesen ist: ${o.join(', ')}.` }
  if (frischeVon(w, jetzt, vor) === 'unbekannt') return { art: 'unbekannt', text: 'Es gibt keine gültige Lesung. Das Alter der Daten ist nicht bekannt.' }
  return null
}
/** Wird die Spur zu lang, gehen zuerst die ältesten Lesungen ; Aussetzungen und Freigaben bleiben. */
const kuerzen = (l, max) => { while (l.length > max) { const i = l.findIndex((e) => e.wer === 'Lesung'); l = i < 0 ? l.slice(-max) : [...l.slice(0, i), ...l.slice(i + 1)] } return l }
const spur = (w, e) => ({ ...w, spur: kuerzen([...w.spur, { nr: (w.spur.length ? w.spur[w.spur.length - 1].nr : 0) + 1, ...e }], w.regel.spurMax) })

/** Ein neuer Stand. Ohne gültige, junge Lesung ist er von Anfang an ausgesetzt. */
function wacheNeu({ jetzt, lesung = null, fehlt = [], vor = 0, regel = {} } = {}) {
  const l = istZeit(lesung) ? lesung : null, f = namen(fehlt)
  const w = { regel: { ...WACHE_REGEL, ...regel }, lesung: l, um: null, fehlt: f, quellen: f.map((name) => ({ name, seit: jetzt, weg: l ?? jetzt, da: null })), vor, laeuft: true, art: '', grund: '', seit: jetzt, wer: '', lesungBeimStopp: null, spur: [] }
  return pruefen(w, jetzt, vor)
}
/** Er hält an. Ein zweiter Grund überschreibt den ersten nicht, steht aber in der Spur. */
function aussetzen(w, { art, grund, wer = 'Autopilot' }, jetzt) {
  const o = offeneQuellen(w), e = { um: jetzt, was: 'ausgesetzt', art, grund, wer, lesung: w.lesung, ...(o.length ? { quellen: o } : {}) }
  if (!w.laeuft) return art === w.art ? w : spur(w, e)
  return spur({ ...w, laeuft: false, art, grund, wer, seit: jetzt, lesungBeimStopp: w.lesung, nachStopp: null }, e)
}
/** Die Runde der Uhr: Fehlt inzwischen etwas, oder gibt es keine gültige Lesung, setzt er sich aus. Sie gibt ihn nie wieder frei. */
function pruefen(w, jetzt, vor = 0) {
  if (!w.laeuft) return w
  const h = hindernis(w, jetzt, vor)
  return h ? aussetzen(w, { art: h.art, grund: h.text }, jetzt) : w
}
/**
 * Eine Antwort der App ist angekommen (siehe `werten`). `neuer` = sie ist wirklich jünger als die letzte Lesung ; `belegt` = Quellen, die sie nachweislich wieder gelesen hat ;
 * `mangel` = was ihr fehlt, um als Lesung zu zählen.
 * Ist sie leer, ohne gültige Uhrzeit oder ohne Liste, bleibt alles stehen: das Alter, der Grund und jede fehlende Quelle. Nennt sie Fehlendes, kommt es dazu.
 * Dieselbe Kopie noch einmal macht die Daten nicht jünger. Eine Lesung aus der Zukunft gilt nicht. Er bleibt ausgesetzt, bis ein Mensch ihn freigibt.
 */
function lesungAn(w, d, jetzt, vor = 0) {
  const a = werten(d, jetzt, w.regel)
  const ersetzt = a.gut && w.seite === true && !a.seite   // bisher sprach nur die Seite für die App: Ihr eigenes Wort gilt, auch wenn es eine ältere Lesung nennt. Sonst wären die Daten zu jung
  if (!ersetzt && a.gut && (a.um != null ? a.um < (w.um ?? w.lesung ?? a.um) : istZeit(w.lesung) && a.gelesen < w.lesung)) return { w, neuer: false, belegt: [], mangel: '' }   // eine überholte Antwort, die spät ankommt
  const neuer = a.gut && (!istZeit(w.lesung) || a.gelesen > w.lesung), fehlt = a.gut ? a.fehlt : namen([...w.fehlt, ...a.fehlt]), anders = fehlt.join('|') !== w.fehlt.join('|')
  const quellen = quellenNach(w, a, jetzt), offen = new Set(offeneQuellen(w)), belegt = quellen.filter((q) => q.da != null && offen.has(q.name)).map(({ name, da }) => ({ name, da }))
  const stand = a.um ?? a.gelesen   // steht er wegen einer misslungenen Lesung: Eine vollständige Antwort aus einem Durchgang NACH dem Halt ist der Nachweis
  let n = { ...w, fehlt, quellen, ...(a.gut ? { lesung: a.gelesen, um: a.um ?? w.um, seite: a.seite } : {}), ...(neuer ? { vor } : {}), ...(!w.laeuft && w.art === 'lesung' && a.gut && !a.fehlt.length && stand > w.seit ? { nachStopp: stand } : {}) }
  /* Lesungen kommen im Takt der Änderungen: Läuft er, steht nur in der Spur, was etwas ändert ; mehrere gleiche hintereinander sind EIN Eintrag (`mal`). */
  if (!w.laeuft || anders || !a.gut) {
    const grund = [a.gut || a.fehlt.length ? '' : a.mangel, fehlt.length ? `Nicht gelesen: ${fehlt.join(', ')}.` : ''].filter(Boolean).join(' ')
    const e = { um: jetzt, was: neuer || belegt.length ? 'gelesen' : a.gut ? 'gleiche Kopie' : a.zeit ? 'unvollständig' : 'nicht gelesen', art: '', grund, wer: 'Lesung', lesung: n.lesung, ...(belegt.length ? { wieder: belegt } : {}) }, l = n.spur[n.spur.length - 1]
    n = l && !e.wieder && !l.wieder && l.wer === 'Lesung' && l.was === e.was && l.grund === e.grund ? { ...n, spur: [...n.spur.slice(0, -1), { ...l, ...e, mal: (l.mal || 1) + 1 }] } : spur(n, e)
  }
  return { w: pruefen(n, jetzt, vor), neuer, belegt: belegt.map((q) => q.name), mangel: a.mangel }
}
/**
 * Direkt vor dem Handeln (24.12.): Die App hat eben neu gelesen ; `d` ist ihre Antwort (siehe `werten`), `ab` (ms) der Augenblick, in dem diese Lesung verlangt wurde.
 * Er handelt nur, wenn die Lesung WIRKLICH gelungen ist: vollständig, nichts fehlt, und sie stammt aus einem Durchgang ab `ab` (nicht die Antwort von vorher).
 * Sonst setzt er sich aus (`art: 'lesung'`) und sagt, was nicht gelesen wurde. Wie alt die Daten davor waren, spielt keine Rolle.
 * → { w, darf, text }.
 */
function vorHandeln(w, d, jetzt, { ab = jetzt, vor = 0 } = {}) {
  const a = werten(d, jetzt, w.regel), r = lesungAn(w, d, jetzt, vor)
  if (!r.w.laeuft) return { w: r.w, darf: false, text: r.w.grund }   // er steht schon, oder diese Antwort nennt eine Lücke
  const stand = a.um ?? a.gelesen
  const grund = !a.gut ? `Vor dem Handeln nicht neu gelesen. ${d == null ? 'Die App hat nicht geantwortet.' : a.mangel}`
    : !(istZeit(stand) && stand >= ab) ? 'Vor dem Handeln nicht neu gelesen: Die Antwort ist die Lesung von vorher.' : ''
  return grund ? { w: aussetzen(r.w, { art: 'lesung', grund }, jetzt), darf: false, text: grund } : { w: r.w, darf: true, text: '' }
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
  // (`veraltet` : ein Halt von vor dem 24.12., der noch im Speicher der Seite steht)
  if ((w.art === 'veraltet' || w.art === 'unbekannt') && istZeit(w.lesungBeimStopp) && w.lesung <= w.lesungBeimStopp) return nein('Seit der Unterbrechung gibt es keine neuere Lesung. Erst neu lesen.')
  if (w.art === 'lesung' && !istZeit(w.nachStopp)) return nein('Seit der Unterbrechung ist noch nicht wieder ganz gelesen. Erst neu lesen.')
  const n = { ...w, laeuft: true, art: '', grund: '', wer, seit: jetzt, lesungBeimStopp: null, nachStopp: null, quellen: [] }
  // der erste Grund und der Nachweis stehen in der Freigabe selbst: Sie bleiben zusammen, auch wenn die Spur lang wird
  const anfang = { um: w.seit, art: w.art, grund: w.grund, wer: w.wer, lesung: w.lesungBeimStopp }, nachweis = w.quellen.map(({ name, seit, da }) => ({ name, seit, da }))
  return { w: spur(n, { um: jetzt, was: 'freigegeben', art: w.art, grund: `Daten ${alterMin(w, jetzt, vor)} Min. alt.`, wer, lesung: w.lesung, anfang, nachweis }), ok: true, text: '' }
}
/** Zum Behalten über ein Neuladen der Seite hinweg, und zurück. Ein unlesbarer Rest zählt nicht als Erlaubnis: null. Ein Rest von vor der Durchsicht 05 bekommt seine Quellen aus der Liste. */
const wacheText = (w) => JSON.stringify(w)
function wacheAus(text) {
  try {
    const w = JSON.parse(text); if (!(w && typeof w === 'object' && typeof w.laeuft === 'boolean' && Array.isArray(w.spur) && Array.isArray(w.fehlt) && w.regel)) return null
    return { ...w, um: istZeit(w.um) ? w.um : null, quellen: Array.isArray(w.quellen) ? w.quellen : namen(w.fehlt).map((name) => ({ name, seit: w.seit, weg: istZeit(w.lesung) ? w.lesung : w.seit, da: null })), regel: { ...WACHE_REGEL } }
  } catch { return null }
}
return { WACHE_REGEL, offeneQuellen, alterMin, frischeVon, hindernis, wacheNeu, aussetzen, pruefen, lesungAn, vorHandeln, freigeben, wacheText, wacheAus };
})();
