// Z_zeit, die Messreihen hinter „Vorhersage gegen Ist“ (Ursprung: bauer/zeit-bauen.py). Form: seite/kommt.js, seite/teile/b10-voraus.js, seite/gelernt.js. Rein.
// Nur Zähler, Tage, Stunden, Kilometer und die Beträge der Tankanfragen; Personen und Baustellen nur über ihren Platz in D1. Kein Grund, kein Text, kein Lohn.
// „nach“ = Wissen von damals: wie viele Zeilen einer Woche W am oder nach dem Montag W+7k noch angelegt oder geändert wurden. Ohne Datum zählt eine Zeile als später.
// Was nicht gelesen ist, ist null; nie eine erfundene Null.
import { berlin, montagVon } from '../kontext.js'
import { montagDerWoche } from './ged.js'

const L = (x) => (Array.isArray(x) ? x : []), r1 = (v) => (v == null ? null : Math.round(v * 10) / 10), zahl = (v) => (typeof v === 'number' && Number.isFinite(v) ? v : null)
const TAGE = /^\d{4}-\d\d-\d\d$/, tagOk = (t) => TAGE.test(t || '') && !Number.isNaN(Date.parse(t + 'T12:00:00Z'))
export const plus = (t, n) => { const d = new Date(t + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10) }
/** Der Tag in Berlin eines Zeitpunkts, oder null. */
export const tagB = (x) => { const n = typeof x === 'number' ? x : typeof x === 'string' && x ? Date.parse(x) : NaN; return Number.isFinite(n) ? berlin(n).tag : null }
const hm = (s) => { const m = /^\s*(?:ab\s*)?(\d{1,2})\s*[:.h]\s*(\d\d)/i.exec(s || ''); return m ? +m[1] * 60 + +m[2] : null }

/** Map Montag → [[letzter Tag, an dem Zeilen berührt wurden, wie viele]] → { nach: { Montag: [am/nach W+7, W+14, …] }, zeilen: { Montag: Anzahl } } */
export function nachMatrix(je, mh) {
  const nach = {}, zeilen = {}
  for (const w of [...je.keys()].filter((x) => x <= mh).sort()) {
    const l = je.get(w), z = []; for (let t = plus(w, 7); t <= mh; t = plus(t, 7)) z.push(l.reduce((n, [d, k]) => n + (d == null || d >= t ? k : 0), 0))
    nach[w] = z; zeilen[w] = l.reduce((n, [, k]) => n + k, 0)
  }
  return { nach, zeilen }
}
const hat = (m, k, neu) => { if (!m.has(k)) m.set(k, neu()); return m.get(k) }

/** Geplante Stunden je Woche: Personen mit Namen mal Nettodauer der Schicht. `netto(uhrzeit)` ist die Rechnung der App: Minuten ohne Pause, oder null ohne lesbare Uhrzeit. */
export function planTeil(roh, { montag: mh, netto, kette }) {
  const je = new Map(), tage = new Map()
  for (const [datum, uhr, status, n, an, ge, zuletzt, k] of roh) {
    if (!tagOk(datum)) continue
    const w = montagVon(datum), ende = plus(w, 7), c = hat(je, w, () => ({ alle: 0, geplant: 0, einsaetze: 0, ohneZeit: 0, schichten: 0, spaetAngelegt: 0, vorBeginn: 0, spaetGeaendert: 0 }))
    c.schichten += k; c.einsaetze += n * k; if (an && an >= ende) c.spaetAngelegt += k; if (an && an < w) c.vorBeginn += k; if (ge && ge >= ende) c.spaetGeaendert += k
    hat(tage, w, () => []).push([zuletzt, k])
    const m = netto(uhr); if (m == null) { c.ohneZeit += n * k; continue }
    c.alle += m * n * k; if (status === 'geplant') c.geplant += m * n * k
  }
  const wochen = [...je.keys()].filter((w) => w <= mh).sort().map((w) => { const c = je.get(w); return [w, r1(c.alle / 60), r1(c.geplant / 60), c.einsaetze, c.ohneZeit, c.schichten, c.spaetAngelegt, c.vorBeginn, c.spaetGeaendert] })
  const std = new Map(L(kette).map(([m, g, h]) => [m + '|' + g, h])), app = (m, g) => std.get(m + '|' + g) ?? null
  return { wochen, pruef: wochen.filter((q) => app(q[0], 1) != null).map((q) => [q[0], q[1], app(q[0], 1), q[2], app(q[0], 2)]), einsaetze: new Map([...je].map(([w, c]) => [w, c.einsaetze])), ...nachMatrix(tage, mh) }
}

/** Gemeldete Ist-Zeiten je Woche: von Beginn bis Ende, ohne Abzug einer Pause. */
export function istTeil(roh, gemeldet, { montag: mh, einsaetze }) {
  const je = new Map(), tage = new Map()
  for (const [tag, von, bis, status, zuletzt, plan, k] of roh) {
    const w = montagDerWoche(tag); if (!w) continue
    const c = hat(je, w, () => ({ n: 0, ok: 0, ist: 0, plan: 0 })), a = hm(von), b = hm(bis); c.n += k; c.plan += plan; hat(tage, w, () => []).push([zuletzt, k])
    if (a != null && b != null) { c.ist += (b - a <= 0 ? b - a + 1440 : b - a) * k; if (status === 'ok') c.ok += k }
  }
  const wochen = [...je.keys()].filter((w) => w <= mh).sort().map((w) => { const c = je.get(w); return [w, r1(c.ist / 60), c.n, c.ok, r1(c.plan / 60), einsaetze ? einsaetze.get(w) ?? null : null] })
  return { wochen, gemeldetVon: L(gemeldet)[0] || null, gemeldetBis: L(gemeldet)[1] || null, ...nachMatrix(tage, mh) }
}

/** Antworten auf Schichten je Person und Planwoche: [Woche, Antworten, abgelehnt, unsicher, gemessen, spät]. `antworten`: dieselbe Liste wie im Gedächtnis (form/ged.js#antwortenAus). */
const SPAET = 24 * 3600000
export function antwTeil(antworten, versand) {
  const P = new Map(), S = new Map(), wochen = [...new Set(antworten.filter((x) => x.p >= 0).map((x) => x.montag))].sort(), wi = new Map(wochen.map((w, i) => [w, i])), tage = antworten.map((x) => tagB(x.ts)).filter(Boolean).sort()
  let ohneIndex = 0, spaetN = 0, ohneTag = 0
  const dazu = (m, k, d) => { const z = hat(m, k, () => [0, 0, 0, 0, 0]); d.forEach((v, i) => { z[i] += v }) }
  for (const x of antworten) {
    if (x.p < 0) { ohneIndex++; continue }
    const d = [1, +(x.st === 'a'), +(x.st === 'u'), +(x.nach != null), +(x.nach != null && x.nach > SPAET)], tag = tagB(x.ts), ab = tag && plus(montagVon(tag), 7)   // bekannt ab dem Montag nach der Entscheidung
    dazu(hat(P, x.p, () => new Map()), x.montag, d); if (!ab) ohneTag++
    if (!ab || ab > plus(x.montag, 7)) { spaetN++; dazu(hat(S, x.p, () => new Map()), x.montag + '|' + (ab || ''), d) }
  }
  const nach = (m, f) => Object.fromEntries([...m].sort((a, b) => a[0] - b[0]).map(([p, z]) => [p, [...z].sort((a, b) => (a[0] < b[0] ? -1 : 1)).map(f)]))
  return { wochen, p: nach(P, ([w, z]) => [wi.get(w), ...z]), ohneIndex, ohneWoche: 0, von: tage[0] || null, bis: tage[tage.length - 1] || null, versand,
    spaet: nach(S, ([k, z]) => { const [w, ab] = k.split('|'); return [wi.get(w), ab || null, ...z] }), spaetN, ohneTag }
}

/** Tankanfragen mit Betrag: [Tag, Person, Baustelle, km einfach, hin und zurück, km gerechnet, ['€', Vorschlag, freigegeben], Zustand, Umweg] */
export function tankTeil(anfragen, { platz, bsI, geaendert, belege, montag: mh }) {
  const status = {}, zeilen = [], tage = new Map()
  for (const a of anfragen) {
    const st = String(a.status || 'ohne'), v = zahl(a.betragVorschlag), f = zahl(a.betragFreigegeben), tag = tagB(a.createdAt); status[st] = (status[st] || 0) + 1
    if ((v == null && f == null) || !tag) continue
    hat(tage, montagVon(tag), () => []).push([(geaendert && geaendert[a.id]) || null, 1])
    const b0 = L(a.baustellen)[0], b = b0 && typeof b0 === 'object' ? b0.baustelle : b0
    zeilen.push([tag, platz(a.maId), b ? bsI(b) : -1, zahl(a.kmEinfach), a.hinRueck === true ? 1 : a.hinRueck === false ? 0 : -1, zahl(a.kmBerechnet), ['€', v, f], st, (Array.isArray(a.umwege) ? a.umwege.length : a.umwege) ? 1 : 0])
  }
  const { nach, zeilen: zeilenJeWoche } = nachMatrix(tage, mh)
  return { alle: anfragen.length, zeilen: zeilen.sort((x, y) => (x[0] < y[0] ? -1 : x[0] > y[0] ? 1 : 0)), status, belege: belege ? belege.length : null, belegeMitZahl: belege ? belege.filter((b) => b && Object.entries(b).some(([k, v]) => k !== 'ts' && zahl(v) != null)).length : null, nach, zeilenJeWoche }
}

/** Entscheidungen zur Unterkunft: gibt es einen Preis, einen gebuchten Betrag, eine Vorhersage? Nur gezählt. */
export function bettTeil(entscheidungen, kandidaten) {
  const da = (v) => v != null && v !== '' && !(typeof v === 'object' && !Object.keys(v).length), n = (f) => entscheidungen.filter(f).length, tage = entscheidungen.map((e) => tagB(e.entschiedenAm)).filter(Boolean).sort()
  return { n: entscheidungen.length, zurueck: n((e) => e.zurueckgenommen), mitPreis: n((e) => da(e.kostenEuro)), mitBuchung: n((e) => da(e.gebucht)), mitNaechten: n((e) => da(e.naechte)), mitBudget: n((e) => da(e.budgetEuro)), mitVorhersage: n((e) => da(e.prognose)), von: tage[0] || null, bis: tage[tage.length - 1] || null, kandidaten: kandidaten.length }
}

/** Was die App selbst festgehalten hat: nur Tage und Anzahl; die Werte stehen in Z_kom. */
export function appTeil(kom) {
  if (!kom) return null
  const u = (l) => [...new Set(l)].sort(), erst = Object.values(kom.erst || {}).sort(), am = kom.fest.map((q) => q[3].slice(0, 10)).sort(), n3 = kom.n3
  return { kette: { zeilen: kom.kette.length, wochen: u(kom.kette.map((q) => q[0])), von: erst.length ? erst[0].slice(0, 10) : null }, fest: { zeilen: kom.fest.length, wochen: u(kom.fest.map((q) => q[0])), am: am[0] || null },
    aufnahmen: n3 && { zeilen: n3.n, wochen: u(n3.reihen.map((q) => q[0])), von: n3.von, bis: n3.bis } }
}
