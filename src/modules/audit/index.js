// ============================================================
//  Module audit (QM2, 01.10.2026) — la porte du registre des écarts.
//
//  La LOGIQUE du registre ne vit pas ici : elle est dans
//  `src/lib/audit/nichtkonformitaeten.js`, où la file de décision, l'
//  Audit-Probe et la chronique de l'Abteilung la lisent déjà. Ce module
//  n'apporte que ce qui manquait : l'écran par lequel un homme écrit.
// ============================================================
export { default as NkRegister } from "./components/NkRegister.jsx";
export { default as QmUebersicht } from "./components/QmUebersicht.jsx";
// QM4 (01.10.2026) — la porte du Mitarbeiter : le droit de signaler existait,
// l'écran manquait.
export { default as MaAbweichungMelden } from "./components/MaAbweichungMelden.jsx";
export { baustelleDesTages, baustellenListe } from "./maMeldung.js";
// QM5 (01.10.2026) — ce que la coque passe au Josan-Assistent dans `welt`.
export { useAbweichungenWelt } from "./hooks.js";
export { qmLage, qmUngeordneteRegeln, QM_RAEUME } from "./qmLage.js";
export { NK_BEREICH } from "./rechte.js";
