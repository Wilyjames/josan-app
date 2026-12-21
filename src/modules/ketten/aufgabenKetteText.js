// Les mots des trois chaînes à tâches, hors du fichier du composant : un
// fichier .jsx qui exporte aussi une constante casse le rechargement à chaud
// (react-refresh/only-export-components). Clés de traduction.
import { KETTE_NEUER_AUFTRAG } from "../../lib/ketten/neuerAuftrag.js";
import { KETTE_AUFNAHME } from "../../lib/ketten/aufnahme.js";
import { KETTE_AUDIT_PROBE } from "../../lib/ketten/auditProbe.js";
// SMART CH8 (12.11.2026) — les codes sont écrits ici en clair : ce fichier ne
// dépend pas du module lib des échéances (posé par A.chef-lib), et un code
// inconnu de la maison n'ouvre rien (`definitionVon` rend null).
const ERNEUERUNG_TEXT = Object.freeze({
  erneuerung_nachweis: { titel: "Erneuerung eines Nachweises", knopf: "Erneuerung als Kette vorbereiten", oeffnen: "Kette vorbereiten" },
  erneuerung_tuev: { titel: "TÜV-Erneuerung", knopf: "Erneuerung als Kette vorbereiten", oeffnen: "Kette vorbereiten" },
  erneuerung_fuehrerschein: { titel: "Führerschein-Erneuerung", knopf: "Erneuerung als Kette vorbereiten", oeffnen: "Kette vorbereiten" },
  erneuerung_material: { titel: "Material zurück oder Ersatz", knopf: "Erneuerung als Kette vorbereiten", oeffnen: "Kette vorbereiten" },
  ersatz_schichten: { titel: "Ersatz für die betroffenen Schichten", knopf: "Ersatz als Kette vorbereiten", oeffnen: "Kette vorbereiten" },
});

/** Le titre et les deux gestes de chaque chaîne (clés de traduction). */
export const AUFGABEN_KETTE_TEXT = Object.freeze({
  [KETTE_NEUER_AUFTRAG]: { titel: "Neue Baustelle aus dem Auftrag", knopf: "Baustelle aus dem Auftrag anlegen", oeffnen: "Kette vorbereiten" },
  [KETTE_AUFNAHME]: { titel: "Aufnahme einer Person", knopf: "Aufnahme starten", oeffnen: "Kette vorbereiten" },
  [KETTE_AUDIT_PROBE]: { titel: "Audit-Probe als Kette", knopf: "Audit-Probe als Kette vorbereiten", oeffnen: "Kette vorbereiten" },
  ...ERNEUERUNG_TEXT,
});
