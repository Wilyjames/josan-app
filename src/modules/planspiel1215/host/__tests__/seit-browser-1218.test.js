// ============================================================
//  FIL 1218 · E3 — le journal « Seit deinem letzten Blick » dans la ville, dans Chromium (scène browser/planspiel.jsx ?seit=…,
//  ville générée ; Verlauf inventé passé par la porte de la scène — dans l'app : tabelleLesen({ von, max: 200 })). Audit H3, CV:779 ;
//  lecteur lesen/fil.js et vue seit/SeitBlick.jsx de PLANSPIEL-2 :
//   ① clé AUS (?seit absent) : aucune place, aucune feuille, rien de lu, la ville d'hier ;
//   ② AN, Leitung, 1280 : le journal dans l'en-tête — « 7 Ereignisse » (8 entrées, la paie retirée), l'heure « von » = minuit de
//      Berlin (aucun regard sur ce poste), les bâtiments touchés, aucune trace de la paie ;
//   ③ AN : un bâtiment qui a un univers l'ouvre — Garage → « Stadt › Quartiere › Garage » (E5), Zentrale → « Stadt › Autopilot »,
//      « Eingestellt » choisi (E6) ; Échap remonte d'un niveau, puis rend la ville ;
//   ④ AN : un bâtiment sans univers (Post), ou un univers refusé (clés des Quartiere AUS) : ses lignes soulignées, un second clic
//      rend tout ;
//   ⑤ journal éteint (?seit=aus) : « Verlauf nicht gelesen », jamais « 0 » ; rien depuis (?seit=leer) : « 0 Ereignisse » et
//      « Seitdem ist nichts passiert. » (lu, vide) ;
//   ⑥ ZEIT : une autre semaine → « Verlauf nicht gelesen » (le Verlauf est lu pour maintenant, CV:937) ; « Jetzt » → le journal ;
//   ⑦ 390 / 768 / 1440 / 1920, clair et sombre : le journal tient dans l'en-tête, aucun défilement horizontal, rien ne se recouvre
//      (fermé et ouvert) ; RELEVES=<dossier> : les captures, journal ouvert ;
//   ⑧ l'en-tête ne se recouvre jamais — titre, Zeitleiste, journal (fermé, puis ouvert) et chaque outil (dont « Quartiere ») :
//      360 / 390 / 768 / 1280, normal et plein écran, avec la Zeitleiste ; 768 plein écran aussi sans les Quartiere.
//  DONNÉES INVENTÉES (« (erfunden) »).
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { createServer } from "vite";
import { chromium } from "playwright";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { tagesBeginn } from "../seitHost.jsx";

const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../../../..");
const SEITE = "/src/modules/planspiel1215/host/__tests__/browser/planspiel.html";
const RELEVES = process.env.RELEVES || "";
let server, browser, basis;
beforeAll(async () => {
  server = await createServer({ root: WURZEL, configFile: path.join(WURZEL, "vite.config.js"), logLevel: "error", server: { port: 0, host: "127.0.0.1", hmr: false }, optimizeDeps: { noDiscovery: false } });
  await server.listen(); basis = "http://127.0.0.1:" + server.httpServer.address().port; browser = await chromium.launch();
}, 120000);
afterAll(async () => { if (browser) await browser.close(); if (server) await server.close(); });

const oeffnen = async ({ seit = "1", montage = true, zeit = false, profil = "chefin", breite = 1280, hoehe = 900, dark = false, skala = 1, warten = 900 } = {}) => {
  const context = await browser.newContext({ viewport: { width: breite, height: hoehe }, deviceScaleFactor: skala });
  const page = await context.newPage();
  // le canal des droits de l'app vers le port mort de la scène : seule cette erreur-là est écartée (règle de montagen-browser-1218)
  const HAFEN_TOT = /^WebSocket connection to 'ws:\/\/127\.0\.0\.1:9\/realtime\/|^\[realtime\] rechte_rt : Kanal abgewiesen/;
  const fehler = []; page.on("pageerror", (e) => fehler.push(e.message)); page.on("console", (m) => { if (m.type() === "error" && !HAFEN_TOT.test(m.text())) fehler.push(m.text()); });
  await page.route("**/*", (r) => { const u = new URL(r.request().url()); return u.hostname === "127.0.0.1" ? r.continue() : r.abort(); });
  await page.goto(`${basis}${SEITE}?p=${profil}&an=1&bau=1&design=1&innen=1${montage ? "&montage=1" : ""}${zeit ? "&zeit=1" : ""}${seit ? `&seit=${seit}` : ""}${dark ? "&dark=1" : ""}`, { timeout: 120000 });
  await page.waitForSelector('[data-anker="mein-zwilling"]', { timeout: 90000 });
  await page.click('[data-geste="planspiel-reiter-planspiel"]');
  await page.waitForFunction(() => window.PL_BEREIT === true, null, { timeout: 90000 });
  await page.waitForFunction(() => !!(window.PL_APP && window.PL_APP.einstellen), null, { timeout: 90000 });
  if (seit) await page.waitForSelector('.ps1215 .pl-kopf .pl-seit-platz [data-anker="planspiel-seit-blick"]', { timeout: 30000 });
  if (zeit) await page.waitForSelector(".ps1215 .pl-kopf .pl-zeit .pl-zeitleiste", { timeout: 30000 });
  await page.waitForTimeout(warten);
  return { context, page, fehler };
};
const journal = (page) => page.evaluate(() => {
  const p = document.querySelector(".ps1215 .pl-seit-platz"), s = p ? p.querySelector('[data-anker="planspiel-seit-blick"]') : null;
  const t = (e) => (e ? e.textContent.replace(/\s+/g, " ").trim() : null);
  const kopf = document.querySelector(".ps1215 .pl-kopf"), b = (e) => { if (!e) return null; const r = e.getBoundingClientRect(); return { l: r.left, r: r.right, w: r.width }; };
  return {
    platz: !!p, da: !!s, stil: !!document.getElementById("ps1215-seit"), seit: !!(window.PL_APP && window.PL_APP._seit), von: window.__SEIT_VON || null,
    zahl: t(s && s.querySelector('[data-anker="planspiel-seit-blick-zahl"]')),
    nichtGelesen: !!(s && s.querySelector('[data-anker="planspiel-seit-blick-zahl"][data-nicht-gelesen="1"]')),
    gebaeude: s ? [...s.querySelectorAll('[data-anker="planspiel-seit-blick-gebaeude"] button')].map((x) => x.dataset.gebaeude) : [],
    zeilen: s ? [...s.querySelectorAll('[data-anker="planspiel-seit-blick-liste"] li')].map((li) => li.dataset.gebaeude) : [],
    leer: !!(s && s.querySelector('[data-anker="planspiel-seit-blick-leer"]')),
    text: t(s), fokus: p ? p.getAttribute("data-seit-fokus") : null,
    schicht: !!document.querySelector(".ps1215 .pl-innen .pli"),
    pfad: [...document.querySelectorAll(".ps1215 .pl-innen .pli .pi-pfad .pi-krumel, .ps1215 .pl-innen .pli .pli-pfad li")].map((e) => e.textContent.trim()),
    scrollX: document.documentElement.scrollWidth - document.documentElement.clientWidth, boxKopf: b(kopf), boxSeit: b(s),
  };
});
// les recouvrements de l'en-tête (px² > 0) : titre / Zeitleiste / place du journal entre eux et avec chaque outil visible ; le journal
// ouvert (il descend sur la ville) avec chaque outil
const kopfUeber = (page) => page.evaluate(() => {
  const kopf = document.querySelector(".ps1215 .pl-kopf"); if (!kopf) return ["pas d'en-tête"];
  const box = (e) => e.getBoundingClientRect();
  const schnitt = (a, b) => Math.max(0, Math.min(a.right, b.right) - Math.max(a.left, b.left)) * Math.max(0, Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top));
  const folger = [...kopf.querySelectorAll(":scope > .pl-titel, :scope > .pl-zeit, :scope > .pl-seit-platz")];
  const werk = [...kopf.querySelectorAll(":scope > .pl-werk > *")].filter((e) => getComputedStyle(e).display !== "none" && box(e).width > 0);
  const panel = kopf.querySelector(".pl-seit-platz .ps-seit");
  const aus = [], name = (e) => e.className || e.tagName;
  for (const f of folger) for (const k of werk) { const x = schnitt(box(f), box(k)); if (x > 0.5) aus.push(`${name(f)} × ${name(k)} = ${Math.round(x)}`); }
  for (let i = 0; i < folger.length; i++) for (let j = i + 1; j < folger.length; j++) { const x = schnitt(box(folger[i]), box(folger[j])); if (x > 0.5) aus.push(`${name(folger[i])} × ${name(folger[j])} = ${Math.round(x)}`); }
  if (panel) for (const k of werk) { const x = schnitt(box(panel), box(k)); if (x > 0.5) aus.push(`journal × ${name(k)} = ${Math.round(x)}`); }
  return aus;
});
const aufklappen = async (page) => {
  await page.click('.ps1215 .pl-seit-platz [data-anker="planspiel-seit-blick-kopf"]');
  await page.waitForFunction(() => { const k = document.querySelector('.ps1215 .pl-seit-platz [data-anker="planspiel-seit-blick-kopf"]'); return !!k && k.getAttribute("aria-expanded") === "true"; }, null, { timeout: 10000 });
};
const gebaeude = (page, g) => page.click(`.ps1215 .pl-seit-platz [data-anker="planspiel-seit-blick-gebaeude"] button[data-gebaeude="${g}"]`);

describe("FIL 1218 · E3 · le journal dans Chromium", () => {
  it("① clé AUS : aucune place, aucune feuille, rien de lu", async () => {
    const { context, page, fehler } = await oeffnen({ seit: null });
    try {
      const j = await journal(page);
      expect(j.platz).toBe(false); expect(j.stil).toBe(false); expect(j.seit).toBe(false); expect(j.von).toBeNull();
      expect(fehler).toEqual([]);
    } finally { await context.close(); }
  }, 240000);

  it("② AN, Leitung, 1280 : le journal dans l'en-tête, depuis minuit (aucun regard), sans la paie", async () => {
    const vorher = new Date().toISOString();
    const { context, page, fehler } = await oeffnen();
    try {
      const j = await journal(page);
      expect(j.da).toBe(true); expect(j.stil).toBe(true); expect(j.nichtGelesen).toBe(false);
      expect(j.zahl).toBe("7 Ereignisse");
      expect([tagesBeginn(vorher), tagesBeginn(new Date().toISOString())]).toContain(j.von);
      await aufklappen(page);
      const o = await journal(page);
      expect([...o.gebaeude].sort()).toEqual(["gaestehaeuser", "garage", "lager", "post", "rathaus", "woche", "zentrale"]);
      expect(o.zeilen).toHaveLength(7);
      expect(o.text).not.toMatch(/lohn|freigegeben/i);
      expect(fehler).toEqual([]);
    } finally { await context.close(); }
  }, 240000);

  it("③ AN : Garage ouvre les Quartiere, Zentrale ouvre la Zentrale ; Échap rend la ville", async () => {
    const { context, page, fehler } = await oeffnen();
    try {
      await aufklappen(page);
      await gebaeude(page, "garage");
      await page.waitForSelector(".ps1215 .pl-innen .pli", { timeout: 20000 }); await page.waitForTimeout(500);
      let j = await journal(page);
      expect(j.schicht).toBe(true); expect(j.pfad).toEqual(["Stadt", "Quartiere", "Garage"]); expect(j.fokus).toBeNull();
      // la règle de la couche : Échap remonte d'un niveau (le quartier choisi → l'aperçu des Quartiere), puis rend la ville
      await page.keyboard.press("Escape"); await page.waitForTimeout(400);
      j = await journal(page); expect(j.schicht).toBe(true); expect(j.pfad).toEqual(["Stadt", "Quartiere"]);
      await page.keyboard.press("Escape"); await page.waitForTimeout(400);
      expect((await journal(page)).schicht).toBe(false);
      await gebaeude(page, "zentrale");
      await page.waitForSelector(".ps1215 .pl-innen .pli", { timeout: 20000 }); await page.waitForTimeout(500);
      j = await journal(page);
      expect(j.schicht).toBe(true); expect(j.pfad).toEqual(["Stadt", "Autopilot"]);   // « Eingestellt » choisi DANS l'Autopilot (montagen.js : EINGESTELLT)
      await page.keyboard.press("Escape"); await page.waitForTimeout(400);
      expect((await journal(page)).schicht).toBe(false);
      expect(fehler).toEqual([]);
    } finally { await context.close(); }
  }, 240000);

  it("④ AN : la Post (sans univers) souligne ses lignes ; Quartiere AUS : la Garage aussi ; un second clic rend tout", async () => {
    const { context, page, fehler } = await oeffnen();
    try {
      await aufklappen(page);
      await gebaeude(page, "post"); await page.waitForTimeout(400);
      let j = await journal(page);
      expect(j.fokus).toBe("post"); expect(j.schicht).toBe(false);
      const blass = await page.evaluate(() => { const li = document.querySelector('.ps1215 .pl-seit-platz [data-anker="planspiel-seit-blick-liste"] li:not([data-gebaeude="post"])'); return li ? Number(getComputedStyle(li).opacity) : null; });
      expect(blass).toBeLessThan(0.5);
      await gebaeude(page, "post"); await page.waitForTimeout(300);
      expect((await journal(page)).fokus).toBeNull();
      expect(fehler).toEqual([]);
    } finally { await context.close(); }
    const o = await oeffnen({ montage: false });
    try {
      await aufklappen(o.page);
      await gebaeude(o.page, "garage"); await o.page.waitForTimeout(400);
      const j = await journal(o.page);
      expect(j.schicht).toBe(false); expect(j.fokus).toBe("garage");
      expect(o.fehler).toEqual([]);
    } finally { await o.context.close(); }
  }, 300000);

  it("⑤ journal éteint : « Verlauf nicht gelesen », jamais 0 ; rien depuis : « 0 Ereignisse », « Seitdem ist nichts passiert. »", async () => {
    let o = await oeffnen({ seit: "aus" });
    try {
      const j = await journal(o.page);
      expect(j.zahl).toBe("Verlauf nicht gelesen"); expect(j.nichtGelesen).toBe(true); expect(j.text).not.toMatch(/\b0\b/);
      expect(o.fehler).toEqual([]);
    } finally { await o.context.close(); }
    o = await oeffnen({ seit: "leer" });
    try {
      expect((await journal(o.page)).zahl).toBe("0 Ereignisse");
      await aufklappen(o.page);
      expect((await journal(o.page)).leer).toBe(true);
      expect(o.fehler).toEqual([]);
    } finally { await o.context.close(); }
  }, 300000);

  it("⑥ ZEIT : une autre semaine → « Verlauf nicht gelesen » ; « Jetzt » → le journal revient", async () => {
    const { context, page, fehler } = await oeffnen({ zeit: true });
    try {
      expect((await journal(page)).zahl).toBe("7 Ereignisse");
      await page.click('.ps1215 .pl-zeitleiste [data-geste="zeit-zurueck"]');
      await page.waitForSelector(".ps1215 .pl-zeitband", { timeout: 15000 }); await page.waitForTimeout(400);
      let j = await journal(page);
      expect(j.zahl).toBe("Verlauf nicht gelesen"); expect(j.nichtGelesen).toBe(true);
      await page.evaluate(() => window.PL_APP.zeitSetzen(null));
      await page.waitForFunction(() => !document.querySelector(".ps1215 .pl-zeitband"), null, { timeout: 15000 }); await page.waitForTimeout(400);
      j = await journal(page);
      expect(j.zahl).toBe("7 Ereignisse");
      expect(fehler).toEqual([]);
    } finally { await context.close(); }
  }, 240000);

  it("⑦ 390 / 768 / 1440 / 1920, clair et sombre : le journal tient dans l'en-tête, rien ne déborde", async () => {
    if (RELEVES) fs.mkdirSync(RELEVES, { recursive: true });
    for (const [breite, hoehe] of [[390, 844], [768, 1024], [1440, 900], [1920, 1080]]) {
      for (const dark of [false, true]) {
        const { context, page, fehler } = await oeffnen({ breite, hoehe, dark, skala: RELEVES ? 2 : 1, warten: 600 });
        try {
          let j = await journal(page);
          expect(j.da).toBe(true); expect(j.scrollX).toBeLessThanOrEqual(0);
          expect(j.boxSeit.l).toBeGreaterThanOrEqual(j.boxKopf.l - 1); expect(j.boxSeit.r).toBeLessThanOrEqual(j.boxKopf.r + 1); expect(j.boxSeit.w).toBeGreaterThan(0);
          expect(await kopfUeber(page)).toEqual([]);
          await aufklappen(page); await page.waitForTimeout(300);
          j = await journal(page);
          expect(j.scrollX).toBeLessThanOrEqual(0);
          expect(await kopfUeber(page)).toEqual([]);
          if (RELEVES) await page.screenshot({ path: path.join(RELEVES, `seit-${breite}-${dark ? "dunkel" : "hell"}.png`), fullPage: false });
          expect(fehler).toEqual([]);
        } finally { await context.close(); }
      }
    }
  }, 900000);

  it("⑧ l'en-tête ne se recouvre jamais : titre, Zeitleiste, journal fermé puis ouvert, outils — normal et plein écran", async () => {
    const faelle = [[360, 780, false, true], [390, 844, true, true], [768, 1024, false, true], [768, 1024, true, true], [768, 1024, true, false], [1280, 900, false, true], [1280, 900, true, true]];
    for (const [breite, hoehe, voll, montage] of faelle) {
      const { context, page, fehler } = await oeffnen({ breite, hoehe, zeit: true, montage, warten: 600 });
      try {
        if (montage) await page.waitForSelector(".ps1215 .pl-werk .pl-wk.quartiere", { timeout: 30000 });
        if (voll) { await page.click(".ps1215 .pl-wk.voll"); await page.waitForFunction(() => !!document.querySelector(".ps1215 .pl.pl-voll"), null, { timeout: 10000 }); await page.waitForTimeout(300); }
        const fall = `${breite}${voll ? " plein écran" : ""}${montage ? "" : " sans Quartiere"}`;
        expect({ fall, ueber: await kopfUeber(page) }).toEqual({ fall, ueber: [] });
        await aufklappen(page); await page.waitForTimeout(300);
        expect({ fall, offen: await kopfUeber(page) }).toEqual({ fall, offen: [] });
        expect((await journal(page)).scrollX).toBeLessThanOrEqual(0);
        expect(fehler).toEqual([]);
      } finally { await context.close(); }
    }
  }, 900000);
});
