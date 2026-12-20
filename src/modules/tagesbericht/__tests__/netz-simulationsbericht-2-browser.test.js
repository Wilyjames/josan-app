// ============================================================
//  NETZ · Steuerung — Simulationsbericht « Drucken » MESURÉ dans Chromium (M9, 01.12 ; netz-simulationsbericht-2 (3), réserve M3).
//  Scène browser/netz-bericht-druck.jsx : le vrai SimulationsBericht, 8 rôles × 28 jours (données inventées), dans un cadre
//  de 420 px qui défile à l'écran ; autour, un titre et un bloc « anderes ».
//   ① à l'écran : la table défile (overflowX) — rien ne change hors impression ;
//   ② « Drucken » : au moment de window.print(), html[data-netz-druck] et la feuille d'impression sont posés ;
//   ③ en média print, à la largeur utile d'A4 paysage (277 mm ≈ 1047 px) : seul le rapport est visible (le reste masqué, les
//      onglets et le bouton aussi), le défilement est levé, la table ENTIÈRE tient dans la page (aucune colonne coupée) ;
//      le PDF sort en A4 paysage ;
//   ④ « afterprint » : la feuille et l'attribut sont retirés — la page redevient celle d'avant.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { createServer } from "vite";
import { chromium } from "playwright";
import path from "node:path";
import { fileURLToPath } from "node:url";

const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../../..");
const SEITE = "/src/modules/tagesbericht/__tests__/browser/netz-bericht-druck.html";
const A4_QUER_PX = Math.floor((277 / 25.4) * 96);   // 297 mm − 2 × 10 mm de marge
let server, browser, basis;

beforeAll(async () => {
  server = await createServer({ root: WURZEL, configFile: path.join(WURZEL, "vite.config.js"), logLevel: "error",
    server: { port: 0, host: "127.0.0.1", hmr: false }, optimizeDeps: { noDiscovery: false } });
  await server.listen();
  basis = "http://127.0.0.1:" + server.httpServer.address().port;
  browser = await chromium.launch();
}, 120000);
afterAll(async () => { if (browser) await browser.close(); if (server) await server.close(); });

async function seite(breite) {
  const page = await browser.newPage({ viewport: { width: breite, height: 900 } });
  await page.route("**/*", (r) => { const u = new URL(r.request().url()); return u.hostname === "127.0.0.1" || u.protocol === "data:" ? r.continue() : r.abort(); });
  await page.goto(basis + SEITE);
  await page.waitForSelector("[data-netz-druck-scroll] table", { timeout: 90000 });
  await page.evaluate(() => { window.__druck = []; window.print = () => { window.__druck.push({ attr: document.documentElement.getAttribute("data-netz-druck"), stil: !!document.getElementById("netz-bericht-druckstil") }); }; });
  return page;
}
const messen = () => {
  const sicht = (el) => (el ? getComputedStyle(el).visibility : null);
  const anzeige = (el) => (el ? getComputedStyle(el).display : null);
  const scroll = document.querySelector("[data-netz-druck-scroll]");
  const tabelle = scroll.querySelector("table");
  return {
    anderes: sicht(document.getElementById("anderes")), titel: sicht(document.getElementById("anderes-titel")),
    bericht: sicht(document.querySelector("[data-netz-druck-bereich]")), zelle: sicht(tabelle.querySelector("td")),
    grenzen: sicht(document.querySelector("[data-steuerung-grenze='takt']")),
    reiter: anzeige(document.querySelector("[role='tablist']")), knopf: anzeige(document.querySelector("[data-steuerung-geste='drucken']").closest(".tb-ablauf-aktion")),
    knopfBreite: document.querySelector("[data-steuerung-geste='drucken']").getBoundingClientRect().width,
    overflow: getComputedStyle(scroll).overflowX, verdeckt: scroll.scrollWidth - scroll.clientWidth,
    tabelleRechts: tabelle.getBoundingClientRect().right, spalten: tabelle.querySelectorAll("thead th").length,
    attr: document.documentElement.getAttribute("data-netz-druck"), stil: !!document.getElementById("netz-bericht-druckstil"),
  };
};

describe("NETZ · Simulationsbericht — Drucken imprime le rapport seul, entier, sur A4 (Chromium)", () => {
  it("① à l'écran la table défile ; ② ③ Drucken : rapport seul, défilement levé, table entière en A4 paysage ; ④ afterprint rend la page", async () => {
    const page = await seite(A4_QUER_PX);
    const vorher = await page.evaluate(messen);
    expect(vorher.spalten).toBe(10);   // Tag + 8 rôles + Summe
    expect(vorher.overflow).toBe("auto");
    expect(vorher.verdeckt, "à l'écran (cadre 420 px), la table défile").toBeGreaterThan(0);
    expect(vorher.attr).toBe(null);
    expect(vorher.stil).toBe(false);

    await page.click("[data-steuerung-geste='drucken']");
    expect(await page.evaluate(() => window.__druck)).toEqual([{ attr: "bericht", stil: true }]);

    await page.emulateMedia({ media: "print" });
    const druck = await page.evaluate(messen);
    expect(druck.anderes).toBe("hidden");
    expect(druck.titel).toBe("hidden");
    expect(druck.bericht).toBe("visible");
    expect(druck.zelle).toBe("visible");
    expect(druck.grenzen).toBe("visible");
    expect(druck.reiter).toBe("none");
    expect(druck.knopf).toBe("none");
    expect(druck.knopfBreite).toBe(0);
    expect(druck.overflow).toBe("visible");
    expect(druck.verdeckt, "aucune colonne coupée").toBeLessThanOrEqual(0);
    expect(druck.tabelleRechts, "la table tient dans la largeur utile d'A4 paysage").toBeLessThanOrEqual(A4_QUER_PX);
    const pdf = await page.pdf({ preferCSSPageSize: true, printBackground: false });
    const kopf = pdf.toString("latin1");
    const box = /\/MediaBox\s*\[\s*0 0 ([\d.]+) ([\d.]+)\s*\]/.exec(kopf);
    expect(box, "MediaBox").not.toBe(null);
    expect(Number(box[1])).toBeGreaterThan(Number(box[2]));   // paysage
    expect(Math.round(Number(box[1]))).toBe(842);              // A4 : 297 mm
    expect(Math.round(Number(box[2]))).toBe(595);              // A4 : 210 mm

    await page.evaluate(() => window.dispatchEvent(new Event("afterprint")));
    await page.emulateMedia({ media: "screen" });
    const nachher = await page.evaluate(messen);
    expect(nachher.attr).toBe(null);
    expect(nachher.stil).toBe(false);
    expect(nachher.overflow).toBe("auto");
    expect(nachher.anderes).toBe("visible");
    await page.close();
  }, 180000);
});
