// ============================================================
//  EXT-22 · 28.10.2026 — SCROLLEN ÜBERALL (Ziel 3.5.4).
//
//  Inhaber (28.10, ~15:00Z) : « ajoute la possibilité de scroller dans tous
//  les nouveaux écrans ajoutés… même dans le Stammdaten il y a plusieurs
//  autres écrans » — capture : ALLE RECHTE, la liste des groupes sort de
//  l image, pas de défilement.
//
//  LA MESURE (scripts/ext22/scroll-sonde.mjs et ce banc, Playwright contre
//  `vite`, ?dev=dispo, Administrator, réseau Supabase coupé) : aucune boîte
//  ne coupait son contenu ; c est la MOLETTE qui restait prise. Le bloc
//  commun des listes bornées (--h-lange-liste, styles.js) portait
//  overscroll-behavior:contain :
//   · une liste bornée arrivée à son bout ne rendait rien à la page — sur
//     les Stammdaten, la molette restait sur la liste des Funktionen
//     (1280 : 14 400 px sur 17 422), tout ce qui suit était hors d atteinte ;
//   · une liste qui ne déborde même pas (Anträge, Speicher) avalait la
//     molette entière : la page ne bougeait plus du tout sous le pointeur.
//  Correctif : contain -> auto dans ce bloc (la règle commune), et pour la
//  matrice des salaires de la tablette (styles/tablet.js) — comme Wortlaut
//  507 l avait fait pour 442.
//
//  Deux parties : ① le squelette avec la VRAIE feuille (rapide, toujours) ;
//  ② l écran réel des Stammdaten servi par vite, aux quatre fenêtres :
//  chaque section (dont ALLE RECHTE) doit passer entièrement sous les yeux
//  par la seule molette, pointeur immobile, et la page atteindre son bout.
//  Sans Chromium dans le conteneur, le banc le dit et se tait.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { existsSync } from "node:fs";
import process from "node:process";
import { css } from "../styles.js";

const PFAD = [process.env.CHROME_PATH, "/opt/pw-browsers/chromium"].find((p) => p && existsSync(p));
let browser = null;
let grund = "";
const ohne = () => { if (!browser) { console.warn("[ext22] kein Chromium — Bank übersprungen: " + grund); return true; } return false; };

beforeAll(async () => {
  try {
    const { chromium } = await import("playwright");
    browser = await chromium.launch({ ...(PFAD ? { executablePath: PFAD } : {}), args: ["--headless", "--no-sandbox"] });
  } catch (e) { grund = String((e && e.message) || e).split("\n")[0]; }
}, 60000);
afterAll(async () => { if (browser) await browser.close(); });

/** Fait tourner la molette, pointeur immobile en (x, y), jusqu au bout de la
 *  page ou jusqu à ce que plus rien ne bouge (ni la page, ni une boîte).
 *  Rend la position atteinte, le bout, et pour chaque [data-anker] suivi
 *  si son bas est passé dans la fenêtre. */
async function molette(page, x, y, anker = []) {
  await page.mouse.move(x, y);
  const lage = (anker) => {
    let st = String(scrollY);
    for (const e of document.querySelectorAll("*")) if (e.scrollTop) st += "," + e.scrollTop;
    const gesehen = {};
    for (const a of anker) { const e = document.querySelector(`[data-anker="${a}"]`); if (e) gesehen[a] = e.getBoundingClientRect().bottom <= innerHeight + 1; }
    return { st, y: scrollY, ende: document.scrollingElement.scrollHeight - innerHeight, gesehen };
  };
  let vor = "", still = 0, l = null;
  const erreicht = Object.fromEntries(anker.map((a) => [a, false]));
  for (let i = 0; i < 400; i++) {
    await page.mouse.wheel(0, 500);
    await page.waitForTimeout(30);
    l = await page.evaluate(lage, anker);
    for (const [a, v] of Object.entries(l.gesehen)) if (v) erreicht[a] = true;
    if (l.y >= l.ende - 1) break;
    if (l.st === vor) { if (++still >= 15) break; } else still = 0;
    vor = l.st;
  }
  return { y: l.y, ende: l.ende, erreicht };
}

describe("EXT-22 ① — eine begrenzte Liste gibt das Mausrad an die Seite weiter (Skelett, echte Feuille)", () => {
  const zeilen = (n, cls) => Array.from({ length: n }, (_, i) => `<div class="${cls}">Zeile ${i + 1}</div>`).join("");
  const SEITE = `<div class="content" style="padding:0">
    <div style="height:900px">oben</div>
    <section class="sec"><div class="sec-b">${zeilen(3, "drow")}</div></section>
    <section class="sec"><div class="sec-b"><div class="fnl-liste">${zeilen(120, "fnl-z")}</div></div></section>
    <div style="height:1400px">unten</div><p id="ende" data-anker="ende">Ende</p></div>`;
  for (const [W, H] of [[1280, 800], [390, 844]]) {
    it(`${W} × ${H} : der Pointer über den Listen, die Seite erreicht ihr Ende`, async () => {
      if (ohne()) return;
      const ctx = await browser.newContext({ viewport: { width: W, height: H } });
      const page = await ctx.newPage();
      await page.setContent(`<!doctype html><html data-theme="light"><head><meta name="viewport" content="width=device-width,initial-scale=1"><style>${css}</style></head><body>${SEITE}</body></html>`);
      // la liste bornée existe bien (sinon le banc ne prouverait rien)
      const b = await page.evaluate(() => { const l = document.querySelector(".fnl-liste"); return { sh: l.scrollHeight, ch: l.clientHeight }; });
      expect(b.sh, "Skelett: die Funktionsliste ist begrenzt").toBeGreaterThan(b.ch + 50);
      const r = await molette(page, Math.round(W / 2), Math.round(H * 0.6), ["ende"]);
      await ctx.close();
      expect(r.y, `Seite blieb bei ${r.y} von ${r.ende} px stehen`).toBeGreaterThanOrEqual(r.ende - 1);
      expect(r.erreicht.ende).toBe(true);
    }, 120000);
  }
  it("die gemeinsame Regel (--h-lange-liste) hält das Rad nicht fest", () => {
    const i = css.indexOf("max-height:var(--h-lange-liste);overflow-y:auto;");
    expect(i).toBeGreaterThan(0);
    expect(css.slice(i, css.indexOf("}", i))).not.toMatch(/overscroll-behavior:contain/);
  });
});

// ---- ② l écran réel, servi par vite ------------------------------------
let server = null;
let base = "";
describe("EXT-22 ② — Stammdaten (mit ALLE RECHTE): jede Sektion per Mausrad bis zum Ende erreichbar", () => {
  beforeAll(async () => {
    if (!browser) return;
    const { createServer } = await import("vite");
    server = await createServer({ server: { port: 0, strictPort: false, hmr: false }, logLevel: "error", clearScreen: false });
    await server.listen();
    const a = server.httpServer.address();
    base = `http://localhost:${a.port}`;
  }, 120000);
  afterAll(async () => { if (server) await server.close(); });

  for (const [W, H] of [[1280, 800], [1920, 1080], [768, 1024], [390, 844]]) {
    it(`${W} × ${H}`, async () => {
      if (ohne()) return;
      const ctx = await browser.newContext({ viewport: { width: W, height: H } });
      await ctx.route(/supabase\.(co|in)|workers\.dev|josan-cockpit\.de/, (r) => r.abort());
      const page = await ctx.newPage();
      await page.goto(`${base}/?dev=dispo`, { waitUntil: "domcontentloaded", timeout: 180000 });
      await page.getByText("Administrator", { exact: true }).click({ timeout: 180000 });
      await page.waitForSelector('[data-anker="menue-eintrag-stamm"]', { state: "attached", timeout: 120000 });
      await page.evaluate(() => document.querySelector('[data-anker="menue-eintrag-stamm"]').click());
      await page.waitForSelector('[data-anker="rechte.matrix"]', { timeout: 120000 });
      await page.waitForTimeout(2500);
      await page.evaluate(() => scrollTo(0, 0));
      const sektionen = await page.evaluate(() => [...document.querySelectorAll("section.sec[data-anker]")].map((e) => e.getAttribute("data-anker")));
      expect(sektionen, "ALLE RECHTE steht auf den Stammdaten").toContain("stammdaten.alle_rechte");
      const r = await molette(page, Math.round(W > 1000 ? W * 0.6 : W / 2), Math.round(H * 0.6), sektionen);
      await ctx.close();
      const verloren = Object.entries(r.erreicht).filter(([, v]) => !v).map(([a]) => a);
      expect(verloren, `nie bis zum Ende sichtbar (Seite bei ${r.y} von ${r.ende} px)`).toEqual([]);
      expect(r.y, `Seite blieb bei ${r.y} von ${r.ende} px stehen`).toBeGreaterThanOrEqual(r.ende - 1);
    }, 300000);
  }
});
