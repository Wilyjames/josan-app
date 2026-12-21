// ============================================================
//  M10-B1 (04.12.2026) — LE ZIEL D'UNE ACTION « nav » PRÉCISE CELUI DE LA
//  NOTIFICATION, IL NE L'EFFACE PAS (même écran seulement).
//  Mesuré : le cron `bestaetigung_einsatzplanung_erinnern` (20261130198600)
//  pose `{view:"unbest", weekTag}` ; « Erinnerung senden » portait
//  `{view:"unbest"}` et le remplaçait : la semaine était perdue et le board
//  s'ouvrait sur celle déjà affichée. Vers un AUTRE écran, rien de la
//  notification n'est emporté (un konvId ou un anker n'y voudrait rien dire).
// ============================================================
export function navZiel(notifZiel, aktionZiel) {
  if (!aktionZiel) return notifZiel;
  const n = notifZiel && typeof notifZiel === "object" ? notifZiel : null;
  if (n && n.view && n.view === aktionZiel.view) return { ...n, ...aktionZiel };
  return aktionZiel;
}
