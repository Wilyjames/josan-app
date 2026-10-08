// ============================================================
//  Module notifications (PLAN-V2 §4.1 : un module par domaine).
//  Surface publique : la cloche, le centre, les hooks, le repository.
// ============================================================
export { default as NotificationBell } from "./components/NotificationBell.jsx";
export { default as NotificationCenter } from "./components/NotificationCenter.jsx";
export { default as PushOptIn } from "./components/PushOptIn.jsx";
export { default as NotifyAbweisung } from "./components/NotifyAbweisung.jsx";
export { useNotifications } from "./hooks.js";
export { notificationsRepository, notificationsBackend, notifKey } from "./repository.js";
export { passtZuWho } from "./logic.js";
export { subscribeToPush, unsubscribeFromPush, getPushStatus, pushSupport } from "./push.js";
