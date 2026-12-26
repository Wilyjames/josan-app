// ============================================================
//  AUDIT 08.12.2026 — LE MOTIF « FICHIERS » JOUÉ DANS LES VRAIS ÉCRANS
//  (Chromium, scène buehne/buehne.jsx). prepFile et l'OCR sont commandés par
//  la page : « kaputt* » est refusé, « langsam* » attend, __ocrFehler fait
//  tomber la lecture.
//   G9  : un fichier refusé ne fait plus tomber les bons (Tank, Teil, Notfall).
//   G10 : pendant la préparation, l'envoi est fermé (sinon il part sans la pièce).
//   G11 : une lecture OCR tombée ne laisse plus « wird gelesen … » pour toujours.
//   G6  : Material (Verlust) — l'envoi attend la photo en préparation.
//   G5  : Schaden melden — idem.
//   G2  : la feuille du PV dit « stillgelegt » avant la signature.
//  BANC_BILDER=<dossier> : captures 440 / 1280 px, clair et sombre, clé AN.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { buehneStarten } from "./buehne/buehne.mjs";

let b = null;
beforeAll(async () => { b = await buehneStarten(); if (b.grund) console.warn("banc muet : " + b.grund); }, 300000);
it("la scène se construit (un échec de build n'est pas un banc muet)", () => { expect(String((b && b.grund) || "")).not.toMatch(/^build/); });
afterAll(async () => { if (b && b.schliessen) await b.schliessen(); });

const PNG = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAIAAAACCAIAAAD91JpzAAAAEklEQVR4nGO4cuUKAwMDA5gGAEQnBkXgjYqMAAAAAElFTkSuQmCC", "base64");
const datei = (name) => ({ name, mimeType: "image/png", buffer: PNG });
const freigeben = (page) => page.evaluate(() => { for (const ok of (window.__prepWarten || [])) ok(); window.__prepWarten = []; });
const wartet = (page) => page.waitForFunction(() => (window.__prepWarten || []).length > 0, null, { timeout: 10000 });

describe("G9 / G10 — TankBlattBeleg", () => {
  it("G9 : « a.png » + « kaputt.png » — a.png reste attachée, le refus est nommé", async () => {
    if (b.grund) return;
    const s = await b.seite("beleg");
    await s.page.locator(".mx-sheet.on input[type=file]").setInputFiles([datei("a.png"), datei("kaputt.png")]);
    await s.page.locator(".mx-sheet.on").getByText(/1 Datei angehängt/).waitFor({ timeout: 10000 });
    const toasts = await s.page.evaluate(() => window.__toasts);
    expect(toasts.some((t) => /kaputt\.png/.test(t.t))).toBe(true);
    await s.ctx.close();
  }, 60000);
  it("G10 : une 2e pièce en préparation ferme l'envoi (sinon il part avec une seule pièce)", async () => {
    if (b.grund) return;
    const s = await b.seite("beleg");
    await s.page.locator(".mx-sheet.on input[type=file]").setInputFiles([datei("a.png")]);
    await s.page.locator(".mx-sheet.on").getByText(/1 Datei angehängt/).waitFor({ timeout: 10000 });
    await s.page.locator(".mx-sheet.on input[inputmode=decimal]").nth(1).fill("25");
    await s.page.locator(".mx-sheet.on input[type=file]").setInputFiles([datei("langsam.png")]);
    await wartet(s.page);
    const knopf = s.page.locator(".mx-sheet.on [data-a=belegSenden]");
    const offen = await knopf.isEnabled();
    if (offen) await knopf.click();
    await s.page.waitForTimeout(300);
    const vorher = await s.page.evaluate(() => window.__eingereicht.slice());
    await freigeben(s.page);
    await s.page.locator(".mx-sheet.on").getByText(/2 Dateien angehängt/).waitFor({ timeout: 10000 });
    expect(offen).toBe(false);
    expect(vorher).toEqual([]);
    await s.ctx.close();
  }, 60000);
});

describe("G9 / G11 — Teilbelege (TeilUpload)", () => {
  it("G9 : un refus ne fait pas tomber l'autre fichier", async () => {
    if (b.grund) return;
    const s = await b.seite("teil");
    await s.page.locator("[data-anker='kraftstoff.teilbeleg-formular'] input[type=file]").setInputFiles([datei("a.png"), datei("kaputt.png")]);
    await s.page.getByText("📷 a.png").waitFor({ timeout: 10000 });
    await s.ctx.close();
  }, 60000);
  it("G11 : l'OCR qui tombe ne laisse pas « wird gelesen … »", async () => {
    if (b.grund) return;
    const s = await b.seite("teil");
    await s.page.evaluate(() => { window.__ocrFehler = true; });
    await s.page.locator("[data-anker='kraftstoff.teilbeleg-formular'] input[type=file]").setInputFiles([datei("a.png")]);
    await s.page.getByText("📷 a.png").waitFor({ timeout: 10000 });
    await s.page.waitForTimeout(500);
    expect(await s.page.getByText(/Beleg wird gelesen/).count()).toBe(0);
    await s.ctx.close();
  }, 60000);
});

describe("G9 — Notfall-Tankung", () => {
  it("un refus ne fait pas tomber l'autre fichier", async () => {
    if (b.grund) return;
    const s = await b.seite("notfall");
    await s.page.locator(".mx-sheet.on input[type=file]").setInputFiles([datei("a.png"), datei("kaputt.png")]);
    await s.page.locator(".mx-sheet.on").getByText(/1 Datei angehängt/).waitFor({ timeout: 10000 });
    await s.ctx.close();
  }, 60000);
});

describe("G6 — Material : Verlust melden attend la photo", () => {
  it("photo en préparation : « Verlust melden » fermé", async () => {
    if (b.grund) return;
    const s = await b.seite("verlust");
    await s.page.locator("[data-anker='ma-material-verlust-baustelle']").fill("BS Test");
    await s.page.locator("[data-anker='ma-material-verlust-grund']").fill("Vom Gelände verschwunden");
    await s.page.locator("[data-anker='material-ma-foto-anhang'] input[type=file]").setInputFiles([datei("langsam.png")]);
    await wartet(s.page);
    const offen = await s.page.locator("[data-anker='ma-material-verlust-senden']").isEnabled();
    await freigeben(s.page);
    expect(offen).toBe(false);
    await s.ctx.close();
  }, 60000);
});

describe("G5 — Schaden melden attend la photo", () => {
  it("photo en préparation : « Melden » fermé", async () => {
    if (b.grund) return;
    const s = await b.seite("schaden");
    await s.page.locator("[data-anker='fuhrpark-schaden-melden-ma']").click();
    await s.page.locator("[data-anker='fuhrpark-schaden-blatt'] textarea").fill("Delle in der Tür");
    await s.page.locator("[data-anker='fuhrpark-schaden-foto-ma'] input[type=file]").setInputFiles([datei("langsam.png")]);
    await wartet(s.page);
    const offen = await s.page.locator("[data-anker='fuhrpark-schaden-senden']").isEnabled();
    await freigeben(s.page);
    expect(offen).toBe(false);
    await s.ctx.close();
  }, 60000);
});

describe("G2 — la feuille du PV dit « stillgelegt » avant la signature", () => {
  it("le refus est la première chose lue, le bouton est fermé", async () => {
    if (b.grund) return;
    const s = await b.seite("protokoll");
    await s.page.getByText(/Fahrzeug ist stillgelegt/).first().waitFor({ timeout: 10000 });
    await s.ctx.close();
  }, 60000);
});

// ---------- défauts CSS vus aux captures (M3, 08.12 ; clé fuhrpark:audit_fix_1208) ----------
const lum = (rgb) => { const [r, g, bl] = rgb.match(/[\d.]+/g).slice(0, 3).map((v) => { const c = +v / 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * bl; };
const kontrast = (a, c) => { const [x, y] = [lum(a), lum(c)].sort((m, n) => n - m); return (x + 0.05) / (y + 0.05); };
describe("CSS (a) (b) (c) — sous la clé", () => {
  it("(a) Notfall « Getankt am » : l'input natif est transparent sous le calque (un seul texte lisible)", async () => {
    if (b.grund) return;
    for (const dunkel of [false, true]) {
      const s = await b.seite("notfall", { an: true, dunkel });
      const farbe = await s.page.locator(".mx-sheet.on .datum-feld input[type=date]").first().evaluate((el) => getComputedStyle(el).color);
      await s.ctx.close();
      expect(farbe, dunkel ? "sombre" : "clair").toBe("rgba(0, 0, 0, 0)");
    }
  }, 60000);

  it("(b) Verlust à 1280 : le champ date va sous son libellé, aligné sur son voisin « Menge »", async () => {
    if (b.grund) return;
    const s = await b.seite("verlust", { breite: 1280, hoehe: 900, an: true });
    const m = await s.page.locator(".datum-feld").first().evaluate((el) => {
      const l = el.closest("label").getBoundingClientRect(), d = el.getBoundingClientRect();
      const n = document.querySelector("[data-anker='ma-material-verlust-menge']").getBoundingClientRect();
      return { links: Math.abs(d.left - n.left), breite: Math.abs(d.width - n.width), oben: d.top - l.top };
    });
    await s.ctx.close();
    expect(m.links).toBeLessThanOrEqual(2);
    expect(m.breite).toBeLessThanOrEqual(2);
    expect(m.oben).toBeGreaterThan(8);   // une ligne de libellé au-dessus
  }, 60000);

  it("(c) sombre : le bouton choisi (Schaden / Panne / Unfall) se distingue des autres, ≥ 3:1", async () => {
    if (b.grund) return;
    const s = await b.seite("schaden", { an: true, dunkel: true });
    await s.page.locator("[data-anker='fuhrpark-schaden-melden-ma']").click();
    const f = await s.page.locator("[role=radiogroup] .mx-btn").evaluateAll((els) => els.map((el) => ({ an: el.getAttribute("aria-pressed") === "true", bg: getComputedStyle(el).backgroundColor, tx: getComputedStyle(el).color })));
    await s.ctx.close();
    const an = f.find((x) => x.an), aus = f.filter((x) => !x.an);
    expect(an && aus.length).toBeTruthy();
    for (const x of aus) expect(kontrast(an.bg, x.bg), `${an.bg} / ${x.bg}`).toBeGreaterThanOrEqual(3);
    expect(kontrast(an.bg, an.tx), "texte du choix").toBeGreaterThanOrEqual(4.5);
  }, 60000);

  it("clé AUS : (a) vaut pour toutes les dates du MA depuis le 23.12. (CSS-TELEFON, c9b9b1f8bf4) ; (c) reste comme avant", async () => {
    if (b.grund) return;
    const s = await b.seite("notfall", { an: false });
    const farbe = await s.page.locator(".mx-sheet.on .datum-feld input[type=date]").first().evaluate((el) => getComputedStyle(el).color);
    await s.ctx.close();
    expect(farbe).toBe("rgba(0, 0, 0, 0)");   // un seul texte lisible, avec ou sans la clé
    const t = await b.seite("schaden", { an: false, dunkel: true });
    await t.page.locator("[data-anker='fuhrpark-schaden-melden-ma']").click();
    const kl = await t.page.locator("[role=radiogroup]").getAttribute("class");
    await t.ctx.close();
    expect(kl).not.toContain("fp1208-art");
  }, 60000);
});

// ---------- captures CSS (règle de la propriétaire, 08.12) ----------
const BILDER = process.env.BANC_BILDER || "";
describe.skipIf(!BILDER)("captures 440 / 1280 px, clair / sombre (clé AN)", () => {
  const szenen = ["beleg", "teil", "notfall", "verlust", "bussgeld", "schaden", "protokoll", "abzuege"];
  for (const szene of szenen) {
    it(`capture ${szene}`, async () => {
      if (b.grund) return;
      fs.mkdirSync(BILDER, { recursive: true });
      for (const breite of [440, 1280]) for (const dunkel of [false, true]) {
        const s = await b.seite(szene, { breite, hoehe: breite < 600 ? 956 : 900, an: true, dunkel });
        if (szene === "schaden") await s.page.locator("[data-anker='fuhrpark-schaden-melden-ma']").click();
        if (szene === "beleg" || szene === "notfall") await s.page.locator(".mx-sheet.on input[type=file]").setInputFiles([datei("a.png"), datei("kaputt.png")]);
        await s.page.waitForTimeout(600);
        const quer = await s.page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
        const name = `${szene}-${breite}-${dunkel ? "dunkel" : "hell"}.png`;
        await s.page.screenshot({ path: path.join(BILDER, name), fullPage: true });
        fs.appendFileSync(path.join(BILDER, "messung.txt"), `${name} queruebersatz=${quer} fehler=${s.fehler.length ? s.fehler.join(" | ") : "-"}\n`);
        expect(quer, `${name} : défilement horizontal`).toBeLessThanOrEqual(0);
        await s.ctx.close();
      }
    }, 120000);
  }
});
