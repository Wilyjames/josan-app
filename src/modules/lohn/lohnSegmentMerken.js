// ============================================================
//  14.11.2026 · P1 P32 (train 41, couloir LE-a ; source K3 Bereich 16-K4,
//  fix/k3-sperre-failclosed c69bffb399) — LE DERNIER SEGMENT LOHN, PAR
//  APPAREIL. La Lohnbuchhaltung retombait à chaque fois sur « Lohn-Monat » ;
//  « Büro », quatrième bouton, ne se retenait pas. Le segment choisi se garde
//  dans CE navigateur (localStorage `v2:lohn_seg`, try/catch : une mémoire
//  indisponible rend le défaut d'avant). Le profil « Suivi » reste sur
//  « Büro », comme avant. « postfach » ne se retient pas (son bouton dépend
//  d'un interrupteur : un segment retenu pourrait ne plus exister).
//  Interrupteur read_from["lohn:segment_merken"], AUS par défaut : le défaut
//  d'avant (« monat », ou « buero » pour le Suivi), rien n'est écrit.
//  Banc : src/__tests__/t41-le-a/p32-segment-merken.test.js
//  Fiche : docs/schalter/lohn-segment-merken.md
// ============================================================
import { schalterAn } from "../../data/backendFlag.js";

export const SEGMENT_MERKEN_SCHALTER = "lohn:segment_merken";
export function segmentMerkenAn() { try { return schalterAn(SEGMENT_MERKEN_SCHALTER); } catch { return false; } }

export const LOHN_SEGMENTE = ["monat", "verlauf", "nachweis", "buero", "abzuege", "azk", "klaerung", "konditionen"];
export const LOHN_SEG_SCHLUESSEL = "v2:lohn_seg";

export function lohnSegmentStart(nurSuivi) {
  if (nurSuivi) return "buero";
  if (!segmentMerkenAn()) return "monat";
  try {
    const s = typeof localStorage !== "undefined" ? localStorage.getItem(LOHN_SEG_SCHLUESSEL) : null;
    if (LOHN_SEGMENTE.includes(s)) return s;
  } catch { /* mémoire indisponible : le défaut */ }
  return "monat";
}

export function lohnSegmentMerken(s) {
  if (!segmentMerkenAn()) return;
  try { if (LOHN_SEGMENTE.includes(s) && typeof localStorage !== "undefined") localStorage.setItem(LOHN_SEG_SCHLUESSEL, s); } catch { /* mémoire indisponible : rien */ }
}
