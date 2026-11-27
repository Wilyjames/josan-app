// ============================================================
//  TAGESBERICHT · M8 heute (HOTFIX 27.11.2026, demande de la propriétaire) MESURÉ dans Chromium : le vrai écran sur la
//  démo de la maison (données inventées, aucun réseau), sous la vraie feuille (scène browser/heute.jsx).
//  « Aujourd'hui » = le vendredi 27.11.2026 ; la démo a rempli ce jour pour Carla et David, pas pour Anna (connectée) ni Ben.
//   A ① clés design + schnell + kompakt, vue gardée « Monat » : « Mein Tagesbericht » s'ouvre SUR AUJOURD'HUI, vue Tag,
//        le curseur dans « Erledigt » de la première Aufgabe ouverte — zéro clic ; la barre collante dit « Tag fertig »,
//        « x von n Aufgaben » ; une frappe → « Automatisch gespeichert » ; un seul « Geplante Tätigkeiten », à la fin ;
//        jamais « Bezug zu Ziel » ni « Hindernis » ;
//     ② « Wie immer · <Status> · 09:00–17:30 » : UN geste pose le statut ET l'heure ;
//     ③ clé design AUS : la vue gardée (Monat) comme hier, aucun focus posé ;
//     ④ 390 · 768 · 1024 · 1440 · 1920 : aucun débord horizontal.
//   B ① Team-Cockpit, clé design : la carte « Heute » AVANT les Kennzahlen, la date du jour, qui a rempli (Carla, David)
//        et qui pas encore (Anna, Ben) ; un clic ouvre le Bericht du jour en lecture ; « Weiter » passe au suivant ;
//     ② l'onglet Lesen s'ouvre sur aujourd'hui et sur le premier Bericht du jour pas encore ouvert ;
//     ③ clé design AUS : aucune carte « Heute », Lesen montre le choix d'hier ;
//     ④ 390 · 768 · 1024 · 1440 · 1920 : aucun débord horizontal.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { createServer } from "vite";
import { chromium } from "playwright";
import path from "node:path";
import { fileURLToPath } from "node:url";

const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../../..");
const SEITE = "/src/modules/tagesbericht/__tests__/browser/heute.html";
const MAGASIN = new Date("2026-12-11T09:00:00+01:00");   // la démo est créée ici : le 27.11 est son 10e jour ouvré passé
const HEUTE = new Date("2026-11-27T10:00:00+01:00");
const AN = ["design", "schnell", "kompakt"];
const AUS = ["schnell", "kompakt"];
let server, browser, basis;

beforeAll(async () => {
  server = await createServer({ root: WURZEL, configFile: path.join(WURZEL, "vite.config.js"), logLevel: "error",
    server: { port: 0, host: "127.0.0.1", hmr: false }, optimizeDeps: { noDiscovery: false } });
  await server.listen();
  basis = "http://127.0.0.1:" + server.httpServer.address().port;
  browser = await chromium.launch();
}, 120000);
afterAll(async () => { if (browser) await browser.close(); if (server) await server.close(); });

async function seite(k, breite, { team = null, gemerkt = null, warten = "section.tb-tag" } = {}) {
  const page = await browser.newPage({ viewport: { width: breite, height: 900 } });
  await page.route("**/*", (r) => { const u = new URL(r.request().url()); return u.hostname === "127.0.0.1" || u.protocol === "data:" ? r.continue() : r.abort(); });
  await page.clock.setFixedTime(MAGASIN);
  await page.goto(basis + SEITE + "?k=" + k.join(",") + (team ? "&team=" + team : "") + (gemerkt ? "&gemerkt=" + gemerkt : ""));
  await page.waitForFunction(() => typeof window.__start === "function", null, { timeout: 90000 });
  await page.evaluate(() => window.__magasin());
  await page.clock.setFixedTime(HEUTE);
  await page.evaluate(() => window.__start());
  if (warten) await page.waitForSelector(warten, { timeout: 90000 });
  await page.waitForTimeout(600);
  return page;
}
const debord = (page) => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);

describe("M8 heute · A · le Mitarbeiter écrit vite", () => {
  it("① ouverture : aujourd'hui, vue Tag, curseur dans « Erledigt » ; barre « Tag fertig » ; enregistrement automatique visible", async () => {
    const page = await seite(AN, 1440, { gemerkt: "monat" });
    const m = await page.evaluate(() => {
      const a = document.activeElement;
      const leiste = document.querySelector(".tb-schnell-leiste");
      const themen = [...document.querySelectorAll("section.tb-tag article.tb-thema")];
      const geplant = [...document.querySelectorAll("section.tb-tag .tb-feld-label")].filter((l) => /Geplant/.test(l.textContent));
      const letzte = themen[themen.length - 1];
      return {
        tag: a && a.tagName, id: a && a.id, titel: (document.querySelector("section.tb-tag h2") || {}).textContent || "",
        leiste: leiste ? leiste.textContent : "", klebt: leiste ? getComputedStyle(leiste).position : "",
        geplant: geplant.length, geplantNachLetzter: !!(letzte && geplant[0] && (letzte.compareDocumentPosition(geplant[0]) & 4)),
        text: document.querySelector("section.tb-tag").textContent,
      };
    });
    expect(m.tag).toBe("TEXTAREA");
    expect(m.id).toMatch(/2026-11-27-.+-erledigt$/);
    expect(m.titel).toContain("27");
    expect(m.leiste).toContain("Tag fertig");
    expect(m.leiste).toMatch(/0 von \d+ Aufgaben/);
    expect(m.klebt).toBe("sticky");
    expect(m.geplant).toBe(1);
    expect(m.geplantNachLetzter).toBe(true);
    expect(m.text).not.toMatch(/Bezug zu Ziel|Hindernis|Zielbezug & Hindernisse/);
    await page.keyboard.type("Demo: Wochenplan abgestimmt");
    await page.waitForTimeout(2600);
    const nach = await page.evaluate(() => document.querySelector(".tb-schnell-leiste").textContent);
    expect(nach).toContain("Automatisch gespeichert");
    expect(nach).toMatch(/1 von \d+ Aufgaben/);
    await page.close();
  }, 180000);

  it("② « Wie immer » : un geste pose le statut de l'habitude ET l'heure", async () => {
    const page = await seite(AN, 1440);
    const knopf = page.locator("[data-anker='tagesbericht.wieimmer']");
    const text = await knopf.textContent();
    expect(text).toMatch(/^Wie immer · .+ · \d\d:\d\d–\d\d:\d\d$/);
    await knopf.click();
    await page.waitForTimeout(400);
    const m = await page.evaluate(() => ({
      an: [...document.querySelectorAll(".tb-status-puck[aria-checked=true]")].length,
      stunden: (document.querySelector(".tb-tag-stunden") || {}).textContent || "",
      knopf: !!document.querySelector("[data-anker='tagesbericht.wieimmer']"),
    }));
    expect(m.an).toBe(1);
    expect(m.stunden).not.toBe("—");
    expect(m.knopf).toBe(false);
    await page.close();
  }, 180000);

  it("③ clé design AUS : la vue gardée (Monat), aucun focus posé — l'écran d'hier", async () => {
    const page = await seite(AUS, 1440, { gemerkt: "monat", warten: ".tb-modul" });
    await page.waitForTimeout(800);
    const m = await page.evaluate(() => ({ tag: !!document.querySelector("section.tb-tag"), aktiv: document.activeElement && document.activeElement.tagName }));
    expect(m.tag).toBe(false);
    expect(m.aktiv).toBe("BODY");
    await page.close();
  }, 180000);

  it.each([390, 768, 1024, 1440, 1920])("④ %i px : aucun débord", async (b) => {
    const page = await seite(AN, b);
    expect(await debord(page)).toBeLessThanOrEqual(0);
    await page.close();
  }, 180000);
});

describe("M8 heute · B · la GF lit vite", () => {
  it("① la carte « Heute » avant les Kennzahlen ; un clic ouvre le Bericht du jour ; « Weiter » passe au suivant", async () => {
    const page = await seite(AN, 1440, { team: "cockpit", warten: ".tb-heute .tb-heute-gruppe" });
    const m = await page.evaluate(() => {
      const h = document.querySelector(".tb-heute");
      const k = document.querySelector("[data-block=kacheln]");
      const namen = (g) => [...h.querySelectorAll(`[data-gruppe=${g}] .tb-heute-name`)].map((x) => x.textContent);
      return { vor: !!(k && (h.compareDocumentPosition(k) & 4)), text: h.textContent, da: namen("abgegeben"), offen: namen("offen") };
    });
    expect(m.vor).toBe(true);
    expect(m.text).toContain("27.11.2026");
    expect(m.text).toContain("2 von 4 abgegeben");
    expect(m.da).toEqual(["Carla Conrad", "David Dietz"]);
    expect(m.offen).toEqual(["Anna Arndt", "Ben Bauer"]);
    await page.locator(".tb-heute button.tb-heute-person").first().click();
    await page.waitForSelector("[data-anker='tagesbericht.leser'] section.tb-tag", { timeout: 30000 });
    await page.waitForTimeout(400);
    const lesen = () => page.evaluate(() => ({
      wer: (document.querySelector(".tb-lz-person[aria-current=true] .tb-person-name") || {}).textContent || "",
      titel: (document.querySelector("[data-anker='tagesbericht.leser'] section.tb-tag h2") || {}).textContent || "",
      weiter: (document.querySelector("[data-anker='tagesbericht.leser.weiter']") || {}).textContent || "",
      ende: !!document.querySelector("[data-anker='tagesbericht.leser.weiter-ende']"),
      felder: document.querySelectorAll("[data-anker='tagesbericht.leser'] textarea").length,
    }));
    let l = await lesen();
    expect(l.wer).toBe("Carla Conrad");
    expect(l.titel).toContain("27");
    expect(l.felder).toBe(0);
    expect(l.weiter).toContain("David Dietz");
    await page.locator("[data-anker='tagesbericht.leser.weiter']").click();
    await page.waitForTimeout(800);
    l = await lesen();
    expect(l.wer).toBe("David Dietz");
    expect(l.titel).toContain("27");
    expect(l.ende).toBe(true);
    await page.close();
  }, 180000);

  it("② l'onglet Lesen s'ouvre sur aujourd'hui et sur le premier Bericht du jour pas encore ouvert", async () => {
    const page = await seite(AN, 1440, { team: "cockpit", warten: ".tb-heute .tb-heute-gruppe" });
    await page.locator("[data-reiter=lesen]").click();
    await page.waitForSelector("[data-anker='tagesbericht.leser'] section.tb-tag", { timeout: 30000 });
    await page.waitForTimeout(400);
    const wer = await page.evaluate(() => (document.querySelector(".tb-lz-person[aria-current=true] .tb-person-name") || {}).textContent);
    expect(wer).toBe("Carla Conrad");
    // Carla est ouverte : « Andere Person », retour au Cockpit, puis Lesen → David, le premier pas encore ouvert
    await page.locator("[data-anker='tagesbericht.leser.andere']").click();
    await page.locator("[data-reiter=cockpit]").click();
    await page.waitForSelector(".tb-heute", { timeout: 30000 });
    await page.locator("[data-reiter=lesen]").click();
    await page.waitForSelector("[data-anker='tagesbericht.leser'] section.tb-tag", { timeout: 30000 });
    await page.waitForTimeout(400);
    expect(await page.evaluate(() => (document.querySelector(".tb-lz-person[aria-current=true] .tb-person-name") || {}).textContent)).toBe("David Dietz");
    await page.close();
  }, 180000);

  it("③ clé design AUS : aucune carte « Heute » ; Lesen montre le choix d'hier", async () => {
    const page = await seite(AUS, 1440, { team: "cockpit", warten: ".tb-modul" });
    await page.waitForTimeout(1200);
    expect(await page.locator(".tb-heute").count()).toBe(0);
    await page.locator("[data-reiter=lesen]").click();
    await page.waitForTimeout(800);
    expect(await page.locator("[data-anker='tagesbericht.leser.wahl']").count()).toBe(1);
    await page.close();
  }, 180000);

  it.each([390, 768, 1024, 1440, 1920])("④ %i px : aucun débord", async (b) => {
    const page = await seite(AN, b, { team: "cockpit", warten: ".tb-heute .tb-heute-gruppe" });
    expect(await debord(page)).toBeLessThanOrEqual(0);
    await page.close();
  }, 180000);
});
