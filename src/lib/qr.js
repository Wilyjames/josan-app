// ============================================================
//  QR — génération 100 % HORS-LIGNE (PWA) d'un code QR en SVG.
//  Utilisé pour le suivi du matériel : chaque article du Bestand porte un QR
//  qui encode une URL profonde `…/?mat=<id>`. Scanné par l'appareil photo
//  natif (iPhone ET Android) → ouvre l'app sur l'écran d'action du matériel.
//  On rend un SVG (net à l'impression, sans réseau) à partir de la matrice.
// ============================================================
import QRCode from "qrcode";
// La marque vient de la source unique — jamais d'une seconde copie base64.
import { LOGO } from "./logo.js";

/** URL profonde encodée dans le QR d'un article (base = origine courante en
 *  prod/staging, repli sur le domaine de prod hors navigateur). */
export function matDeepLink(artikelId, base, einheitNr = null, kennung = "") {
  const origin = base
    || (typeof window !== "undefined" && window.location && window.location.origin)
    || "https://josan-cockpit.de";
  const unit = einheitNr == null ? "" : `&unit=${encodeURIComponent(einheitNr)}`;
  // K4-QR-NEU : la Kennung en vigueur (`matQrKennung`) suit l'id après « ~ » ;
  // un QR renouvelé rend l'ancien caduc (material/logic.js#matDeepZiel).
  const k = kennung ? `~${kennung}` : "";
  return `${origin.replace(/\/$/, "")}/?mat=${encodeURIComponent(artikelId + k)}${unit}`;
}

// Proportions du logo embarqué. `LOGO_RATIO` est la vraie proportion du
// fichier (169 × 96) : la déduire au lieu de l'écrire éviterait un logo
// écrasé le jour où l'image change, mais on ne peut pas mesurer un PNG
// base64 sans le décoder — on la note donc, et un banc la vérifie.
const LOGO_RATIO = 169 / 96;
// Part de la LARGEUR du QR occupée par le logo. 30 % de large × ~17 % de haut
// = 5,1 % de la surface. La correction d'erreur H récupère jusqu'à 30 % :
// on reste très loin du seuil, y compris sur un QR imprimé petit.
const LOGO_BREITE = 0.30;

/** SVG (chaîne) d'un QR pour un texte donné — synchrone, sans réseau.
 *
 *  11.08 (le propriétaire) : « je veux qu'il y ait le logo de Josan en miniature sur
 *  tous les QR code produits par l'app ». Il est posé ICI, et non dans chaque
 *  écran : tous les QR de la maison — matériel, véhicules, étiquettes
 *  imprimées — descendent de cette fonction. Un logo ajouté écran par écran
 *  aurait manqué le prochain.
 *
 *  Un logo au centre MANGE des modules. La correction d'erreur passe donc à
 *  `H` (30 % de récupération) dès qu'il est dessiné : sans ça, le QR reste
 *  joli et devient illisible. `ecl` explicite l'emporte — mais le forcer plus
 *  bas avec un logo est une mauvaise idée, et le banc le dit.
 *
 *  `logo: false` pour un QR nu (tests, cas où la marque n'a rien à faire là).
 */
export function qrSvg(text, { margin = 2, size = 160, dark = "#101828", light = "#ffffff",
  ecl = null, logo = true } = {}) {
  const stufe = ecl || (logo ? "H" : "Q");
  const qr = QRCode.create(String(text == null ? "" : text), { errorCorrectionLevel: stufe });
  const n = qr.modules.size;
  const data = qr.modules.data;
  const total = n + margin * 2;
  let path = "";
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      if (data[y * n + x]) path += `M${x + margin} ${y + margin}h1v1h-1z`;
    }
  }
  let mitte = "";
  if (logo) {
    const lw = total * LOGO_BREITE;
    const lh = lw / LOGO_RATIO;
    // Une plaque claire sous le logo : sans elle, les modules noirs
    // transparaissent autour des lettres et le scanner hésite.
    const pad = total * 0.022;
    const pw = lw + pad * 2, ph = lh + pad * 2;
    const px = (total - pw) / 2, py = (total - ph) / 2;
    mitte = `<rect x="${px.toFixed(3)}" y="${py.toFixed(3)}" width="${pw.toFixed(3)}" `
      + `height="${ph.toFixed(3)}" rx="${(pad * 1.2).toFixed(3)}" fill="${light}"/>`
      // `href` (SVG2) ET `xlink:href` (SVG1.1) : les fenêtres d'impression et
      // les convertisseurs PDF ne lisent pas tous le même.
      + `<image x="${((total - lw) / 2).toFixed(3)}" y="${((total - lh) / 2).toFixed(3)}" `
      + `width="${lw.toFixed(3)}" height="${lh.toFixed(3)}" preserveAspectRatio="xMidYMid meet" `
      + `href="${LOGO}" xlink:href="${LOGO}"/>`;
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" `
    + `viewBox="0 0 ${total} ${total}" width="${size}" height="${size}" `
    // Le niveau retenu est ÉCRIT sur le SVG : la règle « logo → H » devient
    // vérifiable d'un regard (et au banc) au lieu de se déduire de la taille
    // de la matrice, qui ne bouge pas toujours.
    + `data-ecl="${stufe}" shape-rendering="crispEdges" role="img" aria-label="QR">`
    + `<rect width="${total}" height="${total}" fill="${light}"/>`
    + `<path d="${path}" fill="${dark}"/>${mitte}</svg>`;
}

/** Deep-link QR d'un FAHRZEUG (Wortlaut 23.07 — self-service Übernahme/
 *  Rückgabe sur le modèle du Material-QR) : scan → ?fz=<id>. */
export function fzDeepLink(fahrzeugId, base) {
  const origin = base
    || (typeof window !== "undefined" && window.location && window.location.origin)
    || "https://josan-cockpit.de";
  return `${origin.replace(/\/$/, "")}/?fz=${encodeURIComponent(fahrzeugId)}`;
}
