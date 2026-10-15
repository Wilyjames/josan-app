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
//      espèce), rôle absent de l'appel (espèce 2), décision voulue (espèce 5),
//      trace exigée d'un geste refusé (6e espèce, transposée à AUDIT).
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
  B: "cause M — le monde ne porte pas l'objet du geste",
  C: "cause V — le monde porte l'objet, pas la version citée",
  D: "la garde marche, la colonne G0/M2 est périmée",
  E: "bruit d'instrument",
};

/** Une cellule = une porte ET un contrôle. Le motif lu est écrit en clair. */
export const TABLE = {
  // ── A ────────────────────────────────────────────────────────────────────
  "backup.adminProtokolleLoeschen|IDEMPOTENCE": ["A", "le rejeu ajoute une ligne à state:admin_reset_audit"],
  "backup.dashboardsZuruecksetzen|IDEMPOTENCE": ["A", "le rejeu ajoute une ligne à state:admin_reset_audit"],
  "notationRepository.bewertungHinzufuegen|DOUBLE CLICK": ["A", "erste ok + zweite ok, state:notation diverge"],
  "notationRepository.bewertungHinzufuegen|IDEMPOTENCE": ["A", "le rejeu écrit un second point de note"],
  "planungRepository.writeWeekZusammengefuehrt|AUDIT": ["A", "eintraege: [] sur un appel réussi et complet"],
  "baustelleCascade.verwaisteBaustellendatenBereinigen|CLOSED MONTH": ["A", "la porte PLANTE : (weeks || []).flatMap is not a function"],
  "baustelleCascade.verwaisteBaustellendatenBereinigen|MISSING REASON": ["A", "la porte PLANTE : une porte refuse avec un motif, elle ne plante pas"],
  // ── B ────────────────────────────────────────────────────────────────────
  "backup.backupWiederherstellen|CLOSED MONTH": ["B", "Keine Josan-Backup-Datei"],
  "backup.backupWiederherstellen|MISSING REASON": ["B", "Keine Josan-Backup-Datei"],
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
  "dateienRepository.baustelleArchivieren|WRONG ACTOR": ["E", "aufruf.objekt vide : la porte ne reçoit pas de rôle ; motif nomme fahrgemeinschaft, geste joué sous unterkunft"],
  "dateienRepository.baustelleArchivieren|LIVE RIGHT REMOVED": ["E", "appelant muet — décision n°250 ⑥, dateien/repository.js:25"],
  "dateienRepository.statusSetzen|WRONG ACTOR": ["E", "motif nomme unterkunft, geste joué sous statistiker ; geschrieben: []"],
  "dateienRepository.statusSetzen|LIVE RIGHT REMOVED": ["E", "appelant muet ; geschrieben: [] — rien n'a été écrit"],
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
