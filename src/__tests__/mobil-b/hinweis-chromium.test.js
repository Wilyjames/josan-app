// ============================================================
//  MOBIL-B (30.11.2026) — LE JEU RÉEL, DANS UN VRAI CHROMIUM À TAILLE DE TÉLÉPHONE (390 × 844, tactile).
//
//  Le banc construit (vite, bundle IIFE) les VRAIS <Hinweis>, HinweisTippHost, DateiAusgabeHost et la porte
//  `dateiAusgeben`, les pose dans une page, et joue :
//   · <Hinweis> : tap → la bulle dit le texte, la carte dessous ne se choisit pas ; second tap → fermé ;
//     focus clavier → ouvert ; Échap → fermé ; tap ailleurs → fermé ;
//   · HinweisTippHost (Wochenplan) : tap sur ⚠ d'une carte → la bulle, la carte ne se choisit pas ; à la
//     SOURIS rien ne change (pas de bulle, la carte se choisit) ;
//   · la porte de sortie : sans partage de fichiers, un PDF s'ouvre dans le lecteur intégré, avec « Sichern » ;
//     avec partage (`canShare`), la fenêtre de partage reçoit le fichier.
//  Sans Chromium dans le conteneur, la partie navigateur le dit et se tait.
//  ROUGE sur ec1f65c688 : les composants n'existent pas (le bundle ne se construit pas).
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { existsSync, mkdtempSync, readFileSync, writeFileSync, rmSync } from "node:fs";
import path from "node:path";
import process from "node:process";

const ROOT = process.cwd();
const PFAD = [process.env.CHROME_PATH, "/opt/pw-browsers/chromium_headless_shell-1248/chrome-headless-shell-linux64/chrome-headless-shell"].find((p) => p && existsSync(p));
const IPHONE = "Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1";
let browser = null, page = null, grund = "", tmp = null, js = "", bauFehler = "";
const seitenFehler = [];

beforeAll(async () => {
  try {
    tmp = mkdtempSync(path.join(ROOT, "node_modules", ".mobilb-hinweis-"));
    const entry = path.join(tmp, "entry.jsx");
    const q = (p) => JSON.stringify(path.join(ROOT, p));
    writeFileSync(entry, `
      import { createRoot } from "react-dom/client";
      import Hinweis from ${q("src/components/Hinweis.jsx")};
      import HinweisTippHost from ${q("src/components/HinweisTippHost.jsx")};
      import DateiAusgabeHost from ${q("src/components/DateiAusgabeHost.jsx")};
      import { dateiAusgeben } from ${q("src/lib/dateiAusgabe.js")};
      window.__aus = dateiAusgeben; window.__karte = 0; window.__fokus = 0; window.__pill = 0;
      function Seite() {
        return (<div style={{ padding: 40 }}>
          <div id="karte" className="wm-card" role="button" tabIndex={0} onClick={() => { window.__karte++; }} onFocus={() => { window.__fokus++; }} style={{ padding: 20, border: "1px solid #999" }}>
            Kasten
            <Hinweis className="kf-chip rot" text="letzter Stand älter als 7 Tage"><span id="chip">⏰ überfällig</span></Hinweis>
            <span id="warn" className="wm-warn" title="Hinweis: Zertifikat / Arbeitszeit prüfen" style={{ padding: 10 }}>⚠</span>
          </div>
          <button id="pill" type="button" className="conf-pill wchip amber" title="zum Knopf" onClick={() => { window.__pill++; }}>📨 Plan noch nicht gesendet</button>
          <p id="ailleurs" style={{ marginTop: 200, height: 60 }}>ailleurs</p>
          <DateiAusgabeHost /><HinweisTippHost />
        </div>);
      }
      createRoot(document.getElementById("host")).render(<Seite />);
    `);
    // pdf.js se charge à la demande dans l'app (un import dynamique) : le banc remplace la seule porte
    // pdf.js (`lib/dokument/geraet.js`) par une feuille peinte d'avance — il juge l'hôte et le lecteur, pas pdf.js.
    const stub = path.join(tmp, "geraet-banc.js");
    writeFileSync(stub, `
      const PNG = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==";
      export async function pdfAnsehen(datei) { window.__gesehen = (window.__gesehen || []).concat([datei && datei.name]); return { anzahl: 1, seiten: [{ nr: 1, bild: PNG, breite: 200, hoehe: 200, pdfBreite: 200, pdfHoehe: 200 }], datei }; }
      export async function pdfLeserOeffnen() { return { anzahl: 1, async malen() { return null; }, async schliessen() {} }; }
      export function leserMalBreite(w) { return Math.max(1, Math.round(Number(w) || 1)); }
    `);
    const { build } = await import("vite");
    const react = (await import("@vitejs/plugin-react")).default;
    const vorher = process.env.NODE_ENV; process.env.NODE_ENV = "production";
    try { await build({ configFile: false, root: tmp, mode: "production", logLevel: "error", plugins: [react()],
      resolve: { alias: [{ find: /^.*\/lib\/dokument\/geraet\.js$/, replacement: stub }] },
      define: { "process.env.NODE_ENV": '"production"' },
      build: { outDir: path.join(tmp, "out"), emptyOutDir: true, minify: false,
        lib: { entry, formats: ["iife"], name: "mobilb", fileName: () => "app.js" } } }); }
    finally { process.env.NODE_ENV = vorher; }
    js = readFileSync(path.join(tmp, "out", "app.js"), "utf8");
  } catch (e) { bauFehler = String((e && e.message) || e).slice(0, 400); return; }
  try {
    const { chromium } = await import("playwright");
    browser = await chromium.launch({ ...(PFAD ? { executablePath: PFAD } : {}), args: ["--headless", "--no-sandbox"] });
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 1, userAgent: IPHONE });
    await ctx.route(/^https?:\/\//, (r) => r.abort());
    page = await ctx.newPage();
    page.on("pageerror", (e) => { seitenFehler.push(String(e.message).slice(0, 200)); });
    await page.setContent(`<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"></head>
      <body><div id="host"></div><script>${js.replace(/<\/script/g, "<\\/script")}</script></body></html>`);
    await page.waitForFunction(() => typeof window.__aus === "function");
  } catch (e) { grund = String((e && e.message) || e).slice(0, 200); }
}, 180000);

afterAll(async () => { if (browser) await browser.close(); if (tmp) rmSync(tmp, { recursive: true, force: true }); });

const blase = () => page.evaluate(() => { const b = document.querySelector('[data-anker="hinweis.blase"]'); if (!b) return null; const r = b.getBoundingClientRect(); return { text: b.textContent, role: b.getAttribute("role"), links: r.left, rechts: r.right }; });
const tippe = async (sel) => { const b = await page.locator(sel).boundingBox(); await page.touchscreen.tap(b.x + b.width / 2, b.y + b.height / 2); await page.waitForTimeout(120); };

describe("MOBIL-B · au doigt, dans un vrai Chromium", () => {
  it("le bundle des vrais composants se construit", () => { expect(bauFehler.replace(new RegExp(String.fromCharCode(27) + "\\[[0-9;]*m", "g"), "")).toBe(""); });

  it("<Hinweis> : tap ouvre (la carte ne se choisit pas), second tap ferme, tap ailleurs ferme", async () => {
    if (!page) { console.warn("banc sauté (pas de Chromium) : " + grund); return; }
    await page.evaluate(() => { window.__karte = 0; });
    await tippe("#chip");
    const b = await blase();
    expect(b && b.text).toBe("letzter Stand älter als 7 Tage");
    expect(b.role).toBe("tooltip");
    expect(b.links).toBeGreaterThanOrEqual(8); expect(b.rechts).toBeLessThanOrEqual(382);
    expect(await page.evaluate(() => window.__karte), "le tap est pour l'information").toBe(0);
    expect(await page.locator('[data-hinweis][aria-expanded="true"]').count()).toBe(1);
    await tippe("#chip");
    expect(await blase()).toBeNull();
    await tippe("#chip");
    expect(await blase()).not.toBeNull();
    await tippe("#ailleurs");
    expect(await blase()).toBeNull();
    expect(seitenFehler).toEqual([]);
  }, 30000);

  it("<Hinweis> au clavier : le focus ouvre, Échap ferme", async () => {
    if (!page) return;
    await page.focus("[data-hinweis]");
    await page.waitForTimeout(80);
    expect((await blase()) && (await blase()).text).toBe("letzter Stand älter als 7 Tage");
    await page.keyboard.press("Escape");
    await page.waitForTimeout(80);
    expect(await blase()).toBeNull();
    await page.evaluate(() => document.activeElement && document.activeElement.blur());
  }, 30000);

  it("Wochenplan (HinweisTippHost) : tap sur ⚠ → la bulle, la carte ne se choisit pas ; à la souris, rien ne change", async () => {
    if (!page) return;
    await page.evaluate(() => { window.__karte = 0; window.__fokus = 0; if (document.activeElement) document.activeElement.blur(); });
    await tippe("#warn");
    expect((await blase()) && (await blase()).text).toBe("Hinweis: Zertifikat / Arbeitszeit prüfen");
    expect(await page.evaluate(() => window.__karte)).toBe(0);
    // MOBIL-B-FIX : la vraie carte se CHOISIT aussi au focus (onFocus → setGewaehlt) ; le tap ne la choisit pas davantage par là
    expect(await page.evaluate(() => window.__fokus), "le tap sur ⚠ ne passe pas par onFocus de la carte").toBe(0);
    await tippe("#ailleurs");
    // MOBIL-B-FIX : un BOUTON qui porte `.conf-pill[title]` (PlanNichtGesendetHinweis) garde son geste au doigt
    await tippe("#pill");
    expect(await page.evaluate(() => window.__pill), "le bouton .conf-pill répond au tap").toBe(1);
    expect(await blase()).toBeNull();
    await tippe("#ailleurs");
    expect(await blase()).toBeNull();
    await page.mouse.click(...(await page.locator("#warn").boundingBox().then((b) => [b.x + b.width / 2, b.y + b.height / 2])));
    await page.waitForTimeout(100);
    expect(await blase(), "à la souris : le title au survol, comme hier").toBeNull();
    expect(await page.evaluate(() => window.__karte), "à la souris : la carte se choisit, comme hier").toBe(1);
    expect(await page.evaluate(() => window.__fokus), "à la souris : le focus choisit la carte, comme hier").toBe(1);
  }, 30000);

  it("la porte : sans partage de fichiers, un PDF s'ouvre dans le lecteur intégré, avec « Sichern / Teilen »", async () => {
    if (!page) return;
    const r = await page.evaluate(async () => {
      const pdf = "%PDF-1.4\n1 0 obj<</Type/Catalog/Pages 2 0 R>>endobj 2 0 obj<</Type/Pages/Kids[3 0 R]/Count 1>>endobj 3 0 obj<</Type/Page/Parent 2 0 R/MediaBox[0 0 200 200]>>endobj\ntrailer<</Root 1 0 R>>\n%%EOF";
      return window.__aus({ bytes: new TextEncoder().encode(pdf), type: "application/pdf", name: "Banc.pdf" });
    });
    expect(r).toBe("gelesen");
    await page.locator('[data-anker="dokument.leser"]').waitFor({ timeout: 5000 });
    await page.waitForFunction(() => (window.__gesehen || []).includes("Banc.pdf"), null, { timeout: 5000 });
    await page.locator('[data-anker="dokument.leser"][data-seiten="1"]').waitFor({ timeout: 5000 });
    expect(await page.locator('[data-anker="datei-ausgabe.sichern"]').count()).toBe(1);
    expect(await page.locator('[data-anker="dokument.leser"]').getAttribute("aria-label")).toBeTruthy();
    await page.locator('[data-anker="dokument.leser-schliessen"]').click();
    expect(await page.locator('[data-anker="dokument.leser"]').count()).toBe(0);
  }, 30000);

  it("la porte : avec partage de fichiers, la fenêtre de partage reçoit le PDF sous son nom", async () => {
    if (!page) return;
    const r = await page.evaluate(async () => {
      window.__geteilt = [];
      navigator.canShare = (d) => !!(d && d.files && d.files.length);
      navigator.share = async (d) => { window.__geteilt.push(d.files.map((f) => [f.name, f.type, f.size])); };
      return window.__aus({ bytes: new Uint8Array([37, 80, 68, 70]), type: "application/pdf", name: "Dossier.pdf" });
    });
    expect(r).toBe("geteilt");
    expect(await page.evaluate(() => window.__geteilt)).toEqual([[["Dossier.pdf", "application/pdf", 4]]]);
    expect(await page.locator('[data-anker="dokument.leser"]').count()).toBe(0);
  }, 30000);
});
