// ============================================================
//  LA GRAPPE DERRIÈRE UNE CLÉ DE CHANTIER — une seule dérivation.
//
//  POURQUOI UN FICHIER À PART. Cette fonction est partagée par l'hôte des
//  écrans de la phase C et par l'onglet LNW du module ln. Elle vivait
//  d'abord dans `PhaseCSchirme.jsx` ; un fichier qui exporte À LA FOIS un
//  composant et une fonction perd le rechargement à chaud de React
//  (`react-refresh/only-export-components`), et le lint de la maison le
//  refuse. Deux copies auraient fini par répondre deux choses le jour où
//  l'une des deux serait corrigée.
//
//  CE QU'ELLE FAIT. Un clic porte une clé de KASTEN (`${week.tag}|${bi}`) :
//  une semaine, un bloc. Un dossier, lui, est une GRAPPE — le même chantier
//  sur toutes ses semaines. Cette fonction fait le pont, avec les mêmes
//  clés d'identité que `baustellenRegister` et `akteSchluessel` : le nom,
//  l'A-Nummer, la Projekt-Nr. JAMAIS le Kunde — deux chantiers du même
//  client ne fusionnent pas (F1).
// ============================================================
import { baustelleAusKey } from "../dateien/logic.js";
import { baustellenRegister } from "../projekte/logic.js";
import { akteSchluessel } from "../../lib/akte.js";

/** La grappe à laquelle appartient le Kasten, ou `null` — jamais `{}` : un
 *  objet vide se serait lu comme « une grappe sans clé », et la Checkliste
 *  aurait affiché un dossier vide au lieu de dire qu'elle n'en a pas. */
export function gruppeAusBaustelleKey(weeks, baustelleKey) {
  const kasten = baustelleAusKey(weeks || [], baustelleKey);
  if (!kasten) return null;
  const ziel = new Set(akteSchluessel({
    baustelle: kasten.title, namen: [], anrs: kasten.anrs || [], pnrs: kasten.pnrs || [],
  }));
  if (!ziel.size) return null;
  // ------------------------------------------------------------
  //  29.09.2026 · P2 — `baustellenRegister` NE REND PAS D'OBJET À
  //  `eintraege`. Il rend un TABLEAU de groupes, un par Kunde, chacun
  //  portant SES `eintraege` (logic.js l.470 : « [...jeKunde.entries()]
  //  .map(([kunde, eintraege]) => ({ kunde, eintraege })) »). Lire
  //  `reg.eintraege` sur un tableau rend `undefined` ; le `|| []` qui
  //  suivait le rattrapait en silence, et cette fonction rendait `null`
  //  POUR TOUTE BAUSTELLE, TOUJOURS.
  //
  //  Ce n'était pas une erreur : c'était un contrôle éteint — le garde-fou
  //  `x || []` sur un champ absent, dans sa forme la plus discrète. Quatre
  //  écrans en vivaient : la Checkliste retombait sur « Zu dieser Baustelle
  //  gibt es keine Akte », la Kontrolle préparait toujours sans numéro
  //  d'AKTE, et la LNW-Vorbereitung ne s'ouvrait JAMAIS sur un chantier.
  //  `lib/checkliste.js` l.914 lit la même fonction correctement, par
  //  `flatMap` — les deux lectures ne pouvaient pas être justes ensemble.
  //
  //  On aplatit donc les groupes. Un registre qui ne serait pas un tableau
  //  rend une liste vide, et non une exception : la forme est vérifiée,
  //  pas supposée.
  // ------------------------------------------------------------
  //  Les deux fenêtres ont trouvé ce défaut le même jour (P2, et 49bfc2b6) :
  //  la fusion garde ce récit et la lecture qui VÉRIFIE chaque groupe — un
  //  `eintraege` absent ou d'une autre forme ne passe pas par un `|| []`.
  const reg = baustellenRegister({ weeks: weeks || [] });
  const eintraege = (Array.isArray(reg) ? reg : [])
    .flatMap((g) => (g && Array.isArray(g.eintraege) ? g.eintraege : []));
  return eintraege.find((e) => akteSchluessel(e).some((k) => ziel.has(k))) || null;
}
