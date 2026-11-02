// ============================================================
//  Module diagnose (CORRECTION 3) — Cockpit « System-Health / Diagnose ».
//  NUR Administrator : erreurs (window.onerror), warnings des Bereiche,
//  mémoire/quota, synchro/temps réel, résumé du journal d'erreurs.
// ============================================================
// 11.10.2026 · LAUF 4, lot K12 (Wortlaut 541) — L'ÉCRAN N'EST PLUS RÉEXPORTÉ ICI.
// `src/legacy/App.jsx` charge DiagnoseView À LA DEMANDE (`faul(() => import(...))`),
// mais cette réexportation statique, que personne n'importait, le collait au paquet
// principal, et avec lui les deux registres de src/diagnose/ (1,6 Mo avant leurs
// colonnes banc et écran, davantage une fois le LAUF 4 joué) : chaque compte les
// téléchargeait au démarrage pour un écran que seul le master ouvre. Le paquet
// principal ne garde que ce qu'App.jsx prend ici : la capture des erreurs.
export {
  installFehlerCapture, pushFehler, getFehler, clearFehler, ladeDiagnose,
  seedeDemoDiagnose, DIAG_KEY, DIAG_MAX,
} from "./errorLog.js";
export {
  STUFE, schlimmsteStufe, speicherStatistik, supabaseSpeicherStatistik, fmtBytes, SPEICHER_LIMIT,
  anomalienKarten, anomalienGesamt, fehlerZusammenfassung, hatSpeicherWarnung, synchroStatus,
} from "./logic.js";
