// ============================================================
//  PLANSPIEL · DAS RECHT AUF BETRÄGE (compte 2, 22.12.2026, M.7) — LA règle existante, un seul endroit pour l'écran Wirtschaft
//  (planspiel:wirtschaft_1222) et les intérieurs du modèle 1222 (planspiel:innen_modell_1222) : v2/ziel/rahmen.js#betraegeFuer avec la porte
//  sonder.gewinn_sehen (lib/rollenRecht1219.js ; repli : Geschäftsführung et Admin). Aucune règle neuve. PUR.
// ============================================================
import { BETRAEGE_STANDARD, betraegeFuer } from "../../v2/ziel/rahmen.js";
import { rechtOderListe1219 } from "../../../lib/rollenRecht1219.js";

const darf0 = (rolle) => rechtOderListe1219("sonder.gewinn_sehen", rolle, BETRAEGE_STANDARD);
/** Le montant tel que `rolle` peut le voir : le nombre, ou null. */
export const betragFuer = (betrag, rolle, darf = darf0) => betraegeFuer({ betrag }, { rolle, darf }).betrag ?? null;
/** { darf, hinweis } : la phrase de la règle quand les montants sont cachés. */
export function betraegeSicht(rolle, darf = darf0) {
  const r = betraegeFuer({}, { rolle, darf });
  return { darf: r.betraegeVerborgen !== true, hinweis: r.betraegeHinweis || null };
}
