import { clean, gleicherName } from "./format.js";
import { isoDay, revDate } from "./dates.js";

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

// ============================================================
//  04.09.2026 — SCÉNARIO S34 : « LA LIGNE ORPHELINE QUI GARDE SON NOM ».
//
//  Ce que le retrait laissait déjà : les FAITS. La ligne de paie de
//  septembre survit à l'Austritt du 21.09 parce qu'elle se construit sur
//  les Einsätze, qui portent le nom — rien à réparer là.
//
//  Ce qui MANQUAIT : la DATE. `mitarbeiterEntfernen` retirait la fiche et
//  n'écrivait nulle part QUAND l'homme est parti. Conséquence mesurée au
//  terrain : le Lohn-Monat affiche « Grzegorz Wójcik · 62,50 h · 1 137,50 € »
//  exactement comme un homme encore en poste. La comptable du 2 du mois ne
//  peut donc pas distinguer, sur son écran, une ligne à payer une dernière
//  fois d'une ligne dont le taux se rehausse encore — et le marqueur
//  « ausgeschieden 21.09.2026 » que le scénario attend n'avait aucune
//  source dans tout le dépôt (aucune occurrence de « ausgeschieden »).
//
//  LE REGISTRE EST À PART, ET IL EST UN FAIT. `sd.austritte` est indexé par
//  l'id qui vient de partir : la fiche n'existe plus, seul ce registre peut
//  encore dire le nom et le jour. Il ne rentre PAS dans `loehne` — sinon
//  `verwaisteLohnsaetze` compterait chaque départ comme un salaire orphelin
//  et l'écran des Stundenlöhne offrirait de « supprimer » l'histoire d'un
//  homme. Les deux tables se lisent séparément, et le banc le vérifie.
// ============================================================

/** Le registre des départs : `{ <id>: { name, datum, ts } }`. */
export const austritte = (sd) => (sd && sd.austritte) || {};

/** Le jour où quelqu'un est parti — par id d'abord, par NOM ensuite : le
 *  Lohn-Monat n'a plus que le nom sous la main, la fiche ayant disparu.
 *  Rend `null` quand personne de ce nom n'est parti.
 *
 *  QUI REVIENT N'EST PLUS PARTI. Un homme réembauché reçoit une fiche NEUVE
 *  (id neuf, même nom) : le registre garde son ancien départ, et sans cette
 *  garde le marqueur « ausgeschieden » collerait à un salarié en poste — un
 *  écran qui ment sur l'état d'un contrat. La fiche vivante fait foi ; le
 *  registre ne parle que de ceux qui n'en ont plus. */
export function austrittsDatum(sd, idOderName) {
  const k = clean(idOderName);
  if (!k) return null;
  const reg = austritte(sd);
  const direkt = reg[k];
  if (direkt && direkt.datum) return direkt.datum;
  const aktuell = (sd && sd.mitarbeiter) || [];
  if (aktuell.some((m) => m && m.name && gleicherName(m.name, k))) return null;
  for (const e of Object.values(reg))
    if (e && e.datum && e.name && gleicherName(e.name, k)) return e.datum;
  return null;
}

/** Retire un Mitarbeiter ET ce qui n'a plus de porteur, en inscrivant la
 *  date de sortie au registre. Rend les nouveaux Stammdaten ; ne modifie
 *  jamais ceux qu'on lui donne. `austrittDatum` absent ou illisible = le
 *  jour du geste : mieux vaut le jour où l'app l'apprend qu'aucun jour. */
export function mitarbeiterEntfernen(sd, index, austrittDatum) {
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
  // Un jour NU (`AAAA-MM-JJ`) se garde tel quel : le passer par `new Date`
  // le lirait en UTC et le rendrait la veille à l'ouest de Greenwich — une
  // date de sortie ne change pas de jour selon le fuseau du navigateur.
  const roh = clean(austrittDatum);
  const datum = /^\d{4}-\d{2}-\d{2}$/.test(roh)
    ? roh
    : (isoDay(revDate(austrittDatum)) || isoDay(new Date()));
  if (weg.id && datum) {
    neu.austritte = { ...austritte(sd), [weg.id]: { name: clean(weg.name), datum } };
  }
  return neu;
}
