// ============================================================
//  V2 · ANSICHT · zeitluecken1220/dazu.js (compte 3, 20.12.2026) — ce que l'écran Zeit ajoute pour les exigences « pas codé » du
//  ch. 13 (lecture seule, données réelles), hors du fichier d'écran (règle react-refresh). Chaque clé AUS → null : aucun hook,
//  aucune requête, aucun nœud → l'écran Zeit identique à l'octet.
//   · concept:v2_wissen_am_1220 ET concept:v2_echte_daten_1217 → la carte « Passé : damals gewusst, heute bekannt ».
//   · concept:v2_gesamt_frisch_1220 ET concept:v2_echte_daten_1217 → la ligne « Gesamtstand der Quellen » (13.1 l. 931).
//   · concept:v2_vergleich_folgewoche_1220 ET concept:v2_echte_daten_1217 → la carte « Folgewoche · Lesung und Variante » (13.6).
//   · concept:v2_variante_neu_1220 ET concept:v2_echte_daten_1217 → la carte « Variante · ursprünglich und neu berechnet » (13.6).
// ============================================================
import { createElement } from "react";
import { wissenAmAn } from "./wissenAm.js";
import { WissenAmHost } from "./WissenAmHost.jsx";
import { folgewocheAn } from "./folgewoche.js";
import { FolgewocheHost } from "./Folgewoche.jsx";
import { gesamtFrischAn } from "./gesamtFrisch.js";
import { GesamtFrischHost } from "./GesamtFrisch.jsx";
import { varianteNeuAn } from "./variante.js";   // lot 5 n°105 (concept:v2_variante_neu_1220, AUS : null)
import { VarianteHost } from "./Variante.jsx";

export function wissenAmDazu({ an = wissenAmAn } = {}) {
  try { return an() === true ? createElement(WissenAmHost) : null; } catch { return null; }
}

export function folgewocheDazu({ an = folgewocheAn } = {}) {
  try { return an() === true ? createElement(FolgewocheHost) : null; } catch { return null; }
}

export function gesamtFrischDazu({ an = gesamtFrischAn } = {}) {
  try { return an() === true ? createElement(GesamtFrischHost) : null; } catch { return null; }
}

export function varianteDazu({ an = varianteNeuAn } = {}) {
  try { return an() === true ? createElement(VarianteHost) : null; } catch { return null; }
}
