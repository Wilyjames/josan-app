// ============================================================
//  TAGESBERICHT · DESIGN3 (M3, « le design TB.2 en prod ») MESURÉ dans Chromium : le vrai écran sur la démo de la maison
//  (données inventées, aucun réseau), sous la vraie feuille, avec la vraie bande du Ressort (scène browser/design3.jsx).
//   n° 1  ① clé design AN : la bande du module est la bande de nuit (rayon 20, titre 26 px, onglets ≥ 44 px, l'actif
//          en or) ; Team : une carte par onglet, sous-titre visible ; ② clé AUS : la Ressort-Leiste de la maison
//          (rayon 0, titre 13 px), intouchée.
//   n° 2  ③ vue Tag : l'Übergabe dans la colonne de contexte ; ④ vues KW / Monat / Jahr : montée mais cachée, jamais
//          en tête de la vue.
//   n° 13 ⑤ « Wer liest meinen Bericht? » EN BAS de la colonne de contexte (sous toutes les autres cases).
//   zoom  ⑥ 910 et 1152 px CSS (1366 à 150 %, 1440 à 125 %) : deux colonnes ; 1500 : contexte 360 px.
//   ⑦ 390 px : rien ne déborde ; les onglets de la bande font 44 px.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { createServer } from "vite";
import { chromium } from "playwright";
import path from "node:path";
import { fileURLToPath } from "node:url";

const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../../..");
const SEITE = "/src/modules/tagesbericht/__tests__/browser/design3.html";
const JETZT = new Date("2026-11-26T11:00:00+01:00");
const KONTEXT = ["design", "uebergabe", "rueckgabe", "vertretung", "ziele", "zielgespraech", "auftrag", "ablauf", "schnell", "vorschlag"];
let server, browser, basis;

beforeAll(async () => {
  server = await createServer({ root: WURZEL, configFile: path.join(WURZEL, "vite.config.js"), logLevel: "error",
    server: { port: 0, host: "127.0.0.1", hmr: false }, optimizeDeps: { noDiscovery: false } });
  await server.listen();
  basis = "http://127.0.0.1:" + server.httpServer.address().port;
  browser = await chromium.launch();
}, 120000);
afterAll(async () => { if (browser) await browser.close(); if (server) await server.close(); });

async function szene(query, breite, messen, warten = ".tb-modul") {
  const page = await browser.newPage({ viewport: { width: breite, height: 900 } });
  await page.route("**/*", (r) => { const u = new URL(r.request().url()); return u.hostname === "127.0.0.1" || u.protocol === "data:" ? r.continue() : r.abort(); });
  await page.clock.setFixedTime(JETZT);
  await page.goto(basis + SEITE + "?" + query);
  await page.waitForSelector(warten, { timeout: 90000 });
  await page.waitForTimeout(500);
  const m = await page.evaluate(messen);
  await page.close();
  return m;
}

const band = () => {
  const z = document.querySelector("section.zentrale");
  const cs = z && getComputedStyle(z);
  const t = z && z.querySelector(".zentrale-titel");
  const glieder = z ? [...z.querySelectorAll(".zentrale-glied")] : [];
  const an = z && z.querySelector(".zentrale-glied.an");
  const aus = glieder.find((g) => !g.classList.contains("an"));
  const u = an && an.querySelector(".zentrale-glied-u");
  return {
    da: !!z, anker: z && z.dataset.anker, radius: cs && cs.borderTopLeftRadius, titel: t && getComputedStyle(t).fontSize,
    hoehe: glieder.map((g) => Math.round(g.getBoundingClientRect().height)),
    anBg: an && getComputedStyle(an).backgroundColor, ausBg: aus && getComputedStyle(aus).backgroundColor,
    unterSichtbar: !!(u && u.getBoundingClientRect().width > 20),
    scroll: document.documentElement.scrollWidth - document.documentElement.clientWidth,
  };
};
const kontext = () => {
  const box = (s) => { const e = document.querySelector(s); return e ? e.getBoundingClientRect().toJSON() : null; };
  const ue = document.querySelector("[data-zwei=uebergabe]");
  const fuss = document.querySelector(".tb-zwei>[data-zwei=fuss]");
  const zellen = [...document.querySelectorAll(".tb-zwei>:not(.tb-zwei-arbeit):not([data-zwei=fuss])")].filter((e) => e.getBoundingClientRect().height > 0);
  return {
    arbeit: box(".tb-zwei-arbeit"), oben: box(".tb-zwei-oben"), fuss: box(".tb-zwei>[data-zwei=fuss]"),
    ueDa: !!ue, ueSichtbar: !!(ue && ue.getBoundingClientRect().height > 0), ueBox: ue ? ue.getBoundingClientRect().toJSON() : null,
    ueTexte: ue ? ue.textContent.length : 0,
    frage: !!(fuss && [...fuss.querySelectorAll("button")].some((b) => /Wer liest meinen Bericht/.test(b.textContent))),
    frageOben: !!document.querySelector(".tb-zwei-oben button.tb-hinweis[data-anker='tagesbericht.datenschutz']"),
    maxUnten: Math.max(0, ...zellen.map((e) => e.getBoundingClientRect().bottom)),
    scroll: document.documentElement.scrollWidth - document.documentElement.clientWidth,
  };
};

describe("design3 · n° 1 — la bande de nuit du module", () => {
  it("① clé AN, Mein : rayon 20, titre 26 px, onglets ≥ 44 px, l'actif en or (fond distinct)", async () => {
    const m = await szene("k=" + KONTEXT.join(","), 1440, band);
    expect(m.anker).toBe("zentrale.tagesbericht");
    expect(m.radius).toBe("20px");
    expect(m.titel).toBe("26px");
    expect(m.hoehe.length).toBe(4);
    for (const h of m.hoehe) expect(h).toBeGreaterThanOrEqual(44);
    expect(m.anBg).not.toBe(m.ausBg);
    expect(m.anBg).not.toMatch(/rgba\(0, 0, 0, 0\)/);
    expect(m.scroll).toBe(0);
  }, 180000);
  it("① clé AN, Team : une carte par onglet, sous-titre visible, l'actif en or", async () => {
    const m = await szene("k=" + KONTEXT.join(",") + "&team=cockpit", 1440, band, "section.zentrale .zentrale-glied");
    expect(m.radius).toBe("20px");
    expect(m.titel).toBe("28px");
    expect(m.unterSichtbar).toBe(true);
    for (const h of m.hoehe) expect(h).toBeGreaterThanOrEqual(44);
    expect(m.anBg).not.toBe(m.ausBg);
  }, 180000);
  it("② clé AUS : la Ressort-Leiste de la maison, intouchée (rayon 0, titre 13 px)", async () => {
    const m = await szene("k=" + KONTEXT.filter((k) => k !== "design").join(",") + "&aus=design", 1440, band);
    expect(m.radius).toBe("0px");
    expect(m.titel).toBe("13px");
  }, 180000);
});

describe("design3 · n° 2 et n° 13 — la colonne de contexte", () => {
  it("③ vue Tag (1500) : l'Übergabe dans la colonne de contexte ; ⑤ « Wer liest » tout en bas de la colonne", async () => {
    const m = await szene("k=" + KONTEXT.join(","), 1500, kontext, "section.tb-tag");
    expect(m.ueDa && m.ueSichtbar).toBe(true);
    expect(m.ueBox.left).toBeGreaterThanOrEqual(m.arbeit.right);
    expect(m.frage).toBe(true);
    expect(m.frageOben).toBe(false);
    expect(m.fuss.left).toBeGreaterThanOrEqual(m.arbeit.right);
    expect(m.fuss.top).toBeGreaterThanOrEqual(m.maxUnten - 1);
    expect(m.oben.right - m.oben.left).toBe(360);
    expect(m.scroll).toBe(0);
  }, 180000);
  for (const ansicht of ["kw", "monat", "jahr"]) {
    it(`④ vue ${ansicht} : l'Übergabe est montée mais cachée — rien au-dessus de la vue`, async () => {
      const m = await szene("k=" + KONTEXT.join(",") + "&ansicht=" + ansicht, 1500, kontext, ".tb-zwei-arbeit");
      expect(m.ueDa).toBe(true);
      expect(m.ueSichtbar).toBe(false);
      expect(m.frage).toBe(true);
      expect(m.frageOben).toBe(false);
      expect(m.scroll).toBe(0);
    }, 180000);
  }
});

describe("design3 · zoom — deux colonnes dès 900 px CSS", () => {
  for (const breite of [910, 1152]) {
    it(`⑥ ${breite} px : le contexte à droite du travail (300 px), rien ne déborde`, async () => {
      const m = await szene("k=" + KONTEXT.join(","), breite, kontext, "section.tb-tag");
      expect(m.oben.left).toBeGreaterThanOrEqual(m.arbeit.right);
      expect(m.oben.right - m.oben.left).toBe(300);
      expect(m.arbeit.right - m.arbeit.left).toBeGreaterThanOrEqual(480);
      expect(m.scroll).toBe(0);
    }, 180000);
  }
  it("⑦ 390 px : une colonne, rien ne déborde, onglets de la bande ≥ 44 px", async () => {
    const k = await szene("k=" + KONTEXT.join(","), 390, kontext, "section.tb-tag");
    expect(k.oben.left).toBeLessThan(k.arbeit.right);
    expect(k.scroll).toBe(0);
    const b = await szene("k=" + KONTEXT.join(","), 390, band);
    for (const h of b.hoehe) expect(h).toBeGreaterThanOrEqual(44);
    expect(b.scroll).toBe(0);
  }, 180000);
});
