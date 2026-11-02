// ============================================================
//  Module `smart` — SMART v2 · 07.10.2026 (Wortlaut, clauses 380 à 387).
//
//  L'écran seulement : la couche visible du concept (la bande « Josan denkt
//  mit », le bouton Josan, puis la Lage). Les règles vivent dans
//  `src/lib/smart/` (pures, jouées au banc sans DOM) ; les faits viennent de
//  la file unique (`lib/entscheidungen.js`) par le Kompass (`lib/kompass.js`).
// ============================================================
export { default as JosanBand, JosanMarke, JosanSatz } from "./components/JosanBand.jsx";
export { default as Lage } from "./components/Lage.jsx";
// Les composants des autres fenêtres (clause 387), ré-exportés pour la coque.
export { default as LageMitarbeiter } from "./components/LageMitarbeiter.jsx";
export { default as KatalogSchirm } from "./components/KatalogSchirm.jsx";
export { default as WoerterbuchSchirm } from "./components/WoerterbuchSchirm.jsx";
export { default as JosanKnopf } from "./components/JosanKnopf.jsx";
export { SMART_ANKER, SMART_ANKER_LISTE } from "./anker.js";
export { geraeteSpeicher } from "./speicher.js";
