// ============================================================
//  LES OUTILS HISTORIQUES FERMÉS (06.11.2026, décision du coordinateur après
//  R6). Ils écrivaient le TEXTE de state:eventlog en direct ; en prod et au
//  staging le Verlauf se lit dans event_log (read_from.verlauf = tables) : leurs
//  traces n'existaient pas pour l'app. Déjà joués ; on ne les réécrit pas, on
//  les ferme : ils refusent de démarrer, avant toute lecture. Une trace passe
//  par verlaufAnhaengen (scripts/reparatur/_rahmen.mjs, verlaufPorte).
//  La garde du banc : src/__tests__/eventlog-direkt-garde.test.js.
// ============================================================
import process from "node:process";

export const historischText = (name) => `REFUS : ${name} — outil historique, écrit state:eventlog en direct, passe par verlaufPorte. Rien n'est lu ni écrit.`;
/** Refuse de démarrer : le refus nommé, rc 2. */
export function historischGesperrt(name) {
  console.error(historischText(name));
  process.exit(2);
}
