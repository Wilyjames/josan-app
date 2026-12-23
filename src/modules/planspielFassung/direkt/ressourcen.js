// ============================================================
//  RESSOURCEN EN DIRECT (23.12.2026) — d'un geste dans l'app jusqu'à la ville : quelles clés, quel Teil, quelles personnes et quels chantiers.
//
//  LE SEUL SIGNAL. L'app n'écoute qu'une table : `app_state_signal` (une ligne par clé qui change), par storage.subscribe (src/supabase.js).
//  `schichten`, `fahrzeuge`, `zuweisungen` … ont quitté le temps réel le 05.11.2026 (migration 20261105030400, décision de l'Inhaber).
//  Chaque écriture de Fuhrpark, Material ou Unterkunft passe aussi par sa clé, même quand ses lignes vivent dans `kv_zeilen`.
//
//  DEUX TEMPS. Un changement donne d'abord ses noms précis (les Teile rapides), puis, le passage fini, les mêmes noms précédés de « spaeter: »
//  (les Teile lents, comme `bau`, qui les déclarent ainsi). La ville montre la ressource tout de suite ; le reste suit.
// ============================================================
const L = (x) => (Array.isArray(x) ? x : [])
const S = (k) => 'app_state#state:' + k

/** Ce que l'app change pour chaque ressource. Mesuré geste par geste sur le banc (scripts/planspiel-direkt-1223/ressourcen-*.mjs). */
export const RESSOURCEN_SCHLUESSEL = Object.freeze({
  fahrzeug: Object.freeze(['fuhrpark']),
  fahrt: Object.freeze(['fahrgemeinschaften', 'fahrgemeinschaft', 'fahrgemeinschaft_vorschlaege', 'fahrgemeinschaft_probleme']),
  bett: Object.freeze(['unterkunft', 'unterkunft_zuordnungen', 'unterkunft_vertraege', 'unterkunft_probleme']),
  material: Object.freeze(['material']),
  kraftstoff: Object.freeze(['fuelreq']),
})
/**
 * Ce que les huit maisons lisent en plus des ressources (relevé sur le banc) : confirmations, exécution, preuves, demandes.
 * À déclarer aussi : RESS est posé par-dessus BAU ; sans elles, une valeur plus ancienne de RESS cacherait la lecture fraîche de BAU.
 */
export const MITGELESEN = Object.freeze(['verwaltung', 'durchfuehrung', 'conf', 'conf2', 'wa', 'wa_ohne', 'ist', 'ln', 'antraege', 'sonstige_antraege', 'msgs', 'projekte', 'rechnungzuordnung', 'dokumente', 'datencenter', 'dateien_status', 'baustellenfotos'])
/** Les noms que le Teil `ressourcen` déclare. Le plan et la Stammdatei passent par Q et IQ. */
export const RESSOURCEN_TABELLEN = Object.freeze([...Object.values(RESSOURCEN_SCHLUESSEL).flat(), ...MITGELESEN].map(S))

/** Une ligne du signal ({ key }) → les noms pour `geaendert` ; sans clé, tout le magasin. */
export const namenAus = (aenderung) => [aenderung && aenderung.key ? 'app_state#' + aenderung.key : 'app_state']
/** Les mêmes changements, pour les Teile lents, à dire après le passage rapide. Un nom déjà « spaeter: » n'est pas redit. */
export const spaeter = (namen) => [...new Set(L(namen).filter((n) => !String(n).startsWith('spaeter:')).map((n) => 'spaeter:' + n))]

const id = (x) => (typeof x === 'string' ? x : x && x.id) || ''
/**
 * Ce qui a changé entre deux lectures de RESS : les choses (par maison), et les personnes et chantiers qu'elles touchent.
 * EINZEL n'a alors que ces quelques intérieurs à relire, pas les 202. Sans lecture d'avant : null (tout est à lire).
 */
export function unterschied(alt, neu) {
  if (!alt || !neu) return null
  const haeuser = {}, mitarbeiter = new Set(), baustellen = new Set()
  const merke = (o) => { for (const l of [id(o), ...L(o && o.links).map(id)]) { if (l.startsWith('mitarbeiter:')) mitarbeiter.add(l.slice(12)); else if (l.startsWith('baustelle:')) baustellen.add(l.slice(10)) } }
  for (const h of new Set([...Object.keys(alt), ...Object.keys(neu)])) {
    const vor = new Map(L(alt[h] && alt[h].m && alt[h].m.objekte).map((o) => [o.id, o])), nach = new Map(L(neu[h] && neu[h].m && neu[h].m.objekte).map((o) => [o.id, o])), dinge = []
    for (const [k, o] of nach) { const v = vor.get(k); if (!v || JSON.stringify(v) !== JSON.stringify(o)) { dinge.push({ id: k, art: v ? 'anders' : 'neu' }); merke(o); if (v) merke(v) } }
    for (const [k, o] of vor) if (!nach.has(k)) { dinge.push({ id: k, art: 'weg' }); merke(o) }
    // une maison qui n'est plus lue n'a pas « perdu » ses choses
    if (neu[h] && neu[h].m && dinge.length) haeuser[h] = dinge
  }
  return { haeuser, mitarbeiter: [...mitarbeiter], baustellen: [...baustellen] }
}
