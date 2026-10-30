// ============================================================
//  30.10.2026 · K3 Bereich 16 (Audit Business 16-K4) — DAS LETZTE LOHN-
//  SEGMENT JE GERÄT. La Lohnbuchhaltung retombait à chaque fois sur
//  « Lohn-Monat » ; « Büro », quatrième bouton, ne se retenait pas : Lage →
//  Lohn → Büro à chaque visite. Le segment choisi se garde dans CE navigateur
//  (localStorage `v2:lohn_seg`, try/catch : une mémoire indisponible rend le
//  défaut d'avant). Le profil « Suivi » reste sur « Büro », comme avant.
//  Banc : src/__tests__/k3-sperre/bereich16-klein.test.js
// ============================================================
export const LOHN_SEGMENTE = ["monat", "verlauf", "nachweis", "buero", "abzuege", "klaerung", "konditionen"];
export const LOHN_SEG_SCHLUESSEL = "v2:lohn_seg";

export function lohnSegmentStart(nurSuivi) {
  if (nurSuivi) return "buero";
  try {
    const s = typeof localStorage !== "undefined" ? localStorage.getItem(LOHN_SEG_SCHLUESSEL) : null;
    if (LOHN_SEGMENTE.includes(s)) return s;
  } catch { /* mémoire indisponible : le défaut */ }
  return "monat";
}

export function lohnSegmentMerken(s) {
  try { if (LOHN_SEGMENTE.includes(s) && typeof localStorage !== "undefined") localStorage.setItem(LOHN_SEG_SCHLUESSEL, s); } catch { /* mémoire indisponible : rien */ }
}
