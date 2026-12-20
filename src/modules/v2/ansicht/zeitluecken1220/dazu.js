// ============================================================
//  V2 · ANSICHT · zeitluecken1220/dazu.js (compte 3, 20.12.2026) — ce que l'écran Zeit ajoute pour les exigences « pas codé » du
//  ch. 13 (lecture seule, données réelles), hors du fichier d'écran (règle react-refresh). Chaque clé AUS → null : aucun hook,
//  aucune requête, aucun nœud → l'écran Zeit identique à l'octet.
//   · concept:v2_wissen_am_1220 ET concept:v2_echte_daten_1217 → la carte « Passé : damals gewusst, heute bekannt ».
//   · concept:v2_gesamt_frisch_1220 ET concept:v2_echte_daten_1217 → la ligne « Gesamtstand der Quellen » (13.1 l. 931).
//   · concept:v2_vergleich_folgewoche_1220 ET concept:v2_echte_daten_1217 → la carte « Folgewoche · Lesung und Variante » (13.6).
//   · concept:v2_naechste_24_std_1220 ET concept:v2_echte_daten_1217 → la carte « Nächste 24 Std. » (13.1 l. 932).
//   · concept:v2_plan_staende_1220 ET concept:v2_echte_daten_1217 → la carte « Plan in 30 Tagen » (13.1 l. 934).
//   · concept:v2_horizont_90_1220 ET concept:v2_echte_daten_1217 → la carte « 90 Tage · Spannen und Annahmen » (13.1 l. 935).
//   · concept:v2_variante_neu_1220 ET concept:v2_echte_daten_1217 → la carte « Variante · ursprünglich und neu berechnet » (13.6).
//   · concept:v2_vier_daten_basis_1220 ET concept:v2_echte_daten_1217 → la carte « Vier Daten je Fakt » (13.2, lot 16 n°105).
// ============================================================
import { createElement } from "react";
import { wissenAmAn } from "./wissenAm.js";
import { WissenAmHost } from "./WissenAmHost.jsx";
import { folgewocheAn } from "./folgewoche.js";
import { FolgewocheHost } from "./Folgewoche.jsx";
import { gesamtFrischAn } from "./gesamtFrisch.js";
import { GesamtFrischHost } from "./GesamtFrisch.jsx";
import { naechste24An } from "./naechste24.js";
import { Naechste24Host } from "./Naechste24.jsx";
import { planStaendeAn } from "./planStaende.js";
import { PlanStaendeHost } from "./PlanStaende.jsx";
import { horizont90An } from "./horizont90.js";
import { Horizont90Host } from "./Horizont90.jsx";
import { varianteNeuAn } from "./variante.js";   // lot 5 n°105 (concept:v2_variante_neu_1220, AUS : null)
import { VarianteHost } from "./Variante.jsx";
import { vierDatenAn } from "./vierDaten.js";   // lot 16 n°105 (concept:v2_vier_daten_basis_1220, AUS : null)
import { VierDatenHost } from "./VierDaten.jsx";

export function wissenAmDazu({ an = wissenAmAn } = {}) {
  try { return an() === true ? createElement(WissenAmHost) : null; } catch { return null; }
}

export function folgewocheDazu({ an = folgewocheAn } = {}) {
  try { return an() === true ? createElement(FolgewocheHost) : null; } catch { return null; }
}

export function gesamtFrischDazu({ an = gesamtFrischAn } = {}) {
  try { return an() === true ? createElement(GesamtFrischHost) : null; } catch { return null; }
}

export function naechste24Dazu({ an = naechste24An } = {}) {
  try { return an() === true ? createElement(Naechste24Host) : null; } catch { return null; }
}

export function planStaendeDazu({ an = planStaendeAn } = {}) {
  try { return an() === true ? createElement(PlanStaendeHost) : null; } catch { return null; }
}

export function horizont90Dazu({ an = horizont90An } = {}) {
  try { return an() === true ? createElement(Horizont90Host) : null; } catch { return null; }
}

export function varianteDazu({ an = varianteNeuAn } = {}) {
  try { return an() === true ? createElement(VarianteHost) : null; } catch { return null; }
}

export function vierDatenDazu({ an = vierDatenAn } = {}) {
  try { return an() === true ? createElement(VierDatenHost) : null; } catch { return null; }
}
