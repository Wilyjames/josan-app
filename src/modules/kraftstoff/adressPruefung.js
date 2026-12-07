// ============================================================
//  HOTFIX TANK · 07.12.2026 — « l'adresse ne marche pas lorsqu'on met
//  l'adresse du Baustelle » (propriétaire).
//
//  Le geste : le MA a tapé une adresse dans « Ziel-Adresse », puis clique
//  « Adresse der Baustelle übernehmen ». Le clic fait d'abord quitter le
//  champ : son onBlur lance la vérification Nominatim de l'ANCIENNE saisie.
//  Le bouton remplaçait l'adresse sans toucher au statut ni revérifier ;
//  la réponse tardive de l'ancienne vérification (« nicht gefunden »)
//  s'affichait alors sous l'adresse de la Baustelle.
//
//  Ici : UNE vérification par champ compte, la DERNIÈRE lancée. Une réponse
//  plus ancienne n'écrit plus rien. Remettre un champ à zéro annule aussi
//  la vérification en cours. Aucun calcul n'est touché : les montants
//  viennent de schaetzeRoute, à l'étape ⑤, inchangé.
// ============================================================
import { clean } from "../../lib/format.js";

/** Rend `{ pruefen(key, adresse), zuruecksetzen(key) }`.
 *  `pruefen` : la fonction async de vérification (geo.js#adressePruefen) ;
 *  `blockiert` : geo.js#adresseBlockiert ; `setStatus` : un setState React. */
export function adressPruefer({ pruefen, blockiert, setStatus }) {
  const lauf = {};
  const neu = (key) => (lauf[key] = (lauf[key] || 0) + 1);
  return {
    zuruecksetzen(key) {
      neu(key);
      setStatus((s) => ({ ...s, [key]: null }));
    },
    async pruefen(key, adresse) {
      const nr = neu(key);
      if (!clean(adresse)) { setStatus((s) => ({ ...s, [key]: "leer" })); return; }
      setStatus((s) => ({ ...s, [key]: "prueft" }));
      const r = await pruefen(adresse);
      if (lauf[key] !== nr) return;   // une vérification plus récente a été lancée : celle-ci ne dit plus rien
      setStatus((s) => ({ ...s, [key]: blockiert(r) ? r.status : (r.status === "geprueft" ? "geprueft" : "ungeprueft") }));
    },
  };
}

/** Un GESTE qui pose l'adresse d'arrivée (bouton Baustelle / Treffpunkt /
 *  proposition postale) : l'adresse change, le statut affiché repart de zéro
 *  et la nouvelle adresse est vérifiée — comme si le MA l'avait tapée. */
export function zielUebernehmen({ patch, pruefer }, v) {
  patch(v);
  pruefer.zuruecksetzen("ziel");
  pruefer.pruefen("ziel", v && v.zielAdresse);
}
