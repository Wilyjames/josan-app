// ============================================================
//  04.12.2026 · M9 (t40) — L'APP BRANCHE LE VERROU DU CONGÉ.
//  `urlaubMonatZu.js` est une feuille sans import de l'app (la règle pure et
//  l'edge ks-schaetz-waechter la traversent). C'est ICI, posé une fois au
//  démarrage par main.jsx, que l'app lui donne :
//   · `lesen` : la lecture SÛRE du verrou du Lohn (`state:monatsabschluss`),
//     exactement celle d'hier (sperrLesen(ABSCHLUSS_KEY, {}) ; pas sûre → null) ;
//   · `nachMerken` : l'invalidation du cache « verwaltung » une fois le
//     registre posé, exactement celle d'hier.
//  Les deux restent des import() à la demande, comme hier : le découpage du
//  build ne bouge pas, et rien n'est lu tant que la clé est AUS (urlaubMonatZu
//  ne lit qu'à partir d'un registre inconnu sous AN).
// ============================================================
import { urlaubMonatZuAnbinden } from "./urlaubMonatZu.js";

export async function urlaubVerrouLesen() {
  const [{ sperrLesen }, { ABSCHLUSS_KEY }] = await Promise.all([import("../../lib/sperrLesung.js"), import("../abschluss/repository.js")]);
  const { wert, sicher } = await sperrLesen(ABSCHLUSS_KEY, {});
  return sicher ? (wert || {}) : null;
}

export async function urlaubVerwaltungNeuLesen() {
  (await import("../../data/queryClient.js")).queryClient.invalidateQueries({ queryKey: ["verwaltung"] });
}

export function urlaubMonatZuAppAnbinden() {
  urlaubMonatZuAnbinden({ lesen: urlaubVerrouLesen, nachMerken: urlaubVerwaltungNeuLesen });
}
