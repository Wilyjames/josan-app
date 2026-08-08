import { clean } from "./format.js";

export const KUNDEN_STANDARD = ["InfraGo", "Fwd", "DB Bahnbau", "Spitzke", "Leonhard Weiss", "Sonstige"];

// ============================================================
//  AUDIT 08.08 — LA LISTE DES MITARBEITER A QUITTÉ LE CODE.
//
//  Ce fichier portait `MITARBEITER_STANDARD` : la liste de base livrée le
//  20.07.2026 — 64 salariés, 24 numéros de portable, 22 adresses privées,
//  en clair. Deux conséquences, aucune voulue.
//
//  ① ELLE PARTAIT DANS LE FICHIER PUBLIC. Le code compilé est servi en
//     statique : `https://josan-cockpit.de/assets/woche-*.js` répondait
//     200 SANS aucune authentification, avec les 24 numéros dedans.
//     Ouvrir le site suffisait pour repartir avec l'annuaire.
//
//  ② ELLE ÉCRASAIT LA SAISIE. La fusion faisait `basis.tel || alt.tel` —
//     la constante d'abord, la base ensuite. Corriger un numéro dans
//     l'app ne tenait donc pas : au rechargement suivant, l'ancien
//     revenait. Silencieusement, et seulement pour ces 24 personnes.
//     `mitStandardStammdaten` est importée par `lib/lohn.js` : cela
//     tournait à CHAQUE chargement, pas une fois pour amorcer.
//
//  Vérifié avant de supprimer : les 37 entrées porteuses de données
//  existent toutes dans `app:stammdaten`, à l'identique — et la base en
//  contient davantage (66 personnes, 28 numéros, 25 adresses), saisies
//  depuis l'app. La liste avait fait son travail ; elle ne portait plus
//  que le risque.
//
//  Reste ici ce qui n'est PAS une donnée personnelle : les clients.
// ============================================================

/** Complète les Stammdaten avec les clients standard. Les Mitarbeiter
 *  viennent de la base, et d'elle seule. */
export function mitStandardStammdaten(sd = {}) {
  const kunden = [...new Set([...KUNDEN_STANDARD, ...((sd && sd.kunden) || [])].map(clean).filter(Boolean))];
  return { ...(sd || {}), kunden, mitarbeiter: ((sd && sd.mitarbeiter) || []) };
}
