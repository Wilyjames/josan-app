// ---------------------------------------------------------------------------
//  15.10.2026 · D1 — LE CLASSEMENT DU PAQUET 2 DES ORPHELINS, RE-JOUABLE.
//
//  Les 223 cellules FAIL sans lot du relevé de K12 se jugent par paquets. Le
//  paquet 2 est celui des neuf fichiers ci-dessous : 37 gestes, 26 portes.
//
//  CE FICHIER NE JUGE PAS — il RANGE, et il refuse de deviner. Le classement
//  est une PRÉSOMPTION portée par la lecture de la porte et de la preuve ; le
//  verdict vient du banc, après. Une seule cellule non classée et le script
//  SORT 1 : c'est la même règle que `avis-ohne-id.mjs`, et c'est elle qui
//  empêche un total de passer pour un inventaire. Un compte global dit
//  « sept » aussi bien pour sept rangés que pour six rangés et un intrus.
//
//  LES CLASSES, et pourquoi elles ne se confondent pas :
//   A  défaut présumé de l'app — la porte écrit ce qu'elle ne devrait pas,
//      ou ne trace pas ce qu'elle devrait, ou PLANTE au lieu de refuser.
//   B  cause M — le monde ne porte pas l'OBJET du geste (« gibt es nicht »).
//   C  cause V — le monde porte l'objet, mais pas la VERSION que le geste
//      nomme : une porte à verrou optimiste ne se rejoue pas depuis une
//      enveloppe enregistrée, car le premier jeu monte la version.
//   D  la garde marche, et c'est la colonne G0/M2 du registre qui est périmée.
//   E  bruit d'instrument — libellé composé contre un champ simple (7e
//      espèce), décision voulue (espèce 5), trace exigée d'un geste refusé
//      (6e espèce, transposée à AUDIT).
//   N  NICHT_SPIELBAR — la porte n'a JAMAIS été interrogée. Règle posée par
//      la coordination le 15.10.2026, de M4 : « la file dit vrai sur ce
//      qu'elle a mesuré et faux sur ce qu'elle en conclut, à chaque fois que
//      la porte n'a pas été réellement interrogée ». La nuance est
//      opératoire : « garde désarmée » envoie relire la garde, « jamais
//      interrogée » envoie corriger l'appel. Une porte POSITIONNELLE appelée
//      en mode OBJET reçoit l'enveloppe entière dans son premier paramètre :
//      aucune lecture de garde ne le dira.
//
//  Usage :  node scripts/v10/lauf4/orphelins-paquet-2-klassen.mjs
// ---------------------------------------------------------------------------
import fs from "node:fs";

const RELEVE = new URL(
  "../../../docs/AUTOPILOT/VT2609/LAUF-4/FAIL-BANC-K12-POUR-M4.json",
  import.meta.url,
);

/** Les neuf fichiers du paquet 2. Un module ne se coupe pas en deux. */
export const PAQUET_2 = [
  "src/data/repositories/auditMappe.js",
  "src/data/repositories/planung.js",
  "src/modules/dateien/repository.js",
  "src/lib/backup.js",
  "src/lib/baustelleCascade.js",
  "src/lib/erfahrung/repository.js",
  "src/lib/ketten/repository.js",
  "src/modules/notation/repository.js",
  "src/modules/verlauf/repository.js",
];

export const CLASSES = {
  A: "présumé DÉFAUT de l'app",
  N: "NICHT_SPIELBAR — la porte n'a jamais été interrogée",
  B: "cause M — le monde ne porte pas l'objet du geste",
  C: "cause V — le monde porte l'objet, pas la version citée",
  D: "la garde marche, la colonne G0/M2 est périmée",
  E: "bruit d'instrument",
};

/** Une cellule = une porte ET un contrôle. Le motif lu est écrit en clair. */
export const TABLE = {
  // ── A ────────────────────────────────────────────────────────────────────
  // MESURÉ (d1-12) : le rejeu n'est PAS un non-geste — il efface la trace du
  // précédent — et l'audit grossit par DÉCISION (Q48 · 02.09.2026, « la trace
  // de QUI a remis l'app à zéro et POURQUOI reste »), la porte sœur faisant
  // pareil. Les deux moitiés du critère de M4 sont réunies : fausse accusation.
  "backup.adminProtokolleLoeschen|IDEMPOTENCE": ["D", "DÉCISION Q48 : deux appuis = deux actes = deux lignes d'audit"],
  "backup.dashboardsZuruecksetzen|IDEMPOTENCE": ["D", "DÉCISION Q48, et la porte sœur fait pareil"],
  // MESURÉ (d1-14) : la garde ⑦ de la porte MARCHE quand l'appelant nomme son
  // écriture (même id → même écriture, date de naissance gardée ; deux appels
  // EN VOL → une seule écriture, rien de perdu), et la maison a écrit cette
  // condition. La porte sœur `bewertungEinmalig` est la route idempotente
  // (quelle + refId). LE DÉFAUT EST À L'APPELANT : `objektivBuchen`
  // (StellungnahmeBereich.jsx) poste les TROIS sources de la route idempotente
  // sans identité — la garde est donc hors d'atteinte depuis cet écran.
  // ET LA QUESTION QUI RESTE N'EST PAS À MOI : un second clic délibéré sur la
  // même composante objective du même homme, est-ce un SECOND malus ? La
  // maison ne l'a pas écrit, et la convention de refId de la maison demande la
  // clef d'un FAIT (durchfuehrung : `${tag}:${schichtKey}`) — cet écran n'en a
  // pas. On ne devine pas sur la note d'un homme : la cellule est instruite.
  "notationRepository.bewertungHinzufuegen|DOUBLE CLICK": ["A", "la garde ⑦ marche ; l'écran appelante ne nomme pas son écriture — question ouverte"],
  "notationRepository.bewertungHinzufuegen|IDEMPOTENCE": ["A", "idem — défaut à l'appelant, pas à la porte"],
  // MESURÉ (d1-15) : DÉCISION, et sa raison est écrite à la ligne même — « le
  // journal se remplirait toutes les 400 ms de frappe ». Le journal du plan ne
  // compte pas les frappes, il compte ce qui se passe ENTRE LES GENS : fusion,
  // conflit tranché, Kasten repris ou rendu, tables rattrapées. Dès que le
  // serveur bouge sous l'écran, la ligne part — le banc mesure les deux côtés.
  "planungRepository.writeWeekZusammengefuehrt|AUDIT": ["D", "DÉCISION : le journal du plan ne compte pas les frappes"],
  // MESURÉ (d1-13) : porte POSITIONNELLE appelée en mode OBJET — l'enveloppe
  // atterrit dans `weeks`, truthy et non-tableau, donc `|| []` ne la sauve pas.
  // Le motif du relevé EST la preuve de l'appel, pas du défaut.
  "baustelleCascade.verwaisteBaustellendatenBereinigen|CLOSED MONTH": ["N", "l'enveloppe entière dans le paramètre `weeks` : flatMap is not a function"],
  "baustelleCascade.verwaisteBaustellendatenBereinigen|MISSING REASON": ["N", "idem — et appelée avec un tableau, la porte travaille sans planter"],
  // ── B ────────────────────────────────────────────────────────────────────
  // L'enveloppe enregistre l'argument comme une PHRASE : objekt.obj = « une
  // photo du 2026-11-30 (novembre encore ouvert), clé backup:admin_reset… ».
  // Le refus « Keine Josan-Backup-Datei » est la porte qui répond à une prose.
  // Présomption, pas verdict : l'adaptateur pourrait résoudre la phrase.
  "backup.backupWiederherstellen|CLOSED MONTH": ["N", "l'argument enregistré est une PROSE, pas une photo"],
  "backup.backupWiederherstellen|MISSING REASON": ["N", "idem — la prose n'est pas un fichier Josan"],
  "kettenRepository.freigeben|MISSING REASON": ["B", "Diese Kette steht nicht im Register · kette_unbekannt"],
  "kettenRepository.schrittAusfuehren|MISSING REASON": ["B", "Diese Kette steht nicht im Register · kette_unbekannt"],
  "kettenRepository.schrittWiederholen|MISSING REASON": ["B", "Diese Kette steht nicht im Register · kette_unbekannt"],
  "kettenRepository.starten|MISSING REASON": ["B", "Diese Kette steht nicht im Register · kette_unbekannt"],
  "kettenRepository.schrittZurueckziehen|CLOSED MONTH": ["B", "Dieser Schritt ist nicht fehlgeschlagen"],
  "notationRepository.schuldEntscheiden|MISSING REASON": ["B", "Stellungnahme nicht gefunden"],
  "notationRepository.stellungnahmeAntworten|MISSING REASON": ["B", "Stellungnahme nicht gefunden"],
  // ── C ────────────────────────────────────────────────────────────────────
  "auditMappeRepository.befundSetzen|CLOSED MONTH": ["C", "veraltet — basis != version courante (auditMappe.js:130)"],
  "auditMappeRepository.befundSetzen|MISSING REASON": ["C", "veraltet — et le refus ne parle ni du mois ni du motif"],
  "auditMappeRepository.gleisSetzen|CLOSED MONTH": ["C", "veraltet"],
  "auditMappeRepository.gleisSetzen|MISSING REASON": ["C", "veraltet"],
  "auditMappeRepository.umfangSetzen|CLOSED MONTH": ["C", "veraltet"],
  "auditMappeRepository.wiederherstellen|MISSING REASON": ["C", "veraltet"],
  "auditMappeRepository.zurueckziehen|CLOSED MONTH": ["C", "veraltet"],
  // ── D ────────────────────────────────────────────────────────────────────
  "lehrenRepository.lehreWiederoeffnen|MISSING REASON": ["D", "Grund ist Pflicht. · ohne_grund — garde de motif réelle"],
  "verlaufRepository.richtigstellen|MISSING REASON": ["D", "eine Korrektur ohne Grund erklärt nichts"],
  "notationRepository.ereignisEntscheiden|MISSING REASON": ["D", "Ohne Begründung wird kein Notenpunkt gebucht"],
  "notationRepository.bewertungEinmalig|CLOSED MONTH": ["D", "la mesure du contrôle dit refus + geschrieben: [] — elle se réfute"],
  "notationRepository.bewertungZuruecknehmen|CLOSED MONTH": ["D", "la mesure du contrôle dit refus + geschrieben: [] — elle se réfute"],
  // ── E ────────────────────────────────────────────────────────────────────
  // MESURÉ (d1-13) : `statusSetzen(dateiId, status, bearbeiter, drole, notiz)`
  // est POSITIONNELLE ; appelée en mode objet elle rend `undefined` et n'écrit
  // RIEN, sans jamais atteindre `darfDateien` — exactement le `geschrieben: []`
  // du relevé. Appelée BIEN, la garde mord (statistiker refusé, master écrit).
  "dateienRepository.statusSetzen|WRONG ACTOR": ["N", "l'enveloppe dans `dateiId`, `status` undefined : la garde n'est jamais atteinte"],
  "dateienRepository.statusSetzen|LIVE RIGHT REMOVED": ["N", "idem — et appelée bien, la garde des droits MORD"],
  "dateienRepository.baustelleArchivieren|WRONG ACTOR": ["N", "modus sondage, objekt null, geschrieben: [] — rien n'a été joué"],
  // Celle-ci, en revanche, A écrit (`geschrieben: ["state:dateien_status"]`) :
  // l'appelant muet passe, et c'est une DÉCISION écrite et datée (n°250 ⑥).
  "dateienRepository.baustelleArchivieren|LIVE RIGHT REMOVED": ["E", "appelant muet — décision n°250 ⑥, dateien/repository.js:25"],
  "backup.adminProtokolleLoeschen|AUDIT": ["E", "7e espèce : libellé composé « VT2609 Master · Wilfrid Nya » contre le champ akteur « Wilfrid Nya »"],
  "backup.dashboardsZuruecksetzen|AUDIT": ["E", "7e espèce : la mesure imprime l'entrée qu'elle déclare absente"],
  "lehrenRepository.lehreSchreiben|AUDIT": ["E", "6e espèce sur AUDIT : trace exigée d'un geste REFUSÉ (schon_geschlossen)"],
  "notationRepository.bewertungEinmalig|AUDIT": ["E", "7e espèce : libellé composé contre le champ akteur"],
  "notationRepository.bewertungZuruecknehmen|AUDIT": ["E", "6e espèce sur AUDIT : le geste a été refusé (Ohne Grund …)"],
};

const cle = (z) => `${z.porte}|${z.kontrolle}`;

export function cellules() {
  const j = JSON.parse(fs.readFileSync(RELEVE, "utf8"));
  return j.zeilen.filter(
    (z) => !z.lotEmpfohlen && PAQUET_2.includes(z.quelle.replace(/:\d+$/, "")),
  );
}

export function classer(liste = cellules()) {
  const par = {};
  const nonClasses = [];
  for (const z of liste) {
    const t = TABLE[cle(z)];
    if (!t) { nonClasses.push(cle(z)); continue; }
    (par[t[0]] ||= { gestes: 0, portes: new Set() });
    par[t[0]].gestes += 1;
    par[t[0]].portes.add(z.porte);
  }
  return { par, nonClasses };
}

const liste = cellules();
const { par, nonClasses } = classer(liste);
for (const c of Object.keys(CLASSES))
  if (par[c])
    console.log(`${c} · ${CLASSES[c]} — ${par[c].gestes} gestes · ${par[c].portes.size} portes`);
console.log(
  `TOTAL ${liste.length} gestes · ${new Set(liste.map((z) => z.porte)).size} portes` +
    ` · NON CLASSÉS ${nonClasses.length}`,
);
// Aucun total n'est un inventaire tant qu'il reste une cellule non rangée.
if (nonClasses.length) {
  console.error("NON CLASSÉS : " + nonClasses.join(" ; "));
  process.exitCode = 1;
}
