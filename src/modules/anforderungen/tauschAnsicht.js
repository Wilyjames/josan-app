// MA v22 · « Tausch an mich » dans Für dich — modèle pur de la carte.
// Aucune règle : le serveur décide (éligibilité, quota, état). On ne fait que nommer.
const TAGE = ["Mo", "Di", "Mi", "Do", "Fr", "Sa", "So"];   // d = 0 → Montag (à confirmer côté B.k7)

export function tauschKarte(t) {
  const s = t.schicht || {};
  const tag = Number.isInteger(s.d) && s.d >= 0 && s.d < 7 ? TAGE[s.d] : null;
  return {
    id: t.id,
    titel: "Tausch an mich",
    von: (t.von && t.von.name) || "",
    schicht: [s.woche, tag].filter(Boolean).join(" · "),
    grund: t.grund || "",
  };
}

export const tauschKarten = (eintraege) => (Array.isArray(eintraege) ? eintraege : []).map(tauschKarte);
