// ============================================================
//  V2 · R-C vague 2 — LE BANC DE RECETTE COMMUN (concept §3.3, §3.4, §18.1–18.5). PUR, données seulement.
//  Chaque cas renvoie au MOTEUR qui doit le passer (agent, module) et au test qui le prouve. Un cas dont le moteur
//  n'est pas encore livré est « en attente <agent> » — jamais retiré. L'état est calculé (`stand`) à partir des
//  fichiers réellement présents dans le dépôt, que l'appelant fournit (aucune I/O ici).
//  Chaque agent y verse ses cas en complétant `test` (chemin du fichier de test qui le prouve).
// ============================================================

import { GEPRUEFT } from "./geprueft.gen.js";

const f = (id, abschnitt, titel, erwartet, agent, modul, test = null, mit = []) =>
  Object.freeze({ id, abschnitt, titel, erwartet, motor: Object.freeze({ agent, modul }), test, mit: Object.freeze(mit) });

const L0 = "src/modules/v2/l0";
const L0T = "src/modules/v2/l0/__tests__/sechs-versuche.test.js";
const L0M = "src/modules/v2/l0/__tests__/messung.test.js";
const KERN_T = "src/modules/v2/kern/__tests__/kern.test.js";
const RC = "src/modules/v2/ressourcen";
const RCT = "src/modules/v2/recette/__tests__/recette.test.js";
const REJ = "src/modules/v2/recette/__tests__/rejeu-1218.test.js";        // V2-RECETTE 18.12 : cas sans test nommé, rejoués
const R34T = "src/modules/v2/recette/__tests__/r34-maquette-browser.test.js";
const PMT = "src/modules/v2/personal/__tests__/motor.test.js", ZT = "src/modules/v2/ziel/__tests__/ziel.test.js",
  AUS_T = "src/modules/v2/ausfuehrung/__tests__/ausfuehren.test.js";
const PROP = "src/modules/v2/propagation";
const PERS = "src/modules/v2/personal", DOS = "src/modules/v2/dossier", ZIEL = "src/modules/v2/ziel",
  GED = "src/modules/v2/gedaechtnis", AUT = "src/modules/v2/autonomie", ANS = "src/modules/v2/ansicht";

/** §3.3 — les six essais reproduits (données fictives). */
export const SECHS_VERSUCHE = Object.freeze([
  f("E1", "3.3", "Un agent disponible deux fois (SI 22–06 sur A et B)", "Au plus 1 poste sur 2 ; 3 postes/1 candidat → 2 manquants, 1 bloc", "R-A", L0, L0T, ["R-B"]),
  f("E2", "3.3", "Deux jours libres sur des dates différentes", "Aucun jour commun ; témoin lundi possible ; 16 Std. simulées isolées du plan", "R-A", L0, L0T, ["R-B"]),
  f("E3", "3.3", "Une nuit réservée valide un séjour", "1/5 pour un occupant ; 4 occupants, 1 nuitée prouvée → 19/20 à traiter", "R-C", RC, RCT, ["R-A"]),
  f("E4", "3.3", "Huit heures deviennent seize", "8 Std. distinctes, 2 blocages ; un blocage levé laisse 8 Std. exposées", "R-A", L0, L0T),
  f("E5", "3.3", "Des semaines manquantes inversent un résultat (Q6)", "−1 sur les 4 paires S2–S5 ; suggestion positive retirée", "R-A", L0, L0T),
  f("E6", "3.3", "Deux lignes consomment le même stock (radios)", "Demande 4, disponible 2, manque 2 ; doublon à confirmer", "R-C", RC, RCT, ["R-A"]),
]);

/** §3.4 — les deux essais historiques à rejouer. */
export const HISTORISCH = Object.freeze([
  f("H1", "3.4", "R04 rejoué : repos à la frontière dimanche–lundi", "Même règle de repos qu'en milieu de semaine", "R-B", PERS, REJ),
  f("H2", "3.4", "R07 rejoué : 90 nuits demandées (estimation limitée à 62 en novembre)", "Les 90 nuits sont toutes vérifiées ; prix « nicht gemessen » sans prix dans l'app", "R-C", RC, RCT, ["T-B"]),
]);

/** §18.1 à §18.4 — les 60 cas. */
export const FAELLE = Object.freeze([
  // 18.1 Calculs et ressources
  f("R01", "18.1", "Deux chantiers simultanés, un seul SI", "Une ressource affectable, un poste non couvert, deux arbitrages", "R-B", PERS, L0T, ["R-A"]),
  f("R02", "18.1", "Mêmes besoins, ordre des entrées inversé", "Même minimum non couvert, départage stable", "R-B", PERS, RCT, ["R-C"]),
  f("R03", "18.1", "Une personne libre 4 jours, 4 postes le même jour", "Une seule affectation simultanée", "R-B", PERS, PMT),
  f("R04", "18.1", "Frontière dimanche–lundi", "Même règle de repos", "R-B", PERS, PMT),
  f("R05", "18.1", "Minuit, heure d'été, heure d'hiver", "Instants, durées et affichage cohérents", "R-A", "src/modules/v2/kern", KERN_T),
  f("R06", "18.1", "4 personnes × 5 nuits, 1 nuitée prouvée", "20 nécessaires, 1 couverte, 19 à traiter", "R-C", RC, RCT, ["R-A"]),
  f("R07", "18.1", "90 nuits à 50 € pour une personne", "4 500 € si toute la période est calculée, sinon limite visible", "R-C", RC, RCT, ["T-B"]),
  f("R08", "18.1", "Deux sites, même véhicule ou même article", "Usage simultané refusé", "R-C", RC, RCT),
  f("R09", "18.1", "Un conducteur quitte le groupe", "Tous les passagers retrouvés, nouvelle composition à confirmer", "R-C", RC, RCT),
  f("R10", "18.1", "Lit et matériel indisponibles sur une équipe de 16 h", "16 Std. exposées, gain isolé nul, gain conjoint 16 Std.", "R-A", L0, L0T, ["T-C"]),
  f("R11", "18.1", "Homonymes, deux lots de même nom, bloc dupliqué", "Identités séparées, association ambiguë signalée", "T-A", DOS, "src/modules/v2/dossier/__tests__/dossier.test.js"),
  f("R12", "18.1", "P0, P1, P2 du ch. 09", "320 €, 465 €, 545 € ; 145 € marginaux", "T-B", ZIEL, ZT),
  f("R13", "18.1", "S1 retiré, deux renforts", "720 € A+B, 865 € avec C", "T-B", ZIEL, ZT),
  f("R14", "18.1", "Renfort sans réponse", "Variante conditionnelle, « prêt » refusé", "R-B", PERS, ZT),
  // 18.2 Décisions, propagation et concurrence
  f("R15", "18.2", "V-L retiré après prévisualisation", "Actions dépendantes invalidées, A+B conservés", "T-A", DOS, AUS_T, ["R-C"]),
  f("R16", "18.2", "Deux variantes sur la même unité", "Une seule réservation, conflit expliqué", "T-A", DOS, AUS_T),
  f("R17", "18.2", "Véhicule obtenu, lit échoue", "Dossier partiel, véhicule gardé, aucune double location", "T-A", DOS, "src/modules/v2/dossier/__tests__/entscheidung.test.js"),
  f("R18", "18.2", "Coupure entre geste et réponse", "Relecture, même identité de demande, pas de second effet", "T-A", DOS, "src/modules/v2/dossier/__tests__/entscheidung.test.js"),
  f("R19", "18.2", "Lit 55 € → 70 € après accord", "+15 €, 480 €, mandat vérifié", "T-B", ZIEL, ZT, ["T-A"]),
  f("R20", "18.2", "Navigateur fermé, reprise ailleurs", "Même décision, statut relu, aucun crédit au clic", "T-D", GED, AUS_T, ["T-A"]),
  f("R21", "18.2", "Hebel starten sans changement puis confirmations spontanées", "Aucun gain causal attribué", "T-D", GED, "src/modules/v2/gedaechtnis/__tests__/beweis.test.js"),
  f("R22", "18.2", "Un incident produit un fait, une chaîne et un rappel", "Un dossier, un geste par résultat, notifications dédupliquées", "R-C", PROP, RCT),
  f("R23", "18.2", "Une source expire ou cesse de publier", "« À vérifier » ; résolution seulement par preuve métier", "R-A", L0, REJ),
  f("R24", "18.2", "LN accepté corrigé après clôture", "Historique visible, correction séparée", "T-D", GED, "src/modules/v2/gedaechtnis/__tests__/beweis.test.js"),
  f("R25", "18.2", "Facture multi-vacations puis avoir", "Imputations justifiées, pas de double encaissement", "T-D", GED, REJ),
  // 18.3 Expérience, performance et droits
  f("R26", "18.3", "Aucune tâche directe, surveillance ouverte", "État personnel précis, jamais « tout est fait »", "R-C", PROP, RCT, ["R-D"]),
  f("R27", "18.3", "Exécution inconnue, confirmations connues", "Source manquante qualifiée, aucune perte certaine", "R-A", L0, REJ),
  f("R28", "18.3", "Changer de période pendant le calcul", "Aucun résultat tardif sous la nouvelle date", "R-A", "src/modules/v2/zeit", REJ),
  f("R29", "18.3", "Absence d'un titulaire, puis du profil complet", "Distribution, charge, droits, tâches sans relais séparés", "R-B", PERS, RCT, ["R-C"]),
  f("R30", "18.3", "Délégation expirée, dossier ouvert", "Droits recontrôlés, données retirées", "R-C", PROP, RCT),
  f("R31", "18.3", "Motif d'absence d'un collègue via assistant ou export", "Seule la conséquence autorisée, motif privé", "R-C", PROP, RCT),
  f("R32", "18.3", "Variantes différant d'une donnée individuelle protégée", "Détail masqué ou agrégé, aucun montant reconstituable", "R-C", PROP, RCT),
  f("R33", "18.3", "Module V2 désactivé pendant un exercice", "Parcours historique préservé, aucun geste nouveau", "REPRISE", "src/modules/v2", "src/modules/v2/recette/__tests__/r33-recette-pglite.test.js", ["R-C"]),
  f("R34", "18.3", "Même décision à 390/768/1440/1920 px, thèmes, clavier, langues", "Lisible, accessible, retour au contexte", "R-D", ANS, "src/modules/v2/recette/__tests__/r34-ecrans-chromium.test.js"),
  f("R35", "18.3", "Tous les navigateurs fermés pendant une échéance", "Contrôles permanents ou indisponibilité signalée", "REPRISE", "src/modules/zwillingZustand/echtzeit.js", REJ),
  f("R36", "18.3", "Recherche longue interrompue", "Meilleure variante qualifiée, pas de fausse impossibilité", "T-B", ZIEL, REJ),
  // 18.4 Cas du 15.12
  f("R37", "18.4", "A exige SI, B exige SA, un seul X qualifié des deux", "Une affectation, un poste manquant", "R-B", PERS, L0T, ["R-A"]),
  f("R38", "18.4", "Y qualifié SI seulement, ordres inversés", "Y sur A, X sur B", "R-B", PERS, L0T, ["R-A"]),
  f("R39", "18.4", "Bloc de 3 SI, un candidat ; 3 blocs ; correctif AN/AUS", "Deux manquants, blocs en défaut séparés", "R-B", PERS, L0T, ["R-A"]),
  f("R40", "18.4", "X libre lundi, Y mardi", "0 Std. prêtes sur 16", "R-B", PERS, L0T, ["R-A"]),
  f("R41", "18.4", "X et Y lundi, projet limité au mardi", "Lundi possible ; mardi sans solution", "R-B", PERS, L0T, ["R-A"]),
  f("R42", "18.4", "Une personne, 5 nuits, une réservation d'une nuit ; séjour finissant à l'arrivée", "1/5 ; aucune contribution du séjour antérieur", "R-C", RC, RCT, ["R-A"]),
  f("R43", "18.4", "Même lit deux occupants, annulation, chambre sans nom", "Aucun lit deux fois, annulation exclue, capacité ≠ preuve", "R-C", RC, RCT, ["R-A"]),
  f("R44", "18.4", "Deux causes complètes, puis deux remontées identiques", "Toujours 8 Std. distinctes", "R-A", L0, L0T),
  f("R45", "18.4", "Motifs 22–02 et 00–06, fractionnable puis indivisible", "8 Std. ; 2 Std. ou 0 Std. rétablies", "R-A", L0, L0T),
  f("R46", "18.4", "Six semaines Q6, ordre de réception inversé", "−1 dans les deux ordres", "R-A", L0, L0T),
  f("R47", "18.4", "Zéro mesuré, absence, 3 paires, série constante, années", "Non interprétable si trop court", "R-A", L0, L0T),
  f("R48", "18.4", "Deux lignes de 2 radios ; retransmission", "Manque 2 ; retransmission sans manque", "R-C", RC, RCT, ["R-A"]),
  f("R49", "18.4", "Demande déplacée au lendemain sur un autre site", "Réemploi seulement si en état et livrable à temps", "R-C", RC, RCT),
  f("R50", "18.4", "Dossier vérifié, titre expiré, preuve non lue, contrôle en attente", "Aucun candidat incertain ne rend prêt", "R-B", PERS, REJ),
  f("R51", "18.4", "280,5 Std. planifiées, 211,5 Std. confirmées", "69 Std. à examiner, 75,4 %", "R-A", L0, L0M),
  f("R52", "18.4", "Lage lundi et Ziele 7–15 alignés", "Dates, base, dernier maillon visibles", "R-A", L0, L0M),
  f("R53", "18.4", "43 journées sur 176, 356 points partagés", "24 %, 133 ouvertes, file commune indépendante", "R-A", L0, REJ),
  f("R54", "18.4", "Sept justificatifs sans montant", "Total inconnu, sous-total et zéros identifiables", "R-A", L0, L0M),
  f("R55", "18.4", "Planning non lu, semaine vide, prévision sans semaine close ; 100/96/90/82", "Aucun zéro fictif, écarts jamais additionnés", "R-A", L0, L0M),
  f("R56", "18.4", "Niveau 4, catalogue lu (témoin 765/661/104 « Stand 14.12 », changé par AUTO-MAX le 17.12), aucune opération", "Les chiffres du catalogue lu, jamais le témoin ; zéro exécution ; deux relances, un dossier", "T-D", AUT, "src/modules/v2/autonomie/__tests__/zulaessigkeit.test.js"),
  f("R57", "18.4", "Échange accepté, absent du plan", "« accepté · à inscrire »", "T-A", DOS, "src/modules/v2/ausfuehrung/__tests__/wirkung.test.js"),
  f("R58", "18.4", "Covoiturage du lendemain, conducteur changé", "Dernière analyse et déclencheur ; recalcul ; aucune confirmation déduite", "T-D", AUT, "src/modules/v2/ausfuehrung/__tests__/wirkung.test.js", ["R-C"]),
  f("R59", "18.4", "Niveaux 1–5, Lexoffice > 72 h, geste de paie", "Aucune transmission automatique ; paie humaine", "T-D", AUT, "src/modules/v2/autonomie/__tests__/zulaessigkeit.test.js"),
  f("R60", "18.4", "Location, lit 70 €, plafond 470 €", "480 €, +10 €, +15 € ; repli 320 € ou 410 €", "T-B", ZIEL, ZT, ["T-A"]),
]);

export const ALLE = Object.freeze([...SECHS_VERSUCHE, ...HISTORISCH, ...FAELLE]);

/**
 * Le sha testé PAR CAS (E1-128) : révision, date, UTC et Berlin (tests verts / tests), verdict du dernier lauf de recette.
 * Fichier généré par recette-bericht.mjs ; un cas absent du dernier lauf → null (« nicht geprüft »), jamais deviné.
 */
export function geprueft(id) { return GEPRUEFT[id] || null; }

/** §18.5 — les preuves à conserver pour chaque livraison. */
export const LIEFERUNG = Object.freeze({
  L0: { ids: ["R01", "R04", "R06", "R07", "R10", "R26", "R27", "R44", "R45", "R46", "R47", "R50", "R51", "R52", "R53", "R54", "R55"],
    belege: ["Fiktive Daten", "Ergebnis vor und nach der Korrektur", "Datumspaare und Ausschlussregeln"] },
  "L1+L2": { ids: ["R01", "R02", "R03", "R04", "R05", "R06", "R07", "R08", "R09", "R10", "R11", "R12", "R13", "R14", "R16", "R37", "R38", "R39", "R40", "R41", "R42", "R43", "R44", "R45", "R48", "R49", "R50"],
    belege: ["Zuteilungen", "Konflikte", "verbrauchte Kapazitäten", "Ablehnungsgründe", "Versuche mit den betroffenen Schlüsseln"] },
  L3: { ids: ["R20", "R26", "R27", "R28", "R29", "R30", "R34", "R51", "R52", "R53", "R54", "R55"],
    belege: ["Wege je Rolle", "Aufnahmen in mehreren Breiten", "Lade-, Fehler- und Rückkehrzustände"] },
  "L4+L5": { ids: ["R10", "R11", "R12", "R13", "R14", "R15", "R19", "R36", "R40", "R41", "R42", "R43", "R60"],
    belege: ["Referenzzustand", "Grenzkosten", "Mandat", "Fristen", "Verschlechterung nach Entzug"] },
  L6: { ids: ["R20", "R21", "R22", "R23", "R24", "R25", "R31", "R32", "R46", "R47", "R54", "R55", "R56"],
    belege: ["Verlauf vor und nach Korrektur", "Ausführung", "Ergebnisberechnung", "Datenschutz"] },
  L7: { ids: ["R15", "R16", "R17", "R18", "R19", "R20", "R21", "R22", "R23", "R29", "R30", "R31", "R32", "R33", "R34", "R35", "R56", "R57", "R58", "R59", "R60"],
    belege: ["Antworten der Fachmodule", "Rechteprüfung", "keine Doppelten", "Wiederaufnahme", "Nachweis der Abschaltung"] },
});
/** Ce que chaque compte rendu précise (18.5, dernier paragraphe). */
export const PROTOKOLL_FELDER = Object.freeze(["revision", "profil_anonym", "schluessel", "simuliertes_datum", "zeitzone", "datensatz", "erwartet", "erhalten", "vorbehalte"]);

/**
 * L'état d'un cas : « ausgeführt » (exécuté par le banc commun, `ausgefuehrt` fourni), « belegt » (moteur ET test
 * présents), « moteur livré — à rejouer » (moteur sans test), « en attente <agent> » (moteur absent).
 * `vorhanden(pfad)` : l'appelant dit si un fichier/dossier existe (aucune I/O ici).
 */
export function stand(fall, { vorhanden = () => false, ausgefuehrt = new Set() } = {}) {
  if (ausgefuehrt.has(fall.id)) return "ausgeführt";
  if (!vorhanden(fall.motor.modul)) return `en attente ${fall.motor.agent}`;
  if (fall.test && vorhanden(fall.test)) return "belegt";
  return "moteur livré — à rejouer";
}

/** Le rapport de couverture d'une livraison §18.5 : ids, état de chacun, pièces à joindre. */
export function lieferNachweis(lot, opt = {}) {
  const l = LIEFERUNG[lot];
  if (!l) return null;
  const faelle = l.ids.map((id) => ALLE.find((x) => x.id === id)).filter(Boolean);
  return { lot, belege: l.belege, protokoll: PROTOKOLL_FELDER, faelle: faelle.map((x) => ({ id: x.id, agent: x.motor.agent, stand: stand(x, opt) })) };
}
