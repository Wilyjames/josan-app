// MA v22 · « Tausch an mich » dans Für dich — modèle pur de la carte.
// Aucune règle : le serveur décide (éligibilité, quota, état). On ne fait que nommer.
const TAGE = ["Mo", "Di", "Mi", "Do", "Fr", "Sa", "So"];   // le serveur accepte d de 0 à 13 : 0-6 = cette semaine, 7-13 = la semaine suivante (Montag = 0)

export function tauschKarte(t) {
  const s = t.schicht || {};
  const ok = Number.isInteger(s.d) && s.d >= 0 && s.d <= 13;
  const tag = ok ? TAGE[s.d % 7] + (s.d >= 7 ? " (KW+1)" : "") : null;
  return {
    id: t.id,
    titel: "Tausch an mich",
    von: (t.von && t.von.name) || "",
    schicht: [s.woche, tag].filter(Boolean).join(" · "),
    grund: t.grund || "",
  };
}

export const tauschKarten = (eintraege) => (Array.isArray(eintraege) ? eintraege : []).map(tauschKarte);
