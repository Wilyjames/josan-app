// MA v22 · « Tausch an mich » dans Für dich — modèle pur de la carte.
// Aucune règle : le serveur décide (éligibilité, quota, état). On ne fait que nommer.
const TAGE = ["Mo", "Di", "Mi", "Do", "Fr", "Sa", "So"];   // le serveur accepte d de 0 à 13 : 0-6 = cette semaine, 7-13 = la semaine suivante (Montag = 0)

export function tauschKarte(t) {
  const s = t.schicht || {};
  const ok = Number.isInteger(s.d) && s.d >= 0 && s.d <= 13;
  const tag = ok ? TAGE[s.d % 7] + (s.d >= 7 ? " (KW+1)" : "") : null; const datum = ok ? tauschDatum(s.woche, s.d) : null;   // TRANCHÉ D3 : lisible en date quand la clé de semaine se lit
  return {
    id: t.id,
    titel: "Tausch an mich",
    von: (t.von && t.von.name) || "",
    schicht: datum ? TAGE[s.d % 7] + ", " + datum : [s.woche, tag].filter(Boolean).join(" · ") || t.schichtLabel || "",   // BA-04 : la route des Anträge porte le libellé de la Schicht
    grund: t.grund || "",
  };
}

export const tauschKarten = (eintraege) => (Array.isArray(eintraege) ? eintraege : []).map(tauschKarte);

/** Clé « TT.MM-TT.MM.JJ » (lundi-dimanche, l'année est celle du dimanche) → « TT.MM. » du jour d (0-13) ; illisible → null. */
function tauschDatum(woche, d) {
  const m = /^(\d{2})\.(\d{2})-(\d{2})\.(\d{2})\.(\d{2})$/.exec(String(woche || ""));
  if (!m) return null;
  const ende = new Date(Date.UTC(2000 + Number(m[5]), Number(m[4]) - 1, Number(m[3])));
  if (ende.getUTCDate() !== Number(m[3]) || ende.getUTCMonth() !== Number(m[4]) - 1) return null;
  const start = new Date(ende.getTime() - 6 * 864e5);
  if (start.getUTCDate() !== Number(m[1]) || start.getUTCMonth() !== Number(m[2]) - 1 || start.getUTCDay() !== 1) return null;
  const t = new Date(start.getTime() + d * 864e5);
  return String(t.getUTCDate()).padStart(2, "0") + "." + String(t.getUTCMonth() + 1).padStart(2, "0") + ".";
}
