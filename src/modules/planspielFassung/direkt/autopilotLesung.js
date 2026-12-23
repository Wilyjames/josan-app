// PLANSPIEL-FASSUNG, DIRECT : wann wurden die Daten, auf denen der Autopilot steht, WIRKLICH gelesen ? Der Hörer der Seite ist seite/autopilot.js (AUTO.lesung).
//
// Ein Bauer, der neu rechnet, weil EINE Tabelle sich geändert hat, trägt die Uhr dieses Durchgangs ; seine anderen Zutaten können viel älter sein.
// Deshalb zählt die älteste Lesung in der ganzen Kette seines Bedarfs, nicht die Uhr des letzten Bauers.
import { ordnen } from './lauf.js'
import { lochIn } from './hilfe/luecke.js'
import { schluesselVon, deckt } from './frisch.js'
import { wortFuer } from './gefallen.js'

/** Worauf er steht. Fälle und Abläufe sind eigens genannt: Der Bauer „rest“ liefert D2 auch ohne sie (`gern`), dann fehlt dem Autopiloten trotzdem der Boden. */
export const AUTOPILOT_BRAUCHT = Object.freeze({ FAELLE: 'Fälle', ABLAEUFE: 'Abläufe', D2: 'Stand der Seite', Z_kern: 'Rechenkern', Z_ged: 'Rechte und Regeln' })

/**
 * Geliefert heißt nicht vollständig: `Z_ged` kommt auch ohne den Teil des Autopiloten (kein Recht, Funktion fehlt), `Z_kern` auch ohne Woche.
 * Ohne gelesene Stufe, Obergrenze und Einspruchsfrist weiß er nicht, was er darf.
 */
export const AUTOPILOT_GUT = Object.freeze({
  Z_ged: (v) => { const a = v && v.auto, m = a && a.motor, g = a && a.seite && a.seite.global; return !!(m && typeof m.stufeMax === 'number' && typeof m.einspruchStd === 'number' && Array.isArray(g) && typeof g[0] === 'number') },
  Z_kern: (v) => !!(v && v.welt && Array.isArray(v.welt.engagements)),
})
/** Älteste Lesung (ms) hinter einem gelieferten Namen ; null, sobald etwas aus `braucht` nicht gelesen ist. Was ein Bauer nur `gern` nimmt, zählt mit seinem Alter mit, wenn es da ist. */
export function wahreLesung(K, teile, name, { von } = ordnen(teile)) {
  const gesehen = new Set(); let alt = Infinity, luecke = false
  const geh = (w, muss) => {
    if (gesehen.has(w)) return; if (!muss && !K.werte.has(w)) return; gesehen.add(w)
    const z = K.werte.has(w) ? K.zeiten.get(w) : null
    if (typeof z !== 'number') { luecke = true; return }
    alt = Math.min(alt, z); const t = von.get(w); if (t) { for (const b of t.braucht || []) geh(b, true); for (const b of t.gern || []) geh(b, false) }
  }
  geh(name, true); return luecke || alt === Infinity ? null : alt
}
/**
 * Fällt eine Lesung (Netz, 5xx), nimmt die App still die Kopie des Geräts: Der Bauer ist „fertig“ und trägt eine frische Uhr. Nur `lib/leseFehler.js` weiß davon.
 * Hier stehen die Schlüssel, ohne die der Autopilot nicht handeln darf, mit dem Wort für den Schirm.
 */
export const AUTOPILOT_LESUNGEN = Object.freeze([
  [/^plan:/, 'Wochenplan', ['plan:*']], [/^state:conf2?$/, 'Bestätigungen', ['state:conf', 'state:conf2']], [/^state:(anwesen|durchfuehrung|ist)$/, 'Anwesenheit', ['state:anwesen', 'state:durchfuehrung', 'state:ist']],
  [/^app:stammdaten$/, 'Mitarbeiter und Baustellen', ['app:stammdaten']], [/^state:(antraege|verf)$/, 'Abwesenheiten', ['state:antraege', 'state:verf']], [/^state:qualis$/, 'Nachweise', ['state:qualis']], [/^state:fuhrpark$/, 'Fahrzeuge', ['state:fuhrpark']],
])
const wort = (key) => (AUTOPILOT_LESUNGEN.find(([re]) => re.test(key)) || [])[1]
/** Quellen, ohne die er nicht weiß, was gilt. Eine andere fehlende Quelle (kein Recht, nicht nötig) hält ihn nicht an. */
const QUELLEN_NOETIG = Object.freeze(['leitstand', 'regler', 'autonomie', 'selbst', 'durchfuehrung', 'bestaetigung'])
/** Aus QSTAND (Teil `quellen`): eine gehaltene Quelle zählt mit der Uhr ihrer eigenen Lesung, ohne Uhr ist sie eine Lücke. */
function quellenStand(liste) {
  let alt = Infinity; const fehlt = [], da = []
  for (const q of Array.isArray(liste) ? liste : []) {
    const noetig = QUELLEN_NOETIG.includes(q.quelle)
    if (q.zustand !== 'gehalten' && q.zustand !== 'teilweise') { if (noetig) fehlt.push(q.name); continue }
    for (const t of q.teile && q.teile.length ? q.teile : [q]) { const z = Date.parse(t.gelesenAm || ''); if (Number.isFinite(z)) { alt = Math.min(alt, z); da.push([t.name || q.name, z], [q.name, z]) } else if (noetig) fehlt.push(t.name || q.name) }
  }
  return { alt, fehlt, da }
}
/**
 * Was in der Kette gefallen und noch nicht wieder gelesen ist (lauf.js: K.luecken), in Wörtern. Ein Bauer, der es nur „gern“ nimmt, liefert ohne es, oder mit dem letzten Wert von heute
 * (bauer/rest.js) ; die Seite sagt es, der Autopilot aber steht darauf nicht. Von den Schlüsseln der App zählen nur seine eigenen (oben) ; „quellen“ sagt seine Funktionen selbst (QSTAND).
 */
const nameVon = (x) => (x.startsWith('app_state#') ? wort(x.slice(10)) : wortFuer(x) || 'weitere Angaben')
const unvollstaendig = (K, t, n) => ((K.luecken && K.luecken.get(n)) || []).filter((x) => !(t && t.sagtSelbst === 'rpc' && x.startsWith('rpc:'))).map(nameVon).filter(Boolean)
/** Kann dieser gefallene Schlüssel in diesem Bauer stecken? Es gilt, was er in `tabellen` und `schluessel` nennt (dieselbe Regel wie frisch.js); wer nichts aus app_state nennt, steht über seine Zutaten in der Kette. */
const beruehrt = (t, key) => { if (!t) return true; const { namen, weit } = schluesselVon(t); return weit || namen.some((n) => deckt(n, key)) }
/**
 * Was die Seite bekommt, NACHDEM sie die neuen Daten zeigt: AUTO.lesung(lesungFuerAutopilot(K, teile, …)). Nur Zeiten und Wörter, keine Daten.
 *   gelesen: die älteste Lesung der Kette ; fehlt: was nicht gelesen ist (immer eine Liste) ; da: { Name: ms }, jede Quelle mit der Zeit, zu der sie zuletzt wirklich gelesen wurde ;
 *   um: Beginn dieses Durchgangs ; ganz: alles in diesem Durchgang neu gelesen. Nach einer Lücke gilt eine Quelle erst als wieder da, wenn sie hier mit Namen steht (autopilotWache.js).
 * `gefallen`: Name → Wörter der Lesungen, die beim Rechnen dieses Namens gefallen waren. `autopilotLesungNeu` führt sie über die Durchgänge.
 */
export function lesungFuerAutopilot(K, teile, { braucht = AUTOPILOT_BRAUCHT, gutVon = AUTOPILOT_GUT, gefallen = new Map() } = {}) {
  if (!K) return { gelesen: null, fehlt: Object.values(braucht) }
  const o = ordnen(teile), fehlt = new Set(), q = quellenStand(K.werte.get('QSTAND')); let alt = q.alt
  for (const [name, w] of Object.entries(braucht)) { const z = wahreLesung(K, teile, name, o), gut = gutVon[name]; if (z == null || (gut && !gut(K.werte.get(name)))) fehlt.add(w); else alt = Math.min(alt, z) }
  for (const w of q.fehlt) fehlt.add(w)
  const gesehen = new Set(), geh = (n) => { if (gesehen.has(n)) return; gesehen.add(n); for (const w of gefallen.get(n) || []) fehlt.add(w); for (const w of (K.gehalten && K.gehalten.get(n)) || []) fehlt.add(w); if (n === 'BAU' || n === 'EINZEL') for (const w of lochIn(K.werte.get(n))) fehlt.add(w); const t = o.von.get(n); for (const x of unvollstaendig(K, t, n)) fehlt.add(x); if (t) [...(t.braucht || []), ...(t.gern || [])].forEach(geh) }
  Object.keys(braucht).forEach(geh)
  const da = {}, sag = (w, z) => { if (w && Number.isFinite(z) && !fehlt.has(w) && !(da[w] >= z)) da[w] = z }
  for (const n of gesehen) {
    const z = K.werte.has(n) ? K.zeiten.get(n) : null, t = o.von.get(n); if (typeof z !== 'number') continue; sag(braucht[n], z); if (!t) continue
    for (const x of t.tabellen || []) sag(nameVon(x), z)
    for (const [, w, k] of AUTOPILOT_LESUNGEN) if (k.some((x) => beruehrt(t, x))) sag(w, z)
  }
  for (const [w, z] of q.da) sag(w, z)
  return { gelesen: alt === Infinity ? null : alt, fehlt: [...fehlt], da, um: K.jetzt, ganz: alt !== Infinity && alt >= K.jetzt }
}
/**
 * Ein Buch je Dauerlauf, mit der Fehlerliste der App: `const lesung = autopilotLesungNeu(teile, { liste: leseFehlerListe, auf: aufLeseFehler })`, dann nach JEDEM Durchgang `AUTO.lesung(lesung(K))`.
 * Es merkt sich je Name, welche Lesungen beim Rechnen gefallen waren. Ein behaltener Bauer behält diese Lücke, auch wenn das Netz inzwischen wieder da ist: Er steht noch auf der Kopie.
 * `auf` hört mit: Die App liest einen Fehler nach 15 Sekunden selbst nach und löscht ihn, ein langer Durchgang sähe ihn am Ende nicht mehr.
 */
export function autopilotLesungNeu(teile, { liste, auf = null, ...wahl }) {
  let gefallen = new Map(); const seither = new Map(), wieder = new Map(), { von } = ordnen(teile)
  // eine Quelle, die kein Bauer in `tabellen` nennt, hat ihren Namen nur, solange sie fehlt: Verschwindet sie aus der Liste, ist der Bauer neu gelaufen und hat sie in diesem Durchgang gelesen
  const nennen = (l) => { for (const [n, z] of wieder) if (l.fehlt.includes(n)) wieder.set(n, null); else { if (z === null) wieder.set(n, l.um); if (!(n in l.da)) l.da[n] = wieder.get(n) } for (const n of l.fehlt) if (!wieder.has(n)) wieder.set(n, null); return l }
  if (auf) auf((l) => { for (const f of l || []) seither.set(String(f.key), Number(f.am) || 0) })   // die Meldung nennt auch alte, noch offene Fehler: Ihre Zeit entscheidet
  return (K) => {
    if (!K) return lesungFuerAutopilot(K, teile, wahl)
    // ein Fehler von vor diesem Durchgang zählt nicht: Wer den Schlüssel jetzt liest, meldet ihn neu. Sonst bliebe „nicht gelesen“ stehen, obwohl alles wieder da ist
    const offen = (liste() || []).filter((f) => !(Number(f.am) < K.jetzt)).map((f) => String(f.key)), waehrend = [...seither].filter(([, am]) => am >= K.jetzt).map(([k]) => k); seither.clear()
    // hat der Zeuge des Durchgangs mitgesehen (frisch.js), weiß er es je Bauer: Wer auf einer Kopie steht, ist gar nicht geliefert ; es bleibt, was ein Bauer selbst leer lässt. Was erst NACH ihm fiel, zählt nicht
    const jetzt = [...new Set([...offen, ...waehrend])].filter(wort), neu = new Map(), fielen = (t) => (K.selbstLeer && t ? (K.selbstLeer.get(t.name) || []).filter(wort) : jetzt.filter((k) => beruehrt(t, k)))
    for (const n of K.werte.keys()) { const w = K.zeiten.get(n) === K.jetzt ? [...new Set(fielen(von.get(n)).map(wort))] : gefallen.get(n); if (w && w.length) neu.set(n, w) }
    gefallen = neu; return nennen(lesungFuerAutopilot(K, teile, { ...wahl, gefallen }))
  }
}
