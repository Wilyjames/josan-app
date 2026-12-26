import { clean, gleicherName } from "./format.js";
import { isoDay, revDate } from "./dates.js";
import { schalterAn } from "./schalterKarte.js";

export const KUNDEN_STANDARD = ["InfraGo", "Fwd", "DB Bahnbau", "Spitzke", "Leonhard Weiss", "Sonstige"];

const MITARBEITER_COLLATOR = new Intl.Collator("de", {
  sensitivity: "base",
  numeric: true,
});

/** Rend une copie classée par nom pour tous les écrans qui consomment les
 *  Stammdaten. La base reste la seule source des personnes et aucun objet
 *  Mitarbeiter n'est recréé : seul l'ordre de la liste change. */
// 10.09.2026 : une fiche qui n'a pas encore de nom (« Neuer Mitarbeiter »,
// ou rien) reste EN BAS, dans l'ordre où elle a été créée. Triée parmi les N,
// la ligne que l'on vient d'ajouter disparaissait au milieu de la liste — hors
// de l'écran pour l'humain, hors de portée pour les sondes qui la nomment.
export const NEUER_MITARBEITER_NAME = "Neuer Mitarbeiter";
const ohneNamen = (m) => { const n = clean(m && m.name); return !n || n === NEUER_MITARBEITER_NAME; };
export function mitarbeiterAlphabetisch(mitarbeiter = []) {
  if (!Array.isArray(mitarbeiter)) return [];
  return mitarbeiter.map((m, index) => ({ m, index })).sort((a, b) => {
    const ao = ohneNamen(a.m), bo = ohneNamen(b.m);
    if (ao !== bo) return ao ? 1 : -1;
    if (ao && bo) return a.index - b.index;
    const an = clean(a.m && a.m.name);
    const bn = clean(b.m && b.m.name);
    if (!an && bn) return 1;
    if (an && !bn) return -1;
    return MITARBEITER_COLLATOR.compare(an, bn)
      || MITARBEITER_COLLATOR.compare(String((a.m && a.m.id) || ""), String((b.m && b.m.id) || ""))
      || a.index - b.index;
  }).map(({ m }) => m);
}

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
  const kunden = [...new Set([...KUNDEN_STANDARD, ...((sd && sd.kunden) || [])].map((k) => clean(k && typeof k === "object" ? k.name : k)).filter(Boolean))];
  return { ...(sd || {}), kunden,
    mitarbeiter: mitarbeiterAlphabetisch((sd && sd.mitarbeiter) || []) };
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

// ============================================================
//  05.09.2026 — SCÉNARIO S15 : « L'HOMME PARTI QUI VALAIT ZÉRO ».
//
//  S34 avait raison sur la LIGNE, et le disait ci-dessus : « la ligne de
//  paie de septembre survit à l'Austritt … rien à réparer là ». Ce qui ne
//  survivait pas, c'était L'ARGENT DESSUS. Trois portes se tenaient par la
//  main : `mitarbeiterEntfernen` supprime `sd.loehne[id]` (n°168, voulu) ;
//  `lohnVoll` cherche le taux par la fiche (`maByName`) et, faute de fiche,
//  pose `rate = 0` ; `datevZeilen` n'écarte une ligne que si le mois est
//  VIDE — or le compteur d'Einsätze, lui, reste. Mesuré sur le mois de S15 :
//  le 2e tirage DATEV portait bien Elena Marin, et lui versait
//  « 0,00 € brut · −14,00 € » — le Vorschuss retenu sur un salaire disparu.
//  Un fichier complet en apparence, remis au Steuerberater, où le mois
//  travaillé d'un homme parti vaut moins que rien.
//
//  LE REGISTRE PAIE UNE DERNIÈRE FOIS. Il gardait le nom et le jour ; il
//  garde désormais aussi ce SANS QUOI ON NE SAIT PAS PAYER : Personalnummer
//  et Steuerklasse (les deux colonnes que le DATEV et le CSV du mois font
//  basculer sur le nom / sur du vide), le contrat (un « ohne Zuschläge » ne
//  doit pas se mettre à majorer parce que sa fiche a disparu) et le taux.
//  Il reste À PART de `loehne` — la raison de S34 tient mot pour mot :
//  `verwaisteLohnsaetze` ne doit pas compter un départ comme un salaire
//  orphelin, et l'écran des Stundenlöhne ne doit pas offrir d'effacer
//  l'histoire d'un homme. Une seule autorité le relit pour la paie :
//  `ausgeschiedenerStamm`, et elle garde la garde de S34 — QUI REVIENT
//  N'EST PLUS PARTI.
// ============================================================

/** P7-LOHN (23.12.2026) : le dernier mois d'un sorti compte ses absences (../modules/lohn/ausgetretenePersonal.js). AUS par
 *  défaut. AN, le registre garde aussi l'entrée (Wartezeit du Krank) et le côté Büro (jamais payé au chantier). */
export const AUSTRITT_ABWESENHEIT_SCHALTER = "lohn:austritt_abwesenheit_1223";
export const austrittAbwesenheitAn = () => { try { return schalterAn(AUSTRITT_ABWESENHEIT_SCHALTER) === true; } catch { return false; } };

/** Le registre des départs :
 *  `{ <id>: { name, datum, personalnr, steuerklasse, vertrag, satz } }`. */
export const austritte = (sd) => (sd && sd.austritte) || {};

/** La fiche de paie d'un homme QUI N'EN A PLUS. Rend
 *  `{ id, name, datum, personalnr, steuerklasse, vertrag, satz }` — ou
 *  `null` si ce nom n'est pas parti, ou s'il porte à nouveau une fiche
 *  vivante (même garde que `austrittsDatum` : la fiche vivante fait foi).
 *
 *  `satz` est le `loehne[id]` du jour du départ, ou `null` quand l'homme
 *  n'avait pas de taux : on ne fabrique pas d'argent pour un registre. */
export function ausgeschiedenerStamm(sd, idOderName) {
  const k = clean(idOderName);
  if (!k) return null;
  const reg = austritte(sd);
  const bau = (id, e) => (e && e.datum
    ? { id, name: clean(e.name), datum: e.datum,
      personalnr: e.personalnr || "", datevPersonalnr: e.datevPersonalnr || "", steuerklasse: e.steuerklasse ?? "",
      vertrag: e.vertrag || "", satz: e.satz || null, ...(Array.isArray(e.vertragVerlauf) && e.vertragVerlauf.length ? { vertragVerlauf: e.vertragVerlauf } : {}), ...(e.eintritt && austrittAbwesenheitAn() ? { eintritt: e.eintritt } : {}) }   // P7-LOHN : sans l'entrée, un Krank des quatre premières semaines passait pour payé
    : null);
  const direkt = reg[k];
  if (direkt && direkt.datum) return bau(k, direkt);
  const aktuell = (sd && sd.mitarbeiter) || [];
  if (aktuell.some((m) => m && m.name && gleicherName(m.name, k))) return null;
  for (const [id, e] of Object.entries(reg))
    if (e && e.datum && e.name && gleicherName(e.name, k)) return bau(id, e);
  return null;
}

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
  // S15 : il part de `loehne`, il n'est pas DÉTRUIT — le registre en garde
  // une copie, hors de la table que les écrans montrent et que
  // `verwaisteLohnsaetze` balaie. Sans elle, le mois déjà travaillé se
  // recalculait à 0,00 € au tirage suivant.
  let satz = null;
  if (weg.id && sd && sd.loehne && Object.prototype.hasOwnProperty.call(sd.loehne, weg.id)) {
    const loehne = { ...sd.loehne };
    satz = loehne[weg.id] || null;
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
    // Ce que le registre garde : de quoi NOMMER l'homme dans un fichier
    // comptable (Personalnummer, Steuerklasse) et de quoi le PAYER une
    // dernière fois pour le mois qu'il a travaillé (contrat, taux).
    neu.austritte = { ...austritte(sd), [weg.id]: {
      name: clean(weg.name), datum,
      personalnr: weg.personalnr || "", datevPersonalnr: weg.datevPersonalnr || "", steuerklasse: weg.steuerklasse ?? "",
      vertrag: weg.vertrag || "", satz, ...(Array.isArray(weg.planNamen) && weg.planNamen.length ? { planNamen: weg.planNamen } : {}), ...(Array.isArray(weg.vertragVerlauf) && weg.vertragVerlauf.length ? { vertragVerlauf: weg.vertragVerlauf } : {}),
      ...(austrittAbwesenheitAn() ? { ...(weg.eintritt ? { eintritt: weg.eintritt } : {}), ...(weg.einsatzbereich === "buero" ? { einsatzbereich: "buero" } : {}) } : {}) } };   // L-B4 : le contrat daté part avec lui
  }
  return neu;
}
