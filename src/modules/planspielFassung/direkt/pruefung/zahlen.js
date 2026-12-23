// PLANSPIEL-FASSUNG, DIRECT : l'épreuve des chiffres (contrat 1223, ligne 38). PUR : aucune lecture, aucune écriture.
//  Trois mondes, un seul instant :
//   . zahlenApp   : chaque compteur recompté dans la source de l'app (Wochenplan, Lage, Finanzen, écran de la maison) ;
//   . zahlenSeite : le même compteur, calculé comme la page le calcule (seite/teile : b2-werte, a3-karte, d1-fenster) à partir de D1, D2 et de la Lage ;
//   . vergleichen : une ligne par chiffre, « gleich », « abweichung » (avec l'écart), « gesperrt » (le profil n'a pas le droit) ou « nicht gelesen ». Jamais un faux zéro.
const L = (x) => (Array.isArray(x) ? x : [])
const r2 = (x) => Math.round(x * 100) / 100
const istZahl = (x) => typeof x === 'number' && Number.isFinite(x)
const std = (min) => (istZahl(min) ? r2(min / 60) : null)
const gleichName = (x) => String(x || '').trim().toLowerCase()

export const BAHNHOEFE = Object.freeze(['Beauftragt', 'Geplant', 'Bestätigt', 'Durchgeführt', 'Nachgewiesen', 'Freigegeben', 'Bilanz'])
/** Chaque chiffre : [Kennung, Name, Einheit, Quelle in der App]. L'ordre est celui de la page. */
export const ZAHLEN_LISTE = Object.freeze([
  ['woche.stunden', 'Stunden dieser Woche', 'Std.', 'Wochenplan'],
  ['woche.schichten', 'Schichten dieser Woche', 'Schichten', 'Wochenplan'],
  ['woche.teiler', 'Nenner an jedem Bahnhof', 'Schichten', 'Wochenplan'],
  ['bestaetigt.stunden', 'Bestätigt', 'Std.', 'Wochenplan'],
  ['lage.gefordert', 'Gefordert', 'Std.', 'Lage'],
  ['lage.gedeckt', 'Gedeckt', 'Std.', 'Lage'],
  ['lage.gefaehrdet', 'Gefährdet', 'Std.', 'Lage'],
  ['lage.offen', 'Offen', 'Std.', 'Lage'],
  ['lage.schichten', 'Schichten in der Lage', 'Schichten', 'Lage'],
  ['lage.schichtenOffen', 'Offene Schichten', 'Schichten', 'Lage'],
  ['baustellen.aktiv', 'Baustellen diese Woche', 'Baustellen', 'Wochenplan'],
  ...[1, 2, 3, 4, 5].map((n) => [`bahnhof.${n}`, `Bahnhof ${n} · ${BAHNHOEFE[n - 1]}`, 'Schichten', 'Wochenplan']),
  ['geld.vertraege', 'Verträge', '€', 'Finanzen'],
  ['geld.erloese', 'Gestellte Rechnungen', '€', 'Finanzen'],
].map(Object.freeze))

/** Les Schichten du Wochenplan : un Kasten et un jour. Une Schicht annulée n'est pas à faire, elle ne compte nulle part. */
export function schichtenAus(einsaetze, { zaehlt = (e) => !!(e.wirk && e.wirk.zaehlt), bestaetigt = () => null, durch = () => null, belegt = null } = {}) {
  const m = new Map()
  for (const e of L(einsaetze)) {
    if (!e || !zaehlt(e) || !String(e.name || '').trim()) continue
    const k = `${e.block}-${e.tag}`
    if (!m.has(k)) m.set(k, { id: k, baustelle: e.baustelle || '', auftrag: false, leute: [] })
    const s = m.get(k); if (String(e.anr || '').trim()) s.auftrag = true
    s.leute.push({ minuten: Number(e.net) || 0, bestaetigt: bestaetigt(e), durch: durch(e) })
  }
  return [...m.values()].map((s) => {
    const [b, t] = s.id.split('-')
    return { ...s, minuten: s.leute.reduce((n, l) => n + l.minuten, 0), zugesagt: s.leute.every((l) => l.bestaetigt !== false), gearbeitet: s.leute.every((l) => l.durch === true), belegt: belegt ? belegt(Number(b), Number(t)) : null }
  })
}

/** Ce que dit l'app. `lage` = lageVon(…) (minutes) ; `geld` = geldAus(…), recompté dans le registre des Rechnungen et les Lose des projets. Ce qui manque reste null. */
export function zahlenApp({ einsaetze = null, zaehlt = undefined, bestaetigt = null, durch = null, belegt = null, lage = null, vergangenOffen = null, geld = null, postenOffen = new Set() } = {}) {
  const z = {}, s = einsaetze ? schichtenAus(einsaetze, { zaehlt, bestaetigt: bestaetigt || (() => null), durch: durch || (() => null), belegt }) : null
  if (s) {
    const leute = s.flatMap((x) => x.leute)
    z['woche.stunden'] = std(leute.reduce((n, l) => n + l.minuten, 0)); z['woche.schichten'] = s.length; z['woche.teiler'] = s.length
    z['bestaetigt.stunden'] = bestaetigt ? std(leute.reduce((n, l) => n + (l.bestaetigt === false ? 0 : l.minuten), 0)) : null
    z['baustellen.aktiv'] = new Set(s.map((x) => gleichName(x.baustelle))).size
    z['bahnhof.1'] = s.filter((x) => x.auftrag).length; 
    // « Geplant » : une Schicht à qui il manque un Posten ne l'est pas encore ; Posten pas lus (null) → pas de nombre
    z['bahnhof.2'] = postenOffen ? s.filter((x) => !postenOffen.has(x.id)).length : null
    z['bahnhof.3'] = bestaetigt ? s.filter((x) => x.zugesagt).length : null
    z['bahnhof.4'] = durch ? s.filter((x) => x.gearbeitet).length : null
    z['bahnhof.5'] = belegt ? s.filter((x) => x.belegt).length : null
  }
  if (lage) {
    z['lage.gefordert'] = std(lage.minutenGefordert); z['lage.gedeckt'] = std(lage.minutenGedeckt); z['lage.offen'] = std(lage.minutenOffen)
    // « Gefährdet » : ce qu'on peut encore perdre. Une Schicht finie n'est plus en danger (elle est faite, ou perdue).
    z['lage.gefaehrdet'] = istZahl(vergangenOffen) ? std(lage.minutenOffen - vergangenOffen) : null
    z['lage.schichten'] = lage.schichten; z['lage.schichtenOffen'] = lage.schichtenOffen
  }
  if (geld) { z['geld.vertraege'] = geld.vertraege; z['geld.erloese'] = geld.erloese }
  return Object.fromEntries(ZAHLEN_LISTE.map(([id]) => [id, istZahl(z[id]) ? z[id] : null]))
}

/** Les deux montants de Finanzen, recomptés à la source : Σ netto du registre (sans les annulées), Σ prix × quantité des Lose. Un montant illisible → null. */
export function geldAus({ rechnungen = null, projekte = null } = {}) {
  const ct = (l) => (l.every(istZahl) ? Math.round(l.reduce((n, x) => n + Math.round(x * 100), 0)) / 100 : null)
  const re = Array.isArray(rechnungen) ? rechnungen.filter((r) => r && r.status !== 'storniert') : null
  const pos = Array.isArray(projekte) ? projekte.flatMap((p) => L(p && p.lose)).flatMap((l) => L(l && l.positionen)) : null
  return { rechnungen: re ? re.length : null, erloese: re ? ct(re.map((r) => (r.netto == null || r.netto === '' ? null : Number(r.netto)))) : null, vertraege: pos ? ct(pos.map((p) => Number(p.preis) * ((Number(p.mengeLV) || 0) + (Number(p.mengeNT) || 0)))) : null }
}

/** Ce que montre la page. `lage` : résultat de RECHNER pour { art: 'woche' } ; `teiler` : la constante GES de a3-karte.js. */
export function zahlenSeite({ d1 = null, d2 = null, lage = null, teiler = null } = {}) {
  const z = {}, sh = d2 && d2.sh, g = d2 && d2.m && d2.m.kosten && d2.m.kosten.c && d2.m.kosten.c.g
  if (sh) {
    z['woche.stunden'] = sh.wo.stunden; z['woche.schichten'] = sh.wo.schichten
    const e = L(sh.b && sh.b[2] && sh.b[2].wo).find((q) => q[0] === 'erledigt'); z['bestaetigt.stunden'] = L(sh.b).length > 2 ? (e ? e[2] : 0) : null
  }
  z['woche.teiler'] = teiler
  if (d1) {
    for (const n of [1, 2, 3, 4, 5]) z[`bahnhof.${n}`] = L(d1.bahn)[n - 1] ? L(d1.bahn[n - 1][2]).length : null
    z['baustellen.aktiv'] = Array.isArray(d1.bs) ? d1.bs.filter((b) => b.j).length : null
  }
  if (lage && lage.gelesen && lage.lage) {
    const { v, d } = lage.lage; z['lage.gefordert'] = std(d.gef); z['lage.gedeckt'] = std(d.ged); z['lage.offen'] = std(d.off); z['lage.gefaehrdet'] = std(v.off); z['lage.schichten'] = d.n; z['lage.schichtenOffen'] = d.no
  }
  if (g) { z['geld.vertraege'] = g.vertraege; z['geld.erloese'] = g.erloes }
  return Object.fromEntries(ZAHLEN_LISTE.map(([id]) => [id, istZahl(z[id]) ? z[id] : null]))
}

/** Une ligne par chiffre. Les deux côtés doivent venir du même instant : sinon aucune comparaison n'est faite. */
export function vergleichen(app, seite, { gelesenApp = null, gelesenSeite = null, gesperrt = [] } = {}) {
  const einInstant = gelesenApp != null && gelesenApp === gelesenSeite
  return ZAHLEN_LISTE.map(([id, name, einheit, quelle]) => {
    const a = istZahl(app && app[id]) ? app[id] : null, s = istZahl(seite && seite[id]) ? seite[id] : null, kopf = { id, name, einheit, quelle, app: a, seite: s }
    if (!einInstant) return { ...kopf, stand: 'nicht vergleichbar', abstand: null, grund: 'nicht derselbe Lesezeitpunkt' }
    // un montant que ce profil n'a pas le droit de voir : la page doit se taire, un nombre y est une faute
    if (gesperrt.includes(id)) return { ...kopf, app: null, stand: s == null ? 'gesperrt' : 'abweichung', abstand: null, grund: s == null ? 'kein Recht auf Beträge' : 'die Seite zeigt einen gesperrten Betrag' }
    if (a == null || s == null) return { ...kopf, stand: 'nicht gelesen', abstand: null, grund: a == null ? `${quelle}: nicht gelesen` : 'fehlt in der Seite' }
    const abstand = r2(s - a)
    // la page arrondit au dixième (r1) ; un arrondi n'est pas un écart, une minute de plus en est un
    return Math.abs(abstand) <= (einheit === 'Std.' ? 0.051 : 0.004) ? { ...kopf, stand: 'gleich', abstand: 0, grund: null } : { ...kopf, stand: 'abweichung', abstand, grund: null }
  })
}

// Wochenplan et Einsatzleitung nomment la même Schicht autrement : « schicht:2026-12-21:0-0 » et « schicht:0-0 » (comme `merke` de bauen.mjs)
const einId = (id) => String(id).replace(/^schicht:\d{4}-\d\d-\d\d:(\d+-\d+)$/, 'schicht:$1')
export const BRUECKEN = Object.freeze(['person', 'einweisung', 'fahrzeug', 'fahrt', 'unterkunft', 'material', 'kraftstoff', 'system'])
/**
 * Les nombres écrits sur la carte : « blockiert » de chaque bâtiment (a3-karte#zahlHaus) et « wartet » de chaque pont.
 * `haeuser` : { [haus]: { ort, modell } } (modell = l'écran de la maison dans l'app : objekte, achse.stufen) ; `d1` : h, o, def, bruecke.
 * Un objet sans étape (stufe null) a sa propre maison (personne, chantier) : il n'est pas compté ici.
 * Côté app : chaque objet une fois, par sa Kennung, dans toutes les maisons du même bâtiment.
 */
export function kartenZahlen(d1, haeuser) {
  const rot = new Map(), seite = new Map(), aus = []
  for (const [h, { ort, modell }] of Object.entries(haeuser)) {
    if (!modell) continue
    if (!rot.has(ort)) rot.set(ort, { ids: new Set(), haeuser: [], ohneRaum: 0 })
    const z = rot.get(ort), raeume = new Set(L(modell.achse && modell.achse.stufen).map((q) => q.id)); z.haeuser.push(h)
    for (const o of L(modell.objekte)) if (o.zustand === 'blockiert' && o.stufe != null) { z.ids.add(einId(o.id)); if (!raeume.has(o.stufe)) z.ohneRaum += 1 }
    const H = d1.h && d1.h[h]; if (H) seite.set(ort, Math.max(seite.get(ort) || 0, h === 'finanzen' && ort === 'prof.chefin' ? 0 : L(H.r).reduce((n, r) => n + L(r.d).filter((i) => d1.o[i].z === 'x').length, 0)))
  }
  for (const [ort, z] of rot) aus.push({ id: `haus.${ort}`, haeuser: z.haeuser, app: z.ids.size, seite: seite.has(ort) ? seite.get(ort) : null, ohneRaum: z.ohneRaum, stand: !seite.has(ort) ? 'nicht gelesen' : seite.get(ort) === z.ids.size ? 'gleich' : 'abweichung' })
  const el = haeuser.einsatzleitung && haeuser.einsatzleitung.modell
  if (el) for (const b of BRUECKEN) {
    const app = L(el.objekte).filter((o) => o.art === 'schicht' && L(o.bedingungen).some((x) => x.id === b && (x.zustand === 'offen' || x.zustand === 'blockiert'))).length, q = d1.bruecke && d1.bruecke[b === 'person' ? 'person_regel' : b], s = q ? L(q.r[1]).length : null
    aus.push({ id: `bruecke.${b}`, app, seite: s, stand: s == null ? 'nicht gelesen' : s === app ? 'gleich' : 'abweichung' })
  }
  return aus
}

/** Lage et Wochenplan se tiennent : gefordert = Stunden des Plans + Stunden der offenen Posten. Le reste est rendu Schicht par Schicht. */
export function lageGegenPlan(schichten, woche) {
  const p = new Map(schichten.map((s) => [s.id, s.minuten])), zeilen = []
  for (const w of L(woche)) { const [, b, t] = String(w.schichtId).split('|'), id = `${b}-${t}`, plan = p.get(id) || 0; p.delete(id); if (w.minuten !== plan) zeilen.push({ id, offenePosten: w.minuten - plan }) }
  for (const [id, minuten] of p) zeilen.push({ id, offenePosten: -minuten })
  return { zeilen, minuten: zeilen.reduce((n, z) => n + z.offenePosten, 0), stimmt: zeilen.every((z) => z.offenePosten > 0) }
}
