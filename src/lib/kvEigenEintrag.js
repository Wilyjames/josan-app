// ============================================================
//  LOT B · 11.11.2026 — « EINE ANFRAGE = EINE ZEILE » : l'écriture en part du
//  Mitarbeiter pour state:fuelreq, state:antraege, state:sonstige_antraege.
//
//  Avant : app_state_eigen_schreiben refuse (PT409) dès que la version de la
//  CLÉ a bougé ; le lot 1 (lib/kvEigenZeile.js) lève ce refus quand SA part
//  entière est restée la même. Restait : la Disposition traite UNE AUTRE
//  demande du même Mitarbeiter pendant qu'il en envoie une → sa part a changé,
//  « Ein anderes Gerät war schneller ».
//
//  Maintenant (migration 20261111102000) : pour ces trois clés, quand ce
//  compte tient la base (le texte de la part d'où l'écran a construit sa
//  valeur, mémoire du lot 1), l'écriture part D'ABORD par
//  app_state_eigen_schreiben_eintrag(p_key, p_wert, p_version, p_basis). Le
//  serveur n'écrit que CE QUE CE COMPTE A CHANGÉ, demande par demande, dans sa
//  part de MAINTENANT ; une demande qu'il a touchée et qui a bougé entre-temps
//  (statut, montant…) → PT409 avec hint « eigen_eintrag », rien d'écrasé.
//
//  TOLÉRANT (le code part en production AVANT la migration) :
//   · serveur sans la porte (PGRST202 / 42883 / 404) → l'ancienne porte, dans
//     le même geste ; nouvel essai EIGEN_EINTRAG_WIEDER_MS plus tard ;
//   · porte posée, interrupteur AUS : elle EST l'ancienne (même réponse, mêmes
//     refus) — le rappel du lot 1 suit comme avant.
//  Réponse « eintrag: true » : le serveur a écrit autre chose que l'envoi (la
//  part de maintenant + ses changements). L'écran, lui, montre toujours l'envoi :
//  l'appelant (kvEigen.js) garde donc pour cette clé la version LUE et l'envoi
//  comme base. Le geste suivant bâti sur cet écran repasse par la fusion par
//  ligne (seul son changement est écrit) ; une ancienne porte (interrupteur
//  retiré entre-temps, rollback) le refuserait par PT409 — jamais un envoi
//  périmé pris pour la part entière. La lecture suivante remet tout d'accord.
//  Banc : src/__tests__/lot-b-1111/.
// ============================================================
export const EIGEN_EINTRAG_SCHLUESSEL = Object.freeze(["state:fuelreq", "state:antraege", "state:sonstige_antraege"]);
export const EIGEN_EINTRAG_WIEDER_MS = 10 * 60_000;
let pauseBis = 0;
const tuerFehlt = (error, status) => !!error && (error.code === "PGRST202" || error.code === "42883" || status === 404);

/** L'appel d'écriture en part : rend la réponse `{ data, error, status }` de la porte
 *  qui a répondu (la neuve si elle s'applique et existe, sinon l'ancienne). */
export async function eigenEintragRuf(client, key, json, version, basis, { jetzt = Date.now() } = {}) {
  const alt = () => client.rpc("app_state_eigen_schreiben", { p_key: key, p_wert: json, p_version: version });
  if (typeof basis !== "string" || version == null || pauseBis > jetzt || !EIGEN_EINTRAG_SCHLUESSEL.includes(String(key || ""))) return alt();
  const r = await client.rpc("app_state_eigen_schreiben_eintrag", { p_key: key, p_wert: json, p_version: version, p_basis: basis });
  if (r && tuerFehlt(r.error, r.status)) { pauseBis = jetzt + EIGEN_EINTRAG_WIEDER_MS; return alt(); }
  return r;
}
/** Le refus NOMMÉ de la porte neuve (une de ses demandes a bougé) : définitif, pas de rappel. */
export const eigenEintragRefus = (error) => !!error && error.hint === "eigen_eintrag";
/** Pour les bancs. */
export function _eigenEintragVergessen() { pauseBis = 0; }
