// ============================================================
//  K0 · 30.09.2026 — L'EMPREINTE DES OCTETS D'UN FICHIER.
//  (Concept Datencenter, clause 267, version 3 : constat C6, §7 et §12.)
//
//  LE FAIT MESURÉ. Aucune empreinte n'était calculée sur les octets d'un
//  `file:<id>`. Le rapprochement « identisch » de la Prüfung
//  (`DokumentPruefung.jsx`, `hash: d.dateiId`) disait donc « même
//  identifiant », pas « même octet », et un Nachweis-Paket ne pouvait prouver
//  l'intégrité d'aucune pièce.
//
//  CE QUE CE FICHIER FAIT, ET RIEN DE PLUS. Il rend le SHA-256 des octets
//  qu'un data URL transporte, en hexadécimal. Il ne lit ni n'écrit aucun
//  magasin : `lib/files.js` le pose au dépôt, le Nachweis-Paket le vérifie.
//
//  DEUX REFUS, ET POURQUOI.
//   · Sans WebCrypto (contexte non sécurisé, très vieux navigateur), la
//     fonction rend `null`. Elle ne se replie PAS sur FNV-1a comme
//     `schichtId.js` : une empreinte de 32 bits n'est pas une preuve
//     d'intégrité, et la présenter sous le nom de SHA-256 serait mentir sur ce
//     qu'on a pesé.
//   · Ce qui n'est pas un data URL n'est pas haché. Hacher la chaîne entière
//     donnerait une valeur stable mais fausse (l'empreinte du texte, pas du
//     fichier) : un format qu'on ne sait pas lire reste inconnu (`null`).
// ============================================================

export const EMPREINTE_ALGO = "SHA-256";

/** Les octets transportés par un data URL, ou `null` si ce n'en est pas un.
 *  `data:<type>;base64,<charge>` se décode en base64 ; `data:<type>,<charge>`
 *  est un texte encodé pour l'URL, décodé puis écrit en UTF-8. */
export function datenUrlBytes(datenUrl) {
  const s = typeof datenUrl === "string" ? datenUrl : "";
  const komma = s.indexOf(",");
  if (!s.startsWith("data:") || komma < 0) return null;
  const kopf = s.slice(5, komma);
  const last = s.slice(komma + 1);
  try {
    if (/;base64$/i.test(kopf)) {
      const bin = globalThis.atob(last);
      const out = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
      return out;
    }
    return new TextEncoder().encode(decodeURIComponent(last));
  } catch {
    // Une charge illisible (base64 cassé, % orphelin) n'a pas d'octets connus.
    return null;
  }
}

/** Le SHA-256 d'une suite d'octets, en hexadécimal minuscule ; `null` sans
 *  WebCrypto. */
export async function sha256Hex(bytes) {
  if (!(bytes instanceof Uint8Array)) return null;
  const c = globalThis.crypto;
  if (!c || !c.subtle || typeof c.subtle.digest !== "function") return null;
  const buf = await c.subtle.digest(EMPREINTE_ALGO, bytes);
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

/** Le SHA-256 des octets d'un data URL, ou `null` quand il ne peut pas être
 *  pesé honnêtement (pas un data URL, charge illisible, pas de WebCrypto). */
export async function sha256VonDatenUrl(datenUrl) {
  const bytes = datenUrlBytes(datenUrl);
  if (!bytes) return null;
  try { return await sha256Hex(bytes); } catch { return null; }
}

// ------------------------------------------------------------
//  LE VERDICT D'INTÉGRITÉ D'UN FICHIER RELU.
//  Six états, et chacun dit ce qu'on sait vraiment :
//   · `geprueft`         l'empreinte posée au dépôt et celle des octets
//                        d'aujourd'hui sont égales ;
//   · `abweichend`       elles diffèrent : le contenu a changé depuis le dépôt ;
//   · `nachgerechnet`    aucune empreinte n'avait été posée (fichier d'avant
//                        K0) : celle d'aujourd'hui est calculée, sans preuve
//                        de ce que le fichier était au dépôt ;
//   · `datei_fehlt`      le binaire n'est plus au magasin ;
//   · `nicht_berechenbar` le binaire est là, mais ses octets ne se pèsent pas ;
//   · `nicht_lesbar`     le magasin n'a pas répondu (posé par `dateiEmpreinte`,
//                        lib/files.js) : ni présence ni absence n'est prouvée.
// ------------------------------------------------------------
export const EMPREINTE_STAENDE = ["geprueft", "abweichend", "nachgerechnet", "datei_fehlt", "nicht_berechenbar", "nicht_lesbar"];

/** Juge un objet fichier relu (`{ name, type, data, sha256? }`). Pur hormis
 *  le calcul : rien n'est écrit. */
export async function empreinteBeurteilen(datei) {
  if (!datei || typeof datei.data !== "string" || !datei.data) {
    return { sha256: null, gespeichert: null, stand: "datei_fehlt" };
  }
  const gespeichert = typeof datei.sha256 === "string" && datei.sha256 ? datei.sha256 : null;
  const jetzt = await sha256VonDatenUrl(datei.data);
  if (!jetzt) return { sha256: null, gespeichert, stand: "nicht_berechenbar" };
  if (!gespeichert) return { sha256: jetzt, gespeichert: null, stand: "nachgerechnet" };
  return { sha256: jetzt, gespeichert, stand: gespeichert === jetzt ? "geprueft" : "abweichend" };
}
