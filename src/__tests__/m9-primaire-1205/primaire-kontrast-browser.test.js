// ============================================================
//  M9 · 05.12.2026 — LE BOUTON PRIMAIRE DE LA MAISON (défaut #17 relevé par M12, tâche M3 05:36Z).
//   (1) un primaire DÉSACTIVÉ trop pâle, illisible (« Unterschrift Bauüberwacher vorhanden » sans LN choisi) ;
//   (2) en sombre, le primaire beige pâle (« Zur Unterschrift freigeben », DokumentAnsicht).
//  Les VRAIS écrans, par leurs scènes de banc (vraie feuille, cadre de App, clés de PROD, données inventées, aucun réseau) :
//  DokumentAnsicht (dateien/browser/dokument-ansicht-ln), LN-Versand (projekte/browser/projekt-detail-lnversand),
//  Projekte (projekte/browser/projekt-format) ; 390 et 1280 ; clair et sombre. Le banc ROUGIT si :
//   ① le texte d'un primaire ACTIF est sous 4,5:1 contre le fond du bouton (opacité comprise, posé sur le fond de la page) ;
//   ② le texte d'un primaire DÉSACTIVÉ est sous 4,5:1 contre ce qu'il recouvre (opacité comprise) ;
//   ③ un primaire désactivé ne se distingue plus de l'actif (même fond ET même texte) ;
//   ④ une scène n'a montré aucun primaire (le banc ne prouverait rien).
//  Couleurs lues par un canvas (rgb, color(srgb …), color-mix ramenés en octets). BANC_BILDER : captures + mesure.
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
const DETAIL = "/src/modules/projekte/__tests__/browser/projekt-detail-lnversand.html";
const SZENEN = {
  // DokumentAnsicht : « Zur Unterschrift freigeben » (le primaire beige pâle en sombre)
  dokument: { seite: "/src/modules/dateien/__tests__/browser/dokument-ansicht-ln.html", gehe: async (p) => { await p.waitForSelector("[data-anker='dokument.aktionen']", { timeout: 90000 }); } },
  // Projekte : le détail d'un projet (« Machbarkeit prüfen », primaire actif)
  projekte: { seite: DETAIL, gehe: async (p) => { await p.getByText("Projekt Muster").first().click({ timeout: 90000 }); await p.waitForSelector("[data-anker='projekte.kennzahlen']", { timeout: 90000 }); } },
  // LN-Versand › Verlauf : la ligne de Rücklauf, « Unterschrift Bauüberwacher vorhanden ✓ » désactivé tant qu'aucun LN n'est choisi
  lnversand: { seite: DETAIL, gehe: async (p) => {
    await p.locator("section.zentrale .zentrale-glied").filter({ hasText: "LN-Versand" }).first().click({ timeout: 90000 });
    await p.locator(".lnv .pa2-reit").filter({ hasText: "Verlauf" }).first().click({ timeout: 90000 });
    await p.waitForSelector("[data-anker='ln-versand.ruecklauf'] .btn-prim", { timeout: 90000 });
  } },
};
const KONTEXTE = [[390, "light"], [390, "dark"], [1280, "light"], [1280, "dark"]];
let server, browser, basis;
const fremd = [];
const R = {};

const MESSEN = () => {
  const cv = document.createElement("canvas"); cv.width = cv.height = 1; const g = cv.getContext("2d", { willReadFrequently: true });
  const okt = (c) => { g.clearRect(0, 0, 1, 1); g.fillStyle = "#000"; g.fillStyle = c; g.fillRect(0, 0, 1, 1); const d = g.getImageData(0, 0, 1, 1).data; return { r: d[0], g: d[1], b: d[2], a: d[3] / 255 }; };
  const ueber = (v, h, a = v.a) => ({ r: v.r * a + h.r * (1 - a), g: v.g * a + h.g * (1 - a), b: v.b * a + h.b * (1 - a), a: 1 });
  const lum = ({ r, g: gg, b }) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(r) + 0.7152 * f(gg) + 0.0722 * f(b); };
  const kr = (x, y) => { const a = lum(x), b = lum(y); return Math.round(((Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05)) * 100) / 100; };
  const unter = (e) => { const s = []; let n = e; while (n) { const c = okt(getComputedStyle(n).backgroundColor); if (c.a > 0) { s.push(c); if (c.a >= 1) break; } n = n.parentElement; }
    let f = s.length && s[s.length - 1].a >= 1 ? s.pop() : okt(getComputedStyle(document.body).backgroundColor); for (let i = s.length - 1; i >= 0; i--) f = ueber(s[i], f); return f; };
  const deckung = (e) => { let o = 1; for (let n = e; n; n = n.parentElement) o *= parseFloat(getComputedStyle(n).opacity || "1"); return o; };
  return [...document.querySelectorAll(".btn-prim")].filter((b) => { const r = b.getBoundingClientRect(), s = getComputedStyle(b); return r.width > 0 && r.height > 0 && s.visibility !== "hidden"; }).map((b) => {
    const s = getComputedStyle(b), hinten = unter(b.parentElement), o = deckung(b);
    const knopf = ueber(okt(s.backgroundColor), hinten);            // le fond du bouton, opaque
    const text = ueber(okt(s.color), knopf);                         // le texte sur le bouton
    const fondSicht = ueber(knopf, hinten, o), textSicht = ueber(text, hinten, o);   // ce que l'œil voit (opacité)
    return { text: b.textContent.trim().slice(0, 40), aus: b.disabled || b.getAttribute("aria-disabled") === "true", k: kr(textSicht, fondSicht), deckung: Math.round(o * 100) / 100,
      fond: `rgb(${fondSicht.r | 0},${fondSicht.g | 0},${fondSicht.b | 0})`, farbe: `rgb(${textSicht.r | 0},${textSicht.g | 0},${textSicht.b | 0})`, roh: { bg: s.backgroundColor, color: s.color, opacity: s.opacity } };
  });
};

beforeAll(async () => {
  server = await createServer({ root: WURZEL, configFile: path.join(WURZEL, "vite.config.js"), logLevel: "error", server: { port: 0, host: "127.0.0.1", hmr: false } });
  await server.listen(); basis = "http://127.0.0.1:" + server.httpServer.address().port;
  browser = await chromium.launch();
  for (const [name, sz] of Object.entries(SZENEN)) for (const [w, theme] of KONTEXTE) {
    const k = `${name}-${w}-${theme}`;
    const page = await browser.newPage({ viewport: { width: w, height: 900 } });
    await page.route("**/*", (r) => { const u = new URL(r.request().url()); if (u.hostname === "127.0.0.1" || u.protocol === "data:" || u.protocol === "blob:") return r.continue(); fremd.push(u.href); return r.abort(); });
    await page.goto(`${basis}${sz.seite}?theme=${theme}`);
    await sz.gehe(page).catch(() => {});
    await page.waitForTimeout(800);
    R[k] = await page.evaluate(MESSEN);
    if (BILDER) {
      fs.mkdirSync(BILDER, { recursive: true });
      const p = await page.$(".btn-prim:disabled") || await page.$(".btn-prim");
      if (p) {   // défilement par le DOM (pas d'attente de « stabilité » : certains boutons ont une transition sans fin)
        await p.evaluate((e) => e.scrollIntoView({ block: "center", behavior: "instant" }));
        await page.waitForTimeout(400);   // position relue après coup : un défilement doux finit après l'appel
        const y = await p.evaluate((e) => e.getBoundingClientRect().top);
        const oben = Math.min(Math.max(0, y - 140), 900 - 360);
        await page.screenshot({ path: path.join(BILDER, `primaire-${k}.png`), clip: { x: 0, y: oben, width: w, height: 360 }, animations: "disabled" }).catch(() => {});
      }
    }
    await page.close();
  }
  if (BILDER) fs.writeFileSync(path.join(BILDER, "primaire-messung.json"), JSON.stringify(R, null, 1));
}, 900000);
afterAll(async () => { await browser?.close(); await server?.close(); expect(fremd, "aucune requête hors 127.0.0.1").toEqual([]); });

describe("le bouton primaire de la maison se lit : actif et désactivé, clair et sombre", () => {
  for (const name of Object.keys(SZENEN)) for (const [w, theme] of KONTEXTE) {
    const k = `${name}-${w}-${theme}`;
    it(`${k}`, () => {
      const p = R[k] || [];
      expect(p.length, `${k} : aucun primaire visible`).toBeGreaterThan(0);
      for (const x of p) expect(x.k, `${k} : « ${x.text} »${x.aus ? " (désactivé)" : ""} ${x.farbe} sur ${x.fond}, opacité ${x.deckung}`).toBeGreaterThanOrEqual(4.5);
      const an = p.filter((x) => !x.aus), aus = p.filter((x) => x.aus);
      for (const x of aus) for (const y of an) expect(x.fond === y.fond && x.farbe === y.farbe, `${k} : « ${x.text} » désactivé = actif`).toBe(false);
    });
  }
});
