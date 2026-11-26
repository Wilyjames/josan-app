// ============================================================
//  FIXTURE DE BANC ET DE CAPTURE (bus actq, option C) — un Stamm sur les ids RÉELS de la table signal → fonction → tâche
//  (VORRAT_STANDARD = travail/M8/signale/mapping-signale.json), pour les captures destinées à la GF. JAMAIS dans le code
//  servi : seule la scène m9-kontext.jsx (?stamm=echt) et les bancs l'importent. La démo de la maison reste telle quelle.
//  Fonctions : les ids de la table, des libellés lisibles (aucun nom de personne) ; tâches : les titres EXACTS de la table.
//  Ids de tâche inventés et neutres (« t-echt-<n> ») ; aucune affectation de personne, aucun signal posé.
// ============================================================
import { VORRAT_STANDARD } from "../../vorrat.js";

/** Libellés lisibles des fonctions réelles (ids de la table ; aucun nom de personne). */
export const ECHT_NAMEN = Object.freeze({
  einsatzleitung: "Einsatzleitung", rechnung_unterkunft: "Rechnung & Unterkunft", ln_ausgang: "LN-Ausgang", tank_ln: "Tank-LN",
  verwaltung: "Verwaltung", material_logistik: "Material & Logistik", lager_fuhrpark: "Lager & Fuhrpark",
  fuhrpark_uebergabe: "Fuhrpark-Übergabe", qm: "QM", sicherung: "Sicherung", rechnungswesen: "Rechnungswesen",
});

/** Le Stamm de banc : mêmes champs que stammLesen() de la démo (funktionen, themen, signale). */
export function stammEcht({ ab = "2026-01-01" } = {}) {
  const ids = [...new Set(VORRAT_STANDARD.map((x) => x.funktion_id))];
  const funktionen = ids.map((id, i) => ({ id, name: ECHT_NAMEN[id] || id, position: (i + 1) * 10, archiviert: false, geteilt: false }));
  const paare = [...new Map(VORRAT_STANDARD.filter((x) => x.aufgabe).map((x) => [x.funktion_id + "|" + x.aufgabe, x])).values()];
  const themen = paare.map((x, i) => ({ id: `t-echt-${i + 1}`, funktion_id: x.funktion_id, titel: x.aufgabe, position: (i + 1) * 10,
    gueltig_ab: ab, gueltig_bis: null, archiviert: false }));
  return { funktionen, themen, signale: [] };
}
