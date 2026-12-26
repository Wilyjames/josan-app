// Fälle, Verlauf, die neun Motoren, Profile, Signale, Abläufe und Einstellungen: aus dem, was die Teile rechnen, wird D2 (Werkstatt: bauer/rest.mjs). Rein: kein Lesen, keine Uhr.
// Jeder Abschnitt steht für sich: Fehlt sein Teil oder bricht seine Form, ist er `null` und steht mit seinem Grund in `ng` („nicht gelesen“). Nie eine erfundene Null.
import { mitUnterkunft } from './ukMass.js'
import { s, zc } from './worte.js'; import { ueberblickDazu } from './ueberblick.js'
import { dranFuerFall } from '../dran.js'
import { WER } from '../faelle/lage.js'
import { kopfForm } from '../kopf/form.js'
import { berlin } from '../kontext.js'
import { alsVorschlag } from '../../vorschlagWort.js'

/** Häuser der App → Kürzel der Stadt */
export const ORT = { einsatzleitung: 'el', wochenplan: 'el', mitarbeiter: 'mi', sakra: 'sa', berichte: 'ln', projektmanager: 'pm', projekte: 'pm', teamleiter: 'tl', antraege: 'tl', fuhrpark: 'fp', fahrgemeinschaft: 'fg', kraftstoff: 'kr', unterkunft: 'uk', material: 'ma', verwaltung: 'vw', qm: 'qm', kommunikation: 'ko', finanzen: 'st', statistiker: 'st', chefin: 'gf', signale: 'rs', administrator: 'ad', lohn: 'lo', zwilling: 'zw' }
/** Profile der App → Kürzel der Stadt */
export const ROLLE = { einsatzleiter: 'el', fuhrpark: 'fp', verwaltung: 'vw', lnb: 'ln', unterkunft: 'uk', material: 'ma', mitarbeiter: 'mi', teamleiter: 'tl', projektmanager: 'pm', master: 'ad', lohn: 'lo', kraftstoff: 'kr', fahrgemeinschaft: 'fg', chefin: 'gf', statistiker: 'st', qm: 'qm', sakra: 'sa' }
export const ort = (o, bs) => o === 'baustelle' ? (bs >= 0 ? 'bs.' + bs : 'bs') : /^g[1-7]$/.test(o || '') ? o : ORT[o] || 'zw'
const FZ = { verloren: 'x', blockiert: 'x', 'in Verzug': 'x', abgelehnt: 'x', offen: 'w', wartet: 'w', prüfen: 'w', handelt: 'w', verursacht: 'w', betroffen: 'w', fertig: 'ok', 'nicht gelesen': 's' }
const txt = (a) => (a || []).map((q) => s(typeof q === 'string' ? q : q.text)), ohnePunkt = (a) => String(a || '').replace(/^.*\./, '')
/** Eine Liste ohne Doppel, mit ihrem Platz. */
const liste = (leerIst = 0) => { const l = [], M = new Map(); return { l, i: (v) => { if (leerIst && !v) return -1; let i = M.get(v); if (i == null) { i = l.length; l.push(v); M.set(v, i) } return i } } }

/** Namen und Kennungen → Index: Baustelle, Person, Ding (`KENN`: Kennung → [[Haus, Raum, Ding] …]). */
export function finder(D1, mitarbeiter) {
  const bsN = new Map(), maN = new Map(), maId = new Map(); D1.bs.forEach((b, i) => bsN.set(b.n.toLowerCase(), i)); D1.ma.forEach((m, i) => maN.set(m.n.toLowerCase(), i)); mitarbeiter.forEach((m, i) => maId.set(m.id, i))
  const lang = [...bsN.entries()].filter(([n]) => n).sort((x, y) => y[0].length - x[0].length)
  return { bsI: (n) => n == null ? -1 : bsN.get(s(n).toLowerCase()) ?? -1, maI: (n, id) => id && maId.has(id) ? maId.get(id) : n ? maN.get(s(n).toLowerCase()) ?? -1 : -1, bsIm: (t) => { const u = t.toLowerCase(), x = lang.find(([n]) => u.includes(n)); return x ? x[1] : -1 } }
}

/* ---------- Verlauf ---------- */
function verlaufTeil(V, D1, KENN, { bsI, maI }, kw, jetzt) {
  const EV = V.ereignisse, T = liste(), W = liste(1), HL = liste(), AR = liste(), t0 = EV.length ? Date.parse(EV[0].t) : jetzt
  const e = EV.map((x) => { const o = x.objekt && KENN[x.objekt]; return [Math.round((Date.parse(x.t) - t0) / 1000), HL.i(x.von), HL.i(x.nach), T.i(s(x.text)), W.i(s(x.wer)), bsI(x.baustelle), AR.i(ohnePunkt(x.art)), o ? o[0][2] : -1, maI(x.person, x.personId), ...(x.korrektur ? [[s(x.korrektur.was), s(x.korrektur.alt), s(x.korrektur.neu), x.korrektur.spaet]] : x.was ? [null] : []), ...(x.was ? [[x.was, x.tage || [], x.alt || x.altId ? maI(x.alt, x.altId) : -1, x.folge ? T.i(s(x.folge)) : -1]] : [])] })
  /* Zusagen der Woche: Welcher Eintrag hat die Schicht dorthin gebracht? Der letzte zur Schicht selbst oder zur ganzen Woche einer ihrer Personen. */
  const IDV = {}, jeSchicht = new Map(), jePerson = new Map(); for (const [id, l] of Object.entries(KENN)) if (/^schicht:\d+-\d+$/.test(id)) for (const [h, , i] of l) if (h === 'einsatzleitung') IDV[i] = id
  EV.forEach((x, n) => { if (/schicht_bestaetigt/.test(x.art) && x.objekt) jeSchicht.set(x.objekt, n); if (/woche_bestaetigt/.test(x.art) && x.kw === kw) jePerson.set(maI(x.person || x.wer, x.personId), n) })
  const ja = D1.bahn[2][2].map((i) => Math.max(jeSchicht.get(IDV[i]) ?? -1, ...D1.o[i].l.filter((x) => typeof x === 'string' && x.startsWith('ma.')).map((x) => jePerson.get(+x.slice(3)) ?? -1)))
  /* Stelle 10 einer Zeile, wenn Personen im Plan bewegt wurden: [tausch | raus | rein …, Tage der Schichten, die Person davor, was das noch ändert] */
  /* vs: bis hierher zurück (ms) ist der Verlauf gelesen ; fehlt es, ist er ganz da. Mehr holt die Seite mit { art:'lesen', verlaufAb } */
  /* kor: 1 = diese App liefert zu einer Korrektur beide Werte ; ohne sie sagt die Seite „noch nicht“ statt 0 */
  /* fi: [Platz, Kennungen …] : ab diesem Platz (acht Tage zurück) die Kennung jeder Zeile im Verlauf der App, damit der Film zu jeder Geste sagen kann, woher er sie hat */
  const f0 = EV.findIndex((x) => Date.parse(x.t) >= jetzt - 8 * 864e5), fi = f0 < 0 ? [0] : [f0, ...EV.slice(f0).map((x) => String(x.id || '').slice(0, 13))]
  /* fm: die Kennungen der Zeilen, die in einer anderen stehen (mehrere Zeilen, ein Ereignis), derselbe Zeitraum */
  const fm = (V.mit || []).filter(([, t]) => Date.parse(t) >= jetzt - 8 * 864e5).map(([i]) => String(i).slice(0, 13))
  return { kor: 1, e, fi, ...(fm.length ? { fm } : {}), t: T.l, w: W.l, hl: HL.l, ar: AR.l, t0, vs: V.seit || null, zs: ja.filter((k) => k >= 0).sort((a, b) => a - b), za: ja.length }
}

/* ---------- Fälle ---------- */
/** Die sieben Antworten (faelle/lage.js) für die Seite: jeder Text durch s(), eine Person in `ursache` als Platz statt Kennung, `wer` nach der Hand von heute. */
function lageSeite(x, DRAN, maI) {
  const g = x.lage; if (!g) return null
  const d = dranFuerFall(x, DRAN), wer = d && d.profil && d.profil !== (x.traegerRolle || x.zustaendig) && d.profil !== x.zustaendig && WER[d.profil] ? (d.fuer && WER[d.fuer] ? `${WER[d.fuer]} (heute vertreten durch: ${WER[d.profil]})` : WER[d.profil]) : g.wer, text = Object.fromEntries(['was', 'wen', 'seit', 'bis', 'warum', 'folge', 'tun', 'geste', 'quelle', 'versucht', 'seitUm', 'bisUm', 'ziel'].map((k) => [k, g[k] == null ? null : /Um$|^ziel$/.test(k) ? String(g[k]) : s(g[k])]))
  return { ...text, wer: s(wer), dringend: g.dringend, vorort: g.vorort ? { treffpunkt: s(g.vorort.treffpunkt), kontakt: g.vorort.kontakt ? s(g.vorort.kontakt) : null } : null, ursache: String(g.ursache).replace(/^(person|nachweis):(.+)$/, (m, a, id) => (maI(null, id) >= 0 ? `${a}:${maI(null, id)}` : m)), zahl: g.zahl, fehlt: g.fehlt.map((q) => ({ frage: q.frage, was: s(q.was), geste: q.geste ? s(q.geste) : null, ziel: q.ziel })) }
}
/** Die Lage eines Motors (motoren/motorLage.js): dieselben Fragen, nur Text. */
const lageKurz = (g) => (g ? { ...Object.fromEntries(['was', 'wen', 'seit', 'bis', 'warum', 'folge', 'tun', 'wer', 'quelle'].map((k) => [k, s(g[k])])), dringend: g.dringend } : null)
/** Bei wem der Fall jetzt liegt: die Hand des laufenden Vorgangs oder die Vertretung von heute (DRAN) ; ohne DRAN das zuständige Profil. */
const beiWem = (x, DRAN) => ROLLE[(dranFuerFall(x, DRAN) || {}).profil] || ROLLE[x.zustaendig], fuerWen = (x, DRAN) => ROLLE[(dranFuerFall(x, DRAN) || {}).fuer] || null   // A4 23.12: springt die Vertretung ein, steht das zuständige Profil dabei, sonst liest einer « Material » und der andere « Fuhrpark »
function faelleTeil(F, EV, KENN, { bsI, maI }, DRAN) {
  const genau = new Map(), nurText = new Map(); for (const y of EV) { const k = y.t + '\n' + y.text; if (!genau.has(k)) genau.set(k, y); if (!nurText.has(y.text)) nurText.set(y.text, y) }
  const person = (q) => { const p = (q.personen || [])[0] || {}; return [q.person || p.name || p.person || '', q.personId || p.personId] }
  const option = (o) => {
    const st = (o.schritte || []).map((q) => { const [p, id] = person(q), fz = q.fahrzeug && q.fahrzeug.neu !== false ? (typeof q.fahrzeug === 'string' ? q.fahrzeug : q.fahrzeug.name) : ''; return [s(q.text), s(p), maI(p, id), s(fz), (q.zuBestaetigen || (q.fahrzeug && q.fahrzeug.text ? [q.fahrzeug.text] : [])).map(s), typeof q.stunden === 'number' ? q.stunden : null] })
    const P = [...new Set(st.map((q) => q[1]).filter(Boolean))], W = [...new Set(st.map((q) => q[3]).filter(Boolean))]
    const titel = alsVorschlag(s(o.titel)) || [P.length ? (P.length === 1 ? P[0] + ' könnte einspringen' : P.length + ' Personen könnten einspringen') : '', W.length ? (W.length === 1 ? W[0] : W.length + ' Fahrzeuge') : ''].filter(Boolean).join(', ') || 'Vorschlag ' + 'ABCD'[(o.rang || 1) - 1]
    return { n: titel, t: s(o.satz), std: o.gerettet ?? null, si: o.sicher ?? 0, of: o.offen ?? null, w: (o.warum || []).map(s), s: st, p: P, f: W, neb: (o.nebenwirkungen || []).map((q) => [s(typeof q === 'string' ? q : q.text), typeof q === 'object' ? q.stunden ?? null : null]) }
  }
  return F.map((x) => {
    const b = bsI(x.baustelle), ro = {}, ob = []; for (const id of [x.objekt, ...(x.objekte || [])].filter(Boolean)) for (const [h, r, i] of KENN[id] || []) { if (ro[h] == null) ro[h] = r; if (!ob.includes(i)) ob.push(i) }
    const ev = (x.ereignisse || []).map((q) => { const v = q.von || genau.get(q.t + '\n' + q.text) || nurText.get(q.text); return [q.t, s(q.text), s(q.wer), v ? ort(v.von, b) : '', v ? ort(v.nach, b) : '', v ? bsI(v.baustelle) : -1, v ? ohnePunkt(v.art) : '', ...(q.folge || q.mehr ? [s(q.folge || ''), (q.mehr || []).map(s)] : [])] }).sort((p, q) => String(p[0]).localeCompare(String(q[0])))
    const er = x.ersatz && x.ersatz.geprueft ? { g: x.ersatz.geprueft, m: x.ersatz.moeglich, a: x.ersatz.ausgeschlossen, w: Object.entries(x.ersatz.warumNicht || {}).map(([k, n]) => [s(k), n]), p: (x.ersatz.personen || []).map((p) => [s(p.person), maI(p.person, p.personId), s(p.funktion), s(p.stand), (p.gruende || []).map(s)]) } : null
    const ab = x.ablauf && x.ablauf.name ? { n: s(x.ablauf.name), a: s(x.ablauf.art), j: x.ablauf.schritt, v: x.ablauf.von, s: (x.ablauf.schritte || []).map((q) => [s(q.titel), ort(q.ort, b), q.stand, s(q.frist), s(q.ende), ROLLE[q.profil] || 'zw', q.stufe ?? null, q.ort]) } : null
    const fo = (x.folgen || []).map((q) => [ort(q.ort, b), s(q.was), q.stunden ?? null, FZ[q.zustand] || 'w', q.ort, q.objekt && KENN[q.objekt] ? KENN[q.objekt][0][2] : -1])
    const wer = beiWem(x, DRAN), pr = new Set(['gf', wer, ROLLE[x.zustaendig], ...fo.map((q) => q[0]).filter((q) => q !== 'gf'), ...(ab ? ab.s.map((q) => q[5]) : [])].filter((q) => q && !/^(g\d|bs)/.test(q)))
    return { id: x.id, n: s(x.sorte), ti: s(x.titel), x: s(x.was), u: s(x.ursache), haus: x.ort === 'baustelle' && b >= 0 ? 'bs.' + b : x.ort, ort: ort(x.ort, b), b, ob: ob.slice(0, 40), ro, st: x.stunden ?? null, stt: s(x.stundenText), bis: s(x.frist), wer: wer || 'zw', ...(fuerWen(x, DRAN) ? { fuer: fuerWen(x, DRAN) } : {}), seit: s(x.seitDe || x.seitText || ''), z: x.zustand === 'geschlossen' ? 's' : zc(x.zustand), sig: s(x.signal), bed: (x.bedingungen || []).map((q) => [s(q.titel), s(q.text), zc(q.zustand)]), fo, er, opt: (x.optionen || []).slice(0, 4).map(option), oo: x.ohneOption ? (x.ohneOption.gruende || []).map(s) : [], g: (x.gesten || []).map((q) => s(typeof q === 'string' ? q : q.name)).filter(Boolean), ev, ab, bh: x.bahnhof || '', br: x.bruecke ? x.bruecke.replace('bed.', '') : '', p: [...pr], lt: (x.personen || []).map((q) => [s(q.name), s(q.stand || String(q.nachweis || '').split(' – ')[0]), q.stunden, maI(q.name)]), li: (x.eintraege || []).map((q) => { const o = q.objekt && KENN[q.objekt]; return [s(q.name), s(q.neben), zc(q.zustand), o ? o[0][2] : -1] }), wt: s(x.weitere || ''), pn: x.person ? [s(x.person), maI(x.person, x.personId)] : null, ...(x.sperre ? { sp: [x.sperre.ja == null ? 2 : x.sperre.ja ? 1 : 0, (x.sperre.fuer || []).map(s)] } : {}), lage: lageSeite(x, DRAN, maI) }
  })
}

/* Alle Fristen, dieselbe Regel wie im Motor: was nicht in Ordnung ist und eine Frist hat, dazu jeder TÜV */
const FRISTORTE = ['profil/einsatzleiter', 'fuhrpark', 'kraftstoff', 'antraege', 'projekte', 'berichte', 'verwaltung', 'qm', 'material', 'unterkunft', 'finanzen']
export function fristen(BAU) {
  const l = [], iso = (t) => { const q = /(\d\d)\.(\d\d)\.(\d{4})/.exec(String(t || '')); return q ? `${q[3]}-${q[2]}-${q[1]}` : null }, objekte = (d) => (BAU[d] && BAU[d].m && BAU[d].m.objekte) || []
  for (const d of FRISTORTE) for (const o of objekte(d)) { if (o.zustand === 'ok' || (d === 'profil/einsatzleiter' && o.art !== 'schicht')) continue; const f = iso(o.frist); if (f) l.push([f, d === 'profil/einsatzleiter' ? 'einsatzleitung' : d, o.name, o.grund, o.stunden ?? null, o.id]) }
  for (const o of objekte('fuhrpark').filter((x) => x.art === 'fahrzeug')) { const b = (o.bedingungen || []).find((x) => /^TÜV bis/.test(x.name)), f = b && iso(b.name); if (f) l.push([f, 'fuhrpark', o.name, b.name.replace('TÜV bis', 'TÜV läuft ab am'), null, o.id]) }
  return l.sort((a, b) => a[0].localeCompare(b[0]) || (b[4] || 0) - (a[4] || 0))
}

/* ---------- Neun Motoren: je Kürzel der Stadt [Feld, Form des Ergebnisses] ---------- */
function motorFormen({ bsI, maI, bsIm }, KENN, BAU, heute) {
  const schr = (q) => { const o = q.objekt && KENN[q.objekt], wo = s(q.wo || ''); return [wo, s(q.text), q.stunden ?? null, q.sicher ? 1 : 0, bsIm(wo + ' ' + s(q.text)), o ? o[0][2] : -1, s(q.person), s(typeof q.fahrzeug === 'object' && q.fahrzeug ? q.fahrzeug.name : q.fahrzeug)] }
  const hand = (l) => (l || []).map((q) => [s(q.text), ort(q.ort, -1)]), ueb = (u) => u ? { t: s(u.titel), st: u.stunden ?? null, a: (u.aktionen || []).map(s), h: hand(u.handarbeit) } : null
  const opz = (o) => o && ({ n: s(o.titel), t: s(o.satz), std: o.gerettet, si: o.sicher, of: o.offen, w: txt(o.warum), s: (o.schritte || []).map(schr), ges: o.schritteGesamt, neb: (o.nebenwirkungen || []).map((q) => [s(q.text), q.stunden ?? null, ort(q.ort, -1)]), h: hand(o.handarbeit) })
  const kopf = (id) => KENN[id] ? KENN[id][0] : null, plusT = (n) => new Date(Date.parse(heute + 'T12:00:00Z') + n * 864e5).toISOString().slice(0, 10), FRB = { heute: 0, 7: 7, 30: 30, 90: 90 }
  const kostenZeile = (q) => [bsI(q.baustellen[0]), s(q.titel), q.kostenBekannt, q.erloes, q.ergebnis, s(q.urteil), q.vollstaendig, s(q.warumUnvollstaendig), q.vertrag ? [q.vertrag.summe, q.vertrag.stundenSoll, q.vertrag.stundenIst, q.vertrag.positionen] : null, (q.kostenArten || []).map((y) => [s(y.name), y.betrag]), q.zeitraum ? [s(q.zeitraum.von), s(q.zeitraum.bis)] : null, (q.baustellen || []).map(s)]
  return {
    ziel: (z) => ({
      z: z.ziele.map((q) => ({ t: s(q.titel).replace(/^Ziel: /, ''), ok: q.erreichbar ? 1 : 0, x: s(q.satz), st: q.stunden, b: bsI((q.id.match(/^bau:(.*)$/) || [])[1]), p: (q.braucht.personen || []).map((p) => [s(p.name), maI(p.name, p.personId), s(p.funktion), p.schichten, txt(p.offen)]), f: (q.braucht.fahrzeuge || []).map((p) => [s(p.name), p.schichten, s(p.offen)]), fe: txt(q.braucht.fehlt), s: q.schritte.map(schr), ni: (q.nicht || []).map((p) => [s(p.baustelle), s(p.grund)]), u: ueb(q.uebernehmen) })),
      w: { ma: txt(z.woche.mandat), va: z.woche.varianten.map((q) => [s(q.titel), s(q.zustand), s(q.stunden), s(q.kosten), q.haelt ? 1 : 0]), x: s(z.woche.satz), hw: txt(z.woche.hinweise), ng: txt(z.woche.nichtGelesen), lage: lageKurz(z.woche.lage) },
    }),
    geht: (g) => ({ g: { x: s(g.satz), sch: g.schichten, so: g.schichtenOffen, st: g.stunden, b: g.baustellen.map((q) => [bsI(q.name), s(q.name), q.schichten, q.stunden, q.offen, s(q.geht), q.blockiert, (q.posten || []).map((p) => [s(p.wann), s(p.funktion), p.benoetigt, p.offen, s(p.text), p.frei]), Object.entries(q.bedingungen || {}).map(([k, v]) => [k.replace('bed.', ''), v.je, (v.fehlt || []).map((y) => [s(y.text), y.zahl])])]), ng: txt(g.nichtGelesen), we: (g.weitere || []).map((q) => [s(q.kw), s(q.von), s(q.bis), s(q.stand)]) } }),
    folgen: (g) => ({ e: { n: g.ereignisse, v: g.vorgaenge, a: Object.entries(g.jeArt).map(([k, n]) => [s(k), n]), l: g.laufend.map((q) => [s(q.name), q.zahl]), li: g.liste.map((q) => [s(q.titel), s(q.wo), ort(q.ort, -1), q.stunden, s(q.frist), (q.profile || []).map((p) => [ort(p.ort, -1), s(p.name), s(p.rolle)]), txt(q.pruefen), txt(q.fertigWenn), s(q.ab), s(q.ohne), s(q.seit), s(q.person), q.team]), w: g.wartetBeiSchritt.map((q) => [s(q.name), q.schritt, q.von, s(q.titel), ort(q.ort, -1), s(q.frist), s(q.text), s(q.wo), q.stunden, s(q.ohne), s(q.seit)]) } }),
    plan: (p) => ({ p: { x: s(p.satz), v: p.suche.vollstaendig ? 1 : 0, k: p.suche.knoten, o: p.optionen.map(opz), kr: { t: s(p.krise.titel), x: s(p.krise.satz), oh: s(p.krise.ohneHandeln && p.krise.ohneHandeln.text), fr: p.krise.fristen.map((q) => [bsI(q.baustelle), s(q.baustelle), s(q.wann), s(q.rest), q.stunden, txt(q.gruende), ort(q.ort, -1)]), pl: p.krise.plaene.map((q) => [s(q.titel), q.fehlt ? 1 : 0, s(q.grund), opz(q.option)]), em: p.krise.empfohlen, lage: lageKurz(p.krise.lage) }, en: { x: s(p.engsteNacht.ausgang.text), d: s(p.engsteNacht.ausgang.datum), v: (p.engsteNacht.verstehen || []).map((q) => [s(q.funktion), q.bedarf, q.offen, q.reserve, q.spielraum, s(q.text)]), e: s(p.engsteNacht.engpass), st: s(p.engsteNacht.stoerung) } } }),
    halt: (h) => ({ h: { x: s(h.satz), g: h.geprueft, p: h.punkte.map((q) => [q.art, s(q.name), maI(q.name, q.id), q.verloren, q.betroffen, q.baustellen.map((y) => [bsI(y), s(y)]), s(q.text), q.einzelpunkt ? 1 : 0]), b: h.baustellen.map((q) => [bsI(q.name), s(q.name), q.punkte, q.stunden]), s: h.szenarien.map((q) => [s(q.titel), q.schritte.map((y) => [s(y.t), s(y.satz), y.verloren, y.offen, (y.orte || []).map((o) => ort(o, -1)), y.bester ? s(y.bester.titel) + ': ' + s(y.bester.satz) : '', s(y.ohne)])]), ng: txt(h.nichtGelesen) } }),
    kommt: (k) => {
      if (!BAU) throw new Error('die Fristen der Häuser fehlen')
      const FRI = fristen(BAU), frz = ([f, d, n, g, st, id]) => [ort(d, -1), s(n), s(g), s(f), st, kopf(id), d], kuenftig = FRI.filter((y) => y[0] >= heute), voraus = {}; for (const q of k.voraus) { const y = s(q.titel) + '|' + s(q.frist); voraus[y] = (voraus[y] || 0) + 1 }
      return { k: { fr: kuenftig.map(frz), fu: FRI.filter((y) => y[0] < heute).map(frz), x: s(k.satzStoerungen), ue: k.ueberfaellig, seit: s(k.gemessenSeit), wo: k.wochen, h: k.horizonte.map((q) => ({ k: q.key, t: s(q.titel), von: s(q.von), bis: s(q.bis), n: q.fristen ?? (q.rot || []).length, sch: q.schichten ? [q.schichten.anzahl, q.schichten.personen] : null, jo: Object.entries(q.jeOrt || {}).map(([o, n]) => [ort(o, -1), n, o]), li: q.key in FRB ? kuenftig.filter((y) => y[0] <= plusT(FRB[q.key])).length : 0, rot: Array.isArray(q.rot) ? q.rot.map((y) => [s(y.titel), s(y.text), s(y.ab), s(y.geste), y.stunden ?? null, y.objekt ? kopf(y.objekt) : null]) : [], be: (q.beginnt || []).map((y) => s(y.text)), gr: s(q.grundlage), ve: s(q.verlaesslich), pr: Array.isArray(q.prognose) ? q.prognose.map((y) => s(y.satz || y.text || '')).filter(Boolean) : [] })), vo: Object.entries(voraus).map(([y, n]) => [...y.split('|'), n]), lw: k.letzteWoche.map((q) => [q.bahnhof, q.prognose, q.ist, s(q.satz)]) } }
    },
    kosten: (c) => ({ c: { x: s(c.satz), w: s(c.warum), lohn: s(c.lohn), g: c.gesamt, r: c.regeln, p: c.projekte.map(kostenZeile), b: c.baustellen.map(kostenZeile).sort((a, b) => (b[2] || 0) - (a[2] || 0)) } }),
    gelernt: (l) => ({ l: { x: s(l.satz), vo: l.vorschlaege, en: l.entschieden, au: l.ausgefuehrt, wo: l.wochenGemessen, ge: [l.geloest.zahl, l.geloest.mitteTage, l.geloest.jeArt.map((q) => [s(q.name), q.zahl])], st: (Array.isArray(l.stufen) ? l.stufen : l.stufen.stufen).map((q) => [q.nr, s(q.wort), s(q.weiss)]), et: s(l.entscheidungenText), ei: (l.einstellungenGeaendert || []).map((q) => [s(q.art), q.zahl, s(q.zuletzt)]) } }),
    selbst: (a) => ({ a: { x: s(a.satz), x28: s(a.satz28), st: a.stufen.map((q) => [q.n, s(q.name), s(q.rolle), q.anzahl]), re: a.regeln.map((q) => [s(q.bereich), q.stufe, s(q.wort), s(q.seit), s(q.grund)]), du: { l: s(a.durchgang.letzter), n: s(a.durchgang.naechster), t: s(a.durchgang.takt), v: a.durchgang.schlaegtVor, li: a.durchgang.vorschlaege.map((q) => [s(q.titel), q.zahl, s(q.braucht), q.stufe, s(q.zuletzt)]) }, be: a.bereiche.map((q) => [q.id, s(q.name), q.aktionen, q.jeStufe, q.meist.stufe, q.grenze, q.machtSelbst, q.fragtOderMeldet, q.lohnGeschlossen]), lohn: s(a.lohn) } }),
  }
}
export const MOTOREN_NAMEN = ['ziel', 'geht', 'folgen', 'plan', 'halt', 'kommt', 'kosten', 'gelernt', 'selbst']

/* ---------- Profile, Stunde, Signale, Abläufe, Einstellungen ---------- */
function profile(P) {
  const l = {}
  for (const p of P.profile) {
    const r = p.regelkreis || {}, d = p.dran || {}
    l[ROLLE[p.id]] = { n: s(p.name), ro: s(p.rolle), tr: ((p.personen || {}).traeger || []).map((q) => s(typeof q === 'string' ? q : q.name)).filter(Boolean), vt: s((p.vertretung || {}).text), z: (p.zahlen || []).map((q) => [s(q.name), s(q.text), q.davonRot ?? null, s(q.quelle)]), zt: s(p.zustandText),
      rk: r.schritte ? { ziel: s(r.ziel), satz: s(r.satz), abw: s(r.abweichung), s: r.schritte.map((q) => [s(q.name), s(q.wert), s(q.neben), s(q.zustand)]), zi: (r.ziele || []).map((q) => [s(q.text), s(q.standText), s(q.stand), s(q.grund)]), zt: s(r.zieleText), st: (r.stoerungen || []).map((q) => [s(q.text), q.anzahl ?? null, s(q.stand)]), nb: s(r.naechsterBlick) } : null,
      ma: (p.massnahmen || []).map((q) => [s(q.text), s(q.fall), s(q.wo), s(q.anzahlText), s(q.stundenText), s(q.grund), (q.fenster || []).map(s)]), he: (p.hebel || []).map((q) => [s(q.text), s(q.stufeText)]), er: p.erledigt ? [p.erledigt.wahr ? 1 : 0, s(p.erledigt.satz), (p.erledigt.offen || []).map(s)] : null,
      dr: { g: d.gesamt ?? null, ja: (d.jeArt || []).map((q) => [s(q.name), q.zahl, q.rot || 0, ort(q.ort, -1)]), top: (d.top || []).map((q) => [s(q.text), s(q.ursache), q.schwere === 'rot' ? 'x' : 'w', s(q.baustelle), s(q.was), s(q.frist), ort(q.ort, -1), s(q.person)]) }, la: p.last ? [p.last.eigen, p.last.alle, p.last.heute, p.last.uebernommen ?? null, p.last.abgegeben ?? null, p.last.an ? ROLLE[p.last.an] || null : null, s(p.last.bis), (p.last.von || []).map((q) => ROLLE[q]).filter(Boolean), p.last.stand || null] : null, an: (p.ansichten || []).map((q) => (q.name || []).map(s)), mo: (p.module || []).map((q) => q.id) }
  }
  return { l, eng: P.engpass, su: P.summe, fu: (P.funktionen && P.funktionen.liste || []).map((q) => [s(q.name), ROLLE[q.profil] || 'zw', (q.traeger || []).length, (q.vertretung || []).length, s(q.heute), s(q.naechsteLuecke && (q.naechsteLuecke.text || q.naechsteLuecke)), q.zurueck ? (q.zurueck.bis ? 'bis ' + s(q.zurueck.bis) : 'Ende offen') : '']), fs: s(P.funktionen && P.funktionen.satz) }
}
function stunde(S, KENN) {
  const dg = (l) => (l && l.objekte || []).map((q) => (KENN[q] || []).find((y) => y[0] === 'einsatzleitung')).filter(Boolean).map((y) => y[2])
  return { su: S.summe, wo: S.woche52 || S.woche, eng: S.engpass, ...(S.verlorenWo ? { vw: S.verlorenWo.map((q) => [s(q.name), (q.profil && ROLLE[q.profil]) || '', q.stunden, q.wo.map((y) => [s(y.text), y.stunden, y.laeuft ? 1 : 0])]), vz: s(S.verlorenZeit) } : {}), b: S.bahnhoefe.map((q) => ({ n: s(q.name), o: ort(q.ort, -1), w: s((q.verantwortlich || {}).name), x: s(q.satz), j: [q.jetzt.soll, q.jetzt.ist, q.jetzt.fehlt, q.jetzt.unterwegs, q.jetzt.verloren, s(q.jetzt.nichtGelesen), s(q.jetzt.istQuelle)], wo: Object.entries(q.woche || {}).map(([k, v]) => [s(k), v.schichten, v.stunden]), z: q.wartezeit ? [s(q.wartezeit.text), q.wartezeit.medianTage, q.wartezeit.wartend] : null, g: (q.gruende || []).map((y) => [s(y.text), y.zahl]), p: s((q.prognose7 || {}).satz), wf: dg(q.wartetFaellig) })), k: S.wochen.map((w) => [s(w.kw), s(w.montag), s(w.sonntag), w.summe || null, s((w.engpass || {}).name), (w.engpass || {}).stunden ?? null, (w.bahnhoefe || []).map((q) => [q.ist, q.fehlt, q.verloren])]) }
}
const signale = (S) => ({ n: S.anzahl, o: S.offenGesamt, l: S.signale.map((q) => [s(q.name), s(q.wann), s(q.kanalText), (q.anOrte || []).map((y) => ort(y, -1)), ort(q.ort, -1), s(q.frist), s(q.familie), q.ablauf ? [q.ablauf.nummer, s(q.ablauf.name), q.ablauf.schritt, s(q.ablauf.schrittTitel)] : null, q.offen, q.letzte30, s(q.zuletzt), s(q.wirkung && (q.wirkung.text || q.wirkung.satz || (typeof q.wirkung === 'string' ? q.wirkung : ''))), q.ort || '', q.ursache || '', q.regeln || []]), oh: S.ohneSignal.map((q) => [s(q.name), q.offen]) })
function ablaeufe(S) {
  const platz = new Map(); S.modelle.forEach((y, i) => { if (!platz.has(y.id)) platz.set(y.id, i) })
  return { z: S.zahlen, be: Object.entries(S.bereiche).map(([k, v]) => [k, s(typeof v === 'string' ? v : v.name)]), k: S.katalog.map((q) => [s(q.n), q.b, q.s.map(([a, p, m]) => (ROLLE[m] ? [s(a), ROLLE[p] || 'zw', ROLLE[m]] : [s(a), ROLLE[p] || 'zw'])), q.f || [], q.st ?? null, q.dk ?? null, q.l ? 1 : 0]), m: S.modelle.map((q) => [s(q.name), s((q.platz || {}).zeile), (q.platz || {}).bahnhof || (q.platz || {}).bruecke || '', q.schritte.map((y) => [s(y.titel), ort(y.ort, -1), s(y.frist), s(y.endet), s(y.stufeText)])]), l: S.laufend.map((q) => [s(q.name), platz.get(q.id) ?? -1, q.schritt, q.von, s(q.seit), (q.motive || []).map(s), s((q.traeger || {}).text), q.schritte.map((y) => [s(y.titel), ort(y.ort, -1), s(y.stand), s(y.frist)])]), f: S.folgen.map((q) => [q[0], q[1], s(q[2])]) }
}
function einstellen(S) {
  const g = {}; for (const [h, x] of Object.entries(S.gebaeude)) g[h] = { m: x.moeglich ?? null, h: s(x.hinweis), l: x.einstellungen.map((q) => [s(q.name), s(q.satz), s(q.gruppe), q.form, q.wert, s(q.text), s(q.einheit), q.min, q.max, q.schritt, (q.optionen || []).map((y) => [y.wert, s(y.text), y.gesperrt ? 1 : 0]), s(q.herkunft), s(q.seit), q.empfohlen ?? null, q.darf ? 1 : 0, s(q.warumNicht), (q.wirkung || []).map((y) => [y.wert, s(y.text), s(y.satz), (y.saetze || []).map(s), y.stunden ? y.stunden.differenz : null]), s(q.wirkungHinweis), q.id || '']) }   // 18 : la clé du réglage ; la page la rend telle quelle à l'app (einst-app.js), sans chercher par le nom
  return { z: S.zahlen, st: S.stufen, g, ...(S.offen ? { o: 1 } : {}) }
}

/**
 * Alles zusammen. `D1`, `KENN` (Kennung → Plätze) und `mitarbeiter` (Stammdatei, in der Reihenfolge von D1) sind Pflicht; jeder andere Teil darf fehlen.
 * → D2 { f, e, t, w, hl, ar, t0, zs, za, m, um, sh, pr, si, ab, ei, kz } ; fehlt etwas, dazu `ng`: [[Abschnitt, Grund] …].
 */
export function restForm({ D1, KENN, mitarbeiter, heute, kw, jetzt, BAU: BAU0 = null, SAKRA = null, VERLAUF = null, FAELLE = null, MOTOREN = null, STUNDE = null, PROFILE = null, SIGNALE = null, ABLAEUFE = null, EINSTELLEN = null, kommtH = null, haltS = null, DRAN = null, FRISTWERK = null }) {
  const BAU = mitUnterkunft(BAU0, SAKRA)
  const ng = [], F = finder(D1, mitarbeiter)
  const teil = (name, da, fn) => { if (!da) { ng.push([name, 'nicht gelesen']); return null } try { return fn() } catch (e) { ng.push([name, String((e && e.message) || e).slice(0, 160)]); return null } }
  const v = teil('verlauf', VERLAUF, () => verlaufTeil(VERLAUF, D1, KENN, F, kw, jetzt)) || { e: null, t: [], w: [], hl: [], ar: [], t0: jetzt, zs: [], za: null }
  const faelle = Array.isArray(FAELLE) ? FAELLE : FAELLE && FAELLE.faelle, f = teil('faelle', faelle, () => faelleTeil(faelle, (VERLAUF && VERLAUF.ereignisse) || [], KENN, F, DRAN))
  const m = {}, je = new Map(((MOTOREN && MOTOREN.motoren) || []).map((q) => [q.id, q])), formen = motorFormen(F, KENN, BAU, heute)
  for (const id of MOTOREN_NAMEN) { const q = je.get(id), r = teil('motor ' + id, q && q.ergebnis, () => formen[id](q.ergebnis)); if (q) m[id] = { n: s(q.name), macht: s(q.macht), wort: r ? s(q.wort) : 'nicht gelesen', satz: r ? s(q.satz) : 'Nicht gelesen.', um: s(q.um), ...r } }
  /* K1 rechnet die drei Horizonte (KOMMTBAU: h1, heute, h7, hUhr) und die Szenarien (SZENBAU: s, sUhr) von jetzt an neu: beide legen sich über das, was in den Häusern steht */
  if (kommtH && m.kommt && m.kommt.k) { const von = { '1h': kommtH.h1, heute: kommtH.heute, 7: kommtH.h7 }; for (const h of m.kommt.k.h) Object.assign(h, von[h.k]); if (kommtH.hUhr) m.kommt.k.hUhr = kommtH.hUhr }
  if (haltS && m.halt && m.halt.h) { m.halt.h.s = haltS.s; if (haltS.sUhr) m.halt.h.sUhr = haltS.sUhr }
  const D2 = { f, ...(v.kor ? { kor: 1 } : {}), e: v.e, ...(v.fi && v.fi.length > 1 ? { fi: v.fi } : {}), ...(v.fm ? { fm: v.fm } : {}), t: v.t, w: v.w, hl: v.hl, ar: v.ar, t0: v.t0, ...(v.vs ? { vs: v.vs } : {}), zs: v.zs, za: v.za, m, um: s(MOTOREN && MOTOREN.quelle), sh: teil('stunde', STUNDE, () => stunde(STUNDE, KENN)), pr: teil('profile', PROFILE, () => profile(PROFILE)), si: teil('signale', SIGNALE, () => signale(SIGNALE)), ab: teil('ablaeufe', ABLAEUFE, () => ablaeufe(ABLAEUFE)), ei: teil('einstellen', EINSTELLEN, () => einstellen(EINSTELLEN)) }
  /* G11: die Zahlen im Kopf der Stadt, eine Rechnung für alle, die sie zeigen */
  D2.kz = STUNDE && STUNDE.schichten ? teil('kopfzahlen', 1, () => kopfForm({ schichten: STUNDE.schichten, faelle: faelle || null, heute, uhr: berlin(jetzt).uhr, KENN }, { s, bsI: F.bsI, ROLLE })) : null   // ohne die Woche sagt es schon „stunde“
  if (VERLAUF && VERLAUF.abgeschnitten) ng.push(['verlauf', 'nur die letzten Einträge gelesen'])
  if (ng.length) D2.ng = ng
  return ueberblickDazu(D2, { faelle, ABLAEUFE, DRAN, PROFILE, FRISTWERK })
}
