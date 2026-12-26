// SMART-2 · 26.12.2026 (Schalter zwilling:leitstand_1226) — Fristen, Mehrkosten, Erfahrung und Autopilot: Wily nennt die Zahl, die in der Stadt über der Karte steht. PUR.
//  Gemessen am 26.12. mit 15 Profilen: Auf „Wie hoch sind die Mehrkosten?“ kam der Zustand des Zwillings, auf „Was wartet beim Autopiloten?“ kamen Abwesenheiten, auf „Wer sagt oft ab?“ abgelaufene Scheine.
//  Hier werden nur die Fakten geholt, Zeile für Zeile wie auf der Seite (seite/leit-instrumente.js FAKT, kosten.js von, anfahrt.js zuSpaet, teile/b10-voraus.js, gelernt.js erf). Stufe und Worte kommen aus dem gemeinsamen Modul.
//  __tests__/werte-1226.test.js legt beide Rechnungen nebeneinander. Fehlt ein Teil der Lesung, gibt es keine Zahl und den Grund, nie eine Null.
import { instrument } from '../leitstand/instrumente1226.js'
import { berlinMinuten, berlinTeile } from '../../v2/kern/zeit.js'
import { arbzgArbeitsMinuten } from '../../../lib/pauseRegel.js'
import { ichVonSeite } from '../direkt/ich.js'
import { fkt } from './gefahr.js'

const L = (x) => (Array.isArray(x) ? x : []), r2 = (v) => Math.round(v * 100) / 100
const plusTage = (iso, n) => new Date(Date.parse(iso + 'T12:00:00Z') + n * 864e5).toISOString().slice(0, 10)
const tagVon = (m) => berlinTeile(m).tag
const nicht = (grund) => ({ grund })

/* ---------- Mehrkosten ---------- */
const mitte = (l) => { const s = [...l].sort((a, b) => a - b), h = s.length >> 1; return s.length % 2 ? s[h] : (s[h - 1] + s[h]) / 2 }
/** Entfernung (einfach) : aus den eigenen Tankanfragen, sonst gemessen, sonst das Mittel der Kollegen, sonst fehlt sie (null). Die nächste Woche füllt nur Lücken. */
function streckeVon(Z) {
  const eigen = new Map(), gemessen = new Map(), je = new Map(), idx = (K, pid) => K.p[+String(pid).slice(1)], dazu = (b, km) => { if (!je.has(b)) je.set(b, []); je.get(b).push(km) }
  for (const [pid, b, km] of L(Z.km)) { eigen.set(idx(Z, pid) + '|' + b, km); dazu(b, km) }
  for (const [pid, b, km] of L(Z.kmMatrix)) gemessen.set(idx(Z, pid) + '|' + b, km)
  const N = (Z.naechste && Z.naechste.kern) || null
  if (N) {
    const war = new Set(je.keys())
    for (const [pid, b, km] of L(N.km)) { const k = idx(N, pid) + '|' + b; if (!eigen.has(k)) eigen.set(k, km); if (!war.has(b)) dazu(b, km) }
    for (const [pid, b, km] of L(N.kmMatrix)) { const k = idx(N, pid) + '|' + b; if (!gemessen.has(k)) gemessen.set(k, km) }
  }
  return (p, b) => { const k = p + '|' + b; return eigen.has(k) ? eigen.get(k) : gemessen.has(k) ? gemessen.get(k) : je.has(b) ? mitte(je.get(b)) : null }
}
const arbeitAb = (von, bis, an) => { const d = bis - von, rest = Math.max(0, d - Math.max(0, an - von)); return Math.min(arbzgArbeitsMinuten(rest), ...[361, 541, 600].filter((x) => x > rest && x <= d).map(arbzgArbeitsMinuten)) }
/** Die Empfehlung ohne die Schichten, zu denen niemand mehr rechtzeitig käme. Fehlt eine Fahrzeit, wird nichts gestrichen. */
function erreichbar(wahl, { jetzt, fahrMin, puffer }) {
  const zuSpaet = (s) => {
    const l = L(s.bes).filter((q) => q.p >= 0).map((q) => { const m = q.fahrt ? q.fahrt.min : fahrMin(q.p, s.b); return m == null ? null : (m ? Math.max(jetzt, s.von - m - puffer) : Math.max(s.von, jetzt)) + m }); if (!l.length || l.includes(null)) return false
    const an = Math.max(...l), ganz = arbeitAb(s.von, s.bis, s.beginn), pl = ganz > 0 ? s.min / ganz : 1; return Math.min(s.min, Math.round(pl * (an >= s.bis ? 0 : arbeitAb(s.von, s.bis, an)))) === 0
  }
  const da = wahl.filter((s) => !zuSpaet(s)); return da.length ? da : wahl
}
/** Was die Empfehlung kostet : Fahrten hin und zurück, Betten, Fahrzeugwechsel. Was die App nicht kennt, fehlt und wird gezählt, nie 0 €. */
export function kostenVon(wahl, { kern: Z, fahrt, bett }) {
  const T = Z.tarif || {}, satz = T.regel === 'km_satz', S = Z.standard || {}, strecke = streckeVon(Z), nacht = new Map(L(Z.nacht).map((q) => [q[0], q[1]])); if (Z.naechste && Z.naechste.kern) for (const q of L(Z.naechste.kern.nacht)) if (!nacht.has(q[0])) nacht.set(q[0], q[1])
  const fahrMin = (p, b) => { const km = strecke(p, b); return km == null || !fahrt || !fahrt.kmh ? null : Math.round(km / fahrt.kmh * 60) }, regel = bett || { km: 400, min: 180 }
  const ohneTarif = Z.geldSicht === false || (satz ? T.kmSatz == null : T.preis == null || T.verbrauch == null || T.toleranz == null), betrag = (km) => (ohneTarif ? null : satz ? r2(km * T.kmSatz) : r2(km * (1 + T.toleranz / 100) * T.verbrauch / 100 * T.preis))
  const grp = new Map(), wagen = new Set()
  for (const s of erreichbar(wahl, { jetzt: Z.jetzt, fahrMin, puffer: (fahrt && fahrt.puffer) || 0 })) { for (const q of L(s.bes)) { const k = q.p + '|' + s.b; if (!grp.has(k)) grp.set(k, { p: q.p, b: s.b, n: 0 }); grp.get(k).n++ } if (s.fz && s.fz.art !== 'bleibt') wagen.add(s.fz.f) }
  let km = 0, sprit = 0, betten = 0, ohneKm = 0, ohnePreis = 0, ohneBett = 0, naechte = 0
  for (const g of grp.values()) {
    const w = strecke(g.p, g.b), zeit = fahrMin(g.p, g.b), b = (w != null && w >= regel.km) || (zeit != null && zeit >= regel.min), n = b ? 1 : g.n
    if (w == null) ohneKm += n; else { km += w * 2 * n; const je = betrag(w * 2); if (je == null) ohnePreis += n; else sprit += r2(je * n) }
    if (b) { naechte += g.n; const e = nacht.has(g.b) ? nacht.get(g.b) : S.nacht ?? null; if (e == null) ohneBett += g.n; else betten += g.n * e }
  }
  const wp = S.fahrzeug ?? null, wechsel = wagen.size && wp != null ? r2(wagen.size * wp) : 0
  return { euro: r2(sprit + (naechte > ohneBett ? r2(betten) : 0) + wechsel), km, ohneKm, ohnePreis, ohneBett, ohneWechsel: wp == null ? wagen.size : 0 }
}

/* ---------- Erfahrung : dieselbe Regel wie in der App (zwillingRegler/verhalten/bestaetigungRisiko.js), ohne Probe ---------- */
const abzug = (e, neu) => { const g = L(e && e.g8); return Math.max(L(e && e.dw)[1] || 0, neu) > 0 || (g[0] > 0 && ((g[1] >= 4 && g[2] / g[1] >= .25) || (g[4] >= 2 && g[5] / g[4] >= .5) || g[3] >= 2)) }

/* ---------- Fristen ---------- */
const FA = { 'absage-gemeldet': 'Absage, Ersatz fehlt', abgesagt: 'Absage, Ersatz fehlt', pflicht: 'Prüfungsschein fehlt', abwesend: 'Person ist abwesend' }
const HAUS = { el: 'einsatzleitung', mi: 'mitarbeiter', sa: 'sakra', ln: 'berichte', pm: 'projektmanager', tl: 'teamleiter', fp: 'fuhrpark', fg: 'fahrgemeinschaft', kr: 'kraftstoff', uk: 'unterkunft', ma: 'material', vw: 'verwaltung', qm: 'qm', st: 'finanzen', gf: 'chefin' }
const RXS = /^(?:\d+ Schicht(?:en, zuerst)?: )?(.+?), (?:Mo|Di|Mi|Do|Fr|Sa|So) (\d\d)\.(\d\d)\.(\d{4}), (\d\d:\d\d)–(\d\d:\d\d) Uhr/
const spanne = (tag, a, b) => { const von = berlinMinuten(tag, a); let bis = berlinMinuten(tag, b); if (bis <= von) bis += 1440; return { von, bis } }
function wasFehlt(gr, o) {
  const t = L(gr).map(fkt), k = (o || {}).k || '', fe = t.map((x) => /^(\d+) × (.+?) nicht besetzt/.exec(x) || /^(\d+) × (.+?) fällt aus/.exec(x)).filter(Boolean), n = fe.reduce((s, x) => s + +x[1], 0)
  if (n === 1) return fe[0][2] + ' fehlt'; if (/Niemand/.test(k)) return 'niemand eingeteilt'; if (n) return n + ' Personen fehlen'
  return t.some((x) => /Fahrzeug/.test(x)) ? (/TÜV/.test(k) ? 'Auto ohne TÜV' : 'Fahrzeug fehlt') : t[0] || 'Team nicht vollständig'
}
/** Schichten, die ohne Handeln nicht stattfinden : [{ o, bn, was, von }] */
function schichtenOhne({ D1, D2, K, jetzt, woche }) {
  const O = L(D1.o), m = new Map(), neu = (k, q) => { if (!m.has(k)) m.set(k, q) }, opt = woche.opt.length ? woche.opt[0].wahl : []
  for (const s of woche.woche) if (s.off > 0 && s.bis > jetzt) neu(s.o >= 0 ? s.o : s.id, { o: s.o, bn: s.bn, von: s.von, was: wasFehlt(s.gr, O[s.o]) })
  for (const x of opt) if (x.bis > jetzt && !x.bes.length && x.fz && x.fz.art === 'neu') neu(x.o >= 0 ? x.o : x.id, { o: x.o, bn: x.bn, von: x.von, was: 'Fahrzeug fehlt' })
  for (const q of L(K.h[0].rot)) {
    const o = q[5] ? q[5][2] : null; if (o == null || m.has(o)) continue; const x = O[o], z = x && /^(\d\d:\d\d)–(\d\d:\d\d) Uhr/.exec(L(x.q)[0] || ''), t = x && (/^(\d\d)\.(\d\d)\.(\d{4})/.exec(x.f || '') || /(\d\d)\.(\d\d)\.(\d{4})/.exec(x.u || '')); if (!z || !t) continue
    const fe = /^Es fehlt: (.+?)\.(?: |$)/.exec(q[1] || ''); m.set(o, { o, bn: x.n, von: spanne(`${t[3]}-${t[2]}-${t[1]}`, z[1], z[2]).von, was: /Fahrzeug/.test(q[1]) ? 'Fahrzeug fehlt' : fe ? fkt(fe[1]) + ' fehlt' : 'Person fehlt' })
  }
  for (const f of L(D2.f)) {
    const so = (/^(absage-gemeldet|abgesagt|pflicht|abwesend|tuev|fahrzeug|niemand|posten)-(?!bedarf)/.exec(f.id) || [])[1]; if (!FA[so]) continue
    for (const q of L(f.fo)) { const z = RXS.exec(String(q[1] || '')); if (!z) continue; const s = spanne(`${z[4]}-${z[3]}-${z[2]}`, z[5], z[6]), o = q[5] >= 0 ? q[5] : -1; if (s.bis > jetzt) neu(o >= 0 ? o : z[1] + s.von, { o, bn: z[1], von: s.von, was: FA[so] }) }
  }
  const heute = tagVon(jetzt); return [...m.values()].map((s) => ({ ...s, zr: s.von <= jetzt + 60 ? 0 : tagVon(s.von) === heute ? 1 : 2 }))
}
const sorteF = (q, O) => {
  const o = q[5] ? O[q[5][2]] : null, a = o ? o.a : '', t = q[1] + ' ' + q[2], h = HAUS[q[0]] || q[0]
  return a === 'schicht' ? (/Zusage/.test(t) ? 'zusage' : 'schicht') : /^Prüfungsschein/.test(q[1]) ? 'schein' : /TÜV/.test(t) ? 'tuev' : /Versicherung/.test(t) ? 'vers' : /Leistungsnachweis|\bLN\b/.test(t) || h === 'berichte' ? 'ln' : /Tankbeleg/.test(t) ? 'beleg' : h === 'kraftstoff' ? 'tank' : h === 'verwaltung' ? 'nachweis' : h === 'material' ? 'material' : /Abwesenheit|Urlaub|Antrag/.test(q[1]) ? 'antrag' : h === 'unterkunft' ? 'bett' : /Rechnung/.test(t) || h === 'finanzen' ? 'rechnung' : h === 'fuhrpark' ? 'wagen' : /^BS |Schichten: /.test(t) || h === 'projektmanager' || h === 'projekte' ? 'projekt' : a === 'aufgabe' || /Aufgabe/.test(t) ? 'aufgabe' : 'sonst'
}
const vorbei = (q) => /^(Abgelaufen|Bei der Prüfung als ungültig)|läuft nicht mehr/.test(q[2] || '')
/** Wie viele Sachen in dieser Stunde, heute und in 7 Tagen fällig sind : gleiche Baustelle, gleicher Grund = eine Sache. */
export function fristenZahl({ D1, D2, kern, kom = null }, woche) {
  const K = D2.m.kommt.k, O = L(D1.o), jetzt = kern.jetzt, heute = tagVon(jetzt), S = schichtenOhne({ D1, D2, K, jetzt, woche }), weg = new Set(S.map((s) => s.o)), je = (zr) => new Set(S.filter((s) => s.zr === zr).map((s) => s.bn + '|' + s.was)).size
  const datiert = (ab, bis) => {
    const g = new Set(); for (const q of L(K.fr)) { const m = /^(\d\d)\.(\d\d)\.(\d{4})/.exec(q[3] || ''), t = m ? `${m[3]}-${m[2]}-${m[1]}` : ''; if (!t || t < ab || t > bis || (q[5] && weg.has(q[5][2]))) continue; const s = sorteF(q, O); if (s === 'projekt' && S.length) continue; g.add(/^(schein|nachweis|tuev|vers|antrag)$/.test(s) ? s + t + (vorbei(q) ? '-vorbei' : '') : s === 'schicht' ? s + q[1] + q[2] : s) }
    return g.size
  }
  const ab7 = plusTage(heute, 1), bis7 = plusTage(heute, 7), fehlen = L(kom && kom.n3 && kom.n3.reihen).filter(([montag, , art, , r]) => { const l = L(r), z = l[l.length - 1]; return art === 'abwesenheit' && z && montag >= ab7 && montag <= bis7 && (z[1] || z[3]) }).length
  return { heute: je(0) + je(1) + datiert(heute, heute), woche: je(2) + datiert(ab7, bis7) + fehlen, vorbei: +K.ue || 0 }
}

/* ---------- je Frage die Fakten der Seite ; { grund } : nicht gelesen ---------- */
const OHNE_STADT = 'nicht gelesen: der Stand der Motoren. Im Digitalen Zwilling steht er'
export const FAKTEN = Object.freeze({
  fristen: (b, w) => (!w || !w.gelesen ? nicht('nicht gelesen: die Rechnung der Woche') : !(b.D2 && b.D2.m && b.D2.m.kommt && b.D2.m.kommt.k && L(b.D2.m.kommt.k.h).length) ? nicht(OHNE_STADT) : fristenZahl(b, w)),
  mehrkosten: (b, w) => { if (!w || !w.gelesen) return nicht('nicht gelesen: die Rechnung der Woche'); if (!b.fahrt) return nicht(OHNE_STADT); const geld = ichVonSeite(b.k).geld && b.kern.geldSicht !== false, x = w.opt[0]; return x && x.wahl.length ? { plan: true, geld, grenze: null, ...kostenVon(x.wahl, b) } : { geld } },
  erfahrung: (b, w) => { const P = b.ged && b.ged.p; if (!P || !b.ged.g) return nicht('nicht gelesen: die Antworten'); const neu = absagenDerWoche(b), l = L(b.D1 && b.D1.ma).map((_, i) => i).filter((i) => abzug(P[i], neu(i))), im = new Set(L(w && w.gelesen && w.opt[0] && w.opt[0].p)); return { personen: l.length, imPlan: l.filter((i) => im.has(i)).length, ohnePlan: !(w && w.gelesen) } },
  autopilot: (b) => { const A = b.ged && b.ged.auto && b.ged.auto.auftraege, du = (((((b.D2 || {}).m || {}).selbst || {}).a || {}).du) || {}; return !A || !A.status || A.n == null ? nicht('nicht gelesen: die Aufträge') : { pause: false, warten: A.status.wartet_ja || 0, einzeln: A.status.wartet_ja || 0, naechster: du.n || '' } },
})
/** Echte Absagen der letzten Tage, die frischere der beiden Lesungen (seite/entschieden.js) ; ein Name, den zwei Personen tragen, zählt bei keiner. */
function absagenDerWoche(b) {
  const n = new Map(), platz = new Map(), doppelt = new Set(); L(b.D1 && b.D1.ma).forEach((m, i) => { if (platz.has(m.n)) doppelt.add(m.n); else platz.set(m.n, i) })
  for (const a of L(b.entschieden && b.entschieden.antworten)) if (a.art === 'absage' && a.objekt && platz.has(a.person) && !doppelt.has(a.person)) { const i = platz.get(a.person); n.set(i, (n.get(i) || 0) + 1) }
  return (i) => n.get(i) || 0
}

const GRUPPE = Object.freeze({ motor_fristen: 'fristen', motor_mehrkosten: 'mehrkosten', motor_erfahrung: 'erfahrung', motor_autopilot: 'autopilot' })
export const istWert = (id) => Object.hasOwn(GRUPPE, id || '')
const gross = (t) => t.charAt(0).toUpperCase() + t.slice(1), NAME = { fristen: 'Fristen', mehrkosten: 'Mehrkosten', erfahrung: 'Erfahrung', autopilot: 'Autopilot' }, NR = { fristen: 5, mehrkosten: 6, erfahrung: 7, autopilot: 8 }
/** Dieselbe Stufe, dieselbe Zahl und derselbe Sinn wie das Schild der Stadt ; { zahl: null, grund } : nicht gelesen. */
export function wertAntwort(id, b) {
  const art = GRUPPE[id], f = FAKTEN[art](b, b.woche || null), motor = NR[art]; if (f.grund) return { zahl: null, grund: f.grund, motor }
  const x = instrument(art, f), zusatz = [x.dazu && !f.ohnePlan ? x.dazu : '', art === 'fristen' && f.heute && f.woche ? `In den 7 Tagen danach ${f.woche === 1 ? 'kommt 1 Sache' : `kommen ${f.woche.toLocaleString('de-DE')} Sachen`} dazu.` : ''].filter(Boolean)
  return { zahl: x.zahl ?? 0, motor, satz: `${NAME[art]}: ${x.wert ? `${/ mindestens$/.test(x.einheit) ? 'mindestens ' : ''}${x.wert} ${x.einheit.replace(' mindestens', '')} ${x.sinn}` : gross(x.sinn)}.`, dinge: [], zusatz, luecken: x.luecken.map((l) => l.was + '.') }
}
