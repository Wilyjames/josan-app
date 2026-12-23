// ============================================================
//  PLANSPIEL-FASSUNG, DIRECT · Z_kern — LE MONDE DU MOTEUR DE LA PAGE (C2-SIM-KERN, 23.12.2026). PUR : rien n'est lu ici.
//  Script d'origine : bauer/welt-bauen.py. Même forme, mêmes règles ; les identifiants de l'app deviennent p000…, f00…, a00…, z00… dans le même
//  ordre (à égalité, le moteur choisit donc comme l'app). La page retrouve les personnes par `p` (index de D1.ma) et les véhicules par `f` (D1.o).
// ============================================================
import { fuerKern } from '../kosten/kostenWelt.js'
const L = (x) => (Array.isArray(x) ? x : [])
const klein = (x) => String(x == null ? '' : x).replace(/\s+/g, ' ').trim().toLowerCase()
const nr = (v, n) => String(n).padStart(v, '0')
const UUID = '[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}'
// l'ordre de Python (`sorted`) : point de code, jamais la langue de l'appareil
const ordne = (l) => [...new Set(l)].sort((a, b) => (a < b ? -1 : a > b ? 1 : 0))
export const median = (l) => { const s = [...l].sort((a, b) => a - b), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2 }

/** Les traductions : identifiant de l'app → identifiant court de la page. `roh` = { welt, namen, fremd, schein }. */
export function kennungen(roh) {
  const W = roh.welt, F = W.fahrzeug || {}, per = W.personal
  const pers = ordne([...L(per.ressourcen).map((r) => r.id), ...L(per.zuteilungen).map((z) => z.ressourceId), ...L(roh.fremd), ...Object.keys(roh.schein || {}), ...Object.keys(roh.namen || {}), ...L(F.belegt).map((b) => b.personId).filter(Boolean)].map(String))
  const fz = ordne(L(F.fahrzeuge).map((f) => String(f.id))), art = ordne(L(W.material && W.material.artikel).map((a) => String(a.id)))
  const zu = ordne([...JSON.stringify(roh).matchAll(new RegExp(`fuhrpark-zuordnung:(${UUID})`, 'g'))].map((m) => m[1]))
  return { pers, fz, P: new Map(pers.map((x, i) => [x, 'p' + nr(3, i)])), F: new Map(fz.map((x, i) => [x, 'f' + nr(2, i)])), A: new Map(art.map((x, i) => [x, 'a' + nr(2, i)])), Z: new Map(zu.map((x, i) => [x, 'z' + nr(2, i)])) }
}
/** Une copie où chaque identifiant est remplacé : personnes et véhicules quand le texte entier (ou la clé) est l'identifiant, articles et attributions aussi dans un texte. */
export function umbenennen(o, k) {
  const innen = new RegExp(`fuhrpark-zuordnung:(${UUID})|(${UUID})`, 'g')
  const wort = (s) => { const v = k.P.get(s) || k.F.get(s); if (v) return v; return s.length < 36 ? s : s.replace(innen, (g, z, a) => (z ? 'fuhrpark-zuordnung:' + (k.Z.get(z) || z) : k.A.get(a) || g)) }
  const geh = (v) => (typeof v === 'string' ? wort(v) : Array.isArray(v) ? v.map(geh) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).filter(([, x]) => x !== undefined && typeof x !== 'function').map(([s, x]) => [wort(s), geh(x)])) : v)
  return geh(o)
}

/** Le permis de chacun dans le temps : « gueltig », ou [[0, …], [minute, …]] quand il change pendant la période. Jamais connu : absent (« unbekannt »). */
export function scheinZeiten(personen, standBei, zeiten) {
  const aus = {}, t = [...new Set(zeiten)].sort((a, b) => a - b)
  for (const id of personen) {
    const l = []; for (const z of t) { const s = standBei(id, z); if (!l.length) l.push([0, s]); else if (l[l.length - 1][1] !== s) l.push([z, s]) }
    if (l.length > 1 || (l.length && l[0][1] !== 'unbekannt')) aus[id] = l.length === 1 ? l[0][1] : l
  }
  return aus
}

/** Distances de l'app (Tankanfragen, aller simple) : par personne et Baustelle la médiane. */
export function entfernungen(anfragen, k, bsNr) {
  const je = new Map()
  for (const d of L(anfragen)) {
    if (!d || d.kmEinfach == null || !L(d.baustellen).length) continue
    const b0 = d.baustellen[0], b = bsNr.get(klein(b0 && typeof b0 === 'object' ? b0.baustelle : b0)), p = k.P.get(String(d.maId)), km = Number(d.kmEinfach)
    if (b == null || !p || !(km > 0)) continue
    const s = p + '|' + b; if (!je.has(s)) je.set(s, [p, b, []]); je.get(s)[2].push(km)
  }
  return [...je.values()].map(([p, b, l]) => [p, b, Math.round(median(l) * 10) / 10]).sort((x, y) => (x[0] < y[0] ? -1 : x[0] > y[0] ? 1 : x[1] - y[1]))
}

/** Les contrats (state:projekte) avec ce que l'app en a calculé (wirtschaftModell1222.js) → { vertrag, huellen }. `karten` null = coûts non lus ou cachés. */
export function vertraege(projekte, karten) {
  const zahl = (o) => Object.fromEntries(Object.entries(o || {}).filter(([, x]) => x != null && x !== '' && Number.isFinite(Number(x))).map(([s, x]) => [s, Number(x)]))
  const je = new Map(L(karten).map((q) => [q.titel, q])), vertrag = [], huellen = {}
  for (const pr of L(projekte)) {
    const g = je.get(pr.titel) || {}, v = g.vertrag || {}, los = L(pr.lose)[0] || {}, voll = g.urteil && g.urteil.vollstaendigkeit
    const e = { t: pr.titel, pnr: pr.pnr || '', los: los.kurz || '', lv: (los.lv || {}).bezeichnung || '', bs: [...L(pr.baustellen)], von: (pr.zeitraum || {}).von ?? null, bis: (pr.zeitraum || {}).bis ?? null,
      preis: zahl(pr.preise), soll: zahl(pr.sollStunden), sollG: v.stundenSoll ?? null, ist: v.stundenIst ?? null, summe: v.lv ?? null, verbraucht: v.verbraucht ?? null, quote: v.quote ?? null, budget: (pr.budget || {}).gesamt ?? null,
      kosten: g.kosten ? g.kosten.bekannt ?? null : null, arten: L(g.kosten && g.kosten.arten).map((a) => [a.wort, a.betrag]), nt: g.nachtraege ? { offen: g.nachtraege.nOffen, genehmigt: g.nachtraege.nGenehmigt } : null,
      voll: voll ? voll.prozent : null, warum: (voll && voll.grund) || '',
      pos: L(los.positionen).map((q) => [q.nr ?? null, q.einheit ?? null, q.mengeLV ?? null, q.preis ?? null, String(q.kurztext || '').replace(/^\[[^\]]*\]\s*/, ''), q.titelBez || '']) }
    vertrag.push(e)
    if (e.sollG != null && e.ist != null) for (const b of e.bs) huellen[b] = { restMinuten: Math.round((e.sollG - e.ist) * 60), quelle: 'Vertrag ' + e.t }
  }
  return { vertrag, huellen }
}

/**
 * @param roh   { welt, namen: { id → nom }, fremd, schein, mehrdeutig, nichtGelesen }
 * @param o     { heute, jetzt (minute), wk, haeuser (D1), kennung (KENNUNG), stamm: [{ id }] dans l'ordre de D1.ma, anfragen, tarif, projekte, karten, kosten (KOSTENWELT), faelle(k) }
 */
export function kernWelt(roh, o) {
  const k = kennungen(roh), H = o.haeuser, maId = new Map(L(o.stamm).map((m, i) => [String(m.id), i])), maN = new Map(L(H.ma).map((m, i) => [klein(m.n), i])), bsNr = new Map(L(H.bs).map((b, i) => [klein(b.n), i]))
  const maI = (id) => maId.get(id) ?? maN.get(klein((roh.namen || {})[id] || (id.startsWith('name:') ? id.slice(5) : ''))) ?? -1
  const inHaus = (id, haus) => { const e = L((o.kennung || {})[id]).filter((x) => x[0] === haus); return e.length ? e[e.length - 1][2] : null }
  const eo = {}
  for (const e of roh.welt.engagements) { const m = String(e.engagementId).startsWith(o.wk + '|') ? /\|(\d+)\|(\d+)$/.exec(e.engagementId) : null; if (!m) continue; const i = inHaus(`schicht:${m[1]}-${m[2]}`, 'einsatzleitung'); if (i != null) eo[e.engagementId] = i }
  const um = umbenennen({ welt: roh.welt, fremd: L(roh.fremd), schein: roh.schein || {}, mehrdeutig: L(roh.mehrdeutig), nichtGelesen: L(roh.nichtGelesen) }, k)
  return { heute: o.heute, jetzt: o.jetzt, wk: o.wk, ...um, p: k.pers.map(maI), f: k.fz.map((id) => inHaus('fahrzeug:' + id, 'fuhrpark') ?? -1), eo, km: entfernungen(o.anfragen, k, bsNr), tarif: o.tarif, faelle: o.faelle ? o.faelle(k) : {}, ...vertraege(o.projekte, o.karten),
    // le Teil « kosten », quand il est passé : mêmes blocs km, tarif, vertrag, huellen, plus kmMatrix, nacht, vergleich, geldSicht, geldFehlt, ohneOrt
    ...(o.kosten ? fuerKern(o.kosten, { person: (id) => k.P.get(String(id)) ?? null, ort: (name) => bsNr.get(klein(name)) ?? null }) : {}) }
}
