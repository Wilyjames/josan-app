// ============================================================
//  Module chat par Schicht (PLAN-V2 §4.1 : un module par domaine).
//  Surface publique : le composant MA, les hooks, le repository, la logique
//  pure et le seed de démonstration.
// ============================================================
// 26.10.2026 · P20 : MaChatSchichten non re-exporté — écran chargé À LA DEMANDE (App.jsx, faul(import())).
// 04.09.2026 — ronde ABC : l'écran Dispo du fil de chantier (liste A ①, S61).
export { default as DispoChatFaeden } from "./components/DispoChatFaeden.jsx";
export { useMaSchichten, useMaBaustellen, useKonversation, useSchichtUnread } from "./hooks.js";
export { chatRepository, chatBackend, seedeDemoChat, CHAT_KONV_KEY, chatQK } from "./repository.js";
export {
  maSchichten, schichtTeam, schichtKonvId, direktKonvId,
  // 04.09.2026 — ronde ABC : les fils d'une semaine et qui a le droit d'y
  // écrire depuis la Disposition.
  wochenFaeden, darfDispoChatSchreiben, DISPO_CHAT_BEREICHE, baustelleKonvId,
  // 12.10.2026 · n°485 (constat VT2609 n°27) : un fil par (semaine, CHANTIER).
  // Les Kästen d'un même nom partagent le fil du plus petit index, et les
  // messages des autres index se lisent avec — rien n'est déplacé.
  baustelleFadenName, baustelleFadenGruppen, baustelleFragmentIds,
  // 06.09.2026 — S61 : la semaine d'un fil de chantier, relue dans son id
  // (la cloche n'en porte pas — voir le bloc au-dessus de la fonction).
  wocheZuKonvId,
  // 05.09.2026 — S61 : l'identité et le canal de cloche de l'accès Dispo.
  dispoIch, dispoKanal,
  baueChatNachricht, sortNachrichten, chatBilanz, partnerAus,
  // 04.09.2026 — R6 : la fenetre des 30 minutes, en pur.
  darfBearbeiten, nachrichtAlterMin, BEARBEITEN_FENSTER_MIN,
} from "./logic.js";
