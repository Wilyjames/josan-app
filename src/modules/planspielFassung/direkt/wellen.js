// ============================================================
//  PLANSPIEL-FASSUNG, DIRECT — DEUX VAGUES (C2-VITESSE, 23.12.2026, ordre de COORD2 : un changement se voit en 5 s au plus).
//
//  Vague 1 : seulement ce que la page montre tout de suite pour CE changement — le plan, l'état de l'app, l'heure en cours (sept gares), les maisons où
//  une Schicht s'ouvre ou se ferme, les personnes et chantiers touchés, les cas, le monde du calcul. Rien d'autre n'est recalculé.
//  Vague 2 : le passage entier (dauerlauf.js), comme avant. Elle relit tout ce que le changement touche, la vague 1 comprise.
//  Entre les deux, ce que le changement touche peut-être et que la vague 1 n'a pas relu garde son ancienne valeur ET le dit : « wird nachgerechnet »,
//  avec l'heure de sa lecture (`offen` → `nachgerechnet`). Jamais une valeur neuve à côté d'une vieille sans le dire.
//
//  L'attelage (qui passe devant qui, aucun retour en arrière) est celui de l'Eilweg de K3 (eilweg.js#mitEilweg) ; seule la course est autre.
//  Un Teil de la vague 1 échoue : rien n'est montré, la vague 2 le dira avec sa raison.
// ============================================================
import { laufen, betroffen, trifft } from './lauf.js'
import { gleicherWert } from './vergleich.js'
import { innenLeser, grundVon, merkVon, quellenVon } from './hilfe/innenLauf.js'
import { einzelNach, EIL_MAX_ZIELE } from './eilweg.js'
import { RESSOURCEN_SCHLUESSEL, unterschied } from './ressourcen.js'
import { RESS_HAEUSER } from './teile/ressourcen.js'
import { extraEinmal } from './teile/faelle_b.js'
import { SAGT } from './nichtGelesen.js'
import { GRUND_NEU } from './oeffnen.js'

const L = (x) => (Array.isArray(x) ? x : []), S = (k) => 'app_state#state:' + k, RESSOURCE = Object.values(RESSOURCEN_SCHLUESSEL).flat().map(S), einer = (muster, namen) => namen.some((n) => muster.some((m) => trifft(m, n)))
/** Les Teile de l'app relus tels quels dans la vague 1, s'ils sont touchés. */
export const WELLE_TEILE = Object.freeze(['quellen', 'appstand', 'graph', 'ablaeufe', 'eingang', 'wochenwelt', 'verlauf_roh', 'verlauf', 'faelle_werkzeug', 'faelle_a', 'faelle_b', 'faelle', 'stunde', 'haeuser'])
/** Les maisons relues selon la clé changée ; la première est celle qui porte les Schichten (les gares comptent sur elle). */
const HAEUSER = [
  [RESSOURCE, RESS_HAEUSER],
  [['app_state#plan:*', S('conf'), S('conf2'), S('wa')], ['wochenplan']],
  [[S('antraege'), S('sonstige_antraege')], ['antraege']],
]
export const wellenHaeuser = (namen) => [...new Set(['profil/einsatzleiter', 'baustelle', 'mitarbeiter', ...HAEUSER.flatMap(([m, h]) => (einer(m, namen) ? h : []))])]
/** Une clé précise qui touche le plan, les réponses, les absences, l'exécution ou une ressource. Tout le reste : le passage entier seul. */
const VORN = [...RESSOURCE, 'app_state#plan:*', 'app_state#app:stammdaten', ...['conf', 'conf2', 'wa', 'antraege', 'sonstige_antraege', 'durchfuehrung', 'ln', 'ist', 'koordination', 'verwaltung', 'nachtraege'].map(S)]
export const eiligAlles = (namen) => namen.some((n) => String(n).includes('#') && einer(VORN, [n]))
const BRAUCHT = ['Q', 'I', 'IQ', 'BAU', 'EINZEL', 'STAMM', 'D1', 'KENN', 'D2', 'Z_kern']

/** Les maisons de cette vague, posées sur les autres ; BAU garde le reste. */
const haeuserTeil = (orte) => ({ name: 'welle-haeuser', braucht: ['Q', 'I', 'IQ'], liefert: ['BAU'], tabellen: ['app_state'], async rechne(K, { alt }) {
  const lesen = await innenLeser(K), neu = {}
  await Promise.all(orte.map(async (k) => {
    const [domaene, ziel = null] = k.split('/'), t = Date.now()
    try { const r = await lesen({ domaene, ziel }), a = r && r.modell; neu[k] = { art: r && r.art, ms: Date.now() - t, m: (a && a.modell1222) || null, alt: a ? { titel: a.titel, stand: a.stand, n: L(a.objekte).length, ng: a.nichtGelesen, ablaeufe: a.ablaeufe, signale: a.signale, links: a.links } : null } } catch (e) { throw new Error(k + ': ' + grundVon(e), { cause: e }) }
  }))
  return { BAU: { ...alt.BAU, ...neu } }
} })
/** Les intérieurs des seules personnes et des seuls chantiers dont une chose a changé. Trop nombreux : ils attendent la vague 2, et c'est dit. */
const einzelTeil = (alt, orte, sag, viele) => ({ name: 'welle-einzel', braucht: ['BAU', 'IQ'], liefert: ['EINZEL', 'STAMM'], tabellen: [], async rechne(K) {
  const nur = (B) => Object.fromEntries(orte.map((h) => [h, B[h]])), u = unterschied(nur(alt), nur(K.BAU)), n = u.mitarbeiter.length + u.baustellen.length; sag.u = u; sag.einzelOffen = n > EIL_MAX_ZIELE
  return { EINZEL: n && !sag.einzelOffen ? await einzelNach(K, u, { viele, quellen: await quellenVon(K), merk: await merkVon(K) }) : K.werte.get('EINZEL'), STAMM: { baustellen: K.IQ.baustellen, mitarbeiter: K.IQ.mitarbeiter } }
} })

/** Une course de la vague 1 sur `basis` (le dernier contexte montré). → { K, bericht, unterschied, offen: Set des Teile non relus (offen.haeuser : les maisons de BAU déjà relues) } ou null : rien à montrer. */
export async function ersteWelle({ basis, teile, kontext, namen = null, gesagt = [], viele = null, melde = null }) {
  if (!basis || !BRAUCHT.every((w) => basis.werte.has(w))) return null
  const alle = [...new Set([...(namen || []), ...gesagt])]; if (!alle.length) return null
  const K = await kontext(basis); if (!K || K.heute !== basis.heute || K.profil !== basis.profil) return null   // minuit passé, autre compte : passage entier
  const von = new Map(teile.map((t) => [t.name, t])), sag = { u: null, einzelOffen: false, spaeter: new Set() }, altBau = basis.werte.get('BAU'), orte = wellenHaeuser(alle).filter((k) => altBau[k])
  const kurz = (t) => ({ ...t, rechne: (k, o) => t.rechne(k, { ...o, welle: true, spaeter: sag.spaeter }) }), vorlesen = { name: 'welle-lesen', braucht: [], liefert: ['WELLE'], tabellen: ['app_state'], async rechne(k) { if (von.has('faelle_b')) extraEinmal(k).catch(() => null); return { WELLE: k.jetzt } } }
  const liste = [vorlesen, ...WELLE_TEILE.map((n) => von.get(n)).filter(Boolean).map(kurz), haeuserTeil(orte), einzelTeil(altBau, orte, sag, viele), ...(einer(RESSOURCEN_SCHLUESSEL.bett.map(S), alle) && von.has('sakra') ? [von.get('sakra')] : [])]
  const a = await laufen(K, liste, { tabellen: alle, gleichzeitig: 4, melde }); if (L(a.gefallen).length || a.bericht.some((e) => !['fertig', 'behalten'].includes(e.zustand) || e.luecken || e.gehalten)) return null   // une source est tombée, ou une valeur gardée d'avant (`behaelt`) : rien de neuf à montrer, le passage entier le dit, avec sa raison
  // les pièces qui désignent une personne, un chantier ou une chose par son rang : relues seulement si un rang a bougé
  const rang = !gleicherWert(basis.werte.get('KENN'), K.werte.get('KENN')), cite = (t) => [...L(t.braucht), ...L(t.gern)].some((w) => w === 'KENN' || w === 'D1' || w === 'DINGE')
  const bauer = teile.filter((t) => ['kern', 'rest', 'bauer-profil'].includes(t.name) || (rang && cite(t))), b = await laufen(K, bauer, { nur: new Set(bauer.map((t) => t.name)), gleichzeitig: 4, melde })
  if (b.bericht.some((e) => ['kern', 'rest'].includes(e.name) && e.zustand !== 'fertig')) return null
  const da = new Set([...a.bericht, ...b.bericht].filter((e) => e.zustand === 'fertig').map((e) => e.name)), offen = new Set([...betroffen(teile, alle)].filter((n) => !da.has(n)))
  for (const n of ['quellen', 'graph', 'stunde', ...(sag.einzelOffen ? ['einzel'] : []), ...(sag.spaeter.size ? ['eingang'] : [])]) offen.add(n); if (!sag.einzelOffen) offen.delete('einzel'); offen.haeuser = orte   // lus en partie : la vague 2 les relit entiers
  // à moitié neufs : ils gardent l'heure de leur plus vieille moitié
  for (const w of ['BAU', 'STUNDEOUT', 'GRAPH', 'Q', 'QSTAND', ...(sag.einzelOffen ? ['EINZEL'] : []), ...sag.spaeter]) if (basis.zeiten.has(w)) K.zeiten.set(w, basis.zeiten.get(w))
  return { K, bericht: [...a.bericht, ...b.bericht], unterschied: sag.u, offen }
}

/** Ce que la page montre elle-même (le reste se voit à travers lui). */
const SICHTBAR = new Set(['BAU', 'EINZEL', 'SAKRA', 'BSALT', 'VERLAUF', 'FAELLE', 'MOTOREN', 'STUNDEOUT', 'PROFILE', 'QM', 'QM2', 'LOHN', 'SIGNALE', 'ABLAEUFE', 'EINSTELLEN']), GRUND = GRUND_NEU
/** Se voit dans une pièce déjà neuve (Z_kern, d3.entschieden) : dit sous son propre nom. */
const WORT = { KOSTENWELT: 'Kosten', ENTSCHIEDEN: 'Antworten und Entscheidungen', Z_woche: 'Zeitreise', Z_daten: 'Zeitreise', Z_dok: 'Dokumente', DRAN: 'Wer gerade dran ist', VORSCHLAG: 'Fälle', STUNDEOUT: 'Stunden der anderen Wochen' }
const HAUS = { 'profil/einsatzleiter': 'einsatzleitung', 'profil/projektmanager': 'projektmanager', 'profil/statistiker': 'statistiker', 'profil/chefin': 'chefin', 'profil/master': 'administrator', 'profil/teamleiter': 'teamleiter' }
/** `offen` → ce que la page doit dire : [{ was, grund: 'wird nachgerechnet', gelesen: ms, ausser?: [maisons déjà neuves] }] */
export function nachgerechnet(offen, teile, K) {
  const aus = []
  for (const t of teile) if (offen.has(t.name)) for (const w of t.liefert) { const was = WORT[w] || ((SICHTBAR.has(w) || w.startsWith('Z_')) && SAGT[w] && SAGT[w][0]); if (was && K.werte.has(w) && !aus.some((x) => x.was === was)) aus.push({ was, grund: GRUND, gelesen: K.zeiten.get(w) ?? null, ...(w === 'BAU' && offen.haeuser ? { ausser: offen.haeuser.map((h) => HAUS[h] || h) } : {}) }) }
  return aus
}
