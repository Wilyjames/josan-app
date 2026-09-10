// ============================================================
//  Module diagnose (CORRECTION 3) — Cockpit « System-Health / Diagnose ».
//  NUR Administrator : erreurs (window.onerror), warnings des Bereiche,
//  mémoire/quota, synchro/temps réel, résumé du journal d'erreurs.
// ============================================================
export { default as DiagnoseView } from "./components/DiagnoseView.jsx";
export {
  installFehlerCapture, pushFehler, getFehler, clearFehler, ladeDiagnose,
  seedeDemoDiagnose, DIAG_KEY, DIAG_MAX,
} from "./errorLog.js";
export {
  STUFE, schlimmsteStufe, speicherStatistik, supabaseSpeicherStatistik, fmtBytes, SPEICHER_LIMIT,
  anomalienKarten, anomalienGesamt, fehlerZusammenfassung, hatSpeicherWarnung, synchroStatus,
} from "./logic.js";
