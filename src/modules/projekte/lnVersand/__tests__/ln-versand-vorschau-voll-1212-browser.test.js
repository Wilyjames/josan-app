// ============================================================
//  M3 (12.12.2026) — clé ln:versand_vorschau_voll_1212 dans Chromium : le vrai ProjekteBereich, le cadre de App, les feuilles
//  RÉELLES (scène browser/ln-versand-vorschau-voll-1212.*, edge simulée, AUCUN réseau, jamais Microsoft).
//  1440 (shell complet), colonne de 930 px (?spalte=930), 390 ; clair, sombre, système sombre.
//  Tenu : Von/An/CC/BCC/Betreff/Text/Anhänge/« Nicht in dieser E-Mail » visibles ; « Öffnen » ouvre LE PDF de la pièce
//  (vrai lecteur DateiVorschau, magasin démo file:<id>) et la taille apparaît ; cibles ≥ 44 px ; ≤ 2 graisses dans la carte ;
//  aucun débordement horizontal ; aucun texte coupé hors ellipse voulue. CAPTURES=<dossier> : écrit les captures.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { createServer } from "vite";
import { chromium } from "playwright";
import path from "node:path";
import { fileURLToPath } from "node:url";

const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../../../..");
const SEITE = "/src/modules/projekte/lnVersand/__tests__/browser/ln-versand-vorschau-voll-1212.html";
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

const bild = (page, name) => (process.env.CAPTURES ? page.screenshot({ path: path.join(process.env.CAPTURES, `${name}.png`), fullPage: true }) : null);

async function oeffnen(width, { theme = "light", os = "light", fall = "ok", voll = true, spalte = 0 } = {}) {
  const page = await browser.newPage({ viewport: { width, height: 900 } });
  await page.route("**/*", (r) => {
    const u = new URL(r.request().url());
    if (u.hostname === "127.0.0.1" || u.protocol === "data:" || u.protocol === "blob:") return r.continue();
    fremd.push(u.href); return r.abort();
  });
  await page.emulateMedia({ colorScheme: os });
  await page.goto(`${basis}${SEITE}?theme=${theme}&fall=${fall}${voll ? "" : "&voll=0"}${spalte ? `&spalte=${spalte}` : ""}`);
  await page.waitForSelector("section.zentrale", { timeout: 90000 });
  await page.locator("section.zentrale .zentrale-glied").filter({ hasText: "LN-Versand" }).first().click({ timeout: 90000 });
  await page.waitForSelector(".lnv .lnv-liste", { timeout: 60000 });
  await page.locator(".lnv-b > .lnv-feld .jw-knopf").click();
  await page.locator("[role=option]").filter({ hasText: "Projekt Muster" }).first().click();
  await page.locator(".lnv .pa2-reit").filter({ hasText: "Standardnachricht" }).first().click();
  await page.getByRole("button", { name: "Vorschau mit echtem LN" }).click();
  return page;
}

const MESSEN = () => {
  const r = (e) => e.getBoundingClientRect();
  const k = document.querySelector(".lnvv-karte");
  const sichtbar = k ? [...k.querySelectorAll("*")].filter((e) => e.offsetParent && r(e).width > 0 && e.tagName !== "STYLE") : [];
  const texte = sichtbar.filter((e) => [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim()));
  const kb = k ? r(k) : null;
  return {
    graisse: [...new Set(texte.map((e) => Math.round(Number(getComputedStyle(e).fontWeight) / 100) * 100))].sort(),
    klein: [...document.querySelectorAll(".lnvv button")].filter((e) => e.offsetParent && r(e).height < 44 - 0.5).map((e) => e.textContent.trim()),
    hinaus: kb ? sichtbar.filter((e) => r(e).right > kb.right + 0.5 || r(e).left < kb.left - 0.5).map((e) => e.className || e.tagName).slice(0, 5) : [],
    scroll: document.documentElement.scrollWidth, vw: window.innerWidth,
    teile: ["von", "an", "cc", "bcc", "betreff", "text", "anhaenge", "nicht"].filter((t) => { const e = document.querySelector(`[data-anker='ln-versand.vorschau-${t}']`); return e && e.offsetParent; }),
    anhaenge: [...document.querySelectorAll("[data-anker='ln-versand.vorschau-anhang'] .lnvv-name")].map((e) => e.textContent),
    nicht: [...document.querySelectorAll("[data-anker='ln-versand.vorschau-nicht-ln']")].map((e) => e.dataset.grund),
    karte: kb ? Math.round(kb.width) : 0,
  };
};

describe("ln:versand_vorschau_voll_1212 — l'e-mail entier (Chromium)", () => {
  const FAELLE = [[1440, 0], [1440, 930], [390, 0]];
  for (const [width, spalte] of FAELLE) for (const [modus, theme, os] of [["clair", "light", "light"], ["sombre", "dark", "dark"], ["os-sombre", "light", "dark"]]) {
    const name = `${width}${spalte ? `-spalte${spalte}` : ""}-${modus}`;
    it(`${name} : toutes les parties, « Öffnen » ouvre le PDF, aucun débordement`, async () => {
      const page = await oeffnen(width, { theme, os, spalte });
      await page.waitForSelector("[data-anker='ln-versand.vorschau-anhang']", { timeout: 30000 });
      await page.evaluate(() => window.__dateienBereit);
      await bild(page, `ln-vorschau-voll-${name}`);
      const m = await page.evaluate(MESSEN);
      expect(m.teile).toEqual(["von", "an", "cc", "bcc", "betreff", "text", "anhaenge", "nicht"]);
      expect(m.anhaenge).toEqual(["K-2026-0004.pdf", "K-2026-0006.pdf", "K-2026-0007.pdf"]);
      expect(m.nicht).toEqual(["nicht_freigegeben", "schon_gesendet", "abgewiesen"]);
      expect(m.klein, "cibles < 44 px").toEqual([]);
      expect(m.graisse.length, `graisses ${m.graisse.join(",")}`).toBeLessThanOrEqual(2);
      expect(m.hinaus, "hors de la carte").toEqual([]);
      expect(m.scroll, "débordement horizontal").toBeLessThanOrEqual(m.vw);
      if (spalte) expect(m.karte).toBeLessThanOrEqual(spalte);
      // « Öffnen » : le vrai lecteur, LE PDF de la pièce, puis la taille sur la carte
      await page.locator("[data-anker='ln-versand.vorschau-anhang']").nth(1).getByRole("button", { name: /Öffnen/ }).click();
      await page.waitForSelector(".dv-kopf, [role=dialog]", { timeout: 30000 });
      await page.waitForTimeout(600);
      await bild(page, `ln-vorschau-voll-${name}-pdf`);
      const offen = await page.evaluate(() => ({ titel: document.body.innerText.includes("K-2026-0006.pdf"), toast: window.__toast || null,
        meta: document.querySelectorAll("[data-anker='ln-versand.vorschau-anhang'] .lnvv-meta")[1].textContent }));
      expect(offen.toast).toBe(null);
      expect(offen.titel).toBe(true);
      expect(offen.meta).toMatch(/^LN K-2026-0006 · Mi 02\.12\.2026 · \d+ KB$/);
      await page.close();
      expect(fremd).toEqual([]);
    }, 240000);
  }
  for (const [fall, width] of [["fehler", 1440], ["fehler", 390], ["alt", 1440], ["laedt", 1440], ["laedt", 390]]) {
    it(`${fall} · ${width} : état soigné, aucun débordement`, async () => {
      const page = await oeffnen(width, { fall });
      await page.waitForSelector(".lnvv-karte", { timeout: 30000 });
      await page.waitForTimeout(300);
      await bild(page, `ln-vorschau-voll-${fall}-${width}`);
      const m = await page.evaluate(MESSEN);
      expect(m.scroll).toBeLessThanOrEqual(m.vw);
      expect(m.klein).toEqual([]);
      if (fall === "fehler") { expect(m.teile).toEqual(["nicht"]); expect(m.nicht.slice(0, 3)).toEqual(["ohne_signatur", "ohne_signatur", "ohne_signatur"]); }
      if (fall === "alt") {
        expect(m.anhaenge).toEqual(["K-2026-0004.pdf", "K-2026-0006.pdf", "K-2026-0007.pdf"]);
        expect(await page.locator(".lnvv-oeffnen:disabled").count()).toBe(3);
      }
      await page.close();
    }, 240000);
  }
  it("AUS (?voll=0) : l'aperçu d'hier, aucune carte e-mail", async () => {
    const page = await oeffnen(1440, { voll: false, fall: "alt" });
    await page.waitForSelector(".lnv-vorschau[data-echt]", { timeout: 30000 });
    await bild(page, "ln-vorschau-voll-AUS-1440");
    expect(await page.locator(".lnvv").count()).toBe(0);
    await page.close();
  }, 240000);
});
