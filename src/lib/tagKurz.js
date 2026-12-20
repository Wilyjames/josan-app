// ============================================================
//  M9 (04.12) · HOTFIX SCHRIFT — le jour COURT, écrit comme le Planungsassistent
//  (PlanungsPanel.jsx `tagText` : jour de semaine court + jour.mois, « Mo., 30.11. »).
//  Un ISO vide rend "" ; un texte qui n'est pas une date reste tel quel.
// ============================================================
export function tagKurz(iso, sprache = "de") {
  if (!iso) return "";
  const d = new Date(`${String(iso).slice(0, 10)}T12:00:00`);
  if (Number.isNaN(d.getTime())) return String(iso);
  try { return d.toLocaleDateString(sprache, { weekday: "short", day: "2-digit", month: "2-digit" }); } catch { return String(iso); }
}
