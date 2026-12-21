// ============================================================
//  18.11.2026 · LENTEUR (M3.lent) — Stammdaten › Mitarbeiter : une ligne LOIN de
//  l'écran attend d'approcher.
//
//  MESURÉ (boot-bank, build de prod, carte de prod, 120 Mitarbeiter, CPU×4) :
//  l'écran « Verwaltung & System » pose 8 061 nœuds dont 5 101 pour ce seul
//  tableau, et 843 champs de saisie (7 par personne) dans la même tâche —
//  1 172 ms de tâche longue, 3,4 s avant que l'écran soit stable.
//
//  ALLUMÉ (`perf:stamm_ma_zeilen` = "an") : les `STAMM_MA_SOFORT` premières
//  lignes se posent tout de suite ; les suivantes sont un gabarit de ligne
//  (SichtbarZeilen, 600 px d'avance) et se posent quand la page les approche —
//  puis restent posées. Impression : tout est posé (sichtbarDruck). La recherche
//  filtre la LISTE, pas le DOM : elle trouve une personne non encore posée.
//  Une fiche neuve (« + Mitarbeiter ») est annoncée par `stammMaZeileSofort` et
//  se pose d'emblée, pour que l'écran l'amène sous les yeux comme avant.
//  ÉTEINT (le Standard, l'état de prod) : les enfants tels quels, même DOM.
//
//  POURQUOI UNE CLÉ : allumé, `table.stamm-mitarbeiter tbody tr` compte des
//  gabarits tant qu'on n'a pas défilé, et la barre de défilement s'ajuste un
//  peu quand une ligne plus haute que son gabarit se pose (cartes < 620 px).
//  Fiche : docs/schalter/perf-stamm-ma-zeilen.md
//  Banc : src/__tests__/lenteur-1118/stamm-ma-zeile.test.jsx
// ============================================================
import { useState } from "react";
import SichtbarZeilen from "../../components/SichtbarZeilen.jsx";
import { STAMM_MA_SOFORT, stammMaZeilenAn, stammMaZeileNimmSofort } from "./stammMaZeilenSchalter.js";

// 08.12.2026 · ALLUMAGE (M3) — sous 620 px (`.tbl.tbl-karten`), une ligne est une carte
// de ~914 px : un gabarit de 54 px y décalait tout saut « aller à la ligne N » de
// plusieurs fiches. En mode carte, rien n'est différé (même DOM que la clé éteinte) ;
// sur grand écran, le gabarit réserve la vraie hauteur d'une ligne (72 px).
export const STAMM_KARTEN_MEDIA = "(max-width:620px)";
export const STAMM_ZEILE_HOEHE = 72;
export function stammKartenModus() {
  try { return typeof matchMedia === "function" && !!matchMedia(STAMM_KARTEN_MEDIA).matches; } catch { return false; }
}

export default function StammMaZeile({ rang, id, spalten = 10, an = stammMaZeilenAn(), karten = stammKartenModus(), children }) {
  // décidé UNE fois, au montage : une ligne posée ne redevient jamais un gabarit (ni perte de saisie, ni de focus)
  const [gleich] = useState(() => !an || karten || rang < STAMM_MA_SOFORT || stammMaZeileNimmSofort(id));
  if (gleich) return children;
  return <SichtbarZeilen spalten={spalten} hoehe={STAMM_ZEILE_HOEHE} vorlauf={600}>{children}</SichtbarZeilen>;
}
