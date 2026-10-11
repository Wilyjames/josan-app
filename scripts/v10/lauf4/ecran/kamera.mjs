// ============================================================
//  LAUF 4 · K9 · LA FAUSSE CAMÉRA DU MATERIAL (Wortlaut 540, concept §4.2 point 4).
//
//  Une vidéo de QR fournie au Chromium joue l'Ausgabe et la Rückgabe du
//  Material sans téléphone. Trois leçons de la maison, reprises telles quelles :
//  1. La vidéo est un .y4m fabriqué par `schreibeY4M`
//     (scripts/v10/kampagne/qr-video.mjs) : la matrice du QR est celle de
//     `qrcode`, la même que l'app (src/lib/qr.js).
//  2. Chrome ne lit fiablement le fichier que s'il est SOUS le dossier du
//     profil (mesure du 11.09, schirm.mjs : hors du profil, le service de
//     capture livre en silence sa vidéo de démonstration). La caméra se joue
//     donc dans un contexte PERSISTANT, à dossier connu, où la vidéo est
//     copiée avant le lancement ; l'état de session y est posé par
//     `setStorageState` puis réécrit à la fermeture.
//  3. Chrome sous Windows n'a pas de BarcodeDetector natif : sans lui,
//     MaterialScan.jsx n'offre même pas la caméra. On pose un polyfill de
//     cette API standard, dont jsQR (déjà dans node_modules, celle du banc
//     src/lib/__tests__/qr-lesbarkeit.test.js) fait le décodage réel :
//     l'app lit le QR avec son propre code, comme sur un téléphone.
//  Chrome lit le fichier une seule fois, au démarrage : une autre suite de QR
//  demande un autre lancement.
// ============================================================
import { readFileSync, mkdirSync, copyFileSync } from "node:fs";
import { join } from "node:path";
import { schreibeY4M } from "../../kampagne/qr-video.mjs";
import { RACINE } from "../geste-schema.mjs";

/** Les trois drapeaux de Chrome pour une caméra factice (ceux de schirm.mjs). */
export function kameraArgs(y4mImProfil) {
  return [
    "--use-fake-device-for-media-stream",
    "--use-fake-ui-for-media-stream",
    `--use-file-for-fake-video-capture=${y4mImProfil}`,
  ];
}

let JSQR = null;
/** Le polyfill de BarcodeDetector, décodé par jsQR (même texte que kameraQuelle de schirm.mjs). */
export function barcodeQuelle(jsqr = null) {
  if (jsqr == null && JSQR == null) JSQR = readFileSync(join(RACINE, "node_modules", "jsqr", "dist", "jsQR.js"), "utf8");
  const code = jsqr == null ? JSQR : jsqr;
  return `(() => {
  const module = undefined, exports = undefined, define = undefined;
  ${code}
  const jsQrFn = self.jsQR;
  let toile = null, plume = null;
  class BarcodeDetector {
    constructor(opts) { this.formats = (opts && opts.formats) || ["qr_code"]; }
    static async getSupportedFormats() { return ["qr_code"]; }
    async detect(source) {
      try {
        const l = source.videoWidth || source.naturalWidth || source.width || 0;
        const h = source.videoHeight || source.naturalHeight || source.height || 0;
        if (!l || !h || !jsQrFn) return [];
        if (!toile) { toile = document.createElement("canvas"); plume = toile.getContext("2d", { willReadFrequently: true }); }
        if (toile.width !== l) toile.width = l;
        if (toile.height !== h) toile.height = h;
        plume.drawImage(source, 0, 0, l, h);
        const image = plume.getImageData(0, 0, l, h);
        const res = jsQrFn(image.data, l, h);
        return (res && res.data) ? [{ rawValue: res.data, format: "qr_code" }] : [];
      } catch (e) { return []; }
    }
  }
  window.BarcodeDetector = BarcodeDetector;
})();`;
}

/**
 * Les folies d'un geste : `eingabe.kamera` = { qr: "<texte>" } ou
 * { folien: [{ text, sekunden }] }. Rend la liste, ou null s'il n'y a pas de caméra.
 */
export function kameraFolien(geste) {
  const k = geste && geste.eingabe && geste.eingabe.kamera;
  if (!k) return null;
  if (Array.isArray(k.folien) && k.folien.length) return k.folien.map((f) => ({ text: String(f.text ?? ""), sekunden: Number(f.sekunden) || 6 }));
  if (typeof k.qr === "string" && k.qr) return [{ text: "", sekunden: 2 }, { text: k.qr, sekunden: 8 }];
  throw new Error("eingabe.kamera sans qr ni folien");
}

/**
 * Prépare le dossier de profil de la caméra et y écrit la vidéo. Rend
 * { profilDir, y4m, args }. Le dossier vit sous la racine donnée (hors du dépôt).
 */
export function kameraVorbereiten({ wurzel, konto, folien, schreiben = schreibeY4M, kopieren = copyFileSync, mkdir = mkdirSync }) {
  const profilDir = join(wurzel, `kamera-${konto}`);
  mkdir(profilDir, { recursive: true });
  const roh = join(wurzel, `kamera-${konto}.y4m`);
  schreiben(roh, folien);
  const y4m = join(profilDir, "josan-lauf4-kamera.y4m");
  kopieren(roh, y4m);
  return { profilDir, y4m, args: kameraArgs(y4m) };
}
