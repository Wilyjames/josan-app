// ============================================================
//  K3-MATERIAL · 11-M5 — le scanner de l'app fonctionne SANS BarcodeDetector
//  (iOS-Safari) : jsQR en repli, chargé à la demande. ROUGE sur ad11ace5f
//  (pas de lecteur, et le bouton exigeait `"BarcodeDetector" in window`).
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import QRCode from "qrcode";
import jsQR from "jsqr";
import { qrLeserArt, dekodiereBild, qrLeserErstellen } from "../qrLeser.js";
import { matDeepLink } from "../../../lib/qr.js";
import { kameraGrund } from "../kamera.js";

const SCAN = readFileSync(new URL("../components/MaterialScan.jsx", import.meta.url), "utf8");

/** Le QR en pixels RGBA, 6 px par module, 4 modules de marge blanche. */
function bild(text, skala = 6, rand = 4) {
  const q = QRCode.create(text, { errorCorrectionLevel: "M" });
  const n = q.modules.size, b = (n + 2 * rand) * skala;
  const px = new Uint8ClampedArray(b * b * 4).fill(255);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    if (!q.modules.get(y, x)) continue;
    for (let dy = 0; dy < skala; dy++) for (let dx = 0; dx < skala; dx++) {
      const i = (((y + rand) * skala + dy) * b + (x + rand) * skala + dx) * 4;
      px[i] = px[i + 1] = px[i + 2] = 0;
    }
  }
  return { data: px, width: b, height: b };
}

const URL_ = matDeepLink("A-42", "https://beispiel.invalid");

describe("11-M5 · QR-Scan ohne BarcodeDetector", () => {
  it("der Lesertyp: nativ mit BarcodeDetector, sonst js", () => {
    expect(qrLeserArt({ BarcodeDetector: class {} })).toBe("nativ");
    expect(qrLeserArt({})).toBe("js");
  });

  it("jsQR liest das Bild eines App-QR", () => {
    expect(dekodiereBild(jsQR, bild(URL_))).toBe(URL_);
    expect(dekodiereBild(jsQR, { data: new Uint8ClampedArray(400).fill(255), width: 10, height: 10 })).toBe(null);
  });

  it("ohne BarcodeDetector: der Leser zeichnet das Video und liest den Code", async () => {
    const roh = bild(URL_);
    let geladen = 0;
    const win = { document: { createElement: () => ({ getContext: () => ({
      drawImage: () => {}, getImageData: () => roh }) }) } };
    const leser = await qrLeserErstellen(win, { laden: async () => { geladen++; return { default: jsQR }; } });
    expect(leser.art).toBe("js");
    expect(geladen).toBe(1);
    expect(await leser.lesen({ videoWidth: roh.width, videoHeight: roh.height })).toBe(URL_);
    expect(await leser.lesen({ videoWidth: 0, videoHeight: 0 })).toBe(null);
  });

  it("mit BarcodeDetector: nativ, jsQR wird nicht geladen", async () => {
    class BarcodeDetector { async detect() { return [{ rawValue: "M-AB12CD" }]; } }
    const leser = await qrLeserErstellen({ BarcodeDetector }, { laden: () => { throw new Error("nicht laden"); } });
    expect(leser.art).toBe("nativ");
    expect(await leser.lesen({})).toBe("M-AB12CD");
  });

  it("MaterialScan: Kamera-Knopf hängt nicht mehr an BarcodeDetector, Lesen über qrLeserErstellen", () => {
    expect(SCAN).not.toMatch(/"BarcodeDetector" in window/);
    expect(SCAN).not.toMatch(/new window\.BarcodeDetector/);
    expect(SCAN).toMatch(/import \{ qrLeserErstellen \} from "\.\.\/qrLeser\.js";/);
    expect(SCAN).toMatch(/detector = await qrLeserErstellen\(window\)/);
    expect(SCAN).toMatch(/const wert = await detector\.lesen\(videoRef\.current\);/);
  });

  it("jsQR lädt nicht (Chunk-404, offline): kein „Kamera verweigert“, sondern der allgemeine Rückfall", async () => {
    const fehler = new TypeError("Failed to fetch dynamically imported module");
    const win = { document: { createElement: () => ({ getContext: () => ({}) }) } };
    await expect(qrLeserErstellen(win, { laden: () => Promise.reject(fehler) })).rejects.toBe(fehler);
    // Selbst wenn er als Zugriffsfehler gewertet würde: kein Ablehnungsgrund.
    for (const pf of [null, "ios", "android"]) expect(kameraGrund(fehler, pf)).toBe(null);
    // Und im Schirm: `zugriff = false` fällt NACH getUserMedia und VOR qrLeserErstellen.
    const gum = SCAN.indexOf("navigator.mediaDevices.getUserMedia");
    const zu = SCAN.indexOf("zugriff = false;", gum);
    const leser = SCAN.indexOf("detector = await qrLeserErstellen(window)", gum);
    expect(gum).toBeGreaterThan(0);
    expect(zu).toBeGreaterThan(gum);
    expect(leser).toBeGreaterThan(zu);
    expect(SCAN).toMatch(/const grund = zugriff \? kameraGrund\(e, plattformVon\(\)\) : null;/);
    expect(SCAN).toMatch(/!grund \? tt\("Kamera nicht verfügbar — bitte Code manuell eingeben"\)/);
  });

  it("jsQR nur per dynamischem Import (eigener Chunk)", () => {
    const q = readFileSync(new URL("../qrLeser.js", import.meta.url), "utf8");
    expect(q).toMatch(/import\("jsqr"\)/);
    expect(q).not.toMatch(/^import .*jsqr/m);
  });
});
