// ============================================================
//  ZEIT 1218 — le Zeitregler du Leitstand pour toute la ville, dans Chromium (scène browser/planspiel.jsx ?bau=1&innen=1&zeit=1,
//  ville générée). Question du Chef (18.12.) : « dans la simulation, peut-on aller dans le passé ou dans le futur ? » ;
//  CV:937 (le curseur agit sur la carte, les résultats et les vues ; date de référence permanente ; les actes réels retrouvent
//  le présent), CV:984-986 (une réponse tardive ne remplace jamais la semaine choisie) :
//   ① clé AUS (?zeit absent) : aucune barre du temps, PL.nurLesen() faux, PL_APP.zeit absent, le curseur de KW d'hier ;
//   ② AN, Leitung (chefin), 1280 : la barre dans l'en-tête (« diese Woche », aucun bandeau) ; « ‹ » → la semaine d'avant :
//      bandeau « Vergangenheit · KW nn », la ville en lecture seule (PL.nurLesen, aucun droit, Einstellen fermé), le curseur
//      des Baustellen sur la même KW ; « Jetzt » → tout revient (droits, bandeau parti) ; aucune erreur de console ;
//   ③ AN : le curseur des Baustellen déplace le Zeitregler de la ville (une seule semaine) ; « › » → Vorschau ;
//   ④ AN : un intérieur ouvert (une Baustelle) prend la KW de la ville et se relit au même niveau (la pile reste) ; la couche
//      couvre la barre de la ville : la semaine choisie reste visible DANS l'intérieur (CV:937), le focus reste sur « Zurück » ;
//   ⑤ AN, 390 / 768 / 1440 / 1920, clair et sombre, une semaine passée : la barre et le bandeau tiennent dans la largeur
//      (aucun défilement horizontal) ; RELEVES=<dossier> : les captures.
//  DONNÉES INVENTÉES (« (erfunden) »).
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
let server, browser, basis;
beforeAll(async () => {
  server = await createServer({ root: WURZEL, configFile: path.join(WURZEL, "vite.config.js"), logLevel: "error", server: { port: 0, host: "127.0.0.1", hmr: false }, optimizeDeps: { noDiscovery: false } });
  await server.listen(); basis = "http://127.0.0.1:" + server.httpServer.address().port; browser = await chromium.launch();
}, 120000);
afterAll(async () => { if (browser) await browser.close(); if (server) await server.close(); });

const oeffnen = async ({ zeit = true, profil = "chefin", breite = 1280, hoehe = 900, dark = false, skala = 1, warten = 900 } = {}) => {
  const context = await browser.newContext({ viewport: { width: breite, height: hoehe }, deviceScaleFactor: skala });
  const page = await context.newPage();
  // le canal des droits de l'app (src/supabase.js → lib/rechte.js#starteRechte) vers le port mort de la scène : seule cette
  // erreur-là est écartée (même règle que montagen-browser-1218), toute autre erreur de console fait échouer le banc
  const HAFEN_TOT = /^WebSocket connection to 'ws:\/\/127\.0\.0\.1:9\/realtime\/|^\[realtime\] rechte_rt : Kanal abgewiesen/;
  const fehler = []; page.on("pageerror", (e) => fehler.push(e.message)); page.on("console", (m) => { if (m.type() === "error" && !HAFEN_TOT.test(m.text())) fehler.push(m.text()); });
  await page.route("**/*", (r) => { const u = new URL(r.request().url()); return u.hostname === "127.0.0.1" ? r.continue() : r.abort(); });
  await page.goto(`${basis}${SEITE}?p=${profil}&an=1&bau=1&design=1&innen=1${zeit ? "&zeit=1" : ""}${dark ? "&dark=1" : ""}`, { timeout: 120000 });
  await page.waitForSelector('[data-anker="mein-zwilling"]', { timeout: 90000 });
  await page.click('[data-geste="planspiel-reiter-planspiel"]');
  await page.waitForFunction(() => window.PL_BEREIT === true, null, { timeout: 90000 });
  await page.waitForFunction(() => !!(window.PL_APP && window.PL_APP.einstellen), null, { timeout: 90000 });
  if (zeit) await page.waitForSelector(".ps1215 .pl-kopf .pl-zeit .pl-zeitleiste", { timeout: 30000 });
  await page.waitForTimeout(warten);
  return { context, page, fehler };
};
// la liste des Baustellen : la question « Baustellen » de la ville (p8), comme l'utilisateur l'ouvre
const bauListe = async (page) => { await page.click('.ps1215 .pl-fragen button[data-frage="baustellen"]'); await page.waitForSelector(".ps1215 .pl-frage .pl-bau-kw", { timeout: 15000 }); };
const zustand = (page) => page.evaluate(() => {
  const A = window.PL_APP || {}, z = A.zeit || null, pl = document.querySelector(".ps1215 .pl");
  const t = (s) => { const e = document.querySelector(s); return e ? e.textContent.replace(/\s+/g, " ").trim() : null; };
  const r = A.rechte || null;
  return {
    leiste: !!document.querySelector(".ps1215 .pl-kopf .pl-zeit .pl-zeitleiste"),
    woche: t(".ps1215 .pl-zeitleiste .zqz-woche b"), band: t(".ps1215 .pl-zeitband"), bandArt: (document.querySelector(".ps1215 .pl-zeitband") || { dataset: {} }).dataset.art || null,
    zeit: z ? { art: z.art, jetzt: z.jetzt, montag: z.montag, kw: z.kw, n: z.n } : null,
    nurLesen: !!(window.PL && window.PL.nurLesen && window.PL.nurLesen()), plZeit: pl ? pl.getAttribute("data-pl-zeit") : null,
    rechteAlleAus: !!r && Object.values(r).length > 0 && Object.values(r).every((v) => v === false),
    bauWoche: window.PL && window.PL.bauWoche ? window.PL.bauWoche() : null, bauKw: t(".ps1215 .pl-frage .pl-bau-kw-t b"),
    bauJetzt: !!document.querySelector('.ps1215 .pl-frage .pl-bau-kw [data-bauwoche="jetzt"]'),
    scrollX: document.documentElement.scrollWidth - document.documentElement.clientWidth,
  };
});

describe("ZEIT 1218 · Chromium", () => {
  it("① clé AUS : aucune barre du temps, rien n'est posé", async () => {
    const { context, page, fehler } = await oeffnen({ zeit: false });
    const s = await zustand(page);
    expect(s.leiste).toBe(false); expect(s.zeit).toBe(null); expect(s.nurLesen).toBe(false); expect(s.plZeit).toBe(null);
    expect(await page.evaluate(() => !!document.querySelector(".ps1215 .pl-zeit, #ps1215-zeit"))).toBe(false);
    await bauListe(page);
    expect((await zustand(page)).bauJetzt).toBe(false);
    expect(fehler).toEqual([]);
    await context.close();
  }, 240000);

  it("② AN : « ‹ » → la semaine d'avant en lecture seule ; « Jetzt » → aujourd'hui, ses droits", async () => {
    const { context, page, fehler } = await oeffnen();
    const a = await zustand(page);
    expect(a.leiste).toBe(true); expect(a.band).toBe(null);
    expect(a.zeit.jetzt).toBe(true); expect(a.nurLesen).toBe(false); expect(a.rechteAlleAus).toBe(false);
    expect(a.woche).toMatch(new RegExp(`^${a.zeit.kw} · `));
    expect(a.bauWoche).toBe(a.zeit.montag);
    await page.click('.ps1215 .pl-zeitleiste [data-geste="zeit-zurueck"]');
    await page.waitForSelector(".ps1215 .pl-zeitband", { timeout: 15000 });
    await bauListe(page);
    const b = await zustand(page);
    expect(b.zeit.jetzt).toBe(false); expect(b.zeit.art).toBe("vergangenheit"); expect(b.bandArt).toBe("vergangenheit");
    expect(b.band).toContain(`Vergangenheit · ${b.zeit.kw}`);
    expect(b.band).toMatch(/Stand (\d\d\.\d\d\. \d\d:\d\d|nicht gelesen)/);
    expect(b.nurLesen).toBe(true); expect(b.plZeit).toBe("vergangenheit"); expect(b.rechteAlleAus).toBe(true);
    expect(b.bauWoche).toBe(b.zeit.montag); expect(b.bauKw).toBe(b.zeit.kw); expect(b.bauJetzt).toBe(true);
    // un réglage refusé : le moteur de la ville le dit (jamais une écriture) ; l'onglet « Einstellen » d'un lieu : « Nur lesen » de la
    // ville à la place des gestes (aucun composant O5 monté hors « Jetzt »)
    expect(await page.evaluate(() => window.PL.nurLesen() && typeof window.PL.NUR_JETZT === "string")).toBe(true);
    const ort = await page.evaluate(() => [...window.PL.ORT.keys()].find((k) => { const i = window.PL.info(k); return i && !i.lohn; }));
    expect(ort).toBeTruthy();
    await page.evaluate((id) => window.PL_SEITE.oeffne(id, "stellen"), ort);
    await page.waitForSelector('.ps1215 .pl-blatt [data-zeit-nur-lesen="1"]', { timeout: 15000 });
    const stellen = await page.evaluate(() => ({ text: document.querySelector('.ps1215 .pl-blatt [data-zeit-nur-lesen="1"]').textContent, o5: !!document.querySelector(".ps1215 .pl-blatt .pl-o5") }));
    expect(stellen.text).toContain("Nur lesen"); expect(stellen.o5).toBe(false);
    await page.click(".ps1215 .pl-zeitband .pl-zeit-jetzt");
    await page.waitForFunction(() => !document.querySelector(".ps1215 .pl-zeitband"), null, { timeout: 15000 });
    const c = await zustand(page);
    expect(c.zeit.jetzt).toBe(true); expect(c.nurLesen).toBe(false); expect(c.plZeit).toBe(null); expect(c.rechteAlleAus).toBe(false);
    expect(c.zeit.montag).toBe(a.zeit.montag); expect(c.bauWoche).toBe(a.zeit.montag);
    await page.evaluate((id) => window.PL_SEITE.oeffne(id, "stellen"), ort);   // « Jetzt » : les gestes reviennent
    await page.waitForSelector(".ps1215 .pl-blatt .pl-o5", { timeout: 15000 });
    expect(await page.evaluate(() => !!document.querySelector('.ps1215 .pl-blatt [data-zeit-nur-lesen="1"]'))).toBe(false);
    expect(fehler).toEqual([]);
    await context.close();
  }, 240000);

  it("③ AN : le curseur des Baustellen est le Zeitregler de la ville ; « › » → Vorschau", async () => {
    const { context, page, fehler } = await oeffnen();
    const a = await zustand(page);
    await bauListe(page);
    const vor = await page.evaluate(() => { const b = document.querySelector('.ps1215 .pl-frage .pl-bau-kw [aria-label="Vorige Kalenderwoche"]'); return b ? b.getAttribute("data-bauwoche") : null; });
    expect(vor).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    await page.click('.ps1215 .pl-frage .pl-bau-kw [aria-label="Vorige Kalenderwoche"]');
    await page.waitForSelector(".ps1215 .pl-zeitband", { timeout: 15000 });
    const b = await zustand(page);
    expect(b.zeit.montag).toBe(vor); expect(b.zeit.jetzt).toBe(false); expect(b.bauWoche).toBe(vor);
    await page.click('.ps1215 .pl-frage .pl-bau-kw [data-bauwoche="jetzt"]');
    await page.waitForFunction(() => !document.querySelector(".ps1215 .pl-zeitband"), null, { timeout: 15000 });
    expect((await zustand(page)).zeit.montag).toBe(a.zeit.montag);
    await page.click('.ps1215 .pl-zeitleiste [data-geste="zeit-vor"]');
    await page.waitForSelector('.ps1215 .pl-zeitband[data-art="vorschau"]', { timeout: 15000 });
    const c = await zustand(page);
    expect(c.zeit.art).toBe("vorschau"); expect(c.band).toContain(`Vorschau · ${c.zeit.kw}`); expect(c.nurLesen).toBe(true);
    expect(fehler).toEqual([]);
    await context.close();
  }, 240000);

  it("④ AN : l'intérieur ouvert (une Baustelle) prend la KW de la ville et se relit au même niveau", async () => {
    const { context, page, fehler } = await oeffnen();
    await bauListe(page);
    const id = await page.evaluate(() => { const b = document.querySelector(".ps1215 .pl-frage .pl-bau-z[data-bau]"); return b ? b.getAttribute("data-bau") : null; });
    expect(id).toBeTruthy();
    expect(await page.evaluate((i) => window.PL_SEITE.innen(i), id)).toBe(true);
    await page.waitForSelector(".ps1215 .pl-innen .pli", { timeout: 20000 });
    await page.waitForFunction(() => { const s = document.querySelector(".ps1215 .pl-innen .pli .pli-stand"); return !s || !/Wird gelesen/.test(s.textContent); }, null, { timeout: 20000 });
    const vorher = await page.evaluate(() => ({ kw: window.PL_APP._innenKw, stand: window.PL_APP._innenSchicht && window.PL_APP._innenSchicht.props.stand, start: JSON.stringify(window.PL_APP._innenSchicht && window.PL_APP._innenSchicht.props.start) }));
    await page.evaluate(() => window.PL_APP.zeitSetzen("w:-2"));
    await page.waitForFunction(() => window.PL_APP._innenSchicht && window.PL_APP._innenSchicht.props.stand > 0, null, { timeout: 15000 });
    const nachher = await page.evaluate(() => ({ kw: window.PL_APP._innenKw, montag: window.PL_APP.zeit.montag, stand: window.PL_APP._innenSchicht.props.stand, start: JSON.stringify(window.PL_APP._innenSchicht.props.start), offen: !!document.querySelector(".ps1215 .pl-innen .pli") }));
    expect(nachher.kw).toBe(nachher.montag); expect(nachher.kw).not.toBe(vorher.kw);
    expect(nachher.stand).toBe(vorher.stand + 1); expect(nachher.start).toBe(vorher.start); expect(nachher.offen).toBe(true);
    await page.waitForSelector(".ps1215 .pl-innen .pli > .pli-zeit", { timeout: 15000 });
    const zeile = await page.evaluate(() => { const z = document.querySelector(".ps1215 .pl-innen .pli > .pli-zeit"), r = z.getBoundingClientRect(), top = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
      return { text: z.textContent, art: z.dataset.art, oben: !!top && z.contains(top), knopf: !!z.querySelector("button"), kw: window.PL_APP.zeit.kw }; });
    expect(zeile.oben).toBe(true); expect(zeile.knopf).toBe(false); expect(zeile.art).toBe("vergangenheit");
    expect(zeile.text).toContain(`Vergangenheit · ${zeile.kw}`); expect(zeile.text).toContain("Nur lesen");
    if (RELEVES) { fs.mkdirSync(RELEVES, { recursive: true }); await page.screenshot({ path: path.join(RELEVES, "zeit-innen-1280-dunkel.png"), fullPage: false }); }
    await page.evaluate(() => window.PL_APP.zeitSetzen(null));
    await page.waitForFunction(() => !document.querySelector(".ps1215 .pl-innen .pli > .pli-zeit"), null, { timeout: 15000 });
    expect(fehler).toEqual([]);
    await context.close();
  }, 240000);

  it("⑤ AN, une semaine passée : 390 / 768 / 1440 / 1920, clair et sombre — rien ne déborde", async () => {
    if (RELEVES) fs.mkdirSync(RELEVES, { recursive: true });
    for (const [breite, hoehe] of [[390, 844], [768, 1024], [1440, 900], [1920, 1080]]) {
      for (const dark of [false, true]) {
        const { context, page, fehler } = await oeffnen({ breite, hoehe, dark, skala: RELEVES ? 2 : 1, warten: 600 });
        await page.click('.ps1215 .pl-zeitleiste [data-geste="zeit-zurueck"]');
        await page.waitForSelector(".ps1215 .pl-zeitband", { timeout: 15000 });
        await page.waitForTimeout(400);
        const s = await zustand(page);
        expect(s.scrollX).toBeLessThanOrEqual(0);
        const box = await page.evaluate(() => { const k = document.querySelector(".ps1215 .pl-kopf").getBoundingClientRect(), b = document.querySelector(".ps1215 .pl-zeitband").getBoundingClientRect(); return { kl: k.left, kr: k.right, bl: b.left, br: b.right, bw: b.width }; });
        expect(box.bl).toBeGreaterThanOrEqual(box.kl - 1); expect(box.br).toBeLessThanOrEqual(box.kr + 1); expect(box.bw).toBeGreaterThan(0);
        if (RELEVES) await page.screenshot({ path: path.join(RELEVES, `zeit-${breite}-${dark ? "dunkel" : "hell"}.png`), fullPage: false });
        expect(fehler).toEqual([]);
        await context.close();
      }
    }
  }, 900000);
});
