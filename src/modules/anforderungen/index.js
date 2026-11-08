// FIX-TEAM · perf/ma-weg-direkt ① : le module vit dans anforderungen.js ; cet index ne fait que le réexporter
// pour les importeurs existants. Le chemin du Mitarbeiter (statique depuis App.jsx) importe anforderungen.js en direct.
export * from "./anforderungen.js";
