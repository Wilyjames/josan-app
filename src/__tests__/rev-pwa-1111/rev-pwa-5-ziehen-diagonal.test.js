// ============================================================
//  11.11.2026 · REV-PWA 5 — le geste « tirer pour actualiser » (non posé
//  depuis le 08.11, mais livré par le module) prenait un glissé surtout
//  HORIZONTAL (carte, onglets : 100 px vers le bas, 220 px de côté) pour un
//  tirage et rechargeait la page. Chromium réel, vrai toucher.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { chromium } from "playwright";
import fs from "node:fs";

const quelle = (f) => fs.readFileSync(new URL("../../modules/pwa/" + f, import.meta.url), "utf8").replace(/^import [^\n]*\n/gm, "").replace(/export /g, "");
const HTML = '<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"></head><body style="margin:0"><p id="z">Plan</p></body></html>';
let browser;
beforeAll(async () => { browser = await chromium.launch(); }, 60000);
afterAll(async () => { if (browser) await browser.close(); });

async function geste(von, nach) {
  const page = await browser.newPage({ viewport: { width: 360, height: 700 }, hasTouch: true, isMobile: true });
  await page.route("http://pwa.test/", (r) => r.fulfill({ contentType: "text/html", body: HTML }));
  await page.goto("http://pwa.test/");
  const src = quelle("neue-version.js") + ";" + quelle("ziehenZumAktualisieren.js") +
    ";Object.defineProperty(navigator,'standalone',{value:true});window.__n=0;ziehenZumAktualisierenInstallieren({ neuladen(){ window.__n++; } });";
  const n = await page.evaluate(([s, a, b]) => {
    new Function(s)();
    const z = document.getElementById("z");
    const t = ([x, y]) => new Touch({ identifier: 1, target: z, clientX: x, clientY: y });
    window.dispatchEvent(new TouchEvent("touchstart", { touches: [t(a)] }));
    window.dispatchEvent(new TouchEvent("touchmove", { touches: [t(b)] }));
    window.dispatchEvent(new TouchEvent("touchend", { touches: [] }));
    return window.__n;
  }, [src, von, nach]);
  await page.close();
  return n;
}

describe("REV-PWA 5 · seul un tirage vers le bas recharge", () => {
  it("glissé en diagonale surtout horizontal (dx 220, dy 100) : aucun rechargement", async () => {
    expect(await geste([60, 40], [280, 140])).toBe(0);
  });
  it("témoin : tirage droit vers le bas (dy 120) : un rechargement", async () => {
    expect(await geste([150, 40], [160, 160])).toBe(1);
  });
});
