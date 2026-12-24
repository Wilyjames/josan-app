// ============================================================
//  PLANSPIEL-FASSUNG, DIRECT — LES ENTRÉES DE COÛT DU MOTEUR (C4-PLAN-WIRTSCHAFT, 23.12.2026). PUR : aucune lecture, aucune écriture.
//  Origine : bauer/welt-bauen.py (km, tarif, vertrag, huellen) ; aucune constante, aucune règle neuve :
//   · km      : la médiane des distances simples des Tankanfragen, par personne et Baustelle (règle d'origine) ;
//   · kmMatrix: la distance relevée de la matrice du Wochenplan, seulement là où aucune Tankanfrage n'existe ;
//   · tarif   : la règle de trajet de l'app (Verbrauch, prix du litre, Weg-Toleranz, ou km-Satz) ;
//   · nacht   : le dernier prix payé par nuit que l'app retrouve près de la Baustelle ;
//   · vergleich : l'estimation gardée contre la dépense enregistrée, seulement là où les DEUX existent, avec leur nombre.
//  Une valeur inconnue vaut null et sa raison est dans `fehlt` ; jamais 0, jamais un repli inventé. Sans le droit aux montants : aucun euro.
//  PAIE : ni lue ni rendue.
// ============================================================
const L = (x) => (Array.isArray(x) ? x : [])
const txt = (x) => String(x ?? '').trim()
const plus = (v) => (v != null && v !== '' && Number(v) > 0 ? Number(v) : null)
const ct = (x) => Math.round(Number(x) * 100)
const median = (l) => { const s = [...l].sort((a, b) => a - b), h = s.length >> 1; return s.length % 2 ? s[h] : (s[h - 1] + s[h]) / 2 }
const betrag = (v) => (v != null && String(v).trim() !== '' && Number.isFinite(Number(v)) && Number(v) >= 0 ? Number(v) : null)
const nachText = (a, b) => (a < b ? -1 : a > b ? 1 : 0)

/** [[personId, Baustelle, km]] : la médiane par paire, une décimale, comme le script d'origine. */
export function kmAusAnfragen(anfragen) {
  const je = new Map()
  for (const a of L(anfragen)) {
    const b0 = L(a && a.baustellen)[0], ort = txt(b0 && typeof b0 === 'object' ? b0.baustelle : b0), km = plus(a && a.kmEinfach), id = txt(a && a.maId)
    if (!ort || !id || km == null) continue
    const k = JSON.stringify([id, ort.toLowerCase()]); if (!je.has(k)) je.set(k, { id, ort, l: [] }); je.get(k).l.push(km)
  }
  return [...je.values()].map((x) => [x.id, x.ort, Math.round(median(x.l) * 10) / 10]).sort((x, y) => nachText(x[0], y[0]) || nachText(x[1], y[1]))
}

/** La distance relevée (jamais devinée) là où aucune Tankanfrage n'existe. `messen(start, ort)` : planungsDistanz de l'app. */
export function kmAusMatrix({ personen, orte, km, messen }) {
  const da = new Set(km.map(([p, b]) => JSON.stringify([p, b.toLowerCase()]))), aus = []
  for (const p of L(personen)) for (const ort of L(orte)) {
    if (!p || !txt(p.start) || da.has(JSON.stringify([txt(p.id), ort.toLowerCase()]))) continue
    const d = messen(p.start, ort); if (d && d.rankfaehig && d.km > 0) aus.push([txt(p.id), ort, Math.round(d.km * 10) / 10])
  }
  return aus
}

/** La règle de trajet de l'app. Une valeur absente reste null et se nomme. `R` : regelMitKraftstoff(…) ou null (Regeln nicht gelesen). */
export function tarifAus(R, { toleranzGelesen = true } = {}) {
  const leer = { regel: null, verbrauch: null, preis: null, toleranz: null, kmSatz: null, fehlt: [] }
  if (!R) return { ...leer, fehlt: ['Regel der Fahrtkosten: nicht gelesen'] }
  if (R.fahrtRegel === 'km_satz') { const s = plus(R.kmSatzEuro); return { ...leer, regel: 'km_satz', kmSatz: s, fehlt: s == null ? ['Betrag je Kilometer'] : [] } }
  const t = { ...leer, regel: 'tankgeld', verbrauch: plus(R.verbrauchL100), preis: plus(R.preisEurL), toleranz: toleranzGelesen ? betrag(R.wegToleranzProzent) : null }
  return { ...t, fehlt: [t.verbrauch == null && 'Verbrauch je 100 km', t.preis == null && 'Preis je Liter', t.toleranz == null && 'Zuschlag für Umwege: nicht gelesen'].filter(Boolean) }
}

/** Les contrats, forme d'origine ; les montants du calcul viennent du jumeau économique de l'app (wirtschaftModell1222.js). */
/**
 * JUMEAU-1, 24.12. (N8) : le prix de vente d'une heure se cherche partout où l'app le tient, dans l'ordre de l'app
 * (plan1222/wirtschaft/leistung.js) : le projet (Auftrag), le catalogue du Kunde, le Leistungsverzeichnis.
 * Dans le LV : la règle des groupes (`lv` = sollLvGruppen(projekt)), sinon la position en heures dont la quantité est le Soll de la fonction,
 * si elle est seule ou si toutes ont le même prix. → { preis: { code: €/h }, quelle: { code: 'projekt' | 'kunde' | 'lv' } }. Jamais un prix deviné.
 */
export function preiseAus(p, katalogKunde = null, lv = null) {
  const preis = {}, quelle = {}, setz = (c, v, q) => { if (preis[c] == null && v != null) { preis[c] = v; quelle[c] = q } }
  for (const [c, v] of Object.entries((p && p.preise) || {})) setz(c, plus(v), 'projekt')
  for (const [c, v] of Object.entries(katalogKunde || {})) setz(c, plus(v), 'kunde')
  for (const [c, f] of Object.entries((lv && lv.funktionen) || {})) setz(c, plus(f && f.preis), 'lv')
  const std = L(p && p.lose).flatMap((l) => L(l && l.positionen)).filter((q) => q && (txt(q.einheit).toLowerCase() === 'h' || /^\[h\]/i.test(txt(q.kurztext))))
  for (const [c, s] of Object.entries((p && p.sollStunden) || {})) {
    if (preis[c] != null || plus(s) == null) continue
    const m = std.filter((q) => plus(q.mengeLV) === plus(s)), pr = [...new Set(m.map((q) => plus(q.preis)))]
    if (m.length && pr.length === 1) setz(c, pr[0], 'lv')
  }
  return { preis, quelle }
}
export function vertraegeAus(projekte, bild, { kataloge = null, lvVon = null } = {}) {
  const G = new Map(L(bild && bild.projekte).map((k) => [txt(k.projektId), k])), zahlen = (o) => Object.fromEntries(Object.entries(o || {}).filter(([, x]) => x != null && x !== '').map(([k, x]) => [k, Number(x)]))
  return L(projekte).filter((p) => p && !p.geloescht).map((p) => {
    const g = G.get(txt(p.id)) || {}, v = g.vertrag || {}, los = L(p.lose)[0] || {}, z = p.zeitraum || {}, u = (g.urteil && g.urteil.vollstaendigkeit) || {}
    const P = preiseAus(p, kataloge && kataloge[p.kunde], lvVon ? lvVon(p) : null)
    return { t: p.titel, pnr: p.pnr || '', los: los.kurz || '', lv: (los.lv || {}).bezeichnung || '', bs: L(p.baustellen), von: z.von ?? null, bis: z.bis ?? null, preis: { ...zahlen(p.preise), ...P.preis }, preisQuelle: P.quelle, soll: zahlen(p.sollStunden),
      sollG: v.stundenSoll ?? null, ist: v.stundenIst ?? null, summe: v.lv ?? null, verbraucht: v.verbraucht ?? null, quote: v.quote ?? null, budget: (p.budget || {}).gesamt ?? null,
      kosten: g.kosten ? g.kosten.bekannt : null, arten: g.kosten ? L(g.kosten.arten).map((a) => [a.wort, a.betrag]) : [], nt: g.nachtraege ? { offen: g.nachtraege.nOffen, genehmigt: g.nachtraege.nGenehmigt } : null,
      voll: u.prozent ?? null, warum: u.grund || '', pos: L(los.positionen).map((q) => [q.nr ?? null, q.einheit ?? ((/^\[([^\]]+)\]/.exec(txt(q.kurztext)) || [])[1] || null), q.mengeLV ?? null, q.preis ?? null, txt(q.kurztext).replace(/^\[[^\]]*\]\s*/, ''), q.titelBez || '']) }
  })
}
/** Les heures qui restent dans le contrat, par Baustelle. Une Baustelle portée par plusieurs contrats ne se partage pas au jugé : elle est omise. */
export function huellenAus(vertrag) {
  const n = new Map(), aus = {}, gleich = (b) => txt(b).replace(/\s+/g, ' ').toLowerCase()   // « Probe Nord » et « probe nord  » : le même chantier
  for (const v of vertrag) for (const b of new Set(v.bs.map(gleich))) n.set(b, (n.get(b) || 0) + 1)
  for (const v of vertrag) if (v.sollG != null && v.ist != null) for (const b of v.bs) if (n.get(gleich(b)) === 1) aus[b] = { restMinuten: Math.round((v.sollG - v.ist) * 60), quelle: 'Vertrag ' + v.t }
  return aus
}

/** Ce que la lecture économique n'a pas pu lire (elle avale ses pannes et rend quand même une image). `plan` : 'leer' quand il n'existe encore aucune semaine.
 *  Sans le droit aux montants, Kosten et Rechnungsausgang ne sont pas lus exprès : ce n'est pas une panne. */
export function wirtschaftFehlt(bild, { sicht = true, plan = '' } = {}) {
  const q = (bild && bild.quellen) || {}, fehlt = (n) => q[n] === false, ng = (n) => `${n}: nicht gelesen`, w = Number(bild && bild.wochenFehlen) || 0, leer = fehlt('Wochenplan') && plan === 'leer'
  return [leer ? 'Wochenplan: noch keine Woche angelegt' : fehlt('Wochenplan') && ng('Wochenplan'), !fehlt('Wochenplan') && w > 0 && `${w} ${w === 1 ? 'Woche' : 'Wochen'} des Wochenplans: nicht gelesen`,
    sicht && !leer && fehlt('Kosten') && ng('Kosten der Baustellen'), sicht && fehlt('Rechnungsausgang') && ng('Rechnungsausgang'), fehlt('Nachträge') && ng('Nachträge')].filter(Boolean)
}

const summe = (paare, ohne) => {
  const g = paare.reduce((s, x) => s + ct(x.g), 0), i = paare.reduce((s, x) => s + ct(x.i), 0), n = paare.length
  const M = new Map(); for (const x of paare) { const m = M.get(x.ort) || { ort: x.ort, n: 0, g: 0, i: 0 }; m.n += 1; m.g += ct(x.g); m.i += ct(x.i); M.set(x.ort, m) }
  return { n, geschaetzt: n ? g / 100 : null, bezahlt: n ? i / 100 : null, abstand: n ? (i - g) / 100 : null, prozent: n && g > 0 ? Math.round(((i - g) / g) * 1000) / 10 : null, ...ohne,
    je: [...M.values()].map((m) => [m.ort || null, m.n, m.g / 100, m.i / 100]).sort((a, b) => b[1] - a[1] || nachText(txt(a[0]), txt(b[0]))) }
}
/** Trajets : la proposition que l'app avait calculée contre le Tankbeleg. Une Anfrage sans l'un des deux se compte à part. `anfragen` : leitstandAus(…).anfragen ou null. */
export function vergleichFahrt(anfragen, { genehmigt, ortVon }) {
  if (!anfragen) return null
  const paare = []; let ohneBeleg = 0, ohneSchaetzung = 0
  for (const a of L(anfragen)) {
    if (!a || !genehmigt(a.status) || !a.transaktion) continue
    const b = a.beleg, i = b && b.status && b.status !== 'fehlt' && b.status !== 'abgelehnt' ? betrag(b.belegBetrag) : null, g = plus(a.betragVorschlag)
    if (i == null) { ohneBeleg += 1; continue }
    if (g == null) { ohneSchaetzung += 1; continue }
    paare.push({ ort: txt(ortVon(a)), g, i })
  }
  return summe(paare, { ohneBeleg, ohneSchaetzung })
}
/** Nuits : l'offre retenue contre le montant relevé à la fin du séjour. Le repli de l'app sur l'offre n'est PAS une dépense : compté « ohneBeleg ». */
export function vergleichNacht(entscheidungen) {
  if (!entscheidungen) return null
  const paare = []; let ohneBeleg = 0, ohneSchaetzung = 0
  for (const e of L(entscheidungen)) {
    if (!e || e.zurueckgenommen || txt(e.wahl) !== 'unterkunft' || txt(e.schritt) !== 'beendet') continue
    const i = betrag(e.istUnterkunftEuro), g = plus(e.kostenEuro)
    if (i == null) { ohneBeleg += 1; continue }
    if (g == null) { ohneSchaetzung += 1; continue }
    paare.push({ ort: txt(e.baustelle), g, i })
  }
  return summe(paare, { ohneBeleg, ohneSchaetzung })
}

/** Pourquoi une distance manque : lue, elle n'existe pas ; ce qui manque est nommé (l'adresse de la personne, celle de la Baustelle). `gelesen` faux = une source n'a pas été lue. */
export function kmLuecken({ gelesen, personen, orte, adresse }) {
  return { gelesen: !!gelesen, personen: L(personen).filter((p) => p && txt(p.id) && !txt(p.start)).map((p) => txt(p.id)), orte: L(orte).filter((o) => !txt(adresse(o))) }
}

/** Sans le droit aux montants : les distances et les heures restent ; aucun euro ne part vers la page. Pas de comparaison non plus : le serveur retire
 *  déjà les montants des Belege, les compter dirait à tort « ohne Beleg ». */
export function ohneBetraege(w) {
  return { ...w, sicht: false, tarif: { regel: w.tarif.regel, verbrauch: w.tarif.verbrauch, preis: null, toleranz: w.tarif.toleranz, kmSatz: null, fehlt: [] }, nacht: [],
    vertrag: w.vertrag.map((x) => ({ ...x, preis: {}, summe: null, verbraucht: null, quote: null, budget: null, kosten: null, arten: [], warum: '', pos: x.pos.map((p) => [p[0], p[1], p[2], null, p[4], p[5]]) })),
    vergleich: { fahrt: null, nacht: null }, fehlt: [...w.fehlt.filter((x) => !/Preis|Betrag/.test(x)), 'Beträge: für dein Profil nicht sichtbar'] }
}

/** Le morceau de Z_kern : les identifiants de l'app deviennent ceux du moteur. `person(id)` → 'p000' ou null ; `ort(name)` → l'indice de la Baustelle ou null.
 *  Une ligne sans personne ou sans Baustelle dans la ville est laissée de côté et comptée dans `ohneOrt`, jamais rattachée à une autre. */
export function fuerKern(w, { person, ort }) {
  let ohneOrt = 0
  const zeile = ([id, b, ...rest]) => { const p = person(id), o = ort(b); if (p == null || o == null) { ohneOrt += 1; return null } return [p, o, ...rest] }, weg = (l) => l.map(zeile).filter(Boolean).sort((x, y) => nachText(x[0], y[0]) || x[1] - y[1])
  const km = weg(w.km), kmMatrix = weg(w.kmMatrix), G = w.kmLuecken, kl = G ? { gelesen: G.gelesen, personen: G.personen.map(person).filter((x) => x != null).sort(nachText), orte: G.orte.map(ort).filter((x) => x != null).sort((x, y) => x - y) } : null
  return { km, kmMatrix, ...(kl ? { kmLuecken: kl } : {}), tarif: w.tarif, vertrag: w.vertrag, huellen: w.huellen, geldSicht: w.sicht, nacht: w.nacht.map(([b, ...r]) => [ort(b), ...r]).filter((x) => x[0] != null), vergleich: w.vergleich, geldFehlt: w.fehlt, ohneOrt, ...(w.standard ? { standard: w.standard } : null) }   // C2-EINSTELLEN W8 : nuit et véhicule sans prix
}
