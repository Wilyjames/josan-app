// ============================================================
//  10.10.2026 · CLAUSE 537 — la caméra du scan Material dit OÙ elle se
//  libère, comme la dictée de l'assistant depuis la clause 536.
//
//  L'écran disait « Kamera-Zugriff nicht erlaubt — bitte in den
//  Einstellungen des Telefons (App → Berechtigungen → Kamera) erlauben ».
//  Ce chemin n'existe pas pour l'APK : c'est une TWA Bubblewrap
//  (C:\Users\wilfr\josan-twa, AndroidManifest ne déclare que
//  POST_NOTIFICATIONS), la page vit dans Chrome, et la caméra se règle dans
//  les réglages de SITE de Chrome (josan-cockpit.de), ou pour Chrome lui-même
//  dans les réglages d'Android. Un ordinateur la règle à gauche de la barre
//  d'adresse, un iPhone dans Réglages → Safari → Kamera. Le texte suit
//  maintenant l'appareil (`plattformVon`, clause 536).
//
//  Un refus n'a pas besoin d'être revérifié ici, à la différence de la
//  dictée : l'erreur vient de `getUserMedia` lui-même, c'est la caméra qui
//  est refusée, pas un service. Une erreur de LECTURE de l'aperçu (`play()`)
//  n'est pas un refus de la caméra : le composant ne passe ici que les
//  erreurs de l'accès.
// ============================================================

/** Les noms d'erreur de `getUserMedia` qui disent un REFUS (la personne, le
 *  navigateur ou la page), et non une caméra absente ou occupée. */
const VERWEIGERT = new Set(["NotAllowedError", "SecurityError", "PermissionDeniedError"]);

/** Une phrase par appareil. L'écran les passe par `tt()`. */
export const KAMERA_TEXT = Object.freeze({
  kamera_verweigert: "Die Kamera ist für diese Seite blockiert. Freigeben: links in der Adressleiste auf das Symbol vor der Adresse klicken, Kamera auf Zulassen stellen und die Seite neu laden. Bis dahin den Code unten manuell eingeben.",
  kamera_verweigert_android: "Die Kamera ist für josan-cockpit.de blockiert. Freigeben: Chrome öffnen, ⋮ → Einstellungen → Website-Einstellungen → Kamera → josan-cockpit.de → Zulassen. Hat Chrome selbst keinen Zugriff: Android-Einstellungen → Apps → Chrome → Berechtigungen → Kamera. Bis dahin den Code unten manuell eingeben.",
  kamera_verweigert_ios: "Die Kamera ist blockiert. Freigeben: iPhone-Einstellungen → Safari → Kamera → Erlauben, dann die App neu öffnen. Bis dahin den Code unten manuell eingeben.",
});

/** Le motif d'un échec de l'accès à la caméra, en clé de `KAMERA_TEXT`.
 *  `null` quand la caméra manque, est occupée ou casse autrement : l'écran
 *  garde alors son repli « nicht verfügbar ». `plattform` vient de
 *  `plattformVon` ; sans elle, le texte de l'ordinateur. */
export function kameraGrund(fehler, plattform = null) {
  if (!VERWEIGERT.has(fehler && fehler.name)) return null;
  if (plattform === "android") return "kamera_verweigert_android";
  if (plattform === "ios") return "kamera_verweigert_ios";
  return "kamera_verweigert";
}

/** Le code brut du navigateur (le nom de l'erreur), montré entre parenthèses
 *  à côté de la phrase pour qu'un rapport dise exactement ce qui s'est passé. */
export function kameraCode(fehler) {
  const n = fehler && fehler.name;
  return n ? String(n) : null;
}
