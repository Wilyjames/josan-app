// Das Gedächtnis der Stadt (Z_ged): was die echten Antworten, Entscheidungen, Vorhersagen und der Autopilot sagen. Form: seite/gelernt.js und seite/autopilot.js. Rein.
// Nur Zähler, Daten und Zustände; Personen nur über ihren Platz in D1.ma. Der Grund einer Absage und Texte von Nachrichten werden nie angefasst.
// Was nicht gelesen ist, ist `null` und steht in `ng`; nie eine erfundene Null.
import { s } from './worte.js'
import { berlin } from '../kontext.js'
import { normId } from '../ablaufBauen.js'
const STD = 3600000, SPAET = 24 * STD, WOCHE8 = 8, ms = (x) => { const n = x ? Date.parse(x) : NaN; return Number.isFinite(n) ? n : null }
const tagDe = (iso) => (iso ? String(iso).slice(0, 10).split('-').reverse().join('.') : null)
const am = (t) => { const n = ms(t); return n == null ? null : tagDe(berlin(n).tag) }, amUhr = (t) => { const n = ms(t); return n == null ? null : `${am(t)}, ${berlin(n).uhr}` }
const mitte = (l) => (l.length ? [...l].sort((a, b) => a - b)[Math.floor((l.length - 1) / 2)] : null)
/** Montag einer Woche der App: „21.12-27.12.26“ oder „2026-12-21“ */
export function montagDerWoche(t) { const m = /^(\d\d)\.(\d\d)-\d\d\.(\d\d)\.(\d\d)$/.exec(t || ''); if (m) return `${2000 + +m[4] - (m[2] === '12' && m[3] === '01' ? 1 : 0)}-${m[2]}-${m[1]}`; return /^\d{4}-\d\d-\d\d$/.test(t || '') ? t : null }
/** Nacht: über Mitternacht hinaus, oder Beginn ab 20 Uhr. Ohne Uhrzeit: nicht gelesen (null). */
export function istNacht(u) { const m = /(\d{1,2})[:.](\d\d)\s*[-–]\s*(\d{1,2})[:.](\d\d)/.exec(u || ''); if (!m) return null; const von = +m[1] * 60 + +m[2], bis = +m[3] * 60 + +m[4]; return bis <= von || von >= 1200 }

/** Die Antworten aus state:conf2, eine Zeile je Schicht und Person. `platz(schlüssel)` → Platz in D1.ma oder -1. */
export function antwortenAus(conf2, wa, platz, bsI) {
  const l = []
  for (const [k, v] of Object.entries(conf2 || {})) {
    const i = k.indexOf('_'), tag = k.slice(0, i), montag = i > 0 ? montagDerWoche(tag) : null; if (!montag || !v || !v.schichten) continue
    const p = platz(k.slice(i + 1), v.name), gesendet = ms((wa || {})[k])
    for (const [key, x] of Object.entries(v.schichten)) {
      const st = x && { bestaetigt: 'z', abgelehnt: 'a', pendeln: 'u' }[x.st]; if (!st) continue
      const sn = x.snap || {}, teile = String(x.v || '').split('|'), t = /:t(\d)/.exec(key), datum = sn.d || (/^\d{4}-/.test(teile[0]) ? teile[0] : null), ts = ms(x.ts), nach = gesendet != null && ts != null && ts >= gesendet ? ts - gesendet : null
      l.push({ p, tag, montag, key, st, ts, datum: datum || null, b: bsI(sn.b || teile[2]), nacht: istNacht(sn.u || teile[1]) ?? null, nach, wa: x.quelle === 'whatsapp', buero: !!x.stellvertretend, t: t ? +t[1] : null })
    }
  }
  return l
}
const zaehl = (l) => ({ n: l.length, zu: l.filter((x) => x.st === 'z').length, ab: l.filter((x) => x.st === 'a').length, un: l.filter((x) => x.st === 'u').length })
const versandZahl = (l) => { const m = l.filter((x) => x.nach != null); return { mv: m.length, sp: m.filter((x) => x.nach > SPAET).length, med: mitte(m.map((x) => Math.round(x.nach / 60000))) } }
const gruppe = (l, f) => { const m = new Map(); for (const x of l) { const k = f(x); if (!m.has(k)) m.set(k, []); m.get(k).push(x) } return m }
/** Je Baustelle [Platz, Antworten, Absagen]: die mit Absagen zuerst; ohne Absage (nur je Person) die häufigsten. */
const jeBaustelle = (l, zahl, auchOhne) => { const a = [...gruppe(l.filter((x) => x.b >= 0), (x) => x.b)].map(([b, q]) => [b, q.length, q.filter((x) => x.st === 'a').length]).sort((x, y) => y[2] - x[2] || y[1] - x[1] || x[0] - y[0]), mit = a.filter((q) => q[2]); return (mit.length || !auchOhne ? mit : a).slice(0, zahl) }

function antwortTeil({ conf2, conf, wa, uk, platz, bsI, montag }) {
  const l = antwortenAus(conf2, wa, platz, bsI), P = {}, von = (k) => { const i = k.indexOf('_'), m = i > 0 ? montagDerWoche(k.slice(0, i)) : null; return m ? { m, p: platz(k.slice(i + 1), ((conf2 || {})[k] || {}).name) } : null }
  /* ganze Wochen bestätigt (state:conf) und Pläne, auf die niemand geantwortet hat */
  const beantwortet = new Set([...Object.entries(conf2).filter(([, v]) => v && Object.values(v.schichten || {}).some((x) => x && x.st)).map(([k]) => k), ...Object.keys(conf || {}).filter((k) => conf[k])]), wb = conf ? Object.entries(conf).filter(([k, v]) => v && von(k)) : null, sendung = wa ? Object.entries(wa).filter(([k, v]) => ms(v) != null && von(k)) : null, ohne = sendung && sendung.filter(([k]) => !beantwortet.has(k))
  const je = gruppe(l, (x) => x.p), zahlJe = (a) => { const z = {}; for (const [k] of a || []) { const p = von(k).p; z[p] = (z[p] || 0) + 1 } return z }, wbJe = zahlJe(wb), oaJe = zahlJe(ohne), ukJe = gruppe(uk || [], (x) => x.p)
  for (const p of new Set([...je.keys(), ...Object.keys(wbJe).map(Number), ...Object.keys(oaJe).map(Number), ...ukJe.keys()])) {
    if (p < 0) continue
    const a = je.get(p) || [], wochen = [...new Set(a.filter((x) => x.montag < montag).map((x) => x.montag))].sort().slice(-WOCHE8), a8 = a.filter((x) => wochen.includes(x.montag)), z = zaehl(a), v = versandZahl(a), z8 = zaehl(a8), v8 = versandZahl(a8), d = zaehl(a.filter((x) => x.montag === montag)), u = ukJe.get(p) || []
    const letzte = a.reduce((m, x) => (x.ts != null && (m == null || x.ts > m) ? x.ts : m), null)
    P[p] = { ...z, ...v, l: letzte == null ? null : am(new Date(letzte).toISOString()), g8: [wochen.length, z8.n, z8.ab, z8.un, v8.mv, v8.sp], dw: [d.n, d.ab, d.un], abs: a.filter((x) => x.st !== 'z').sort((x, y) => (y.ts || 0) - (x.ts || 0)).slice(0, 6).map((x) => [x.ts == null ? null : am(new Date(x.ts).toISOString()), tagDe(x.datum), x.b, x.nacht ? 1 : 0, x.st]), bs: jeBaustelle(a, 3, true), wb: wbJe[p] || 0, oa: oaJe[p] || 0, ue: [u.length, u.filter((x) => x.zurueck).length] }
  }
  /* derselbe Platz im Plan: von wem abgelehnt, und hat danach jemand zugesagt? */
  const plaetze = [...gruppe(l, (x) => x.tag + '|' + x.key).values()].filter((q) => q.some((x) => x.st === 'a')).map((q) => ({ ab: q.filter((x) => x.st === 'a'), zu: q.some((x) => x.st === 'z') })), mehr = plaetze.filter((q) => q.ab.length > 1), zeiten = l.map((x) => x.ts).filter((x) => x != null), nacht = l.filter((x) => x.nacht === true), tag = l.filter((x) => x.nacht === false), sd = (sendung || []).map(([, v]) => ms(v)), rand = (a, f) => (a.length ? am(new Date(a.reduce((x, y) => f(x, y))).toISOString()) : null)
  const g = { ...zaehl(l), ...versandZahl(l), personen: [...je.keys()].filter((p) => p >= 0).length, ohne: (je.get(-1) || []).length, von: rand(zeiten, Math.min), bis: rand(zeiten, Math.max), app: l.filter((x) => !x.wa).length, whatsapp: l.filter((x) => x.wa).length, buero: l.filter((x) => x.buero).length, nacht: [nacht.length, zaehl(nacht).ab], tag: [tag.length, zaehl(tag).ab],
    wochen: [...gruppe(l, (x) => x.tag)].sort((x, y) => x[1][0].montag.localeCompare(y[1][0].montag)).map(([t, q]) => { const z = zaehl(q); return [t, z.n, z.ab, z.un] }), bs: jeBaustelle(l, 12, false),
    mehrfach: mehr.sort((x, y) => (y.ab[0].ts || 0) - (x.ab[0].ts || 0)).slice(0, 6).map((q) => { const x = q.ab.find((y) => y.datum) || q.ab[0]; return [tagDe(x.datum), x.b, x.nacht ? 1 : 0, q.ab.length, q.zu ? 1 : 0, q.ab.map((y) => y.p).filter((p) => p >= 0)] }), mehrfachZahl: mehr.length, einmal: plaetze.length - mehr.length, dannBesetzt: plaetze.filter((q) => q.zu).length, bliebOffen: plaetze.filter((q) => !q.zu).length,
    wb: wb && { n: wb.length, app: wb.filter(([, v]) => !/\|whatsapp/.test(String(v))).length, whatsapp: wb.filter(([, v]) => /\|whatsapp/.test(String(v))).length }, versand: { n: sendung ? sendung.length : null, ohneAntwort: ohne ? ohne.length : null, von: rand(sd, Math.min), bis: rand(sd, Math.max) }, regel: { wochen: WOCHE8, spaetStd: 24, quelle: 'zwillingRegler/verhalten/bestaetigungRisiko.js' } }
  return { p: P, g }
}

const zahlObj = (o) => (o && typeof o === 'object' ? o : {})
/** Eine Einspruchsfrist, deren Ende erreicht ist, läuft nicht mehr (dieselbe Regel wie plan1222/motor/lauf.js): eigener Stand « einspruch_vorbei », bis der Zwilling ausführt. */
export function fristGenau(A, jetzt) {
  const vorbei = A && jetzt != null ? (A.einspruch || []).filter((x) => x[4] != null && ms(x[4]) <= jetzt) : []; if (!vorbei.length) return A
  const n = zahlObj(A.status); return { ...A, einspruch: A.einspruch.filter((x) => !vorbei.includes(x)), vorbei, status: { ...n, einspruch_frist: Math.max(0, (n.einspruch_frist || 0) - vorbei.length), einspruch_vorbei: vorbei.length } }
}
/** Der Autopilot: Schalter, Stufen, Uhr, Motor, Aufträge und je Fall das Recht seines Ablaufs. */
function autoTeil({ jetzt = null, zahlen: Z, schalter, faelle, versuche, titelVon, regel }) {
  const M = Z.motor || {}, A = fristGenau(Z.auftraege, jetzt), R = Z.regler, U = Z.uhr || {}, b28 = {}, AB = new Map(Object.entries(zahlObj(Z.ablaeufe)).map(([k, v]) => [normId(k), v]))   // la base écrit « D1.app.ersatzKette », la page « d1_app_ersatz_kette » : même Ablauf
  for (const b of new Set([...Object.keys(versuche || {}), ...Object.keys(zahlObj(Z.messung)), ...Object.keys(schalter.bereich)])) { const m = zahlObj(Z.messung)[b] || [0, 0, 0], v = (versuche || {})[b]; b28[b] = [...m, v ? v.versuche ?? null : null, v ? v.beantwortet ?? null : null] }   // eine Messung je Ausführung: keine Zeile heißt keine Ausführung
  const fall = {}; for (const x of faelle || []) { const a = x.ablauf || {}, sch = (a.schritte || []).find((q) => q.stand === 'jetzt') || (a.schritte || [])[0] || {}, r = (a.id && AB.get(normId(a.id))) || []; fall[x.id] = a.id ? [a.id, a.art, a.schritt, a.von, sch.stufe ?? null, r[0] ?? null, r[1] ?? null, r[2] ?? null, x.zustaendig, a.gemessen ? 1 : 0] : [null, null, null, null, null, null, null, null, x.zustaendig, 0] }
  const profile = {}; for (const p of new Set([...Object.keys(zahlObj(Z.vertretung)), ...Object.keys(zahlObj(Z.traeger))])) profile[p] = [zahlObj(Z.traeger)[p] ?? 0, null, null, zahlObj(Z.vertretung)[p] || null]
  const seite = {}; for (const [k, [n, t]] of Object.entries(zahlObj(Z.seite))) seite[k] = [n, am(t)]
  // JUMEAU-1, 24.12. (N8) : la ligne de l'horloge est lue et le champ est vide = il n'y a pas encore eu de passage ; « nicht gelesen » seulement sans la ligne.
  const UL = Z.uhr ? 'noch kein Durchgang' : 'nicht gelesen'
  const zeileE = ([a, d, n, t, b]) => { const e = berlin(ms(b)); return [s(titelVon(a)), d, n, amUhr(t), amUhr(b), `${e.tag}T${e.uhr}`] }
  return { schalter, seite: { global: [null, 'nicht gelesen'], ...seite }, uhr: { anSeit: amUhr(U.anSeit) || (Z.uhr ? 'nicht eingetragen' : 'nicht gelesen'), letzterLauf: amUhr(U.letzterLauf) || (Z.uhr ? 'noch kein Durchgang' : 'nicht gelesen'), zaehler: { nachgezogen: UL, glocken_erloschen: UL, nachgezogen_bleibt: UL, nicht_mehr_verfolgt: UL, ...zahlObj(U.zaehler) } },
    motor: { version: M.version ?? null, seit: am(M.seit), stufeMax: M.stufe_max ?? null, testmodus: M.testmodus !== false, einspruchStd: M.einspruch_stunden ?? null, maxAktionen: M.max_aktionen_pro_lauf ?? null, maxGlocken: M.max_glocken_pro_lauf ?? null, maxGlockenTag: M.max_glocken_pro_empfaenger_tag ?? null, leitung: M.leitung_funktion || null, aenderungen: M.aenderungen ?? null },
    auftraege: { n: A.n, status: A.status, stufe: A.stufe, ausgefuehrt: A.ausgefuehrt, entschieden: A.entschieden, rueck: A.rueck, jaUngueltig: A.jaUngueltig, ergebnis: A.ergebnis, von: amUhr(A.von), bis: amUhr(A.bis), einspruch: A.einspruch.map(zeileE), ...(A.vorbei ? { vorbei: A.vorbei.map(zeileE) } : {}), ablauf: A.ablauf.map(([a, d, n]) => [s(titelVon(a)), d, n]) },
    regler: { n: R.n, tag: am(R.letzte), art: R.art, wechsel: R.wechsel.map(([v, w, n]) => [v == null ? null : +v, w == null ? null : +w, n]), voreinstellung: R.ohnePerson }, spur: (Z.spur || []).map(([t, a, n]) => [amUhr(t), a, n]), bereich28: b28, profile, fall, regel }
}

/**
 * Alles zusammen. `namen`: Namensschlüssel → Platz in D1.ma; `ids`: Kennung → Platz. `zahlen`: planspiel_gedaechtnis_zahlen(); `uk`: Entscheidungen der Unterkunft.
 * → { stand, hinweis, p, g, ent, fakten, vor, auto [, ng] }
 */
export function gedForm({ D1, namen, ids, schluesselVon, montag, heute, conf2 = null, conf = null, wa = null, uk = null, zahlen = null, schalter, faelle = null, versuche = null, titelVon = (a) => a, regel, gruende = {}, jetzt = null }) {
  const ng = [], fehlt = (n, k) => { ng.push([n, gruende[k] || 'nicht gelesen']); return null }, bsN = new Map(D1.bs.map((b, i) => [b.n.toLowerCase(), i])), bsI = (n) => (n == null ? -1 : bsN.get(s(n).toLowerCase()) ?? -1)
  const platz = (rest, name) => ids.get(rest) ?? namen.get(rest) ?? (name ? namen.get(schluesselVon(name)) : undefined) ?? -1
  const U = uk && uk.map((e) => ({ p: platz(String(e.mitarbeiterId || ''), e.mitarbeiterName), b: bsI(e.baustelle), zurueck: !!e.zurueckgenommen, schritt: e.schritt || e.wahl || 'ohne', ts: ms(e.ts), prognose: !!e.prognose })), ut = (U || []).map((e) => e.ts).filter((x) => x != null).sort((a, b) => a - b)
  const a = conf2 ? antwortTeil({ conf2, conf, wa, uk: U, platz, bsI, montag }) : { p: {}, g: fehlt('antworten', 'conf2') }, F = zahlen && zahlen.fakten, V = zahlen && zahlen.vor
  if (conf2 && !wa) ng.push(['versand', 'nicht gelesen']); if (conf2 && !conf) ng.push(['wochen', 'nicht gelesen']); if (!zahlen) ng.push(['zwilling', gruende.zahlen || 'nicht gelesen'])
  const jeSchritt = {}; for (const e of U || []) jeSchritt[e.schritt] = (jeSchritt[e.schritt] || 0) + 1
  const Zd = { stand: tagDe(heute), hinweis: 'Nur Zähler, Daten und Zustände. Personen nur über ihren Index in MA.', p: a.p, g: a.g,
    ent: { unterkunft: U ? { n: U.length, zurueck: U.filter((e) => e.zurueck).length, schritt: jeSchritt, von: ut.length ? am(new Date(ut[0]).toISOString()) : null, bis: ut.length ? am(new Date(ut[ut.length - 1]).toISOString()) : null, prognose: U.filter((e) => e.prognose).length, bs: [...gruppe(U.filter((e) => e.b >= 0), (e) => e.b)].map(([b, q]) => [b, q.length, q.filter((e) => e.zurueck).length]).sort((x, y) => y[1] - x[1] || x[0] - y[0]).slice(0, 8) } : fehlt('unterkunft', 'uk'), leer: zahlen ? Object.entries(zahlObj(zahlen.entscheidungen)).filter(([, n]) => !n).map(([k]) => k) : null, voll: zahlen ? Object.entries(zahlObj(zahlen.entscheidungen)).filter(([, n]) => n) : null },
    fakten: F ? { ...F, seit: am(F.seit) } : null, vor: V ? { prognose: V.prognose.map(([m, g, st, t]) => [tagDe(m), g, st == null ? null : +st, amUhr(t)]), ist: V.ist.map(([m, g]) => [tagDe(m), [1, 2, 3, 4, 5, 6, 7].map((n) => (g[n] == null ? null : +g[n]))]), korrekturen: V.korrekturen } : null,
    auto: zahlen ? autoTeil({ jetzt, zahlen, schalter, faelle, versuche, titelVon, regel }) : null }
  if (ng.length) Zd.ng = ng
  return Zd
}
