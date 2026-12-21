// ============================================================
//  ABLÄUFE 1218 — l'intérieur d'un Ablauf dans Chromium (scène browser/planspiel.jsx ?innen=1&ablauf=1, ville générée, lecteur
//  et vue de PLANSPIEL-2) ; l'Ablauf s'ouvre comme la Liste l'ouvre (PL_SEITE.innen("ablauf.<id 1217>")) :
//   ① clé AUS (?ablauf absent) : rien ne s'ouvre, la ville reste ;
//   ② AN, Leitung, 1280 : le titre allemand du catalogue, la semaine, aucun « Einstellen » ; « KW → » déplace LE curseur de la
//      ville (PL.bauWoche) et l'intérieur se relit sur cette KW ; « Diese Woche » revient ; Échap rend la ville ;
//   ③ « Danach » : l'Ablauf suivant s'ouvre un niveau plus haut (le fil le garde) ; « Zurück » revient au premier ;
//   ④ avec ZEIT (?zeit=1) : « ← KW » déplace le Zeitregler (Vergangenheit), la ligne de la semaine reste dans la couche, rien de ce
//      qui n'est lu que pour maintenant n'est montré (« nicht gelesen ») ; « Jetzt » revient ;
//   ⑤ 390 / 768 / 1440 / 1920, clair et sombre : la couche couvre la ville, aucun défilement horizontal ; RELEVES=<dossier> : les
//      captures. Aucune erreur de console ;
//   ⑥ depuis l'intérieur d'un domaine (Anträge, abl.auslagen) : « Ablauf öffnen » d'une ligne « Abläufe » (PLANSPIEL-2, ablaufZiel)
//      ouvre l'intérieur de CET Ablauf un niveau plus haut ; Échap revient ; clé AUS : aucun bouton « Ablauf öffnen ».
//  DONNÉES INVENTÉES (« (erfunden) ») ; l'Ablauf est celui du catalogue 1217 (lesen/ablaeufeKatalog1217.gen.json).
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { createServer } from "vite";
import { chromium } from "playwright";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../../../..");
const SEITE = "/src/modules/planspiel1215/host/__tests__/browser/planspiel.html";
const RELEVES = process.env.RELEVES || "";
const ID = "kraftstoff.ablauf.leitstandPruefung", TITEL = "Tankbeleg prüfen (Leitstand)", NAECHSTER = "Tankbeleg einreichen (Mitarbeiter)";
let server, browser, basis;
beforeAll(async () => {
  server = await createServer({ root: WURZEL, configFile: path.join(WURZEL, "vite.config.js"), logLevel: "error", server: { port: 0, host: "127.0.0.1", hmr: false }, optimizeDeps: { noDiscovery: false } });
  await server.listen(); basis = "http://127.0.0.1:" + server.httpServer.address().port; browser = await chromium.launch();
}, 120000);
afterAll(async () => { if (browser) await browser.close(); if (server) await server.close(); });

const oeffnen = async ({ ablauf = true, zeit = false, profil = "chefin", breite = 1280, hoehe = 900, dark = false, skala = 1, warten = 900 } = {}) => {
  const context = await browser.newContext({ viewport: { width: breite, height: hoehe }, deviceScaleFactor: skala });
  const page = await context.newPage();
  // le canal des droits de l'app vers le port mort de la scène : seule cette erreur-là est écartée (même règle que
  // montagen-browser-1218), toute autre erreur de console fait échouer le banc
  const HAFEN_TOT = /^WebSocket connection to 'ws:\/\/127\.0\.0\.1:9\/realtime\/|^\[realtime\] rechte_rt : Kanal abgewiesen/;
  const fehler = []; page.on("pageerror", (e) => fehler.push(e.message)); page.on("console", (m) => { if (m.type() === "error" && !HAFEN_TOT.test(m.text())) fehler.push(m.text()); });
  await page.route("**/*", (r) => { const u = new URL(r.request().url()); return u.hostname === "127.0.0.1" ? r.continue() : r.abort(); });
  await page.goto(`${basis}${SEITE}?p=${profil}&an=1&bau=1&design=1&innen=1${ablauf ? "&ablauf=1" : ""}${zeit ? "&zeit=1" : ""}${dark ? "&dark=1" : ""}`, { timeout: 120000 });
  await page.waitForSelector('[data-anker="mein-zwilling"]', { timeout: 90000 });
  await page.click('[data-geste="planspiel-reiter-planspiel"]');
  await page.waitForFunction(() => window.PL_BEREIT === true, null, { timeout: 90000 });
  await page.waitForFunction(() => !!(window.PL_APP && window.PL_APP.einstellen), null, { timeout: 90000 });
  if (zeit) await page.waitForSelector(".ps1215 .pl-kopf .pl-zeit .pl-zeitleiste", { timeout: 30000 });
  await page.waitForTimeout(warten);
  return { context, page, fehler };
};
const auf = (page, id = ID) => page.evaluate((i) => !!(window.PL_SEITE && window.PL_SEITE.innen && window.PL_SEITE.innen(`ablauf.${i}`)), id);
const geladen = (page, titel = null) => page.waitForFunction((t) => { const s = document.querySelector(".ps1215 .pl-innen .pli"); if (!s || !s.querySelector(".pi-innen")) return false; const h = s.querySelector("h1"); return !t || (!!h && h.textContent.trim() === t); }, titel, { timeout: 30000 });
const zustand = (page) => page.evaluate(() => {
  const pl = document.querySelector(".ps1215 .pl"), s = document.querySelector(".ps1215 .pl-innen .pli");
  const b = (e) => { if (!e) return null; const r = e.getBoundingClientRect(); return { l: r.left, o: r.top, w: r.width, h: r.height }; };
  const sichtbar = (e) => { if (!e) return ""; const c = e.cloneNode(true); c.querySelectorAll("style,script").forEach((x) => x.remove()); return c.textContent.replace(/\s+/g, " "); };
  const nav = s ? s.querySelector('nav[aria-label="Woche"]') : null, dn = s ? s.querySelector('section[aria-label="Nächste Abläufe"]') : null;
  const z = s ? s.querySelector(".pli-zeit") : null;
  return {
    schicht: !!s, h1: s && s.querySelector("h1") ? s.querySelector("h1").textContent.trim() : null, text: sichtbar(s),
    kw: nav && nav.querySelector(".pi-kw") ? nav.querySelector(".pi-kw").textContent.trim() : null,
    knoepfe: nav ? [...nav.querySelectorAll("button")].map((x) => ({ t: x.textContent.replace(/\s+/g, " ").trim(), aus: x.disabled })) : [],
    danach: dn ? [...dn.querySelectorAll("button")].map((x) => x.textContent.replace(/\s+/g, " ").replace(/\s*→$/, "").trim()) : [],
    einstellen: !!(s && s.querySelector(".pli-einst")), zeile: z ? z.textContent.replace(/\s+/g, " ").trim() : null,
    pfad: s ? [...s.querySelectorAll(".pi-pfad .pi-krumel, .pli-pfad li")].map((e) => e.textContent.trim()) : [],
    bauWoche: window.PL && window.PL.bauWoche ? window.PL.bauWoche() : null, zeit: window.PL_APP && window.PL_APP.zeit ? { jetzt: window.PL_APP.zeit.jetzt, art: window.PL_APP.zeit.art } : null,
    boxPl: b(pl), boxSchicht: b(s), scrollX: document.documentElement.scrollWidth - document.documentElement.clientWidth,
  };
});
const plus7 = (d) => { const t = new Date(`${d}T12:00:00Z`); t.setUTCDate(t.getUTCDate() + 7); return t.toISOString().slice(0, 10); };
const knopf = (page, text) => page.evaluate((t) => { const s = document.querySelector(".ps1215 .pl-innen .pli"); const k = s && [...s.querySelectorAll("button")].find((x) => x.textContent.replace(/\s+/g, " ").includes(t)); if (!k) return false; k.click(); return true; }, text);

describe("ABLÄUFE 1218 · Chromium", () => {
  it("① clé AUS : « ablauf.<id> » n'ouvre rien, la ville reste", async () => {
    const { context, page, fehler } = await oeffnen({ ablauf: false });
    try {
      expect(await auf(page)).toBe(false);
      await page.waitForTimeout(400);
      expect((await zustand(page)).schicht).toBe(false);
      expect(fehler).toEqual([]);
    } finally { await context.close(); }
  }, 300000);

  it("② AN, Leitung : le titre, la semaine de la ville, aucun Einstellen ; KW → et « Diese Woche » ; Échap", async () => {
    const { context, page, fehler } = await oeffnen();
    try {
      expect(await auf(page)).toBe(true);
      await geladen(page, TITEL);
      const z = await zustand(page);
      expect(z.h1).toBe(TITEL);
      expect(z.pfad).toEqual(["Stadt", TITEL]);   // aucun quartier inventé (le repli de PL.heim)
      expect(z.kw).toMatch(/^KW \d{1,2}/);
      expect(z.einstellen).toBe(false);
      expect(z.danach).toContain(NAECHSTER);
      expect(z.text).not.toMatch(/\b(ablaufStufen|autopilotStufen|netzVerlauf|profilNamen)\b/);
      const vor = z.bauWoche;
      expect(vor).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      const weiter = z.knoepfe.findIndex((k) => /→$/.test(k.t));
      expect(weiter).toBeGreaterThan(-1);
      await page.evaluate((i) => document.querySelectorAll('.ps1215 .pl-innen nav[aria-label="Woche"] button')[i].click(), weiter);
      await page.waitForFunction((v) => window.PL.bauWoche() !== v, vor, { timeout: 15000 });
      await page.waitForFunction((k) => { const e = document.querySelector('.ps1215 .pl-innen nav[aria-label="Woche"] .pi-kw'); return !!e && e.textContent.trim() !== k; }, z.kw, { timeout: 15000 });
      const n = await zustand(page);
      expect(n.bauWoche).toBe(plus7(vor));   // LE curseur de la ville a suivi
      expect(n.h1).toBe(TITEL);   // le même niveau, relu
      expect(n.knoepfe.some((k) => k.t === "Diese Woche")).toBe(true);
      expect(await knopf(page, "Diese Woche")).toBe(true);
      await page.waitForFunction((v) => window.PL.bauWoche() === v, vor, { timeout: 15000 });
      await page.waitForFunction((k) => { const e = document.querySelector('.ps1215 .pl-innen nav[aria-label="Woche"] .pi-kw'); return !!e && e.textContent.trim() === k; }, z.kw, { timeout: 15000 });
      await page.keyboard.press("Escape"); await page.waitForTimeout(300);
      expect((await zustand(page)).schicht).toBe(false);
      expect(fehler).toEqual([]);
    } finally { await context.close(); }
  }, 300000);

  it("③ « Danach » : l'Ablauf suivant un niveau plus haut ; « Zurück » revient", async () => {
    const { context, page, fehler } = await oeffnen();
    try {
      expect(await auf(page)).toBe(true);
      await geladen(page, TITEL);
      expect(await knopf(page, NAECHSTER)).toBe(true);
      await geladen(page, NAECHSTER);
      const z = await zustand(page);
      expect(z.h1).toBe(NAECHSTER);
      expect(z.pfad).toEqual(["Stadt", TITEL, NAECHSTER]);
      await page.keyboard.press("Escape");
      await geladen(page, TITEL);
      expect((await zustand(page)).h1).toBe(TITEL);
      expect(fehler).toEqual([]);
    } finally { await context.close(); }
  }, 300000);

  it("④ avec ZEIT : « ← KW » déplace le Zeitregler ; la ligne de la semaine dans la couche ; « nicht gelesen » ; Jetzt revient", async () => {
    const { context, page, fehler } = await oeffnen({ zeit: true });
    try {
      expect(await auf(page)).toBe(true);
      await geladen(page, TITEL);
      const z = await zustand(page);
      expect(z.zeit && z.zeit.jetzt).toBe(true);
      expect(z.zeile).toBeNull();
      const zurueck = z.knoepfe.findIndex((k) => /^←/.test(k.t));
      expect(zurueck).toBe(0);
      await page.evaluate(() => document.querySelector('.ps1215 .pl-innen nav[aria-label="Woche"] button').click());
      await page.waitForFunction(() => !!(window.PL_APP.zeit && window.PL_APP.zeit.jetzt === false), null, { timeout: 15000 });
      await page.waitForSelector(".ps1215 .pl-innen .pli > .pli-zeit", { timeout: 15000 });
      await page.waitForFunction((k) => { const e = document.querySelector('.ps1215 .pl-innen nav[aria-label="Woche"] .pi-kw'); return !!e && e.textContent.trim() !== k; }, z.kw, { timeout: 15000 });
      const n = await zustand(page);
      expect(n.zeit.art).toBe("vergangenheit");
      expect(n.zeile).toMatch(/Vergangenheit · KW \d+/);
      expect(n.zeile).toContain("Nur lesen");
      expect(n.text).toContain("nicht gelesen");
      expect(n.einstellen).toBe(false);
      await page.evaluate(() => window.PL_APP.zeitSetzen(null));
      await page.waitForFunction(() => window.PL_APP.zeit.jetzt === true, null, { timeout: 15000 });
      await page.waitForFunction(() => !document.querySelector(".ps1215 .pl-innen .pli > .pli-zeit"), null, { timeout: 15000 });
      expect(fehler).toEqual([]);
    } finally { await context.close(); }
  }, 300000);

  it("⑥ depuis l'intérieur d'un domaine : « Ablauf öffnen » ouvre l'Ablauf un niveau plus haut ; clé AUS : aucun bouton", async () => {
    for (const ablauf of [true, false]) {
      const { context, page, fehler } = await oeffnen({ ablauf });
      try {
        expect(await page.evaluate(() => window.PL_SEITE.innen("abl.auslagen"))).toBe(true);
        await geladen(page);
        await page.evaluate(() => { const t = [...document.querySelectorAll(".ps1215 .pl-innen .pli details, .ps1215 .pl-innen .pli summary")]; for (const e of t) if (e.tagName === "DETAILS") e.open = true; });
        const vorher = await zustand(page);
        const knoepfe = await page.evaluate(() => [...document.querySelectorAll('.ps1215 .pl-innen .pli button[aria-label^="Ablauf öffnen: "]')].map((b) => b.getAttribute("aria-label").replace("Ablauf öffnen: ", "")));
        if (!ablauf) { expect(knoepfe).toEqual([]); expect(fehler).toEqual([]); continue; }
        expect(knoepfe.length).toBeGreaterThan(0);
        await page.evaluate(() => document.querySelector('.ps1215 .pl-innen .pli button[aria-label^="Ablauf öffnen: "]').click());
        await page.waitForSelector('.ps1215 .pl-innen .pli nav[aria-label="Woche"]', { timeout: 30000 });
        const n = await zustand(page);
        expect(n.h1).toBe(knoepfe[0]);
        expect(n.pfad.length).toBeGreaterThan(vorher.pfad.length);
        await page.keyboard.press("Escape");
        await page.waitForFunction(() => !document.querySelector('.ps1215 .pl-innen .pli nav[aria-label="Woche"]'), null, { timeout: 15000 });
        // le niveau d'avant est remonté (comme ③ : sous charge, un instant sans h1 entre les deux niveaux — FIL 1219, Berlin)
        await geladen(page, vorher.h1);
        expect((await zustand(page)).h1).toBe(vorher.h1);
        expect(fehler).toEqual([]);
      } finally { await context.close(); }
    }
  }, 600000);

  it("⑤ 390 / 768 / 1440 / 1920, clair et sombre : la couche couvre la ville, aucun défilement horizontal", async () => {
    if (RELEVES) fs.mkdirSync(RELEVES, { recursive: true });
    for (const [breite, hoehe] of [[390, 844], [768, 1024], [1440, 900], [1920, 1080]]) {
      for (const dark of [false, true]) {
        const { context, page, fehler } = await oeffnen({ breite, hoehe, dark, skala: RELEVES ? 2 : 1, warten: 600 });
        try {
          expect(await auf(page)).toBe(true);
          await geladen(page, TITEL); await page.waitForTimeout(300);
          const z = await zustand(page);
          expect([breite, dark, z.scrollX <= 0]).toEqual([breite, dark, true]);
          expect(z.boxSchicht.w).toBeGreaterThan(z.boxPl.w * 0.9);
          if (RELEVES) await page.screenshot({ path: path.join(RELEVES, `ablauf-${breite}-${dark ? "dunkel" : "hell"}.png`), fullPage: false });
          expect(fehler).toEqual([]);
        } finally { await context.close(); }
      }
    }
  }, 900000);
});
