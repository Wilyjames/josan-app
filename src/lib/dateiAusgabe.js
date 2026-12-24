// ============================================================
//  MOBIL-B (30.11.2026) — LA PORTE DE SORTIE DES FICHIERS, UNE SEULE.
//
//  L'ordre de la propriétaire : « toute l'app doit pouvoir être utilisable sur
//  un iPhone et Android ».
//
//  LE DÉFAUT MESURÉ (diagnostic mobile, P1?-b). Sur un iPhone, en PWA
//  (écran d'accueil, mode standalone) :
//   · `window.open(url, "_blank", "noopener")` appelé APRÈS un `await`
//     (fabrication du PDF) est refusé par Safari sans un mot : le geste de
//     l'utilisateur est « consommé » par l'attente. Avec `noopener` la
//     fonction rend `null` même quand elle réussit, donc personne ne voyait
//     le refus, et aucun repli n'était prévu. 23 appels dans 18 fichiers.
//   · le téléchargement par `a.download` sur une URL de Blob est peu fiable
//     dans la PWA iOS (rien, ou un onglet blanc qu'on ne peut pas fermer).
//
//  LA PORTE. Tout fichier qui quitte l'app pour l'utilisateur passe ici :
//    ① la fenêtre de partage de l'appareil, `navigator.share({ files })`,
//       quand l'appareil sait partager CE fichier (`canShare`) — sur un
//       téléphone : « Enregistrer dans Fichiers », WhatsApp, Mail, Imprimer ;
//    ② sinon, pour un PDF, le LECTEUR INTÉGRÉ (`components/DokumentLeser.jsx`,
//       monté par `components/DateiAusgabeHost.jsx`) : aucune fenêtre, aucun
//       onglet, rien qu'un navigateur puisse bloquer — avec un bouton pour
//       garder la pièce ;
//    ③ sinon `a.download`, comme hier.
//  Le partage refusé faute de geste (« NotAllowedError », l'attente a été
//  trop longue) n'est pas une fin : la porte passe au lecteur, puis au
//  téléchargement. Un partage FERMÉ par l'utilisateur (« AbortError ») est
//  une réponse : rien d'autre ne s'ouvre.
//
//  LE BUREAU NE CHANGE PAS. Le partage n'est tenté que sur un appareil
//  tactile (pointeur grossier, iPhone/iPad, PWA iOS) : un poste Windows dont
//  Chrome sait partager un fichier garde son téléchargement DATEV, sans
//  boîte de partage. Un PDF demandé « à voir » (`ansehen`) s'ouvre au bureau
//  dans un onglet comme avant ; si le navigateur bloque l'onglet, le lecteur
//  intégré le montre.
//
//  LES OCTETS NE CHANGENT PAS. La porte reçoit le Blob (ou les octets, le
//  texte, la data-URL) que l'appelant fabriquait déjà, et le livre tel quel :
//  le même Blob part au partage, au lecteur ou au téléchargement. Aucun
//  export de paie ne recalcule quoi que ce soit ici. Banc :
//  src/__tests__/mobil-b/datei-ausgabe-*.test.js.
//
//  Le module ne contient AUCUN JSX : le lecteur est rendu par l'hôte, qui
//  s'annonce comme celui de `lib/frage.js`.
// ============================================================

export const AUSGABE = Object.freeze({
  GETEILT: "geteilt",          // la fenêtre de partage a été menée à son terme
  ABGEBROCHEN: "abgebrochen",  // l'utilisateur l'a fermée (ce n'est pas une erreur)
  GELESEN: "gelesen",          // le lecteur intégré montre la pièce
  GEOEFFNET: "geoeffnet",      // bureau : un onglet s'est ouvert sur la pièce
  GELADEN: "geladen",          // le téléchargement a été lancé
  NICHTS: "nichts",            // aucune pièce (rien à livrer)
});

let leserWirt = null;          // l'hôte monté (DateiAusgabeHost), ou null
let lesbar = 0;                // numéro de la dernière pièce confiée au lecteur

/** L'hôte du lecteur s'annonce au montage et se retire au démontage. */
export function dateiLeserWirtSetzen(fn) {
  leserWirt = typeof fn === "function" ? fn : null;
  return () => { if (leserWirt === fn) leserWirt = null; };
}

/** Un appareil où l'on partage plutôt que télécharger : pointeur grossier
 *  (téléphone, tablette), iPhone/iPad (y compris l'iPad qui se dit « Mac »),
 *  ou la PWA iOS. Jamais une exception ; sans `window`, `false`. */
export function mobilGeraet() {
  try {
    if (typeof window === "undefined" || typeof navigator === "undefined") return false;
    if (navigator.standalone === true) return true;
    const ua = String(navigator.userAgent || "");
    if (/iPhone|iPad|iPod|Android/i.test(ua)) return true;
    if (/Macintosh/i.test(ua) && Number(navigator.maxTouchPoints) > 1) return true;
    // MOBIL-B-FIX (relecture 30.11) : un poste de bureau reste un poste de bureau, même tactile.
    // Un portable Windows à écran tactile (ou un Surface sans clavier, mode tablette) rend
    // `(pointer: coarse)` ; Chrome y sait partager un fichier — la paie (DATEV, Lohn, Büro)
    // partait alors à la boîte de partage de Windows au lieu du téléchargement. Windows,
    // ChromeOS et Linux X11 gardent le téléchargement ; ailleurs, le pointeur grossier ne
    // compte que s'il n'existe AUCUN pointeur fin (souris, pavé tactile).
    if (/Windows NT|CrOS|X11/i.test(ua)) return false;
    if (typeof window.matchMedia !== "function") return false;
    return !!window.matchMedia("(pointer: coarse)").matches && !window.matchMedia("(any-pointer: fine)").matches;
  } catch { return false; }
}

/** La pièce en Blob, depuis ce que l'appelant a en main. `null` sans pièce. */
export function ausgabeBlob({ blob = null, bytes = null, text = null, dataUrl = null, type = "" } = {}) {
  if (typeof Blob === "undefined") return null;
  if (blob instanceof Blob) return blob;
  if (bytes != null) return new Blob([bytes], { type: type || "application/octet-stream" });
  if (text != null) return new Blob([String(text)], { type: type || "text/plain" });
  if (dataUrl) {
    const s = String(dataUrl);
    const komma = s.indexOf(",");
    if (!/^data:/i.test(s) || komma < 0) return null;
    const kopf = s.slice(5, komma);
    const typ = type || (kopf.split(";")[0] || "application/octet-stream").trim();
    try {
      if (/;base64/i.test(kopf)) return new Blob([Uint8Array.from(atob(s.slice(komma + 1)), (c) => c.charCodeAt(0))], { type: typ });
      return new Blob([decodeURIComponent(s.slice(komma + 1))], { type: typ });
    } catch { return null; }
  }
  return null;
}

const istPdf = (blob, name) => /pdf/i.test(String((blob && blob.type) || "")) || /\.pdf$/i.test(String(name || ""));

/** Le fichier pour la fenêtre de partage ; `null` quand l'appareil ne sait
 *  pas partager CE fichier (ou ne connaît pas `File`). Jamais une exception. */
export function teilbareDatei(blob, name) {
  try {
    if (!blob || typeof File === "undefined" || typeof navigator === "undefined") return null;
    if (typeof navigator.share !== "function" || typeof navigator.canShare !== "function") return null;
    const datei = new File([blob], name || "Datei", { type: blob.type || "application/octet-stream" });
    return navigator.canShare({ files: [datei] }) ? datei : null;
  } catch { return null; }
}

/** ③ Le téléchargement d'hier, synchrone : un lien `download` sur une URL de
 *  Blob, cliqué, retiré ; l'URL est rendue au navigateur plus tard. */
export function blobHerunterladen(blob, name, { freigabeMs = 30000 } = {}) {
  if (!blob || typeof document === "undefined") return false;
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = name || "Datei";
  a.rel = "noopener";
  const wirt = document.body || document.documentElement;
  if (wirt && typeof wirt.appendChild === "function") wirt.appendChild(a);
  a.click();
  if (typeof a.remove === "function") a.remove();
  setTimeout(() => { try { URL.revokeObjectURL(url); } catch { /* déjà rendue */ } }, freigabeMs);
  return true;
}

/** ② Le lecteur intégré : la pièce part à l'hôte. `false` sans hôte monté. */
function lesen(blob, name, titel) {
  if (!leserWirt) return false;
  lesbar += 1;
  try { leserWirt({ nr: lesbar, blob, name: name || "Dokument.pdf", titel: titel || name || "" }); return true; }
  catch { return false; }
}

/** Bureau, PDF « à voir » : l'onglet, SANS `noopener` (sinon la réponse est
 *  toujours `null` et le blocage ne se mesure pas) ; l'onglet ouvert perd
 *  aussitôt son lien vers l'app. `false` quand le navigateur bloque. */
function tabOeffnen(blob) {
  try {
    if (typeof window === "undefined" || typeof window.open !== "function") return false;
    const url = URL.createObjectURL(blob);
    const w = window.open(url, "_blank");
    setTimeout(() => { try { URL.revokeObjectURL(url); } catch { /* déjà rendue */ } }, 60000);
    if (!w) return false;
    try { w.opener = null; } catch { /* autre origine */ }
    return true;
  } catch { return false; }
}

/** Après le partage (impossible ou refusé faute de geste) : le lecteur pour
 *  un PDF, sinon le téléchargement. Rend l'issue (AUSGABE). */
function ohneTeilen(blob, name, { titel, ansehen, mobil }) {
  const pdf = istPdf(blob, name);
  if (pdf && !mobil && ansehen && tabOeffnen(new Blob([blob], { type: "application/pdf" }))) return AUSGABE.GEOEFFNET;   // S3 : un onglet « à voir » n'ouvre qu'un PDF, jamais le HTML rangé sous un nom en .pdf
  if (pdf && (mobil || ansehen) && lesen(blob, name, titel)) return AUSGABE.GELESEN;
  return blobHerunterladen(blob, name) ? AUSGABE.GELADEN : AUSGABE.NICHTS;
}

/**
 *  LA porte. `{ blob | bytes | text | dataUrl, name, type, titel, ansehen }`.
 *  Rend une promesse de l'issue (AUSGABE.*). Sur un poste de bureau, le
 *  téléchargement (ou l'onglet) part SYNCHRONEMENT, dans l'appel même : un
 *  appelant qui n'attend pas la promesse garde le comportement d'hier. Sur
 *  un téléphone, `navigator.share` est appelé sans attente préalable, pour
 *  garder le geste de l'utilisateur quand il est encore là.
 */
export function dateiAusgeben({ blob = null, bytes = null, text = null, dataUrl = null, name = "", type = "", titel = "", ansehen = false } = {}) {
  const b = ausgabeBlob({ blob, bytes, text, dataUrl, type });
  if (!b) return Promise.resolve(AUSGABE.NICHTS);
  const mobil = mobilGeraet();
  const datei = mobil ? teilbareDatei(b, name) : null;
  if (!datei) {
    try { return Promise.resolve(ohneTeilen(b, name, { titel, ansehen, mobil })); }
    catch (e) { return Promise.reject(e); }
  }
  let teilen;
  try { teilen = navigator.share(titel ? { files: [datei], title: titel } : { files: [datei] }); }
  catch (e) { teilen = Promise.reject(e); }
  return Promise.resolve(teilen).then(
    () => AUSGABE.GETEILT,
    (e) => (e && e.name === "AbortError" ? AUSGABE.ABGEBROCHEN : ohneTeilen(b, name, { titel, ansehen, mobil })),
  );
}

/** Le bouton « Teilen / Sichern » du lecteur intégré : un NOUVEAU geste —
 *  la fenêtre de partage si l'appareil sait, sinon le téléchargement. */
export function dateiSichern(blob, name) {
  const datei = mobilGeraet() ? teilbareDatei(blob, name) : null;
  if (!datei) return Promise.resolve(blobHerunterladen(blob, name) ? AUSGABE.GELADEN : AUSGABE.NICHTS);
  return navigator.share({ files: [datei] }).then(() => AUSGABE.GETEILT,
    (e) => (e && e.name === "AbortError" ? AUSGABE.ABGEBROCHEN : (blobHerunterladen(blob, name) ? AUSGABE.GELADEN : AUSGABE.NICHTS)));
}

/** Un lien EXTERNE (réseaux sociaux, site), ouvert depuis un geste : un
 *  onglet SANS `noopener` pour savoir s'il s'est ouvert ; refusé (PWA iOS,
 *  bloqueur), la page part vers le lien plutôt que de ne rien faire. */
export function linkAussenOeffnen(href) {
  try {
    if (typeof window === "undefined" || !href) return false;
    const w = typeof window.open === "function" ? window.open(href, "_blank") : null;
    if (w) { try { w.opener = null; } catch { /* autre origine */ } return true; }
    window.location.assign(href);
    return true;
  } catch { return false; }
}
