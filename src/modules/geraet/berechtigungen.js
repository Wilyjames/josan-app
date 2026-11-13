// ============================================================
//  WORTLAUT 460 (08.10.2026) — LA GESTION DES AUTORISATIONS DE L'APPAREIL.
//  « Ameliore la gestion des anforderung de lapp egalement..appareil foto ,
//  micro etc..la gestion des autorisation pour le meilleurs fonctionement »
//  Clause : « une porte unique qui demande une permission au moment où elle
//  sert et jamais au démarrage, qui dit à quoi elle sert avant de la demander,
//  qui distingue les trois états (accordée, refusée, pas encore demandée) sans
//  jamais prendre un inconnu pour un refus, qui nomme le motif quand une
//  fonction est éteinte faute de permission, et qui montre dans un écran ce
//  que l'appareil a accordé avec le chemin pour le changer. Vaut pour le
//  navigateur comme pour l'application installée. »
//
//  M2.reste-non-fait, 12.11.2026. Ce fichier ne demande RIEN tout seul : la
//  lecture (`zustandLesen`) n'ouvre aucune boîte du système ; seule
//  `anfragen` demande, et seulement appelée d'un geste de la personne.
//  Les modules qui demandent déjà (material/kamera.js, chat/sprache/aufnahme.js,
//  assistent/stimme.js, notifications) gardent leur porte ; ils peuvent lire
//  ici l'état et le motif. Interrupteur AUS read_from["geraet:berechtigungen"].
// ============================================================

export const GERAET_SCHALTER = "geraet:berechtigungen";
export const geraetBerechtigungenAn = (karte) => !!karte && typeof karte === "object" && karte[GERAET_SCHALTER] === "an";

/** Les trois états de la clause, plus l'inconnu (jamais un refus). */
export const ZUSTAND = Object.freeze({ ERTEILT: "erteilt", VERWEIGERT: "verweigert", NICHT_GEFRAGT: "nicht_gefragt", UNBEKANNT: "unbekannt", NICHT_MOEGLICH: "nicht_moeglich" });
export const ZUSTAND_WORT = Object.freeze({
  erteilt: "erlaubt", verweigert: "abgelehnt", nicht_gefragt: "noch nicht gefragt",
  unbekannt: "unbekannt — das Gerät sagt es nicht", nicht_moeglich: "auf diesem Gerät nicht verfügbar",
});

/** Ce que l'app demande, et pourquoi (dit AVANT de demander). */
export const BERECHTIGUNGEN = Object.freeze([
  Object.freeze({ id: "kamera", name: "camera", titel: "Kamera", zweck: "Fotos von Tankbelegen, Material-QR-Codes und Leistungsnachweisen aufnehmen." }),
  Object.freeze({ id: "mikrofon", name: "microphone", titel: "Mikrofon", zweck: "Sprachnachrichten im Chat und Diktat an Josan." }),
  Object.freeze({ id: "standort", name: "geolocation", titel: "Standort", zweck: "Treffpunkt und Weg zur Baustelle; nie im Hintergrund." }),
  Object.freeze({ id: "mitteilungen", name: "notifications", titel: "Mitteilungen", zweck: "Push-Nachrichten zu Plan, Freigaben und Anfragen, auch wenn die App zu ist." }),
]);
export const berechtigung = (id) => BERECHTIGUNGEN.find((b) => b.id === id) || null;

/** Le motif dit quand une fonction est éteinte faute de permission. */
export function abgeschaltetGrund(id, zustand) {
  const b = berechtigung(id); if (!b) return null;
  if (zustand === ZUSTAND.VERWEIGERT) return `${b.titel} ist für diese App abgelehnt — deshalb ist diese Funktion aus. Ändern: ${wegZumAendern()}`;
  if (zustand === ZUSTAND.NICHT_MOEGLICH) return `${b.titel} gibt es auf diesem Gerät oder in diesem Browser nicht.`;
  return null;
}

/** Le chemin pour changer, selon le navigateur ou l'application installée. */
export function wegZumAendern({ ua = (typeof navigator !== "undefined" && navigator.userAgent) || "", installiert = istInstalliert() } = {}) {
  const ios = /iPhone|iPad|iPod/.test(ua), android = /Android/.test(ua);
  if (installiert && ios) return "iPhone: Einstellungen › Apps › Josan (bzw. Safari › Websites) › Kamera / Mikrofon / Standort";
  if (installiert && android) return "Android: lange auf das App-Symbol tippen › App-Info › Berechtigungen";
  if (ios) return "Safari: „aA“ in der Adressleiste › Website-Einstellungen";
  if (android) return "Chrome: Schloss-Symbol links in der Adressleiste › Berechtigungen";
  return "Browser: Schloss-Symbol links in der Adressleiste › Website-Einstellungen";
}

export function istInstalliert(w = typeof window !== "undefined" ? window : null) {
  try { return !!(w && ((w.matchMedia && w.matchMedia("(display-mode: standalone)").matches) || (w.navigator && w.navigator.standalone))); }
  catch { return false; }
}

/** L'état SANS rien demander. `prompt` = pas encore demandée ; une API absente ou muette = inconnu. */
export async function zustandLesen(id, { nav = typeof navigator !== "undefined" ? navigator : null, NotificationApi = typeof Notification !== "undefined" ? Notification : null } = {}) {
  const b = berechtigung(id); if (!b) return ZUSTAND.UNBEKANNT;
  if (id === "mitteilungen") {
    if (!NotificationApi) return ZUSTAND.NICHT_MOEGLICH;
    const p = NotificationApi.permission;
    return p === "granted" ? ZUSTAND.ERTEILT : p === "denied" ? ZUSTAND.VERWEIGERT : p === "default" ? ZUSTAND.NICHT_GEFRAGT : ZUSTAND.UNBEKANNT;
  }
  if (id === "standort" && !(nav && nav.geolocation)) return ZUSTAND.NICHT_MOEGLICH;
  if ((id === "kamera" || id === "mikrofon") && !(nav && nav.mediaDevices && typeof nav.mediaDevices.getUserMedia === "function")) return ZUSTAND.NICHT_MOEGLICH;
  if (!nav || !nav.permissions || typeof nav.permissions.query !== "function") return ZUSTAND.UNBEKANNT;
  try {
    const r = await nav.permissions.query({ name: b.name });
    return r && r.state === "granted" ? ZUSTAND.ERTEILT : r && r.state === "denied" ? ZUSTAND.VERWEIGERT
      : r && r.state === "prompt" ? ZUSTAND.NICHT_GEFRAGT : ZUSTAND.UNBEKANNT;
  } catch { return ZUSTAND.UNBEKANNT; }   // Firefox/Safari ne connaissent pas tous les noms : inconnu, pas refusé
}

const REFUS = new Set(["NotAllowedError", "SecurityError", "PermissionDeniedError"]);
// FAUTE-A2-modules-08 (13.11) : aucun appareil (pas de caméra, pas de micro, ou aucun ne répond aux contraintes) — « nicht verfügbar », pas « unbekannt » : on ne redemande pas sans fin.
const KEIN_GERAET = new Set(["NotFoundError", "DevicesNotFoundError", "OverconstrainedError", "ConstraintNotSatisfiedError"]);

/** Demande — À N'APPELER QUE D'UN GESTE. Rend l'état après la demande ; le flux ouvert est fermé tout de suite. */
export async function anfragen(id, { nav = typeof navigator !== "undefined" ? navigator : null, NotificationApi = typeof Notification !== "undefined" ? Notification : null } = {}) {
  try {
    if (id === "mitteilungen") {
      if (!NotificationApi || typeof NotificationApi.requestPermission !== "function") return ZUSTAND.NICHT_MOEGLICH;
      const p = await NotificationApi.requestPermission();
      return p === "granted" ? ZUSTAND.ERTEILT : p === "denied" ? ZUSTAND.VERWEIGERT : ZUSTAND.NICHT_GEFRAGT;
    }
    if (id === "standort") {
      if (!(nav && nav.geolocation)) return ZUSTAND.NICHT_MOEGLICH;
      return await new Promise((ok) => nav.geolocation.getCurrentPosition(() => ok(ZUSTAND.ERTEILT),
        (e) => ok(e && e.code === 1 ? ZUSTAND.VERWEIGERT : ZUSTAND.UNBEKANNT), { maximumAge: 600000, timeout: 15000 }));
    }
    if (id === "kamera" || id === "mikrofon") {
      if (!(nav && nav.mediaDevices && typeof nav.mediaDevices.getUserMedia === "function")) return ZUSTAND.NICHT_MOEGLICH;
      const s = await nav.mediaDevices.getUserMedia(id === "kamera" ? { video: true } : { audio: true });
      try { for (const t of s.getTracks()) t.stop(); } catch { /* rien à fermer */ }
      return ZUSTAND.ERTEILT;
    }
  } catch (e) {
    return e && REFUS.has(e.name) ? ZUSTAND.VERWEIGERT : e && KEIN_GERAET.has(e.name) ? ZUSTAND.NICHT_MOEGLICH : ZUSTAND.UNBEKANNT;
  }
  return ZUSTAND.UNBEKANNT;
}
