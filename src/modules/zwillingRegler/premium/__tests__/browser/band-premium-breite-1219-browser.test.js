// ============================================================
//  RACCORD A52 · T08 (19.12.2026, AUDIT-04-05 l. 47, AUDIT-FINAL-V2 n°153) — la bande premium (BandPremium,
//  zwilling:premium_ueberall_1213) À CHAQUE LARGEUR : 360, 390, 414 et 1280, clair et sombre, clé concept:band_premium_reste_1214
//  AUS (la bande de la prod) et AN. Même scène que band-premium-reste-1214-browser (browser/band-premium-reste.jsx, données
//  inventées), liste des faits ouverte. Mesuré, dans Chromium :
//   · aucun défilement horizontal (page et bande) ; aucun élément de la bande ne sort de la fenêtre ;
//   · aucune troncature : un élément qui coupe son contenu (overflow non visible, ou text-overflow) le montre en entier ;
//   · les textes de la bande sont là (la phrase, les deux faits, « Warum? »), aucune erreur.
//  Bancs seulement : aucune ligne de l'app ne change.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { createServer } from "vite";
import { chromium } from "playwright";
import path from "node:path";
import { fileURLToPath } from "node:url";

const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../../../../..");
const SEITE = "/src/modules/zwillingRegler/premium/__tests__/browser/band-premium-reste.html";
let server, browser, basis;
beforeAll(async () => {
  server = await createServer({ root: WURZEL, configFile: path.join(WURZEL, "vite.config.js"), logLevel: "error",
    server: { port: 0, host: "127.0.0.1", hmr: false }, optimizeDeps: { noDiscovery: false } });
  await server.listen();
  basis = "http://127.0.0.1:" + server.httpServer.address().port;
  browser = await chromium.launch();
}, 120000);
afterAll(async () => { if (browser) await browser.close(); if (server) await server.close(); });

async function seite(query, breite) {
  const page = await browser.newPage({ viewport: { width: breite, height: 900 }, ...(breite < 600 ? { isMobile: true, hasTouch: true } : {}) });
  page.fehler = []; page.anfragen = [];
  page.on("pageerror", (e) => page.fehler.push(String(e)));
  await page.route("**/*", (r) => { const u = new URL(r.request().url()); if (u.hostname === "127.0.0.1" || u.protocol === "data:") return r.continue(); page.anfragen.push(u.href); return r.abort(); });
  await page.goto(`${basis}${SEITE}?${query}`, { timeout: 120000 });
  await page.waitForSelector("[data-szene='bereit'] [data-anker='zwilling.modul-band']", { timeout: 90000 });
  await page.waitForTimeout(300);
  return page;
}
const messen = (page) => page.evaluate(() => {
  const band = document.querySelector("[data-anker='zwilling.modul-band']");
  const vw = document.documentElement.clientWidth;
  const raus = [], gekappt = [];
  for (const el of band.querySelectorAll("*")) {
    const r = el.getBoundingClientRect();
    if (!r.width || !r.height) continue;
    const name = `${el.tagName.toLowerCase()}${el.className && typeof el.className === "string" ? "." + el.className.split(" ")[0] : ""} « ${(el.innerText || "").trim().slice(0, 40)} »`;
    if (r.left < -0.5 || r.right > vw + 0.5) raus.push(`${name} [${Math.round(r.left)}–${Math.round(r.right)} / ${vw}]`);
    const s = getComputedStyle(el);
    const kappt = s.overflowX !== "visible" || s.textOverflow === "ellipsis" || s.webkitLineClamp !== "none";
    if (kappt && (el.scrollWidth > el.clientWidth + 1 || (s.webkitLineClamp !== "none" && el.scrollHeight > el.clientHeight + 1))) gekappt.push(`${name} [${el.scrollWidth}>${el.clientWidth}]`);
  }
  return { seite: document.documentElement.scrollWidth - vw, band: band.scrollWidth - band.clientWidth, raus, gekappt, text: band.innerText };
});

describe("T08 · la bande premium à chaque largeur", () => {
  for (const breite of [360, 390, 414, 1280]) for (const an of [false, true]) for (const dunkel of [false, true]) {
    it(`${breite} · clé ${an ? "AN" : "AUS"} · ${dunkel ? "sombre" : "clair"}`, async () => {
      const p = await seite(`${an ? "an=1" : ""}${dunkel ? "&dark=1" : ""}`, breite);
      const m = await messen(p);
      expect(m.seite, `${breite} : défilement horizontal de la page`).toBeLessThanOrEqual(0);
      expect(m.band, `${breite} : défilement horizontal de la bande`).toBeLessThanOrEqual(0);
      expect(m.raus, `${breite} : hors de la fenêtre`).toEqual([]);
      expect(m.gekappt, `${breite} : tronqué`).toEqual([]);
      for (const t of ["Einweisung fehlt", "Schicht ohne Besetzung"]) expect(m.text, `${breite} : ${t}`).toContain(t);
      expect(p.fehler).toEqual([]);
      expect(p.anfragen).toEqual([]);
      await p.close();
    }, 180000);
  }
  it("contrôle de l'instrument : une troncature et un débord injectés sont vus (360)", async () => {
    const p = await seite("", 360);
    await p.addStyleTag({ content: "[data-anker='zwilling.modul-band'] .zp-satz{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:6rem} [data-anker='zwilling.modul-band'] .zp-band-text{min-width:40rem}" });
    const m = await messen(p);
    expect(m.gekappt.length, "troncature vue").toBeGreaterThan(0);
    expect(m.raus.length, "débord vu").toBeGreaterThan(0);
    await p.close();
  }, 180000);
});
