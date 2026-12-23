// MA-3 · MEINE SACHEN · 23.12.2026 — les réponses que le Profil ne donnait pas.
import { anzeigeTag, dateLabel } from "../../lib/dates.js";

/** « Speichern » sans rien changer : avant, le bouton ne répondait rien. */
export const NICHTS_GEAENDERT_TEXT = "Nichts geändert — es ist schon so gespeichert.";

/** Pourquoi « Push aufs Handy » ne s'allume pas, et quoi faire. Avant : « Aktivierung fehlgeschlagen », sans raison. */
export function pushGrundText(grund) {
  if (grund === "verweigert") return "Vom Browser blockiert — bitte Benachrichtigungen in den Browser-Einstellungen erlauben.";
  if (grund === "unsupported") return "Dieser Browser unterstützt keine Push-Benachrichtigungen. Auf dem iPhone zuerst die App zum Startbildschirm hinzufügen.";
  if (grund === "kein_schluessel" || grund === "kein_sw" || grund === "nicht_bereit") return "Push-Benachrichtigungen sind auf diesem Server gerade nicht in Betrieb — die Glocke in der App zeigt weiterhin alles.";
  return "Push konnte nicht eingeschaltet werden — bitte mit gutem Netz noch einmal versuchen.";
}

/** La date d'une Meldung : elle est rangée en texte (« 2026-12-23 ») ; `dateLabel` n'accepte qu'une Date et rendait du vide. */
export function meldungTag(datum) {
  if (datum instanceof Date) return dateLabel(datum);
  const iso = String(datum || "").slice(0, 10);
  return /^\d{4}-\d{2}-\d{2}$/.test(iso) ? anzeigeTag(iso) : "—";
}
