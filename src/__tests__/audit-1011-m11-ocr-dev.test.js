// Audit métier 10.11.2026 · tank-fuhrpark m11 — en dev, « importScripts … /ocr/worker.min.js failed to load » :
// le moteur OCR n'était copié qu'au build. Le serveur de dev sert maintenant les mêmes fichiers depuis leur source.
import { describe, it, expect } from "vitest";
import { readFileSync, existsSync } from "node:fs";
import { resolve } from "node:path";

const RACINE = resolve(__dirname, "../..");
const vite = readFileSync(resolve(RACINE, "vite.config.js"), "utf8");

describe("audit 10.11 tank m11 — l'OCR se charge aussi en dev", () => {
  it("le plugin dev est branché, en mode « serve » seulement", async () => {
    expect(existsSync(resolve(RACINE, "scripts/lib/ocr-dev.mjs"))).toBe(true);
    const { ocrDevPlugin } = await import("../../scripts/lib/ocr-dev.mjs");
    expect(ocrDevPlugin().apply).toBe("serve");
    expect(vite).toMatch(/import \{ ocrDevPlugin \} from '\.\/scripts\/lib\/ocr-dev\.mjs'/);
    expect(vite).toMatch(/^PLAN\.plugin = \[\]\.concat\(PLAN\.plugin, maVorrat\(.*\), ocrDevPlugin\(\)\)/m);   // maVorrat prend une liste depuis perf:ma_leicht_1223 (26548733537)
  });
  it("les URL que ocr.js demande trouvent leur fichier source", async () => {
    const { ocrDevQuelle } = await import("../../scripts/lib/ocr-dev.mjs");
    const ocr = readFileSync(resolve(RACINE, "src/modules/kraftstoff/ocr.js"), "utf8");
    expect(ocr).toMatch(/workerPath: "\/ocr\/worker\.min\.js"/);
    expect(ocrDevQuelle("/ocr/worker.min.js", RACINE)).toMatch(/tesseract\.js[\\/]dist[\\/]worker\.min\.js$/);
    expect(ocrDevQuelle("/ocr/../package.json", RACINE)).toBeNull();
    expect(ocrDevQuelle("/autre/worker.min.js", RACINE)).toBeNull();
    expect(ocrDevQuelle("/ocr/inconnu.txt", RACINE)).toBeNull();
  });
});
