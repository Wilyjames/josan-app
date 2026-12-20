// ============================================================
//  M9 · 05.12.2026 — LE FORMULAIRE VÉHICULE ENREGISTRE L'ADAC (vrai écran, vrai navigateur).
//  Scène src/modules/fuhrpark/__tests__/browser/fahrzeug-adac.html : FuhrparkBereich (fzliste), feuille réelle,
//  cadre de App, clés de PROD, aucun ModulKopf, magasin en mémoire, aucun réseau hors 127.0.0.1.
//  Le geste réel : ✎ Bearbeiten → « Hat ADAC-Schutz » → ADAC-Nr. → « ADAC gültig bis » → Speichern ; puis
//  le témoin (déjà ADAC) ouvert et enregistré sans changement. 390 / 1280 × clair / sombre.
//  BANC_BILDER=<dossier> : captures du formulaire rempli et de la carte enregistrée.
//  DONNÉES INVENTÉES (plaques « XX-A … »).
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { createServer } from "vite";
import { chromium } from "playwright";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";

const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");
const BILDER = process.env.BANC_BILDER || "";
const SEITE = "/src/modules/fuhrpark/__tests__/browser/fahrzeug-adac.html";
const KONTEXTE = [[390, "light"], [390, "dark"], [1280, "light"], [1280, "dark"]];
let server, browser, basis;
const fremd = [];
const R = {};

const kv = (p) => p.evaluate(() => { const v = window.__MEM["state:fuhrpark"]; return JSON.parse(JSON.stringify(typeof v === "string" ? JSON.parse(v) : v)); });
const karte = (p, kz) => p.locator(".kf-item").filter({ hasText: kz }).first();
async function bild(p, loc, name) {
  if (!BILDER) return;
  fs.mkdirSync(BILDER, { recursive: true });
  await loc.evaluate((e) => e.scrollIntoView({ block: "start", behavior: "instant" }));
  await p.waitForTimeout(300);
  const b = await loc.boundingBox(); const vp = p.viewportSize();
  if (!b) return;
  const y = Math.max(0, b.y - 12), h = Math.min(vp.height - y, b.height + 24);
  await p.screenshot({ path: path.join(BILDER, name + ".png"), clip: { x: 0, y, width: vp.width, height: h }, animations: "disabled" }).catch(() => {});
}

beforeAll(async () => {
  server = await createServer({ root: WURZEL, configFile: path.join(WURZEL, "vite.config.js"), logLevel: "error", server: { port: 0, host: "127.0.0.1", hmr: false } });
  await server.listen(); basis = "http://127.0.0.1:" + server.httpServer.address().port;
  browser = await chromium.launch();
  for (const [w, theme] of KONTEXTE) {
    const k = `${w}-${theme}`;
    const page = await browser.newPage({ viewport: { width: w, height: 900 }, locale: "de-DE", timezoneId: "Europe/Berlin" });
    const fehler = []; page.on("pageerror", (e) => fehler.push(String(e).slice(0, 200)));
    await page.route("**/*", (r) => { const u = new URL(r.request().url()); if (u.hostname === "127.0.0.1" || u.protocol === "data:" || u.protocol === "blob:") return r.continue(); fremd.push(u.href); return r.abort(); });
    await page.goto(`${basis}${SEITE}?theme=${theme}`);
    const e = { fehler };
    try {
      await page.waitForFunction(() => window.__fertig === true, null, { timeout: 120000 });
      await karte(page, "XX-A 1").waitFor({ timeout: 120000 });
      e.vor = await kv(page);
      e.modulKopf = await page.locator(".mod-kopf").evaluateAll((l) => l.map((x) => (x.getAttribute("data-anker") || "?") + "|" + (x.parentElement && x.parentElement.className)));
      // ① le véhicule sans ADAC : la case, le numéro, la date, Speichern
      await karte(page, "XX-A 1").locator("[data-anker='fp.fahrzeug-bearbeiten']").click();
      const form = page.locator(".rf-fuhrpark-form").first();
      e.typ = await form.locator(".fp-typ button").evaluateAll((l) => l.map((x) => { const c = getComputedStyle(x); return { text: x.textContent.trim(), an: x.classList.contains("fp-typ-on"), gedrueckt: x.getAttribute("aria-pressed"), sicht: [c.backgroundColor, c.borderTopColor, c.color, c.boxShadow].join(" / ") }; }));
      await form.getByText("Hat ADAC-Schutz").click();
      await form.locator("label").filter({ hasText: "ADAC-Nr." }).locator("input").fill("T-0001");
      await form.locator("label").filter({ hasText: "ADAC gültig bis" }).locator("input").first().fill("2027-03-31");
      await page.evaluate(() => document.activeElement && document.activeElement.blur());   // la saisie finie : le champ rend sa date lue
      await page.waitForTimeout(300);
      e.datumSicht = await form.locator("label").filter({ hasText: "ADAC gültig bis" }).first().innerText();
      await bild(page, form, `adac-formular-${k}`);
      await form.getByRole("button", { name: /speichern/i }).first().click();
      await page.waitForFunction(() => (window.__toasts || []).some((t) => t.includes("gespeichert")), null, { timeout: 30000 });
      await page.waitForTimeout(400);
      e.nach = await kv(page);
      await bild(page, karte(page, "XX-A 1"), `adac-karte-${k}`);
      // ② le témoin (déjà ADAC) : ouvert puis enregistré tel quel
      await karte(page, "XX-A 2").locator("[data-anker='fp.fahrzeug-bearbeiten']").click();
      await page.locator(".rf-fuhrpark-form").first().getByRole("button", { name: /speichern/i }).first().click();
      await page.waitForTimeout(1200);
      e.zeuge = await kv(page);
    } catch (x) { e.abbruch = String(x && x.message || x).slice(0, 400); }
    R[k] = e;
    await page.close();
  }
}, 900000);
afterAll(async () => { if (browser) await browser.close(); if (server) await server.close(); });

const ohneAdac = (o) => Object.fromEntries(Object.entries(o || {}).filter(([k]) => !/^adac|^fassung|^version|^geaendert/i.test(k)));
const fz = (s, id) => (s && s.fahrzeuge || []).find((f) => f.id === id);

describe.each(KONTEXTE.map(([w, t]) => `${w}-${t}`))("formulaire véhicule %s", (k) => {
  it("le geste aboutit sans erreur de page, sans ModulKopf", () => {
    expect(R[k].abbruch || "", R[k].abbruch).toBe("");
    expect(R[k].fehler).toEqual([]);
    // le kopf de la Zentrale (ui:zentrale_kopf, « an » en prod) est l'écran de prod ; tout autre ModulKopf est refusé
    expect(R[k].modulKopf.filter((a) => !/^[a-z-]+-zentrale\.kopf\|/.test(a))).toEqual([]);
  });
  it("le KV reçoit adac / adacNummer / adacBis ; rien d'autre ne bouge", () => {
    const n = fz(R[k].nach, "fz-a1"), v = fz(R[k].vor, "fz-a1");
    expect({ adac: n.adac, adacNummer: n.adacNummer, adacBis: n.adacBis }).toEqual({ adac: true, adacNummer: "T-0001", adacBis: "2027-03-31" });
    expect(ohneAdac(n)).toEqual(ohneAdac(v));
    expect(fz(R[k].nach, "fz-a2")).toEqual(fz(R[k].vor, "fz-a2"));
  });
  it("le témoin enregistré sans changement reste à l'octet", () => {
    expect(fz(R[k].zeuge, "fz-a2")).toEqual(fz(R[k].nach, "fz-a2"));
  });
});

describe.each(KONTEXTE.map(([w, t]) => `${w}-${t}`))("type du véhicule %s", (k) => {
  // vu en ouvrant le formulaire : « Auto » choisi et « Bus » se peignaient à l'identique (la feuille Fuhrpark
  // écrasait `.fp-typ-on`) — on ne voyait pas quel type le véhicule avait
  it("le type choisi se voit et se dit (aria-pressed)", () => {
    const [auto, bus] = R[k].typ || [];
    expect(auto && auto.an, "Auto devrait être le type choisi").toBe(true);
    expect(auto.gedrueckt).toBe("true"); expect(bus.gedrueckt).toBe("false");
    expect(auto.sicht, "le choisi a le même aspect que l'autre").not.toBe(bus.sicht);
  });
});

describe("réseau", () => {
  it("aucune requête hors de 127.0.0.1", () => { expect(fremd).toEqual([]); });
});
