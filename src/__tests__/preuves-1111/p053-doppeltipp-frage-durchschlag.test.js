// ROUGE VOULU : au téléphone, un double tap sur le bouton rouge d'une question (ex. « Abzug bestätigen ») — le 1er tap
// répond et ferme la boîte, le 2e traverse et tombe sur le bouton « Lage » de la barre du bas : l'utilisateur quitte
// l'écran (Lohn › Abzüge) sans voir le toast — à verdir par la correction dans src/components/Bestaetigen.jsx
// (ou FrageHost.jsx).
//
// PARCOURS 053 (Lohnbuchhaltung × Kraftstoff), 11.11.2026, mesuré au navigateur (390 × 844, monde de banc local) :
// le bouton « Abzug bestätigen » de la boîte occupe x 30..360, y 775..820 ; elementsFromPoint au même point, sous la
// boîte : BUTTON[data-view=lage] de NAV.mobbar. Après le double tap : vue « Lage », toast « ✓ Abgezogen » perdu.
//
// Le banc monte le VRAI FrageHost (bundle vite de src/components/FrageHost.jsx + src/lib/frage.js), la VRAIE feuille
// (`css` de src/styles.js) et, dessous, un bouton à la place exacte du bouton OK (comme la mobbar). Il pose la
// question, double-tape le bouton rouge, et compte les clics reçus par le bouton du dessous : il doit en recevoir 0.
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { existsSync, mkdtempSync, readFileSync, writeFileSync, rmSync } from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import process from "node:process";
import { css } from "../../styles.js";
import { buendeln } from "../mod-gemeinsam-1111/_chromium.js";

const ROOT = process.cwd();
const PFAD = [process.env.CHROME_PATH, "/opt/pw-browsers/chromium_headless_shell-1248/chrome-headless-shell-linux64/chrome-headless-shell"].find((p) => p && existsSync(p));   // M2 12.11 : CHROME_PATH d abord, sinon le headless-shell ; plus jamais le chrome complet (qui appelle Google)
let browser = null; let page = null; let grund = ""; let tmp = null; let js = ""; let bauFehler = ""; const seitenFehler = [];

beforeAll(async () => {
  try {
    tmp = mkdtempSync(path.join(ROOT, "node_modules", ".p053-frage-"));   // sous la racine : react / react-dom se résolvent
    const entry = path.join(tmp, "entry.jsx");
    writeFileSync(entry, `
      import { createRoot } from "react-dom/client";
      import FrageHost from ${JSON.stringify(path.join(ROOT, "src/components/FrageHost.jsx"))};
      import { frage } from ${JSON.stringify(path.join(ROOT, "src/lib/frage.js"))};
      window.__frage = frage;
      createRoot(document.getElementById("host")).render(<FrageHost />);
    `);
    // D3 19.12 (C) : vite 8 lib iife (rolldown 1.1.5) laissait des import() à part → « IIFE not supported for code-splitting builds »
    // (rouge déjà avant A61). Assemblage du banc commun (_chromium.js buendeln : rolldown + einSkript, un seul morceau, même JSX
    // react-jsx de production) ; son échec reste un échec d'assemblage (bauFehler), jamais un vert.
    const vorher = process.env.NODE_ENV; process.env.NODE_ENV = "production";   // sinon JSX en runtime de dev
    try { js = await buendeln(readFileSync(entry, "utf8")); } finally { process.env.NODE_ENV = vorher; }
    if (js.startsWith("window.__buendelFehler")) throw new Error(js.slice(0, 300));
  } catch (e) { bauFehler = String((e && e.message) || e).slice(0, 300); return; }
  try {
    const { chromium } = await import("playwright");
    browser = await chromium.launch({ ...(PFAD ? { executablePath: PFAD } : {}), args: ["--headless", "--no-sandbox"] });
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 1 });
    await ctx.route(/^https?:\/\//, (r) => r.abort());
    page = await ctx.newPage();
    page.on("pageerror", (e) => { seitenFehler.push(String(e.message).slice(0, 200)); });
    // 25.12 (LOTS-RESTES) : en UN morceau le script pèse 89 Mo (l'app, elle, garde ses morceaux) ; setContent l'envoyait par le fil de Playwright, qui coupe. La page le lit sur le disque.
    writeFileSync(path.join(tmp, "banc.js"), js); writeFileSync(path.join(tmp, "banc.html"), `<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"><style>${css}</style></head>
      <body><div id="host"></div>
      <button id="dessous" style="position:fixed;left:0;right:0;bottom:0;height:90px;width:100%;z-index:1">Lage</button>
      <script>window.__dessous=0;document.getElementById("dessous").addEventListener("click",()=>{window.__dessous++;});</script>
      <script src="banc.js"></script></body></html>`);
    await page.goto(pathToFileURL(path.join(tmp, "banc.html")).href);
    await page.waitForFunction(() => typeof window.__frage === "function");
  } catch (e) { grund = String((e && e.message) || e).slice(0, 200); }
}, 120000);

afterAll(async () => { if (browser) await browser.close(); if (tmp) rmSync(tmp, { recursive: true, force: true }); });

describe("PARCOURS 053 · le double tap sur le bouton rouge ne traverse pas la boîte", () => {
  it("double tap sur « Abzug bestätigen » : la question répond OUI une fois, le bouton du dessous ne reçoit aucun clic", async () => {
    expect(bauFehler, "le bundle du vrai FrageHost doit se construire").toBe("");
    if (!page) { console.warn("banc sauté (pas de Chromium) : " + grund); return; }
    await page.evaluate(() => { window.__antwort = []; window.__frage({ titel: "Abzug vom Lohn bestätigen?",
      text: "P-MA-BANK · 42,30 € · Tankbeleg-Differenz", gefahr: true, okLabel: "Abzug bestätigen" })
      .then((a) => window.__antwort.push(a)); });
    const ok = page.locator("button.btn-prim", { hasText: /^Abzug bestätigen$/ });
    await ok.waitFor({ timeout: 5000 }).catch(() => {});
    expect(seitenFehler, "la page du banc tourne sans erreur").toEqual([]);
    expect(await ok.count(), "la boîte est montée").toBe(1);
    const b = await ok.boundingBox();
    const x = b.x + b.width / 2; const y = b.y + b.height / 2;
    // le bouton du dessous est bien sous le pouce (comme la mobbar mesurée)
    expect(await page.evaluate(([px, py]) => document.elementsFromPoint(px, py).some((e) => e.id === "dessous"), [x, y])).toBe(true);
    await page.touchscreen.tap(x, y);
    await page.waitForTimeout(60);
    await page.touchscreen.tap(x, y);
    await page.waitForTimeout(400);
    expect(await page.evaluate(() => window.__antwort), "la question a répondu oui, une seule fois").toEqual([true]);
    expect(await page.evaluate(() => window.__dessous), "le 2e tap a traversé la boîte et touché la barre du bas").toBe(0);
  }, 30000);
});
