// ============================================================
//  Module chat par Schicht (PLAN-V2 §4.1 : un module par domaine).
//  Surface publique : le composant MA, les hooks, le repository, la logique
//  pure et le seed de démonstration.
// ============================================================
export { default as MaChatSchichten } from "./components/MaChatSchichten.jsx";
export { useMaSchichten, useKonversation, useSchichtUnread } from "./hooks.js";
export { chatRepository, chatBackend, seedeDemoChat, CHAT_KONV_KEY, chatQK } from "./repository.js";
export {
  maSchichten, schichtTeam, schichtKonvId, direktKonvId,
  baueChatNachricht, sortNachrichten, chatBilanz, partnerAus,
  // 04.09.2026 — R6 : la fenetre des 30 minutes, en pur.
  darfBearbeiten, nachrichtAlterMin, BEARBEITEN_FENSTER_MIN,
} from "./logic.js";
