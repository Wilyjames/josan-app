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

// ============================================================
//  TEST 9 · DÉFAUT n°168 — LE RETRAIT EMPORTAIT LA FICHE ET LAISSAIT
//  LE SALAIRE.
//
//  Joué en production le 16.08 : un Mitarbeiter de test, un taux horaire
//  posé sur une fonction, puis « Mitarbeiter entfernen? » → mot LÖSCHEN →
//  OK. La liste passe de 70 à 69, la personne disparaît de l'écran — et
//  `loehne[<son id>]` reste, avec son taux, dans le magasin.
//
//  Ce n'était pas mon cas isolé : le magasin portait DÉJÀ un salaire
//  orphelin (`{std: 18}`) appartenant à un id qu'aucun Mitarbeiter ne
//  porte. Un retrait antérieur avait laissé le sien de la même façon.
//
//  Ce qui reste est INVISIBLE et INDÉLÉBILE par l'écran : la table des
//  salaires s'affiche en parcourant les Mitarbeiter ; sans ligne, plus
//  personne ne voit cette entrée, et plus personne ne peut l'effacer. Une
//  donnée de paie d'un ancien salarié survit ainsi à sa suppression, et
//  repart dans chaque export et chaque sauvegarde.
//
//  CAUSE, famille (iii) — un déclencheur manquant : `del()` retirait
//  l'entrée de `mitarbeiter` et rien n'allait voir les tables qui la
//  référencent. La bonne habitude vit pourtant TROIS LIGNES plus haut,
//  dans le même composant : quand une ADRESSE change, l'app invalide
//  explicitement les distances calculées depuis l'ancienne.
//
//  CE QUE LE RETRAIT EMPORTE / CE QU'IL LAISSE — la règle, écrite :
//    EMPORTE  les RÉGLAGES propres à la personne, que plus aucun écran ne
//             pourra montrer une fois sa ligne partie : son taux horaire
//             et ses suppléments (`loehne[id]`).
//    LAISSE   tout ce qui est un FAIT : le plan des semaines passées, le
//             Verlauf, les Nachweise, la paie déjà produite. Une personne
//             partie a bel et bien travaillé ces jours-là ; réécrire cela
//             serait falsifier l'histoire, pas nettoyer.
//    NE TOUCHE PAS aux tables indexées par FONCTION (`funktionsZusaetze`,
//             `psa`) ni par TYPE DE CONTRAT (`vertragStunden`) : elles ne
//             portent l'identité de personne — vérifié un par un.
// ============================================================

/** Les entrées de `loehne` qui n'appartiennent plus à aucun Mitarbeiter.
 *  Sert au retrait, et à DIRE ce qu'un magasin traîne déjà. */
export function verwaisteLohnsaetze(sd) {
  const loehne = (sd && sd.loehne) || {};
  const ids = new Set(((sd && sd.mitarbeiter) || []).map((m) => m && m.id).filter(Boolean));
  return Object.keys(loehne).filter((k) => !ids.has(k));
}

/** Retire un Mitarbeiter ET ce qui n'a plus de porteur. Rend les nouveaux
 *  Stammdaten ; ne modifie jamais ceux qu'on lui donne. */
export function mitarbeiterEntfernen(sd, index) {
  const alt = (sd && sd.mitarbeiter) || [];
  const weg = alt[index];
  if (!weg) return sd;
  const mitarbeiter = alt.filter((_, i) => i !== index);
  const neu = { ...sd, mitarbeiter };
  // Son taux horaire part avec lui : sans ligne, l'écran ne le montrera
  // plus jamais, et personne ne pourrait plus l'effacer.
  if (weg.id && sd && sd.loehne && Object.prototype.hasOwnProperty.call(sd.loehne, weg.id)) {
    const loehne = { ...sd.loehne };
    delete loehne[weg.id];
    neu.loehne = loehne;
  }
  return neu;
}
