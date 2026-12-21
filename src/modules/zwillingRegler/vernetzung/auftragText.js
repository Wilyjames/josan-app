// VERNETZUNG V5 (17.12.2026) — les textes allemands et l'heure de Berlin de la carte « Aufträge des Zwillings ».
export const AUFTRAG_STATUS_TEXT = Object.freeze({
  vorschlag: "Vorschlag (Stufe 2)",
  wartet_ja: "Wartet auf dein Ja (Stufe 3)",
  einspruch_frist: "Läuft selbst nach der Einspruchsfrist (Stufe 4)",
  faellig: "Wird jetzt ausgeführt",
  ausgefuehrt: "Ausgeführt",
  fehler: "Nicht ausgeführt",
  abgelehnt: "Abgelehnt",
  einspruch: "Einspruch eingelegt",
  rueckgaengig: "Rückgängig gemacht",
  verworfen: "Verworfen",
});
/** « 17.12. 14:30 » en heure de Berlin (indépendant du fuseau de l'appareil) ; "" si illisible. */
export function uhrzeitBerlin(iso) {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const t = Object.fromEntries(new Intl.DateTimeFormat("de-DE", { timeZone: "Europe/Berlin", day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit", hour12: false })
    .formatToParts(d).map((p) => [p.type, p.value]));
  return `${t.day}.${t.month}. ${t.hour}:${t.minute}`;
}
