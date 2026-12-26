// D1, die Häuser der Stadt: Dinge, Namen, 24 Häuser, jede Baustelle, jede Person, Bahnhöfe, Brücken, Plätze (Werkstatt: bauer/bauen.mjs). Rein.
// Ein Haus ohne Lesung bleibt stehen und sagt es: seine Räume heißen „Nicht gelesen.“, nie „hier wartet nichts“.
import { buendeln, mitFahrern, mitSchicht } from './buendeln.js'
import { ablaufName } from '../ablaufNamen.js'
import { genau, s, zc } from './worte.js'
import { NAME as INFO_NAME } from '../../../../lib/planAuskunft1223.js'
import { absageSicht, baustellenRot, roteSchichten } from './absage.js'
import { vorOrtSicht } from './vorOrt.js'
import { ding, linkId } from './ding.js'
import { MEHR_NAME, mehrVon } from './mehr.js'
import { ANSCHLUSS_NAME, NICHT_FREI } from '../anschluss/dinge.js'
import { HAUS_LISTE } from './hausListe.js'
import { qmSechs } from './qmRaeume.js'
import { mitRecht, trennen } from '../rechteHaus.js'
import { antwortMitDingen, raumInhalt, dinge as dingeZahl } from './raumInhalt.js'
import { leerSatz } from './leerGrund.js'
import { standSatz } from '../hilfe/luecke.js'
import { mitPlus } from './raeumePlus.js'
import { mitPsa } from './psaRaum.js'
import { baustellenSetzen, personenSetzen } from './plaetze.js'
const L = (x) => (Array.isArray(x) ? x : [])
const NICHT = 'Nicht gelesen.', BALD = 'Wird gelesen.', ZU = 'Für dein Profil nicht sichtbar.'
const PROFIL = { einsatzleitung: 'profil/einsatzleiter', projektmanager: 'profil/projektmanager', statistiker: 'profil/statistiker', chefin: 'profil/chefin', administrator: 'profil/master', teamleiter: 'profil/teamleiter' }
const MOEBEL = { radar: 'radar', tafel: 'tafel', telefon: 'telefon', regal: 'regal', hof: 'schluessel', gleis: 'gleis', buero: 'buero', akten: 'akten', bank: 'bank', schalter: 'schalter', parkplatz: 'parkplatz', schreibtisch: 'buero', pult: 'pult', tresor: 'tresor', postfach: 'postfach', besprechung: 'runde', runde: 'runde', fach: 'postfach', betten: 'bett' }
const FENSTER = { Fzliste: 'Fahrzeuge', Fzzuord: 'Fahrzeug zuordnen', Fzprotokoll: 'Übergabe-Protokoll', Fzpostfach: 'Fuhrpark-Postfach', Fzfuehrerschein: 'Führerscheine', Fzadac: 'ADAC', Fzwartung: 'Wartung', Fzereignis: 'Panne und Schaden', Fzfahrten: 'Fahrten', Fzversicherung: 'Kfz-Versicherung', Fzkosten: 'Fahrzeugkosten', Matverfolgung: 'Material-Verfolgung', Wa: 'Nachrichten senden', Unbest: 'Offene Bestätigungen', Durchfuehrung: 'Durchführung', Qmcockpit: 'QM-Cockpit', Gfcockpit: 'GF-Cockpit', Berichte: 'Berichte', Cockpit: 'Cockpit', Koord: 'Koordination', Todosall: 'Alle Aufgaben', Ziele: 'Ziele', Ueberwachung: 'Überwachung', Speicher: 'Speicher', Verlauf: 'Verlauf', Urlaubverw: 'Urlaubsverwaltung', Bestaetigungen: 'Bestätigungen', Kosten: 'Kosten', Psakleidung: 'PSA und Kleidung', Medizinisch: 'Medizinische Nachweise', Notation: 'Notation', Auditmappe: 'Audit-Mappe', Lohnauto: 'Lohn (bleibt außen)', Lohn: 'Lohn (bleibt außen)', Lohnmonat: 'Lohn (bleibt außen)', Loehne: 'Lohn (bleibt außen)' }
const BEDINGUNGEN = ['person', 'einweisung', 'fahrzeug', 'fahrt', 'unterkunft', 'material', 'kraftstoff', 'system']
const RZ = { blockiert: 0, offen: 1, ok: 2, ohne: 3 }, rang = (o) => (RZ[o.zustand] ?? 2) + (o.frist ? 0 : 0.5) - (o.vorn ? 1 : 0)
const txt = (a) => (a == null ? '' : typeof a === 'string' ? s(a) : s(a.text || a.satz || a.kurz || ''))
/** Was blockiert ist, aber in keinem Raum liegt (eine Person, eine Baustelle hinter einer Schicht), wird genannt statt verschwiegen. */
const ohneRaum = (m) => {
  const da = new Set(L(m.achse.stufen).map((q) => q.id)), l = L(m.objekte).filter((o) => o.zustand === 'blockiert' && !da.has(o.stufe)), zeig = l.slice(0, 5).map((o) => s(o.name || o.titel) + (o.grund ? ` (${s(o.grund)})` : ''))
  return l.length ? `Blockiert, aber in keinem Raum: ${zeig.join(', ')}${l.length > 5 ? ` und ${l.length - 5} weitere` : ''}.` : ''
}
const NUMMER = new Set(['auftrag', 'sap', 'projekt'])
/** „ablauf:D5.netz.motorTick“, „ablauf:dran:D5.netz.motorTick:3“ → die Kennung des Ablaufs. */
const kennung = (x) => { const m = /^ablauf:(?:(?:dran|kommt):(.*):\d+|(.*))$/.exec(String((x && x.id) || '')); return m ? m[1] ?? m[2] : null }
const eindeutig = (l) => [...new Set(l)]

/**
 * @param {object} e  BAU, EINZEL, STAMM (Pflicht) ; SAKRA, BSALT (oder null = nicht gelesen) ; heute = JJJJ-MM-TT
 *   Ein gehaltenes Haus (BAU[x].fehlt/seit, EINZEL.luecke, sakraSeit) zeigt seinen letzten guten Stand, sagt was fehlt und nennt die Uhr DIESER Lesung.
 * @returns {{ D1: object, KENN: object, DINGE: object[][] }}  KENN: Kennung der App → [[Haus, Raum, Ding], …] ; DINGE[i]: die Objekte der App hinter dem Ding i, je Haus (für die Handgriffe: gesten/form.js)
 */
export function haeuserForm({ BAU, EINZEL, STAMM, SAKRA = null, BSALT = null, LEIT = null, ANSCHLUSS = null, PLUS = null, sakraSeit = null, sakraFehlt = null, heute, uhr = '', absagen = null, checkin = null, verdeckt = () => false, seither = () => false, seitherWo = () => null }) {
  // ce que le téléphone a annoncé se voit partout où la Schicht est dessinée : une Absage (elle attend), puis « vor Ort »
  const schichten = [...Object.values(BAU).flatMap((b) => L(b && b.m && b.m.objekte)), ...Object.values(EINZEL.bs || {}).flatMap((m) => L(m && m.objekte))]
  for (const A of [absageSicht(absagen, { heute, uhr, schichten }), vorOrtSicht(checkin, { heute, uhr })]) {
    const je = (o) => Object.fromEntries(Object.entries(o || {}).map(([k, m]) => [k, A.haus(m)]))
    BAU = Object.fromEntries(Object.entries(BAU).map(([k, b]) => { const m = b && b.m ? A.haus(b.m) : null; return [k, m && m !== b.m ? { ...b, m } : b] })); EINZEL = { ...EINZEL, bs: je(EINZEL.bs), ma: je(EINZEL.ma) }
    if (SAKRA) SAKRA = je(SAKRA)
    if (LEIT && LEIT.schichten) LEIT = { ...LEIT, schichten: A.liste(LEIT.schichten) }
  }
  const rot = roteSchichten(((BAU[PROFIL.einsatzleitung] || {}).m || {}).objekte, { heute, uhr }); if (rot.length) BAU = Object.fromEntries(Object.entries(BAU).map(([k, b]) => { const o = b && b.m && baustellenRot(b.m.objekte, rot); return [k, o && o !== b.m.objekte ? { ...b, m: { ...b.m, objekte: o } } : b] }))
  const lesen = (h) => { const m = h === 'sakra' ? SAKRA && SAKRA.sakra : h === 'unterkunft' ? SAKRA && SAKRA.unterkunft : (BAU[PROFIL[h] || h] || {}).m; return m && m.achse ? mitPlus(m, PLUS && PLUS[h]) : null }
  let qm; const modell = (h) => (h === 'qm' ? (qm === undefined ? (qm = qmSechs(lesen('qm'), lesen, HAUS_LISTE)) : qm) : h === 'verwaltung' ? mitPsa(lesen(h), lesen('material')) : lesen(h))   // das Haus QM steht wie die QM-Übersicht der App
  // refus ≠ panne (C2-KONZEPT-RECHTE) : l'app n'ouvre pas ce bâtiment à ce profil. Il reste debout, fermé, et le dit ; il n'est jamais « nicht gelesen ».
  const zu = (h) => { const b = BAU[PROFIL[h] || h] || BAU[h]; return !modell(h) && !!b && b.art === 'verweigert' }
  // Les gares et les ponts sont à tous : l'Einsatzleitung fermée à ce profil, LEIT porte les Schichten de la semaine lues avec SES droits (teile/wochenkette.js).
  const nurPlan = zu('einsatzleitung'), ausPlan = LEIT && LEIT.schichten ? { objekte: LEIT.schichten } : null, leitDa = nurPlan ? ausPlan : modell('einsatzleitung') || ausPlan   // das Haus fehlt, der Plan nicht (K7)
  // Ohne die Schichten der Woche stehen die Häuser trotzdem (C2-PROFILE13, COORD2 23.12. : „die Stadt öffnet immer“). Bahnhöfe, Brücken und Baustellen sagen dann
  // „Nicht gelesen.“ (ohnePlan), nie „keine Schicht“; der Host legt so eine Lesung nie ab und nie über eine gute (host/buehne.js).
  const ohnePlan = !leitDa, leit = leitDa || { objekte: [] }
  const tagText = heute.split('-').reverse().join('.'), amTag = (...t) => t.join(' ').includes(tagText)

  /* Baustellen und Personen: eindeutige Namen */
  const BS = [...new Map(STAMM.baustellen.map((b) => [b.id, b])).values()], MA = STAMM.mitarbeiter, bsNr = new Map(BS.map((b, i) => [b.id, i])), maNr = new Map(MA.map((m, i) => [m.id, i]))
  const bsNam = new Map(BS.map((b, i) => [s(b.name).toLowerCase(), 'bs.' + i]))
  const lk = (id) => { const [a] = id.split(':', 1), z = id.slice(a.length + 1); return a === 'baustelle' && bsNr.has(z) ? 'bs.' + bsNr.get(z) : a === 'mitarbeiter' && maNr.has(z) ? 'ma.' + maNr.get(z) : id }

  /* Dinge: jedes nur einmal */
  const O = [], OM = new Map(), NUM = new Map(), KENN = {}, DINGE = []
  const merke = (id, h, r, i) => { if (!id) return; const l = KENN[id] = KENN[id] || []; if (!l.some((x) => x[0] === h)) l.push([h, r, i]); const k = /^schicht:\d{4}-\d\d-\d\d:(\d+-\d+)$/.exec(id); if (k) merke('schicht:' + k[1], h, r, i) }
  // was der Wochenplan über eine Schicht sagt, liegt einmal in D1.inf ; jedes Ding dieser Schicht zeigt mit `i` darauf (dieselbe Schicht steht in bis zu fünf Häusern)
  const INF = [], INFM = new Map(), inf = (l) => { const z = l.map((x) => { const e = [x.k, NUMMER.has(x.k) ? genau(x.text) : s(x.text), x.fehlt ? 'fehlt' : x.zu ? 'zu' : '']; if (x.ziel) e.push(x.ziel); return e }), k = JSON.stringify(z); let i = INFM.get(k); if (i == null) { i = INF.length; INF.push(z); INFM.set(k, i) } return i }
  // was andere Lesungen über dasselbe Ding sagen (vor Ort, Sicherungsplan, Prüfung …), steht vor dem, was der Plan sagt ; neue Dinge kommen in das erste Haus, das dieses Profil liest
  const zeilen = (ANSCHLUSS && ANSCHLUSS.zeilen) || {}, dazu = (id) => (id && Object.prototype.hasOwnProperty.call(zeilen, id) ? L(zeilen[id]) : []), neu = new Map()
  for (const x of L(ANSCHLUSS && ANSCHLUSS.dinge)) { const ort = L(x.orte).find(([h, r]) => { const m = modell(h); return m && L(m.achse.stufen).some((q) => q.id === r) }); if (ort) { if (!neu.has(ort[0])) neu.set(ort[0], []); neu.get(ort[0]).push({ ...x.o, stufe: ort[1] }) } }
  const nimm = (o, h) => {
    const d = ding(o, h, lk), plan = [...dazu(o.id), ...L(o.auskunft)]; if (plan.length) d.i = inf(plan); const mehr = mehrVon(o); if (mehr.length) d.m = inf(mehr)
    if (o.art === 'schicht') { const z = bsNam.get(d.n.toLowerCase()); if (z) { d.l = d.l.filter((x) => !/^baustelle:/.test(x)); if (!d.l.includes(z)) d.l.unshift(z) } }
    const k = JSON.stringify(d); let i = OM.get(k); if (i == null) { const kn = o.art === 'schicht' && /(\d+-\d+)$/.exec(o.id || ''); if (kn) d.kn = kn[1]   /* G2: Kasten und Tag. Daran erkennt die Seite dieselbe Schicht, wenn sich ihre Uhrzeit ändert ; zählt nicht beim Zusammenlegen */
    i = O.length; O.push(d); OM.set(k, i); DINGE.push([]) }
    if (!DINGE[i].some((x) => x.o === o)) DINGE[i].push({ o, h })
    for (const id of o.auch || [o.id]) if (id && !NUM.has(id)) NUM.set(id, i)
    return i
  }
  const N = [], NM = new Map(), nam = (t) => { t = s(t); let i = NM.get(t); if (i == null) { i = N.length; N.push(t); NM.set(t, i) } return i }
  const alleVon = (m, h, nurObj) => [...L(m && m.objekte), ...(nurObj ? [] : L(neu.get(h)))]   // die Dinge des Hauses und die der anderen Lesungen (Anschluss)
  const zimmer = (m, h, nurObj) => {
    const ob = nurObj ? alleVon(m, h, true) : mitFahrern(mitSchicht(alleVon(m, h), leit.objekte), modell('fuhrpark'), heute, zu('fuhrpark')), inh = L(m && m.inhalte), inhalt = nurObj ? null : raumInhalt(h, ob)
    return L(m && m.achse && m.achse.stufen).map((q, ri) => {
      const R = inhalt ? inhalt(q.id) : { zahl: ob.filter((o) => o.stufe === q.id), dazu: [], satz: '' }, zeilen = nurObj ? R.zahl : buendeln(R.zahl, h)   // der Satz zählt jedes Ding, die Liste zeigt eine Zeile je Ursache
      const d = [...zeilen].sort((a, b) => rang(a) - rang(b)).map((o) => { const i = nimm(o, h); if (!nurObj) for (const id of o.auch || [o.id]) merke(id, h, ri, i); return i })
      if (zeilen.length < dingeZahl(R.zahl)) R.satz += ` Gleiche Ursache steht zusammen: ${zeilen.length} ${zeilen.length === 1 ? 'Zeile' : 'Zeilen'}.`
      for (const o of R.dazu) merke(o.id, h, ri, nimm(o, h))   // zählt nicht mit, bleibt aber über seine Verbindungen und seine Handgriffe erreichbar
      const w = (a) => eindeutig(inh.filter((x) => x.stufe === q.id && x.art === a).map((x) => nam(a === 'ablauf' || a === 'geste' ? ablaufName(x.name, kennung(x)) : x.name)))   // derselbe Name wie im Katalog der Abläufe : sonst findet die Seite den Ablauf nicht und zeigt den Namen aus dem Code
      return { n: s(q.name), t: [s(q.text), R.satz].filter(Boolean).join(' '), l: s(q.leer), d, i: nurObj ? null : [w('ablauf'), w('signal'), w('geste'), w('schirm'), w('haus')] }
    })
  }
  const dinge = (m, h) => zimmer(m, h, true).map((r) => r.d)

  /* Was ein Haus nicht neu lesen konnte: [Wörter, Uhr seiner letzten Lesung] */
  const halt = (h) => { if (h === 'sakra' || h === 'unterkunft') return { fehlt: sakraSeit ? L(sakraFehlt) : [], seit: sakraSeit }; const b = BAU[PROFIL[h] || h] || {}; return { fehlt: L(b.fehlt), seit: b.seit ?? null, ohne: L(b.ohne) } }
  // vor der Antwort des Hauses, nicht darunter: Erst wissen, dass die Zahl von vorhin ist, dann lesen. Was dieses Profil nicht sehen darf, wird nicht genannt
  const haltSatz = (l, h) => { if (!l || l.seit == null) return ''; const w = l.fehlt.filter((x) => !verdeckt(x, h)); return `${w.length ? `${w.join(', ')}: nicht gelesen, ` : ''}${standSatz(l.seit)}. ` }

  /* Die Häuser */
  const H = {}, def = {}, ng = []
  for (const h of Object.keys(HAUS_LISTE)) {
    const a = HAUS_LISTE[h], m = modell(h), st = m ? L(m.achse.stufen) : []
    if (!m && zu(h)) { H[h] = { r: a.r.map(([n]) => ({ n, t: '', l: ZU, d: [], i: null })), q: '', a: ZU, kw: '', x: [], ng: [], fehlt: 1, zu: 1 }; def[h] = { ...a }; continue }
    const lu = halt(h)
    if (!m) { const bald = !!(BAU[PROFIL[h] || h] || {}).offen, satz = bald ? BALD : NICHT, was = !bald && lu.fehlt.length ? lu.fehlt.map((x) => `${x}: nicht gelesen`) : [`${a.n}: ${bald ? 'wird gelesen' : 'nicht gelesen'}`]; ng.push([h, was.join(', ')]); H[h] = { r: a.r.map(([n]) => ({ n, t: '', l: satz, d: [], i: null })), q: '', a: satz, kw: '', x: [], ng: was, fehlt: 1 }; def[h] = { ...a }; continue }
    const inhalt = raumInhalt(h, alleVon(m, h))
    const nie = (t) => verdeckt(t, h), selbst = L(m.nichtGelesen).map((x) => txt(x) || s(x && x.name)).filter(Boolean), fehlt = trennen(eindeutig([...lu.fehlt, ...selbst, ...L(lu.ohne).filter((w) => ![...selbst, ...L(m.hinweise).map(s)].some((x) => x.startsWith(w)))]), nie)   // refus ≠ panne, aussi pour une seule pièce de la maison
    const r = zimmer(m, h).map((x, i) => ({ ...x, l: x.d.length ? mitRecht(x.l, nie) : leerSatz(h, st[i].id, mitRecht(x.l, nie), { objekte: alleVon(m, h), schichten: leit.objekte, heute }) })), mehr = [fehlt.satz, ohneRaum(m)].filter(Boolean)
    for (const x of L(ANSCHLUSS && ANSCHLUSS.luecken)) if (x.haus === h) { if (x.zu) mehr.push(`${x.was}: ${NICHT_FREI}.`); else fehlt.ng.push(x.was) }
    H[h] = { r, q: s(m.frage), a: (haltSatz(lu, h) + (antwortMitDingen(txt(m.antwort), eindeutig(st.flatMap((q) => inhalt(q.id).zahl)), h) || (r.every((x) => !x.d.length) && fehlt.satz) || '')).trim(), kw: s(m.kw), x: [...mehr, ...L(m.hinweise).map((x) => mitRecht(s(x), nie)).slice(0, 6)], ng: fehlt.ng }
    const neu = PLUS && PLUS[h] ? PLUS[h].stufen.length : 0, eigen = st.length - neu, raumVon = (q) => [s((q.raum && q.raum.name) || q.name), MOEBEL[(q.raum && q.raum.moebel) || q.moebel] || 'buero']; def[h] = { ...a, r: eigen === a.r.length ? [...a.r, ...st.slice(eigen).map(raumVon)] : st.map(raumVon) }
  }

  const luB = (EINZEL.luecke || {}).bs, luM = (EINZEL.luecke || {}).ma
  // Nicht einzeln gelesen (teile/einzel.js#offenLassen) : Schichten, Stunden und Personen kommen dann aus dem Plan der Woche ; die Räume bleiben leer und sagen „Nicht gelesen.“
  const kwDa = (Object.values(BAU).find((b) => b && b.m && b.m.kw) || {}).m, planVon = (z) => (ohnePlan ? [] : leit.objekte.filter((o) => o.art === 'schicht' && !(/^ma/.test(z) && (L(o.weg)[0] || {}).zustand === 'entfaellt') && (L(o.links).map(linkId).filter(Boolean).map(lk).includes(z) || bsNam.get(s(o.name).toLowerCase()) === z)))
  const offen = (e, z) => (e && e.fehler && e.raeume ? { ...e, kw: kwDa && kwDa.kw, objekte: planVon(z) } : e || {}), leereRaeume = (e) => L(e.raeume && e.raeume.stufen).map(() => [])
  /* je Baustelle ein Haus: diese Woche, sonst die letzte Woche mit Schichten */
  const bs = BS.map((b) => {
    const eins = offen(EINZEL.bs[b.id], 'bs.' + bsNr.get(b.id)), jetzt = L(eins.objekte).length > 0, alt = BSALT && BSALT[b.id], m = !jetzt && alt && alt.achse ? alt : eins, ob = L(m.objekte), sch = ob.filter((o) => o.art === 'schicht'), zs = new Set(ob.map((o) => o.zustand))
    return {
      n: s(b.name), kw: s(jetzt ? m.kw : m.kwAlt), j: jetzt && sch.length ? 1 : 0, sch: sch.length, std: Math.round(sch.reduce((a, o) => a + (o.stunden || 0), 0) * 10) / 10,
      z: zs.has('blockiert') ? 'x' : zs.has('offen') ? 'w' : zs.has('ok') ? 'ok' : 's',
      p: eindeutig(ob.flatMap((o) => L(o.links).map(linkId)).filter((x) => x && x.startsWith('mitarbeiter:')).map((x) => maNr.get(x.slice(12))).filter((x) => x != null)),
      r: m.raeume ? leereRaeume(m) : dinge(m, 'baustelle'), a: eins.achse && !ohnePlan ? haltSatz(luB, 'baustelle') + txt(m.antwort) : NICHT,
    }
  })
  // Une Schicht à venir déjà rouge à l'Einsatzleitung (véhicule sans TÜV …) : sa Baustelle ne dit plus « Ja, mit … » à côté d'elle (C2-UEBUNG 23.12.)
  for (const x of roteSchichten(leit.objekte, { heute, uhr })) for (const b of bs) if (b.j && b.z !== 'x' && b.n.toLowerCase() === s(x.name).toLowerCase() && /^(Ja|Noch nicht sicher)\b/.test(b.a)) { b.z = 'x'; b.a = txt(`Nein: ${s(x.grund).replace(/\.$/, '')}, am ${x.tag}.`) }
  const achse = (o, art) => { const m = Object.values(o).find((x) => x && x.achse), nur = !m && Object.values(o).find((x) => x && x.raeume); if (nur) return L(nur.raeume.stufen).map((q) => [s(q.name), s(q.text), NICHT]); return L(m && m.achse.stufen).map((q) => [s(q.name), s(q.text), leerSatz(art, q.id, q.leer)]) }
  const achseBs = achse(EINZEL.bs, 'bs')

  /* je Person ein Haus */
  const leute = L((modell('mitarbeiter') || {}).objekte), vonId = new Map(); for (const o of leute) if (!vonId.has(o.id)) vonId.set(o.id, o)
  const ma = MA.map((p) => { const m = offen(EINZEL.ma[p.id], 'ma.' + maNr.get(p.id)), v = vonId.get('mitarbeiter:' + p.id); return { n: s(p.name), st: v ? v.stufe : '', z: v ? zc(v.zustand) : 's', k: v ? s(v.kurz) : '', g: v ? s(v.grund) : '', r: m.raeume ? leereRaeume(m) : dinge(m, 'mitarbeiter'), a: m.achse ? haltSatz(luM, 'mitarbeiter') + txt(m.antwort) : NICHT, sch: L(m.objekte).filter((o) => o.art === 'schicht').length } })
  const achseMa = achse(EINZEL.ma, 'ma')
  /* Wer im Wochenplan steht, aber nicht in der Stammdatei, bekommt trotzdem sein Haus */
  const platzVon = new Map()
  for (const o of leute.filter((x) => /^person:name:/.test(x.id))) {
    const nr = ma.length, i = nimm(o, 'mitarbeiter'), r = Array.from({ length: achseMa.length || 9 }, () => []), sch = L(o.links).map(linkId).filter((x) => /^schicht:/.test(x)).map((x) => NUM.get(x)).filter((x) => x != null)
    r[3] = eindeutig([i, ...sch]); for (const x of sch) if (!O[x].l.includes('ma.' + nr)) O[x].l.push('ma.' + nr)
    ma.push({ n: s(o.name || o.titel), st: 'bestaetigung', z: zc(o.zustand), k: s(o.kurz), g: s(o.grund), r, a: 'Steht im Wochenplan, aber nicht in der Stammdatei. ' + s(o.grund), sch: sch.length, np: 1, h: 0 })
    const b = L(o.links).map(linkId).map((x) => (/^baustelle:/.test(x) ? lk(x) : null)).find((x) => x && x.startsWith('bs.')) || (sch.length && O[sch[0]].l.find((x) => /^bs\./.test(x)))
    if (b) { const n = +b.slice(3); if (!bs[n].p.includes(nr)) bs[n].p.push(nr); if (sch.some((x) => amTag(O[x].u))) platzVon.set(nr, n) }
  }
  /* wer heute arbeitet, steht auf seiner Baustelle */
  MA.forEach((p, i) => {
    ma[i].h = 0; const o = L(offen(EINZEL.ma[p.id], 'ma.' + i).objekte).find((x) => x.art === 'schicht' && amTag(x.unter, (x.fuenf || {}).geplant, x.name, x.titel)); if (!o) return
    const l = L(o.links).map(linkId).map(lk).find((x) => x && x.startsWith('bs.')) || bsNam.get(s(o.name).toLowerCase()); if (l) { ma[i].h = 1; ma[i].b = +l.slice(3) }
  })
  for (const [nr, n] of platzVon) { ma[nr].h = 1; ma[nr].b = n }

  /* Verbindungen auflösen: Kennung → Ding */
  for (const d of O) d.l = d.l.map((x) => (/^(bs|ma)\.\d+$/.test(x) ? x : NUM.get(x))).filter((x) => x != null)

  /* Texte des Entwurfs */
  def.baustelle = { ...def.baustelle, n: 'Baustellen, diese Woche', q: 'Welche Baustelle kann diese Woche nicht wie geplant arbeiten?', o: 'bs' }
  def.einsatzleitung = { ...def.einsatzleitung, q: 'Steht die Woche?' }
  if (ohnePlan) { ng.push(['einsatzleitung', 'Wochenplan: nicht gelesen']); if (!H.fahrgemeinschaft.fehlt) H.fahrgemeinschaft.a = NICHT }
  else if (!H.fahrgemeinschaft.fehlt && H.fahrgemeinschaft.r.length) { const n = H.fahrgemeinschaft.r[0].d.length; if (n || !H.fahrgemeinschaft.ng.length) H.fahrgemeinschaft.a = haltSatz(halt('fahrgemeinschaft'), 'fahrgemeinschaft') + (n === 1 ? '1 Schicht hat noch keine Fahrt.' : `${n} Schichten haben noch keine Fahrt.`) }

  /* Sieben Bahnhöfe und acht Brücken: jede Schicht der Woche an ihrem Platz; eine abgesagte fährt nicht */
  const EL = L(leit.objekte).filter((o) => o.art === 'schicht' && (L(o.weg)[0] || {}).zustand !== 'entfaellt'), ix = new Map(EL.map((o) => [o.id, nimm(o, 'einsatzleitung')]))
  const bahn = Array.from({ length: 7 }, (_, i) => { const r = [[], [], []]; for (const o of EL) { const w = L(o.weg), z = (w[i] || {}).zustand, vor = i === 0 || (w[i - 1] || {}).zustand === 'ja'; r[z === 'ja' ? 2 : z === 'nein' || z === 'ng' || vor ? 1 : 0].push(ix.get(o.id)) } return r })
  // `ng` : bei wie vielen Schichten die Quelle dieser Brücke nicht gelesen ist (nicht dasselbe wie „nichts eingetragen“) ; `zu` : dieses Profil darf sie nicht sehen
  const ungelesen = (y) => !y || (y.zustand === 'ohne' && /nicht gelesen/i.test(y.text || y.name || '')), verborgen = (y) => ungelesen(y) && /das sehen nur|dein Profil/i.test((y && (y.text || y.name)) || '')
  const bruecke = {}
  for (const id of BEDINGUNGEN) { if (nurPlan && EL.length && EL.every((o) => (L(o.bedingungen).find((y) => y.id === id) || { zu: true }).zu)) { bruecke[id === 'person' ? 'person_regel' : id] = { r: [[], [], []], x: 0, zu: 1 }; continue } const r = [[], [], []]; let x = 0, nie = 0, weg = 0; for (const o of EL) { const y = L(o.bedingungen).find((q) => q.id === id), z = (y || {}).zustand; if (verborgen(y)) weg++; else if (ungelesen(y)) nie++; r[z === 'ok' ? 2 : z === 'offen' || z === 'blockiert' ? 1 : 0].push(ix.get(o.id)); if (z === 'blockiert') x++ } bruecke[id === 'person' ? 'person_regel' : id] = { r, x, ...(nie ? { ng: nie } : {}), ...(weg && weg === EL.length ? { zu: 1 } : {}) } }

  baustellenSetzen(bs); personenSetzen(ma, bs)
  const fz = H.fuhrpark.r.flatMap((r, ri) => r.d.map((i) => [i, ri])).filter(([i]) => /wagen|bus/.test(O[i].a)).map(([i, r], k) => ({ i, r, k }))
  for (let i = 0; i < N.length; i++) N[i] = N[i].replace(/^Bildschirm (\w+)$/, (_, x) => FENSTER[x] || x)
  const inh = L((modell('zwilling') || {}).inhalte).map((x) => (x.stand === 'noch nicht gebaut' && seither(x.id) ? { ...x, stand: 'gebaut' } : x)),   // was seit der Maquette dazukam (seitherGebaut.js)
    bauStand = [inh.filter((x) => x.stand === 'gebaut' && ['ablauf', 'signal', 'geste', 'schirm', 'haus'].includes(x.art)).length, inh.filter((x) => x.stand === 'noch nicht gebaut').map((x) => s(x.name))]
  const laeuft = inh.map((x) => [x, seitherWo(x.id)]).filter(([, w]) => w).map(([x, w]) => [s(x.name), w.pfad, w.name, w.offen ? 1 : 0]); if (laeuft.length) bauStand.push(laeuft)   // [Name, Pfad, Bildschirm, für dieses Profil offen?] : die Seite führt von dort in die App
  return { D1: { bauStand, o: O, n: N, h: H, def, bs, ma, fz, achseBs, achseMa, bahn, bruecke, ...(INF.length ? { inf: INF, infn: { ...INFO_NAME, ...MEHR_NAME, ...ANSCHLUSS_NAME } } : {}), ...(ohnePlan ? { ohnePlan: 1 } : {}), ...(ng.length ? { ng } : {}) }, KENN, DINGE }
}
