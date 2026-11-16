// ============================================================
//  SANS COLLISION 1 · 10.11.2026 — « NUR DIE EIGENE ZEILE » : le rappel de
//  l'écriture en part quand la version de la CLÉ a bougé.
//
//  Avant : app_state_eigen_schreiben refuse (PT409) dès que la version de la
//  clé a bougé — même si l'autre écriture touchait la ligne d'un collègue ou
//  un geste de la Disposition. Le Mitarbeiter voyait « Ein anderes Gerät war
//  schneller » alors que SA part n'avait pas changé.
//
//  Maintenant (migration 20261110120000) : au refus PT409 SEULEMENT, si ce
//  compte tient encore le texte de la part d'où l'écran a construit sa valeur
//  (la « base » : la part lue, ou la valeur de sa dernière écriture réussie, à
//  CETTE version), on rappelle par app_state_eigen_schreiben_zeile(p_key,
//  p_wert, p_version, p_basis). Le serveur compare la part du compte
//  MAINTENANT à cette base : égale → l'écriture passe, fondue dans la valeur
//  courante ; différente → le refus d'aujourd'hui (rien ne change à l'écran).
//
//  TOLÉRANT (le code part en production AVANT la migration) :
//   · serveur sans la porte (PGRST202 / 42883 / 404) → le refus d'aujourd'hui,
//     nouvel essai EIGEN_ZEILE_WIEDER_MS plus tard (modèle :
//     modules/chat/bilderSchlank.js, modules/chat/gruppeAnlegen.js) ;
//   · porte posée, interrupteur AUS : elle répond comme l'ancienne (PT409 sans
//     hint) → même pause ; interrupteur EIN et part changée : PT409 avec
//     hint « eigen_teil » → refus, sans pause.
//  Le chemin sans collision ne change pas d'un octet : un seul appel, l'ancien.
//
//  SÛR PAR LE SERVEUR : une base fausse ou périmée ne peut pas écraser — elle
//  n'est pas égale à la part courante, donc refus. La mémoire ci-dessous ne
//  sert qu'à ne pas rappeler pour rien.
//  Banc : src/__tests__/sans-collision/sc1-client.test.js (+ -pglite).
// ============================================================
export const EIGEN_ZEILE_WIEDER_MS = 10 * 60_000;
let pauseBis = 0;
const tuerFehlt = (error, status) => !!error && (error.code === "PGRST202" || error.code === "42883" || status === 404);
const istKollision = (error, status) => !!error && (error.code === "PT409" || error.status === 409 || status === 409);

/** La base d'une clé pour un compte : `teil` = { value: texte, version } tel que LU.
 *  Sans texte ni version : on oublie. Deux lectures de la MÊME version qui rendent deux
 *  textes différents (la projection dépend d'une autre clé) : la base est AMBIGUË — on ne
 *  sait pas laquelle l'écran tient — donc aucune base pour cette version. */
export function basisMerken(map, k, teil) {
  if (!teil || typeof teil.value !== "string" || teil.version == null) { map.delete(k); return; }
  const v = Number(teil.version); const alt = map.get(k);
  if (alt && alt.v === v && !alt.s && alt.value !== teil.value) { map.set(k, { v, value: null }); return; }
  map.set(k, { v, value: teil.value });
}
/** Après SA propre écriture réussie : la valeur envoyée est la base présumée de la version
 *  rendue (si le serveur a stocké autre chose, sa comparaison refusera — jamais d'écrasement). */
export function basisGeschrieben(map, k, json, version) {
  if (typeof json !== "string" || version == null) { map.delete(k); return; }
  map.set(k, { v: Number(version), value: json, s: true });
}
/** Le texte de la base, seulement pour la version attendue. */
export function basisNehmen(map, k, version) {
  const b = map.get(k);
  return b && version != null && b.v === Number(version) && typeof b.value === "string" ? b.value : null;
}

/** Le rappel. Rend `{ version }` quand l'écriture est passée, `null` quand le refus reste
 *  (l'appelant lève sa collision, comme avant). Toute autre erreur remonte telle quelle. */
export async function eigenZeileNachfassen(client, key, json, version, basis, { mitStatus = (e) => e, jetzt = Date.now() } = {}) {
  if (typeof basis !== "string" || version == null || pauseBis > jetzt || !client || typeof client.rpc !== "function") return null;
  const { data, error, status } = await client.rpc("app_state_eigen_schreiben_zeile", { p_key: key, p_wert: json, p_version: version, p_basis: basis });
  if (!error) return { version: data && data.version != null ? Number(data.version) : null };
  if (tuerFehlt(error, status)) { pauseBis = jetzt + EIGEN_ZEILE_WIEDER_MS; return null; }
  if (istKollision(error, status)) { if (error.hint !== "eigen_teil") pauseBis = jetzt + EIGEN_ZEILE_WIEDER_MS; return null; }
  throw mitStatus(error, status);
}
/** Pour les bancs. */
export function _eigenZeileVergessen() { pauseBis = 0; }
