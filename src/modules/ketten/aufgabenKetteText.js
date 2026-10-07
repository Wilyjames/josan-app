// Les mots des trois chaînes à tâches, hors du fichier du composant : un
// fichier .jsx qui exporte aussi une constante casse le rechargement à chaud
// (react-refresh/only-export-components). Clés de traduction.
import { KETTE_NEUER_AUFTRAG } from "../../lib/ketten/neuerAuftrag.js";
import { KETTE_AUFNAHME } from "../../lib/ketten/aufnahme.js";
import { KETTE_AUDIT_PROBE } from "../../lib/ketten/auditProbe.js";

/** Le titre et les deux gestes de chaque chaîne (clés de traduction). */
export const AUFGABEN_KETTE_TEXT = Object.freeze({
  [KETTE_NEUER_AUFTRAG]: { titel: "Neue Baustelle aus dem Auftrag", knopf: "Baustelle aus dem Auftrag anlegen", oeffnen: "Kette vorbereiten" },
  [KETTE_AUFNAHME]: { titel: "Aufnahme einer Person", knopf: "Aufnahme starten", oeffnen: "Kette vorbereiten" },
  [KETTE_AUDIT_PROBE]: { titel: "Audit-Probe als Kette", knopf: "Audit-Probe als Kette vorbereiten", oeffnen: "Kette vorbereiten" },
});
