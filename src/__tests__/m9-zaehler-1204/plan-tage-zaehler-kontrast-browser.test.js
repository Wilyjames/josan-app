// ============================================================
//  M9 · 04.12.2026 — V-C2-5 (circuit Chromium de l'équipe C de M10) : « Wochenplan en sombre : compteurs contraste 2,4–2,8 ».
//  Mesuré : la barre des jours du téléphone (.wm-tage-leiste, App.jsx « Lot E ») — le compteur de Schichten du jour
//  (i.wm-tag-zahl) gardait C.slate du clair : 2,43:1 sur un jour de week-end, 2,76:1 sur un jour ordinaire, au nuit.
//  L'APP RÉELLE (vite, ?dev=dispo, Geschäftsführung, clés de PROD), Wochenplan, 390×844 tactile, clair ET sombre :
//   ① chaque texte de la barre des jours (jour, date, compteur ; jour ouvert ou non) ≥ 4,5:1 contre son fond composé ;
//   ② la barre existe et porte au moins un compteur (sinon le banc ne prouve rien) ;
//   ③ relevé (non bloquant) de tout autre petit texte du Wochenplan sous 4,5:1 → BANC_BILDER/plan-kontrast.json.
//  Couleurs lues par un canvas (rgb, rgba, color(srgb …), color-mix : tout est ramené à des octets).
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
let server, browser, basis;
const fremd = [];
for (const k of ["VITE_SUPABASE_URL_PRODUKTION", "VITE_SUPABASE_URL_STAGING", "VITE_SUPABASE_URL"]) process.env[k] = "http://127.0.0.1:9";
for (const k of ["VITE_SUPABASE_KEY_PRODUKTION", "VITE_SUPABASE_KEY_STAGING", "VITE_SUPABASE_ANON_KEY"]) process.env[k] = "bidon";
const PROD = { "ui:entete_alle_1123": "an", "ui:entete_modell_1123": "an", "ln:struktur_1203": "an", "ui:zentrale_kopf": "an", "ln:mail_ms_1203": "an" };
const R = {};

const MESSEN = () => {
  const cv = document.createElement("canvas"); cv.width = cv.height = 1; const g = cv.getContext("2d", { willReadFrequently: true });
  const oktett = (c) => { g.clearRect(0, 0, 1, 1); g.fillStyle = "#000"; g.fillStyle = c; g.fillRect(0, 0, 1, 1); const d = g.getImageData(0, 0, 1, 1).data; return { r: d[0], g: d[1], b: d[2], a: d[3] / 255 }; };
  const ueber = (v, h) => ({ r: v.r * v.a + h.r * (1 - v.a), g: v.g * v.a + h.g * (1 - v.a), b: v.b * v.a + h.b * (1 - v.a), a: 1 });
  const lum = ({ r, g: gg, b }) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(r) + 0.7152 * f(gg) + 0.0722 * f(b); };
  const fond = (e) => { const s = []; let n = e; while (n) { const c = oktett(getComputedStyle(n).backgroundColor); if (c.a > 0) { s.push(c); if (c.a >= 1) break; } n = n.parentElement; }
    let f = s.length && s[s.length - 1].a >= 1 ? s.pop() : oktett(getComputedStyle(document.body).backgroundColor); for (let i = s.length - 1; i >= 0; i--) f = ueber(s[i], f); return f; };
  const kontrast = (e) => { const f = fond(e), t = ueber(oktett(getComputedStyle(e).color), f), a = lum(t), b = lum(f); return Math.round(((Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05)) * 100) / 100; };
  const sichtbar = (e) => { const s = getComputedStyle(e), r = e.getBoundingClientRect(); return s.visibility !== "hidden" && s.display !== "none" && r.width > 0 && r.height > 0 && parseFloat(s.opacity) > 0; };
  const pfad = (e) => { const t = []; for (let n = e, i = 0; n && i < 3; i++, n = n.parentElement) t.unshift(n.tagName.toLowerCase() + (typeof n.className === "string" && n.className.trim() ? "." + n.className.trim().split(/\s+/).slice(0, 2).join(".") : "")); return t.join(" > "); };
  const leiste = document.querySelector(".wm-tage-leiste");
  const tage = leiste ? [...leiste.querySelectorAll(".wm-tag-knopf :is(b,span,i)")].filter((e) => sichtbar(e) && e.textContent.trim() && !e.classList.contains("wm-tag-rot"))
    .map((e) => ({ was: e.tagName.toLowerCase() + (e.className ? "." + e.className : ""), text: e.textContent.trim(), fokus: e.closest(".wm-fokus") ? 1 : 0, k: kontrast(e), farbe: getComputedStyle(e).color })) : null;
  const andere = [...document.querySelectorAll("main *")].filter((e) => [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim()) && sichtbar(e) && parseFloat(getComputedStyle(e).fontSize) <= 13 && !(leiste && leiste.contains(e)))
    .map((e) => ({ k: kontrast(e), text: e.textContent.trim().slice(0, 30), pfad: pfad(e) })).filter((x) => x.k < 4.5);
  return { tage, andere };
};

beforeAll(async () => {
  server = await createServer({ root: WURZEL, configFile: path.join(WURZEL, "vite.config.js"), logLevel: "error", server: { port: 0, host: "127.0.0.1", hmr: false } });
  await server.listen();
  basis = "http://127.0.0.1:" + server.httpServer.address().port;
  browser = await chromium.launch();
  for (const dunkel of [false, true]) {
    const k = dunkel ? "dunkel" : "hell";
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, locale: "de-DE", timezoneId: "Europe/Berlin", colorScheme: dunkel ? "dark" : "light" });
    await ctx.route(/.*/, (r) => { const u = r.request().url(); if (/^(data|blob):/.test(u) || u.startsWith(basis)) return r.continue(); fremd.push(u.slice(0, 80)); return r.abort(); });
    const p = await ctx.newPage();
    await p.goto(basis + "/?dev=dispo");
    await p.getByText("Geschäftsführung", { exact: true }).first().click();
    await p.waitForSelector("[data-view]", { state: "attached", timeout: 120000 });
    // en chaîne : vitest réécrirait un import() écrit dans une fonction ; ici c'est le module de l'APP (même URL vite)
    await p.evaluate(`import("/src/data/backendFlag.js").then((m) => m._readFromFuerBank(${JSON.stringify(PROD)}))`);
    await p.evaluate(() => { const el = document.querySelector('[data-view="plan"]'); if (el) el.click(); });
    await p.waitForSelector(".wm-tage-leiste", { timeout: 60000 }).catch(() => {});
    await p.evaluate((d) => document.documentElement.setAttribute("data-theme", d ? "dark" : "light"), dunkel);
    await p.waitForTimeout(1200);
    R[k] = await p.evaluate(MESSEN);
    if (BILDER) { fs.mkdirSync(BILDER, { recursive: true }); const l = await p.$(".wm-tage-leiste"); if (l) await l.screenshot({ path: path.join(BILDER, `plan-tage-390-${k}.png`) }); }
    await ctx.close();
  }
  if (BILDER) fs.writeFileSync(path.join(BILDER, "plan-kontrast.json"), JSON.stringify(R, null, 1));
}, 600000);
afterAll(async () => { if (browser) await browser.close(); if (server) await server.close(); expect(fremd, "aucune requête hors 127.0.0.1").toEqual([]); });

describe("Wochenplan au téléphone : les compteurs de la barre des jours se lisent, clair et sombre", () => {
  for (const k of ["hell", "dunkel"]) {
    it(`${k} ② la barre des jours est là, avec au moins un compteur`, () => {
      expect(R[k] && R[k].tage, "barre des jours absente").toBeTruthy();
      expect(R[k].tage.filter((x) => /wm-tag-zahl/.test(x.was)).length).toBeGreaterThan(0);
    });
    it(`${k} ① chaque texte de la barre des jours ≥ 4,5:1`, () => {
      for (const x of R[k].tage) expect(x.k, `${x.was} « ${x.text} »${x.fokus ? " (jour ouvert)" : ""} ${x.farbe}`).toBeGreaterThanOrEqual(4.5);
    });
  }
});
