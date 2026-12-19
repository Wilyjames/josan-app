// ============================================================
//  MONTAGES 1218 — la Zentrale (E6), les Quartiere (E5) et le tampon des sources (QUELLEN) dans Chromium
//  (scène browser/planspiel.jsx ?innen=1&montage=1, ville générée, vues de PLANSPIEL-2) :
//   ① clés du lot AUS (?montage absent) : pas de bouton « Quartiere » ; ap.geld n'ouvre pas la Zentrale ;
//   ② AN, Leitung (chefin), 1280 : ap.geld ouvre la Zentrale dans la couche (« Autopilot », côté « Eingestellt ») ; Échap rend
//      la ville et le focus à l'élément ; aucune erreur de console ;
//   ③ AN, bureau hors Leitung (einsatzleiter) : jamais la Zentrale ; le bouton « Quartiere » ouvre la vue des quartiers
//      (Woche, Garage, Gästehäuser, Lager, Rathaus ; « Katalog » est pour la Leitung) ; Échap rend la ville ;
//   ④ AN : le tampon des sources sous « Stand » d'un intérieur (une Baustelle) : des mots allemands, jamais une clé de code ;
//   ⑤ AN, 390 / 768 / 1440 / 1920, clair et sombre : la couche couvre la ville, aucun défilement horizontal ;
//      RELEVES=<dossier> : les captures de la Zentrale et des Quartiere.
//  DONNÉES INVENTÉES (« (erfunden) »).
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { createServer } from "vite";
import { chromium } from "playwright";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { QUELLE_WORT } from "../innenMotor.jsx";

const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../../../..");
const SEITE = "/src/modules/planspiel1215/host/__tests__/browser/planspiel.html";
const RELEVES = process.env.RELEVES || "";
let server, browser, basis;
beforeAll(async () => {
  server = await createServer({ root: WURZEL, configFile: path.join(WURZEL, "vite.config.js"), logLevel: "error", server: { port: 0, host: "127.0.0.1", hmr: false }, optimizeDeps: { noDiscovery: false } });
  await server.listen(); basis = "http://127.0.0.1:" + server.httpServer.address().port; browser = await chromium.launch();
}, 120000);
afterAll(async () => { if (browser) await browser.close(); if (server) await server.close(); });

const oeffnen = async ({ montage = true, profil = "chefin", breite = 1280, hoehe = 900, dark = false, skala = 1, warten = 900 } = {}) => {
  const context = await browser.newContext({ viewport: { width: breite, height: hoehe }, deviceScaleFactor: skala });
  const page = await context.newPage();
  // Le canal des droits de l'app (src/supabase.js → lib/rechte.js#starteRechte) s'ouvre à la première lecture du serveur — dans
  // l'app il est déjà ouvert depuis la connexion ; dans la scène, le serveur est un port mort (127.0.0.1:9) : seule cette erreur-là
  // est écartée, toute autre erreur de console fait échouer le banc.
  const HAFEN_TOT = /^WebSocket connection to 'ws:\/\/127\.0\.0\.1:9\/realtime\/|^\[realtime\] rechte_rt : Kanal abgewiesen/;
  const fehler = []; page.on("pageerror", (e) => fehler.push(e.message)); page.on("console", (m) => { if (m.type() === "error" && !HAFEN_TOT.test(m.text())) fehler.push(m.text()); });
  await page.route("**/*", (r) => { const u = new URL(r.request().url()); return u.hostname === "127.0.0.1" ? r.continue() : r.abort(); });
  await page.goto(`${basis}${SEITE}?p=${profil}&an=1&bau=1&design=1&innen=1${montage ? "&montage=1" : ""}${dark ? "&dark=1" : ""}`, { timeout: 120000 });
  await page.waitForSelector('[data-anker="mein-zwilling"]', { timeout: 90000 });
  await page.click('[data-geste="planspiel-reiter-planspiel"]');
  await page.waitForFunction(() => window.PL_BEREIT === true, null, { timeout: 90000 });
  await page.waitForFunction(() => !!(window.PL_APP && window.PL_APP.einstellen), null, { timeout: 90000 });
  await page.waitForTimeout(warten);
  return { context, page, fehler };
};
// un élément de l'Autopilot est une maison d'un quartier (PL.karte.haus) : la ville y vole, puis un vrai clic de souris sur la
// maison (le même chemin que l'utilisateur : zelleBei → « haus » → innenAuf)
const da = (page, id) => page.evaluate((i) => !!(window.PL && window.PL.karte && window.PL.karte.haus(i)), id);
const klick = async (page, id) => {
  await page.evaluate((i) => window.PL.karte.hausZeigen(i), id); await page.waitForTimeout(900);
  const p = await page.evaluate((i) => { const K = window.PL.karte, z = K.haus(i), s = K.zuSchirm(z.x, z.y - z.h / 2), r = K.svg().getBoundingClientRect(); return { x: r.left + s.x, y: r.top + s.y }; }, id);
  await page.mouse.click(p.x, p.y);
};
const fokusZurueck = (page) => page.evaluate(() => !!document.activeElement && !!document.activeElement.closest && !!document.activeElement.closest(".ps1215"));
const geladen = (page) => page.waitForFunction(() => { const s = document.querySelector(".ps1215 .pl-innen .pli"); if (!s) return false; if (s.querySelector(".pi-innen")) return true; const st = s.querySelector(".pli-stand"); return !!st && !/Wird gelesen/.test(st.textContent); }, null, { timeout: 20000 });
const zustand = (page) => page.evaluate(() => {
  const pl = document.querySelector(".ps1215 .pl"), s = document.querySelector(".ps1215 .pl-innen .pli");
  const b = (e) => { if (!e) return null; const r = e.getBoundingClientRect(); return { l: r.left, o: r.top, w: r.width, h: r.height }; };
  const q = s ? s.querySelector(".pli-quellen") : null;
  const sichtbar = (e) => { if (!e) return ""; const c = e.cloneNode(true); c.querySelectorAll("style,script").forEach((x) => x.remove()); return c.textContent; };
  const pfad = s ? [...s.querySelectorAll(".pi-pfad li, .pi-pfad .pi-krumel, .pli-pfad li")].map((e) => e.textContent.trim()) : [];
  const h1 = s && s.querySelector("h1") ? s.querySelector("h1").textContent.trim() : null;
  return {
    schicht: !!s, dataInnen: pl.hasAttribute("data-innen"), pfad, h1,
    // la Zentrale : sa vue d'ensemble, ou l'un de ses deux côtés (« Eingestellt » / « Getan ») sous « Autopilot »
    zentrale: !!(s && (s.querySelector('[aria-label="Autopilot und Vernetzung"]') || (pfad.includes("Autopilot") && /^(Eingestellt|Getan)/.test(h1 || "")))),
    knopf: !!document.querySelector('.ps1215 .pl-werk [data-quartiere]'),
    text: sichtbar(s), quellen: q ? [...q.querySelectorAll("[data-quelle]")].map((e) => ({ q: e.dataset.quelle, z: e.dataset.zustand, t: e.textContent })) : null,
    fokus: document.activeElement ? (document.activeElement.dataset.o || document.activeElement.textContent.trim().slice(0, 30)) : null,
    boxPl: b(pl), boxSchicht: b(s), scrollX: document.documentElement.scrollWidth - document.documentElement.clientWidth,
  };
});
const CODE = /\b(weeks|tbStand|profilNamen|rechnreg|uebersicht|faeden|ablaufStufen|schutzRegler|selbststaendigkeit|auftraege|tagesberichte|schichten|mitarbeiter|baustellen|signale|dossiers)\b/;

describe("MONTAGES 1218 · Chromium", () => {
  it("① clés du lot AUS : pas de « Quartiere », ap.geld n'ouvre pas la Zentrale", async () => {
    const { context, page, fehler } = await oeffnen({ montage: false });
    try {
      const z0 = await zustand(page);
      expect(z0.knopf).toBe(false);
      if (await da(page, "ap.geld")) {
        await klick(page, "ap.geld"); await page.waitForTimeout(600);
        const z = await zustand(page);
        expect(z.zentrale).toBe(false);
        await page.keyboard.press("Escape"); await page.waitForTimeout(200);
      }
      expect(fehler).toEqual([]);
    } finally { await context.close(); }
  }, 300000);

  it("② AN, Leitung, 1280 : ap.geld ouvre la Zentrale ; Échap rend la ville et le focus", async () => {
    const { context, page, fehler } = await oeffnen();
    try {
      expect(await da(page, "ap.geld")).toBe(true);
      await klick(page, "ap.geld"); await geladen(page); await page.waitForTimeout(400);
      const z = await zustand(page);
      expect(z.schicht).toBe(true); expect(z.dataInnen).toBe(true); expect(z.zentrale).toBe(true);
      expect(z.text).toMatch(/Autopilot/);
      expect(z.text).toMatch(/Eingestellt/);
      expect(z.boxSchicht).toEqual(z.boxPl);
      await page.keyboard.press("Escape"); await page.waitForTimeout(200);
      let n = await zustand(page);
      if (n.schicht) { await page.keyboard.press("Escape"); await page.waitForTimeout(300); n = await zustand(page); }   // l'auswahl d'abord, puis la ville
      expect(n.schicht).toBe(false); expect(n.dataInnen).toBe(false);
      expect(await fokusZurueck(page)).toBe(true);   // le focus reste dans la ville
      expect(fehler).toEqual([]);
    } finally { await context.close(); }
  }, 300000);

  it("③ AN, bureau hors Leitung : jamais la Zentrale ; « Quartiere » ouvre les quartiers ; Échap rend la ville", async () => {
    const { context, page, fehler } = await oeffnen({ profil: "einsatzleiter" });
    try {
      if (await da(page, "ap.geld")) {
        await klick(page, "ap.geld"); await page.waitForTimeout(600);
        expect((await zustand(page)).zentrale).toBe(false);
        await page.keyboard.press("Escape"); await page.waitForTimeout(300);
        if ((await zustand(page)).schicht) { await page.keyboard.press("Escape"); await page.waitForTimeout(300); }
      }
      expect((await zustand(page)).knopf).toBe(true);
      await page.click(".ps1215 .pl-werk [data-quartiere]"); await geladen(page); await page.waitForTimeout(400);
      const z = await zustand(page);
      expect(z.schicht).toBe(true);
      for (const t of ["Quartiere", "Woche", "Garage", "Gästehäuser", "Lager", "Rathaus", "Katalog"]) expect(z.text).toContain(t);
      // « Katalog » est pour la Leitung : hors Leitung sa tuile dit seulement « nicht freigegeben » et ne s'ouvre pas (CV:956)
      expect(await page.evaluate(() => [...document.querySelectorAll(".ps1215 .pl-innen .pi-karte[aria-disabled='true']")].some((k) => /Katalog/.test(k.textContent) && /nicht freigegeben/.test(k.textContent)))).toBe(true);
      expect(z.text).not.toMatch(/Geheimweg|Musterweg|99[.,]99/);
      await page.keyboard.press("Escape"); await page.waitForTimeout(300);
      const n = await zustand(page);
      expect(n.schicht).toBe(false);
      expect(fehler).toEqual([]);
    } finally { await context.close(); }
  }, 300000);

  it("④ AN : le tampon des sources d'un intérieur de domaine — mots allemands, jamais une clé de code", async () => {
    const { context, page, fehler } = await oeffnen();
    try {
      // un bâtiment de la ville dont l'intérieur déclare ses sources (lesen/innen/_innen.js#standBauen) : Wochenplan, Anträge, …
      const id = await page.evaluate(async () => {
        const I = window.PL_APP.innen;
        for (const i of [...document.querySelectorAll(".ps1215 .o[data-o]")].map((e) => e.dataset.o)) {
          const w = I.was(i); if (!w || w.art !== "innen") continue;
          let r = null; try { r = await I.lesen(w.ref); } catch { r = null; }
          if (r && r.art === "innen" && r.modell && r.modell.stand && r.modell.stand.quellen && Object.keys(r.modell.stand.quellen).length) return i;
        }
        return null;
      });
      expect(id).toBeTruthy();
      await page.focus(`.ps1215 .o[data-o="${id}"]`); await page.keyboard.press("Enter"); await geladen(page); await page.waitForTimeout(400);
      const z = await zustand(page);
      expect(Array.isArray(z.quellen)).toBe(true);
      expect(z.quellen.length).toBeGreaterThan(0);
      const namen = z.quellen.map((x) => x.q);
      expect(namen.every((n) => Object.values(QUELLE_WORT).includes(n) || /^[A-ZÄÖÜ]/.test(n)), namen.join(", ")).toBe(true);
      for (const x of z.quellen) { expect(x.q).toMatch(/^[A-ZÄÖÜ]/); expect(x.t).not.toMatch(CODE); expect(x.t).toMatch(/^Stand /); }
      expect(z.quellen.filter((x) => x.z === "gelesen").every((x) => /\d\d:\d\d/.test(x.t))).toBe(true);
      expect(z.quellen.filter((x) => x.z !== "gelesen").every((x) => !/\d\d:\d\d/.test(x.t))).toBe(true);
      expect(fehler).toEqual([]);
    } finally { await context.close(); }
  }, 300000);

  it("⑤ AN, 390 / 768 / 1440 / 1920, clair et sombre : la couche couvre la ville, aucun défilement horizontal", async () => {
    const ziel = RELEVES ? path.resolve(WURZEL, RELEVES) : null;
    if (ziel) fs.mkdirSync(ziel, { recursive: true });
    for (const breite of [390, 768, 1440, 1920]) {
      for (const dark of [false, true]) {
        for (const was of ["zentrale", "quartiere"]) {
          const { context, page, fehler } = await oeffnen({ breite, hoehe: breite < 600 ? 844 : 900, dark, skala: ziel ? 2 : 1 });
          try {
            if (was === "quartiere") {   // le bouton est visible ET au-dessus de tout à cette largeur (pas sous les onglets)
              expect(await page.evaluate(() => { const b = document.querySelector(".ps1215 .pl-werk [data-quartiere]"); if (!b) return false; const r = b.getBoundingClientRect(); const o = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return r.width > 0 && !!o && b.contains(o); })).toBe(true);
            }
            if (was === "zentrale") await klick(page, "ap.geld"); else await page.click(".ps1215 .pl-werk [data-quartiere]");
            await geladen(page); await page.waitForTimeout(500);
            const z = await zustand(page);
            expect(z.schicht).toBe(true);
            expect(z.boxSchicht).toEqual(z.boxPl);
            expect(z.scrollX).toBeLessThanOrEqual(0);
            if (ziel) await page.screenshot({ path: path.join(ziel, `montage-${was}-${breite}-${dark ? "dunkel" : "hell"}.png`) });
            expect(fehler).toEqual([]);
          } finally { await context.close(); }
        }
      }
    }
  }, 900000);
});
