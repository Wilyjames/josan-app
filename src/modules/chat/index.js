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
} from "./logic.js";
