// GARDIEN (plus « .rouge ») : cette faute est corrigée sur la tête du train express — le banc n'est plus là pour prouver
// le rouge mais pour empêcher le retour. Le rouge d'origine, chiffré, est gardé dans le commentaire ci-dessous et dans
// HOTFIX-TEAM-CSS/RAPPORT.md (branche de travail m2/hotfix-team-css-1111).
// ROUGE VOULU : pour un profil SANS bande Kommunikation (Statistiker, Kraftstoff, Fuhrpark, Material, LN, Projektmanager), la Kopfleiste du Dispo est quand même posée en absolu, sans fond, encre ivoire, PAR-DESSUS Team : recherche, cloche et sortie blanc sur blanc, sur l'en-tête du fil — à verdir par HOTFIX-TEAM-CSS/2-dispoteam-kopfleiste-ohne-bande.patch (src/modules/dispoteam/komm/kommRahmen.css l. 70–76)
// ============================================================
//  HOTFIX-TEAM-CSS-2 (le propriétaire, 11.11.2026, capture : trois boutons ronds presque invisibles en haut à droite) —
//  banc NAVIGATEUR (Chromium, Vite), scène browser/kopfleiste.jsx (coque + feuilles réelles, aucun réseau).
//  Vu dans l'app (build de prod local, monde de banc, 1900×980, hors Vollbild) : pour 6 profils sur 15, `.zentrale`
//  n'existe pas ; `.mainbar` = 1742,0,158×57 en absolu, fond transparent, sur `#komm-maquette` (qui commence à y = 0).
//  La règle jugée : la Kopfleiste ne recouvre JAMAIS Team ; elle ne perd son fond que posée sur la bande bleu nuit.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { createServer } from "vite";
import { chromium } from "playwright";
import path from "node:path";
import { fileURLToPath } from "node:url";

const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");
const SEITE = "/src/__tests__/hotfix-team-css-1111/browser/kopfleiste.html";
let server, browser, basis;
const fremd = [];

beforeAll(async () => {
  server = await createServer({ root: WURZEL, configFile: path.join(WURZEL, "vite.config.js"), logLevel: "error",
    server: { port: 0, host: "127.0.0.1", hmr: false }, optimizeDeps: { noDiscovery: false } });
  await server.listen();
  basis = "http://127.0.0.1:" + server.httpServer.address().port;
  browser = await chromium.launch();
}, 120000);
afterAll(async () => { if (browser) await browser.close(); if (server) await server.close(); });

async function messen(width, height, bande) {
  const page = await browser.newPage({ viewport: { width, height } });
  await page.route("**/*", (r) => { const u = new URL(r.request().url()); if (u.hostname === "127.0.0.1" || u.protocol === "data:") return r.continue(); fremd.push(u.href); return r.abort(); });
  await page.goto(basis + SEITE + (bande ? "?bande=1" : ""));
  await page.waitForSelector("#komm-maquette", { timeout: 90000 });
  const m = await page.evaluate(() => {
    const r = (e) => { const b = e.getBoundingClientRect(); return { l: b.left, r: b.right, t: b.top, b: b.bottom }; };
    const bar = document.querySelector(".mainbar"), team = document.querySelector("#komm-maquette"), z = document.querySelector(".zentrale");
    const a = r(bar), t = r(team), c = getComputedStyle(bar);
    const flaeche = (x, y) => Math.max(0, Math.min(x.r, y.r) - Math.max(x.l, y.l)) * Math.max(0, Math.min(x.b, y.b) - Math.max(x.t, y.t));
    return { position: c.position, ohneFond: c.backgroundColor === "rgba(0, 0, 0, 0)" && c.backgroundImage === "none", aufTeam: Math.round(flaeche(a, t)), aufBande: z ? Math.round(flaeche(a, r(z))) : 0 }; });
  await page.close();
  return m;
}

describe("HOTFIX-TEAM-CSS-2 · la Kopfleiste du Dispo ne se pose pas sur Team", () => {
  for (const [w, h] of [[1900, 980], [1440, 900]]) {
    it(`${w}×${h}, profil SANS bande : la Kopfleiste garde son fond et ne recouvre pas Team`, async () => {
      const m = await messen(w, h, false);
      expect(m.aufTeam, "px² de Kopfleiste posés sur Team").toBe(0);
      expect(m.ohneFond, "Kopfleiste sans fond alors qu'aucune bande n'est dessous").toBe(false);
      expect(fremd).toEqual([]);
    }, 120000);
    it(`${w}×${h}, témoin AVEC bande : une seule rangée, la Kopfleiste posée sur la bande, jamais sur Team`, async () => {
      const m = await messen(w, h, true);
      expect(m.position).toBe("absolute");
      expect(m.aufBande, "px² de Kopfleiste posés sur la bande").toBeGreaterThan(0);
      expect(m.aufTeam).toBe(0);
    }, 120000);
  }
});
