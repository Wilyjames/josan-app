// ------------------------------------------------------------
//  M10-B5 (04.12.2026) · circuit navigation — LE GESTE RETOUR MORT.
//
//  useRueckTaste (maB3/rueckTaste.js) pose UNE entrée d'historique quand une
//  feuille s'ouvre ; le Retour la consomme et ferme la feuille. Mais une feuille
//  fermée AUTREMENT que par sa propre croix — clic à côté de la cloche, Échap,
//  clic sur un avis (NotificationBell l.116/118/148/179), une action de la
//  feuille (MaterialMa : onArt, onScan, onJump → setBlatt(null)) — laissait son
//  entrée derrière elle. Chaque ouverture/fermeture ajoutait un Retour qui ne
//  fait RIEN (même adresse, plus personne n'écoute). Et deux feuilles empilées
//  partageaient la même marque : fermer celle du dessus par sa croix fermait
//  aussi celle du dessous. Ses deux cousins (DokumentLeser, teamZurueckGeste)
//  portent déjà une marque unique et retirent leur entrée au démontage.
//
//  Preuve : vrai React, vrai historique de Chromium. Données inventées.
// ------------------------------------------------------------
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import http from "node:http";
import { fileURLToPath } from "node:url";

const ICI = path.dirname(fileURLToPath(import.meta.url));
let server, browser, basis;

beforeAll(async () => {
  const out = fs.mkdtempSync(path.join(os.tmpdir(), "b5-rueck-"));
  const HTML = `.b5-rueck-${process.pid}-${path.basename(out)}.html`;
  const html = path.join(ICI, HTML);
  try {
    fs.writeFileSync(html, '<!doctype html><html><head><meta charset="utf-8"></head><body><div id="root"></div><script type="module" src="./b5-rueck-buehne.jsx"></script></body></html>');
    const { build } = await import("vite");
    const react = (await import("@vitejs/plugin-react")).default;
    await build({ configFile: false, root: ICI, base: "./", logLevel: "error", plugins: [react()],
      build: { outDir: out, emptyOutDir: true, chunkSizeWarningLimit: 1e9, rollupOptions: { input: html } } });
  } finally { try { fs.rmSync(html); } catch { /* déjà parti */ } }
  server = http.createServer((q, r) => {
    let f = path.join(out, decodeURIComponent(new URL(q.url, "http://x").pathname));
    if (!f.startsWith(out) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) f = path.join(out, HTML);
    r.writeHead(200, { "content-type": f.endsWith(".js") ? "text/javascript" : f.endsWith(".css") ? "text/css" : "text/html" });
    r.end(fs.readFileSync(f));
  });
  await new Promise((r) => server.listen(0, "127.0.0.1", r));
  basis = `http://127.0.0.1:${server.address().port}/`;
  const { chromium } = await import("playwright");
  browser = await chromium.launch();
}, 240000);
afterAll(async () => { if (browser) await browser.close(); if (server) server.close(); });

async function seite(s) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 800 } });
  await ctx.route("**/*", (r) => (r.request().url().startsWith(basis) ? r.continue() : r.abort()));
  const p = await ctx.newPage();
  const fehler = [];
  p.on("pageerror", (e) => fehler.push(String(e)));
  await p.goto(basis + "?s=" + s);
  await p.waitForFunction(() => window.__bereit === true);
  return { p, fehler };
}
const zustand = (p) => p.evaluate(() => history.state);
const zurueck = async (p) => { await p.evaluate(() => history.back()); await p.waitForTimeout(150); };
const da = (p, sel) => p.$(sel).then(Boolean);

describe("M10-B5 · useRueckTaste : une entrée par feuille, retirée quelle que soit la fermeture", () => {
  it("① témoin : ouvrir, fermer par la croix, puis Retour quitte l'écran (vers « start »)", async () => {
    const { p, fehler } = await seite("glocke");
    await p.click("#g-auf"); await p.click("#g-x"); await p.waitForTimeout(150);
    expect(await da(p, "#g-panel")).toBe(false);
    await zurueck(p);
    expect((await zustand(p)).ecran).toBe("start");
    expect(fehler).toEqual([]);
    await p.context().close();
  }, 60000);

  it("② la cloche fermée trois fois par un clic à côté : UN Retour quitte l'écran", async () => {
    const { p, fehler } = await seite("glocke");
    for (let i = 0; i < 3; i++) { await p.click("#g-auf"); await p.click("#g-draussen"); await p.waitForTimeout(80); }
    expect(await da(p, "#g-panel")).toBe(false);
    expect((await zustand(p)).maB3Vue, "aucune entrée de feuille ne doit rester au sommet").toBeUndefined();
    await zurueck(p);
    expect((await zustand(p)).ecran, "le Retour ne doit pas tomber dans une entrée morte").toBe("start");
    expect(fehler).toEqual([]);
    await p.context().close();
  }, 60000);

  it("③ deux feuilles empilées : la croix de celle du dessus laisse celle du dessous ouverte", async () => {
    const { p, fehler } = await seite("stapel");
    await p.click("#s-a-auf"); await p.click("#s-b-auf");
    await p.click("#s-b-x"); await p.waitForTimeout(150);
    expect(await da(p, "#s-b")).toBe(false);
    expect(await da(p, "#s-a"), "la feuille du dessous doit rester ouverte").toBe(true);
    await zurueck(p);
    expect(await da(p, "#s-a")).toBe(false);
    expect((await zustand(p)).ecran).toBe("liste");
    expect((await zustand(p)).maB3Vue).toBeUndefined();
    expect(fehler).toEqual([]);
    await p.context().close();
  }, 60000);

  it("④ une feuille fermée par son action qui ouvre la suivante : un Retour ferme la suivante et rend l'écran propre", async () => {
    const { p, fehler } = await seite("wechsel");
    await p.click("#w-a-auf"); await p.click("#w-a-zu-b"); await p.waitForTimeout(150);
    expect(await da(p, "#w-b"), "la feuille suivante reste ouverte").toBe(true);
    await zurueck(p);
    expect(await da(p, "#w-b")).toBe(false);
    expect((await zustand(p)).maB3Vue, "plus d'entrée morte de la feuille A").toBeUndefined();
    expect((await zustand(p)).ecran).toBe("liste");
    await zurueck(p);
    expect((await zustand(p)).ecran).toBe("start");
    expect(fehler).toEqual([]);
    await p.context().close();
  }, 60000);
});
