// ============================================================
//  Web Push côté client (PLAN-V2 §4.5/§5, phase P2).
//
//  subscribeToPush()     — permission → PushManager.subscribe (clé publique
//                          VAPID depuis VITE_VAPID_PUBLIC_KEY) → upsert
//                          push_subscriptions via le repository.
//  unsubscribeFromPush() — désabonne le navigateur + supprime la ligne.
//  getPushStatus()       — état pour la carte opt-in du profil.
//
//  Démo : pas de navigateur push ni de serveur — l'abonnement est simulé
//  dans le backend démo du repository (banc de recette : la carte vit).
//  Local/dev sans clé ou sans service worker : no-op propre (grund explicite).
//
//  Le format du payload poussé (bauePushPayload) est le MIROIR de celui de
//  supabase/functions/push-dispatch/index.ts et de public/sw.js — les trois
//  doivent rester alignés.
// ============================================================
import { DEMO } from "../../lib/storage.js";
import { notificationsRepository } from "./repository.js";
import { prioNorm } from "./logic.js";

export const DEMO_ENDPOINT = "demo:push";

// ---------------------------------------------------------------------------
// Helpers purs (testables).
// ---------------------------------------------------------------------------

/** Clé VAPID base64url → Uint8Array (format attendu par PushManager.subscribe). */
export function urlBase64ToUint8Array(base64String) {
  const s = String(base64String || "").trim();
  if (!s) return new Uint8Array(0);
  const padding = "=".repeat((4 - (s.length % 4)) % 4);
  const base64 = (s + padding).replace(/-/g, "+").replace(/_/g, "/");
  const raw = atob(base64);
  const out = new Uint8Array(raw.length);
  for (let i = 0; i < raw.length; i++) out[i] = raw.charCodeAt(i);
  return out;
}

/** Payload push pour une ligne `notifications` — miroir de l'Edge Function. */
export function bauePushPayload(n) {
  return {
    titel: (n && n.titel) || "Josan Cockpit",
    text: (n && n.text) || "",
    url: "/?notif=" + (n && n.id),
    id: n && n.id,
    prioritaet: (n && n.prioritaet) || "info",
    tag: "josan-" + (n && n.id),
  };
}

/** Urgency Web Push selon la priorité (§5) — miroir de l'Edge Function.
 *  n°344 (Wortlaut 173) : `hoch` reçoit l'urgence d'un `wichtig`, jamais
 *  `low` — la table de lecture est celle de la cloche (`prioNorm`), pour
 *  que le téléphone et l'écran ne classent pas le même avis autrement. */
export function pushUrgency(prioritaet) {
  const p = prioNorm(prioritaet);
  if (p === "kritisch") return "high";
  if (p === "wichtig") return "normal";
  return "low";
}

// ---------------------------------------------------------------------------
// Détection de support.
// ---------------------------------------------------------------------------

/** 'ok' | 'unsupported' | 'kein_schluessel' — support théorique de l'appareil. */
export function pushSupport() {
  if (DEMO) return "ok"; // banc de recette : le flux est simulé
  if (typeof window === "undefined" || typeof navigator === "undefined") return "unsupported";
  if (!("serviceWorker" in navigator) || !("PushManager" in window) || !("Notification" in window))
    return "unsupported";
  if (!import.meta.env.VITE_VAPID_PUBLIC_KEY) return "kein_schluessel";
  return "ok";
}

/**
 * État courant pour l'UI :
 * 'aktiv' | 'inaktiv' | 'verweigert' | 'unsupported' | 'kein_schluessel' | 'kein_sw'
 */
export async function getPushStatus() {
  if (DEMO) {
    return (await notificationsRepository.hatPushSubscription(DEMO_ENDPOINT)) ? "aktiv" : "inaktiv";
  }
  const sup = pushSupport();
  if (sup !== "ok") return sup;
  if (Notification.permission === "denied") return "verweigert";
  const reg = await navigator.serviceWorker.getRegistration();
  if (!reg) return "kein_sw"; // dev local : sw.js n'est enregistré qu'en prod
  const sub = await reg.pushManager.getSubscription();
  return sub ? "aktiv" : "inaktiv";
}

// ---------------------------------------------------------------------------
// Abonnement / désabonnement.
// ---------------------------------------------------------------------------

/** @returns {Promise<{ok:boolean, grund?:string, demo?:boolean}>} */
export async function subscribeToPush() {
  if (DEMO) {
    await notificationsRepository.savePushSubscription(
      { endpoint: DEMO_ENDPOINT, keys: { p256dh: "demo", auth: "demo" } }, "demo");
    return { ok: true, demo: true };
  }
  const sup = pushSupport();
  if (sup !== "ok") return { ok: false, grund: sup };

  const perm = await Notification.requestPermission();
  if (perm !== "granted") return { ok: false, grund: "verweigert" };

  const reg = await navigator.serviceWorker.getRegistration();
  if (!reg) return { ok: false, grund: "kein_sw" };

  let sub = await reg.pushManager.getSubscription();
  if (!sub) {
    sub = await reg.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: urlBase64ToUint8Array(import.meta.env.VITE_VAPID_PUBLIC_KEY),
    });
  }
  const ua = typeof navigator !== "undefined" ? navigator.userAgent : null;
  await notificationsRepository.savePushSubscription(sub.toJSON(), ua);
  return { ok: true };
}

/** @returns {Promise<{ok:boolean, grund?:string}>} */
export async function unsubscribeFromPush() {
  if (DEMO) {
    await notificationsRepository.deletePushSubscription(DEMO_ENDPOINT);
    return { ok: true, demo: true };
  }
  if (pushSupport() === "unsupported") return { ok: false, grund: "unsupported" };
  const reg = await navigator.serviceWorker.getRegistration();
  const sub = reg && (await reg.pushManager.getSubscription());
  if (!sub) return { ok: true };
  const endpoint = sub.endpoint;
  await sub.unsubscribe();
  await notificationsRepository.deletePushSubscription(endpoint);
  return { ok: true };
}
