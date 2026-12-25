// ZWILLING-SMART-4 · 25.12.2026 — « Ziel suchen » : la page des trois plans, qui commence par ce qui manque (clé zwilling:ziel_drei_plaene_1224 ; AUS : rien).
// L'onglet calme (VergleichRuhe1224.jsx) la montre déjà en haut : sous « Alle Modelle und Rechnungen », pas une seconde fois.
import { useContext } from "react";
import { ZielOben } from "../v2/ansicht/inverse/zielOben1225.js";
import { ZielPlanHost } from "./ZielPlanHost.jsx";
export function ZielSuchen() { return useContext(ZielOben) ? null : <ZielPlanHost offene />; }
