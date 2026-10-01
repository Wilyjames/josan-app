// ============================================================
//  Module audit (QM2, 01.10.2026) — la porte du registre des écarts.
//
//  La LOGIQUE du registre ne vit pas ici : elle est dans
//  `src/lib/audit/nichtkonformitaeten.js`, où la file de décision, l'
//  Audit-Probe et la chronique de l'Abteilung la lisent déjà. Ce module
//  n'apporte que ce qui manquait : l'écran par lequel un homme écrit.
// ============================================================
export { default as NkRegister } from "./components/NkRegister.jsx";
export { NK_BEREICH } from "./rechte.js";
