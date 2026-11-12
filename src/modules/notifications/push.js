// ============================================================
//  Web Push côté client (PLAN-V2 §4.5/§5, phase P2).
//
//  subscribeToPush()     — permission → PushManager.subscribe (clé publique
//                          VAPID depuis VITE_VAPID_PUBLIC_KEY) → porte serveur
//                          push_geraet_eintragen (avec consentement).
//  unsubscribeFromPush() — retire la ligne serveur, PUIS désabonne le navigateur.
//  getPushStatus()       — état pour la carte opt-in du profil.
//  pushAbgleich()        — au chargement : l appareil deja abonne se fait
//                          (re)connaitre du serveur, sans geste.
//  pushAbmelden()        — au depart voulu : l appareil cesse d etre a ce compte.
//  pushProbeSenden()     — une notification de test vers CET appareil seul.
//
//  24.09.2026, decision de le propriétaire (« Construire la chaine ») : la carte ne
//  dit « aktiv » que si un envoi PEUT parvenir a cet appareil, c est a dire si
//  quatre choses sont vraies ensemble, et chacune se relit :
//    ① la cle est servie (le build porte VITE_VAPID_PUBLIC_KEY) ;
//    ② le navigateur est abonne AVEC cette cle ;
//    ③ le serveur connait CET appareil pour CE compte (la porte rend « aktiv ») ;
//    ④ la chaine de CE monde vit (push_kette_bereit().bereit : horloge
//       planifiee, secret present, tic recent, dernier tour reussi).
//  Sinon : « nicht_bereit » (la chaine), ou « inaktiv » (le geste est offert).
//  Avant ce jour, getPushStatus ne lisait que ② et le serveur ne savait rien.
//
//  Démo : pas de navigateur push ni de serveur — l'abonnement est simulé
//  dans le backend démo du repository (banc de recette : la carte vit).
//
//  Le format du payload poussé (bauePushPayload) est le MIROIR de celui de
//  supabase/functions/push-dispatch/index.ts et de public/sw.js — les trois
//  doivent rester alignés.
// ============================================================
import { DEMO } from "../../lib/storage.js";
import { PUSH_INHABER_KEY } from "../../lib/geraete-schluessel.js";
import { notificationsRepository } from "./repository.js";
import { prioNorm } from "./logic.js";

export const DEMO_ENDPOINT = "demo:push";
/** La memoire de l appareil : QUI y a consenti en dernier (un id de compte).
 *  Une commodite locale, pas une preuve : le serveur tranche.
 *
 *  24.09.2026 — LE NOM SE DIT DANS `lib/geraete-schluessel.js`, avec les
 *  trois autres cles du poste, et se relit ici. Ecrit a deux endroits, il
 *  avait deja pris du retard sur la liste de la diagnose, qui le denoncait
 *  comme une intruse (« 1 Schlussel ausserhalb des Schemas ») — la recidive
 *  exacte que ce module-la existe pour empecher. */
export { PUSH_INHABER_KEY } from "../../lib/geraete-schluessel.js";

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
    url: "/?notif=" + encodeURIComponent(String(n && n.id)),   // AUDIT-1111 komm N2 : « + & # » d'un id de Baustelle ne cassent plus le lien (miroir Edge : chef-serveur-2)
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

/** Vrai si l abonnement a ete pris avec la cle `schluessel` (base64url).
 *  Un navigateur qui ne dit pas sa cle (options absentes) est cru : le
 *  serveur rendra « abgelehnt » si le service push le refuse. */
export function schluesselPasst(sub, schluessel) {
  const k = sub && sub.options && sub.options.applicationServerKey;
  if (!k || !schluessel) return true;
  const a = new Uint8Array(k);
  const b = urlBase64ToUint8Array(schluessel);
  if (a.length !== b.length) return false;
  for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return false;
  return true;
}

/** Les reponses de la porte serveur qui veulent dire « cet appareil est a moi ». */
const IST_MEIN = new Set(["aktiv", "eingetragen", "uebernommen"]);
export const istMeinGeraet = (zustand) => IST_MEIN.has(zustand);

/** Le consentement tacite au chargement : personne n a consenti sur cet
 *  appareil (un abonnement pris avant la chaine, du temps ou le serveur ne
 *  savait rien), ou c est ce compte qui l a fait en dernier. */
export function einwilligungVermutet(inhaber, profilId) {
  return !inhaber || (!!profilId && inhaber === profilId);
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

const vapid = () => import.meta.env.VITE_VAPID_PUBLIC_KEY;
const ua = () => (typeof navigator !== "undefined" ? navigator.userAgent : null);
function inhaberLesen() { try { return localStorage.getItem(PUSH_INHABER_KEY) || null; } catch { return null; } }
function inhaberSetzen(id) { try { if (id) localStorage.setItem(PUSH_INHABER_KEY, id); } catch { /* stockage refuse */ } }
function inhaberVergessen() { try { localStorage.removeItem(PUSH_INHABER_KEY); } catch { /* stockage refuse */ } }
// 09.11.2026 (le propriétaire : « quand on a eingeschaltet, ça redemande à chaque fois ») : la déconnexion voulue désabonne
// l'appareil (S70, la paie du compte d'avant ne doit pas arriver chez le suivant) — mais LE MÊME compte qui revient
// sur CE téléphone, permission toujours accordée, est réabonné sans rien redemander. Le marqueur ne dit que « qui
// était là » ; un autre compte ne le reprend jamais. « Ausschalten » (unsubscribeFromPush) l'efface : là, la personne a dit non.
const PUSH_ZULETZT_KEY = PUSH_INHABER_KEY + ".zuletzt";
function zuletztLesen() { try { return localStorage.getItem(PUSH_ZULETZT_KEY) || null; } catch { return null; } }
function zuletztSetzen(id) { try { if (id) localStorage.setItem(PUSH_ZULETZT_KEY, id); else localStorage.removeItem(PUSH_ZULETZT_KEY); } catch { /* stockage refuse */ } }
async function eigeneProfilId() {
  try {
    const { supabase } = await import("../../supabase.js");
    const { data } = await supabase.auth.getSession();
    return (data && data.session && data.session.user && data.session.user.id) || null;
  } catch { return null; }
}
async function neuAbonnieren(reg, alt) {
  if (alt) { try { await alt.unsubscribe(); } catch { /* deja parti */ } }
  return reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: urlBase64ToUint8Array(vapid()) });
}

/**
 * État courant pour l'UI :
 * 'aktiv' | 'inaktiv' | 'verweigert' | 'unsupported' | 'kein_schluessel' | 'kein_sw' | 'nicht_bereit'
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
  const kette = await notificationsRepository.istPushKetteBereit();
  if (!kette || kette.bereit !== true) return "nicht_bereit";
  const sub = await reg.pushManager.getSubscription();
  // 09.11 : sans abonnement, le même compte revenu sur ce téléphone est réabonné en silence (pushAbgleich) avant de redemander
  const r = await pushAbgleich(sub ? { reg, sub } : { reg });
  return r.zustand === "aktiv" ? "aktiv" : "inaktiv";
}

// ---------------------------------------------------------------------------
// Le rappel silencieux (chargement, rotation d adresse) et le depart.
// ---------------------------------------------------------------------------

/**
 * L appareil deja abonne se fait (re)connaitre du serveur. Aucune question,
 * aucune permission demandee : seulement si le navigateur porte deja un
 * abonnement. Rend { zustand } : 'aktiv' | 'frei' | 'kein_abo' | … ; ne jette
 * jamais (un rappel qui echoue ne doit rien casser au chargement).
 * @param {{ reg?: any, sub?: any, profilId?: string, einwilligung?: boolean }} [opt]
 */
export async function pushAbgleich(opt = {}) {
  if (DEMO) return { zustand: "demo" };
  try {
    const sup = pushSupport();
    if (sup !== "ok") return { zustand: sup };
    if (Notification.permission !== "granted") return { zustand: "keine_erlaubnis" };
    const reg = opt.reg || (await navigator.serviceWorker.getRegistration());
    if (!reg) return { zustand: "kein_sw" };
    let sub = opt.sub || (await reg.pushManager.getSubscription());
    const profilId = opt.profilId || (await eigeneProfilId());
    // 05.11.2026 · E5 — L'ABONNEMENT EXPIRÉ SE REPREND. Le navigateur peut
    // perdre l'abonnement (service push qui l'a retiré, worker réinstallé,
    // pushsubscriptionchange sans fenêtre ouverte). La permission reste
    // accordée et cet appareil est À CE COMPTE (inhaber) : on se réabonne sans
    // rien demander. Un autre compte sur l'appareil ne déclenche rien.
    let wiederAbonniert = false;
    if (!sub && profilId && (inhaberLesen() === profilId || zuletztLesen() === profilId)) {
      try { sub = await neuAbonnieren(reg, null); wiederAbonniert = !!sub; } catch { sub = null; }
    }
    if (!sub) return { zustand: "kein_abo" };
    //  Une paire VAPID renouvelee : l abonnement d avant ne recevra plus rien.
    //  La permission est deja donnee, se reabonner ne demande rien a personne.
    if (!schluesselPasst(sub, vapid())) sub = await neuAbonnieren(reg, sub);
    const einwilligung = opt.einwilligung === true || wiederAbonniert || einwilligungVermutet(inhaberLesen(), profilId);
    let zustand = await notificationsRepository.pushGeraetAbgleichen(sub.toJSON(), ua(), { einwilligung });
    if (zustand === "abgelehnt") {
      sub = await neuAbonnieren(reg, sub);
      zustand = await notificationsRepository.pushGeraetAbgleichen(sub.toJSON(), ua(), { einwilligung });
    }
    if (istMeinGeraet(zustand)) { inhaberSetzen(profilId); return { zustand: "aktiv" }; }
    return { zustand: zustand || "frei" };
  } catch (e) {
    return { zustand: "fehler", fehler: String((e && e.message) || e) };
  }
}

/** Depart VOULU (bouton « Abmelden ») : la ligne serveur de cet appareil part
 *  pendant que la session vit encore, puis l abonnement du navigateur, puis
 *  la memoire locale. Le compte suivant sur cet appareil repart de zero. Ne
 *  jette jamais : un depart ne se bloque pas sur le push. */
export async function pushAbmelden() {
  if (DEMO) return { ok: true, demo: true };
  try {
    if (pushSupport() === "unsupported") return { ok: true, nichts: true };
    const reg = await navigator.serviceWorker.getRegistration();
    const sub = reg && (await reg.pushManager.getSubscription());
    if (!sub) { zuletztSetzen(inhaberLesen() || zuletztLesen()); inhaberVergessen(); return { ok: true, nichts: true }; }
    try { await notificationsRepository.deletePushSubscription(sub.endpoint); } catch { /* la session est peut-etre deja morte : le serveur liberera l appareil au prochain compte */ }
    await sub.unsubscribe();
    zuletztSetzen(inhaberLesen() || zuletztLesen());   // 09.11 : le même compte, revenu ici, sera réabonné sans question
    inhaberVergessen();
    return { ok: true };
  } catch (e) {
    return { ok: false, grund: String((e && e.message) || e) };
  }
}

// ---------------------------------------------------------------------------
// Abonnement / désabonnement (les gestes de la carte).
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
  if (sub && !schluesselPasst(sub, vapid())) sub = await neuAbonnieren(reg, sub);
  if (!sub) sub = await neuAbonnieren(reg, null);
  let zustand = await notificationsRepository.savePushSubscription(sub.toJSON(), ua());
  if (zustand === "abgelehnt") {
    sub = await neuAbonnieren(reg, sub);
    zustand = await notificationsRepository.savePushSubscription(sub.toJSON(), ua());
  }
  if (!istMeinGeraet(zustand)) return { ok: false, grund: "server_" + (zustand || "leer") };
  inhaberSetzen(await eigeneProfilId());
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
  //  Le SERVEUR d abord : si sa porte refuse, l exception remonte AVANT que le
  //  navigateur soit desabonne, et la carte reste vraie (« aktiv », toast).
  await notificationsRepository.deletePushSubscription(sub.endpoint);
  await sub.unsubscribe();
  inhaberVergessen(); zuletztSetzen(null);   // 09.11 : « Ausschalten » est un non — rien ne se réabonne seul
  return { ok: true };
}

/** Une notification de test vers CET appareil seul (bouton de la carte
 *  « aktiv », et recette mitarbeiter-push). Les textes viennent de l ecran,
 *  deja dans la langue du lecteur. Rend { ok, grund?, id? }. */
export async function pushProbeSenden({ titel, text } = {}) {
  if (DEMO) return notificationsRepository.pushProbeAnfordern(DEMO_ENDPOINT, titel, text);
  if (pushSupport() !== "ok") return { ok: false, grund: pushSupport() };
  const reg = await navigator.serviceWorker.getRegistration();
  const sub = reg && (await reg.pushManager.getSubscription());
  if (!sub) return { ok: false, grund: "kein_abo" };
  return notificationsRepository.pushProbeAnfordern(sub.endpoint, titel, text);
}
