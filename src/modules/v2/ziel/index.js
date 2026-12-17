// V2 · ZIEL (T-B, 16.12.2026) — L4 recherche par objectif (jumeau inversé). Point d'entrée. Pur. Clé concept:v2_ziel_1216 (AUS).
// Aucun écran n'importe ce module : clé AUS = app identique à l'octet.
export const SCHALTER = "concept:v2_ziel_1216";
export * from "./schnittstelle.js";
export * from "./suche.js";
export * from "./kosten.js";
export * from "./mandat.js";
export * from "./varianten.js";
export * from "./gewinn.js";
export * from "./termin.js";
export * from "./probe.js";
export * from "./lesen/preise.js";
export * from "./rbPruefer.js";
export * from "./pruefen.js";
export * from "./strategie.js";
export * from "./lesen/wocheEntpacken.js";
// `lesen/realZustand.js` n'est PAS réexporté : il passe par les lecteurs de R-B (personal/lesen → src/lib), l'index reste pur.
