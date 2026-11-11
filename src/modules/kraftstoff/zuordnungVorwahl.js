// ============================================================
//  BA-05 F-01 (11.11.2026) — LA VORWAHL DE LA TANKBELEG-ZUORDNUNG.
//  Seule une Zuordnung déjà décidée (`baustelleKey`) ou le Vorschlag de la
//  Schicht (`autoKey`) préremplit le choix ; sinon rien : le Kraftstoff-
//  Manager choisit lui-même (Wortlaut 34, lots 523 ② / 524 ②). PUR.
// ============================================================
export const ZUORDNUNG_WAEHLEN = "Baustellenkasten wählen …";

export function zuordnungVorwahl(t) {
  if (!t) return "";
  return t.baustelleKey || t.autoKey || "";
}
