// ============================================================
//  TEMPO 1222 (planspiel:tempo_1222) — « Zeit und Tempo » dans la ville, dans Chromium (scène browser/planspiel.jsx ?tempo=1) :
//   ① clé AUS : aucun bouton, aucun panneau, aucun style, PL_APP.tempo absent ; la question « tempo » n'existe pas ;
//   ② AN, 1440 et 390 : la barre du temps ouvre le panneau ; dix-sept semaines ; toucher une semaine passée déplace le Zeitregler
//      (lecture seule) ; rien ne déborde ; aucune erreur ;
//   ③ AN : « Verlauf » (audit du Chef §3 bis, A3) : les faits à leur heure, l'heure toujours visible, les chiffres du direct immobiles,
//      points creux, aucune boucle, une répétition annoncée ; ③b une correction tardive ; panneau fermé : fini ;
//   ④ AN, « prefers-reduced-motion » : rien ne bouge seul, un Ereignis par touche ;
//   ⑤ AN : les quatre vitesses dans l'ordre ; déplier garde le focus ; ni <select>, ni nom de personne.
//  RELEVES=<dossier> : les captures. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { createServer } from "vite";
import { chromium } from "playwright";
import path from "node:path";
import { fileURLToPath } from "node:url";

const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../../../..");
const SEITE = "/src/modules/planspiel1215/host/__tests__/browser/planspiel.html", RELEVES = process.env.RELEVES || "";
let server, browser, basis;
beforeAll(async () => {
  server = await createServer({ root: WURZEL, configFile: path.join(WURZEL, "vite.config.js"), logLevel: "error", server: { port: 0, host: "127.0.0.1", hmr: false }, optimizeDeps: { noDiscovery: false } });
  await server.listen(); basis = "http://127.0.0.1:" + server.httpServer.address().port; browser = await chromium.launch();
}, 120000);
afterAll(async () => { if (browser) await browser.close(); if (server) await server.close(); });

const oeffnen = async ({ tempo = true, breite = 1440, ruhig = false, panel = tempo } = {}) => {
  const context = await browser.newContext({ viewport: { width: breite, height: breite < 500 ? 844 : 900 }, hasTouch: breite < 500, timezoneId: "Europe/Berlin", reducedMotion: ruhig ? "reduce" : "no-preference", deviceScaleFactor: RELEVES ? 2 : 1 });
  const page = await context.newPage(), fehler = [], HAFEN_TOT = /^WebSocket connection to 'ws:\/\/127\.0\.0\.1:9\/realtime\/|^\[realtime\] rechte_rt : Kanal abgewiesen/;
  page.on("pageerror", (e) => fehler.push(e.message)); page.on("console", (m) => { if (m.type() === "error" && !HAFEN_TOT.test(m.text())) fehler.push(m.text()); });
  await page.route("**/*", (r) => (new URL(r.request().url()).hostname === "127.0.0.1" ? r.continue() : r.abort()));
  await page.goto(`${basis}${SEITE}?p=chefin&an=1&bau=1&design=1&innen=1&zeit=1${tempo ? "&tempo=1" : ""}`, { timeout: 120000 });
  await page.click('[data-geste="planspiel-reiter-planspiel"]', { timeout: 90000 });
  await page.waitForFunction(() => window.PL_BEREIT === true && !!(window.PL_APP && window.PL_APP.einstellen), null, { timeout: 90000 });
  await page.waitForSelector(".ps1215 .pl-zeitleiste", { timeout: 30000 }); await page.waitForTimeout(600);
  if (panel) { await page.click('[data-geste="zeit-tempo"]'); await page.waitForSelector(".pl-tp", { timeout: 15000 }); }
  return { context, page, fehler };
};
const gedrueckt = (page, attr) => page.evaluate((a) => { const e = document.querySelector(`.pl-tp [${a}][aria-pressed="true"]`); return e ? e.getAttribute(a) : null; }, attr);
const bild = async (page, name) => { if (RELEVES) await page.screenshot({ path: path.join(RELEVES, `${name}.png`) }); };

describe("TEMPO 1222 · Chromium", () => {
  it("① clé AUS : rien n'est posé", async () => {
    const { context, page, fehler } = await oeffnen({ tempo: false });
    const r = await page.evaluate(() => { const vor = "tempo" in window.PL_APP; window.PL.tempoOeffnen(); return { vor, knopf: !!document.querySelector('[data-geste="zeit-tempo"]'), stil: !!document.querySelector("style[data-pl-tempo]"), frage: window.PL.app.frage("tempo"), panel: !!document.querySelector(".pl-tp") }; });
    expect(r).toEqual({ vor: false, knopf: false, stil: false, frage: null, panel: false }); expect(fehler).toEqual([]);
    await context.close();
  }, 240000);

  for (const breite of [1440, 390]) it(`② AN · ${breite} : la frise déplace la semaine de la ville, sans débordement`, async () => {
    const { context, page, fehler } = await oeffnen({ breite });
    expect(await page.locator(".pl-tp [data-tp-woche]").count()).toBe(17); await bild(page, `tempo-${breite}-wochen`);
    const reihe = await page.evaluate(() => { const r = (x) => document.querySelector(x).getBoundingClientRect(), t = r(".pl-zeit-tempo"), z = r(".pl-zeitleiste .zqz"); return { gleich: t.top < z.bottom && t.bottom > z.top, frei: t.left >= z.right }; });
    expect(reihe, "« Zeit und Tempo » steht neben der Woche, nicht auf der Stadt").toEqual({ gleich: true, frei: true });
    await page.click('.pl-tp [data-tp-woche="w:-2"]'); await page.waitForSelector(".pl-zeitband", { timeout: 15000 });
    const s = await page.evaluate(() => { const i = document.querySelector(".pl-frage .pl-blatt-i"), T = window.PL_APP.tempo; return { wert: window.PL_APP.zeit.wert, nur: window.PL.nurLesen(), jetzt: T.jetzt, knopf: !!document.querySelector('[data-tp-soll]'), quer: document.documentElement.scrollWidth - document.documentElement.clientWidth, innen: i.scrollWidth - i.clientWidth }; });
    expect(s).toEqual({ wert: "w:-2", nur: true, jetzt: false, knopf: false, quer: 0, innen: 0 }); expect(await gedrueckt(page, "data-tp-woche")).toBe("w:-2"); await bild(page, `tempo-${breite}-vergangenheit`);
    await page.click(".pl-zeit-jetzt"); expect(await page.evaluate(() => window.PL.nurLesen())).toBe(false); expect(fehler).toEqual([]);
    await context.close();
  }, 240000);

  const chips = (page) => page.evaluate(() => [...document.querySelectorAll('.pl-svg g.chip[data-o^="g"]')].map((g) => `${g.dataset.o} ${[...g.querySelectorAll("text")].map((t) => t.textContent).join(" · ")}`).join("\n"));
  const uhr = (page) => page.evaluate(() => { const u = document.querySelector(".pl-tp-uhr"); return u && !u.hidden ? u.querySelector("b").textContent : null; });
  const letzteWoche = async (page) => { await page.click('.pl-tp [data-tp-woche="w:-2"]'); await page.waitForSelector('.pl-tp [data-tp-spiel="los"], .pl-tp [data-tp-spiel="schritt"]', { timeout: 15000 }); await page.waitForTimeout(500); };

  it("③ AN : « Verlauf » (A3) : l'heure rejouée reste visible, les chiffres du direct ne bougent pas, points creux, pas de boucle", async () => {
    const { context, page, fehler } = await oeffnen(); await letzteWoche(page);
    expect(await page.textContent(".pl-tp-vl")).not.toMatch(/lohn/i); await page.click('.pl-tp-tage [data-tp-tag]:nth-child(1)'); const vorher = await chips(page); expect(await uhr(page)).toBeNull();
    await page.click('[data-tp-tempo="60"]'); await page.click('[data-tp-spiel="los"]'); await page.waitForFunction(() => document.querySelector(".pl-vl-punkt circle"), null, { timeout: 15000 });
    expect(await page.evaluate(() => document.querySelector(".pl-vl-punkt circle").getAttribute("fill"))).toBe("none");
    const a = await uhr(page); await page.waitForTimeout(1200); const b = await uhr(page); expect(a).toMatch(/^\d{2}\.\d{2}\., \d{2}:\d{2}$/); expect(b > a).toBe(true); expect(await chips(page)).toBe(vorher); await bild(page, "tempo-1440-abspielen");
    await page.evaluate(() => { const i = document.querySelector(".pl-frage .pl-blatt-i"); i.scrollTop = i.scrollHeight; }); await page.waitForTimeout(200);   // tout en bas du panneau : l'heure est toujours là
    expect(await page.evaluate(() => { const u = document.querySelector(".pl-tp-uhr").getBoundingClientRect(), i = document.querySelector(".pl-frage .pl-blatt-i").getBoundingClientRect(); return u.top >= i.top - 1 && u.bottom <= i.bottom && u.height > 0; })).toBe(true);
    await page.click('[data-tp-spiel="halt"]'); const h = await uhr(page); await page.waitForTimeout(900); expect(await uhr(page)).toBe(h); expect(await page.evaluate(() => document.activeElement.dataset.tpSpiel)).toBe("los");   // le clavier garde son bouton
    await page.click('[data-tp-spiel="schritt"]'); expect((await uhr(page)) > h).toBe(true);
    await page.click('[data-tp-spiel="los"]'); await page.waitForFunction(() => /Ende erreicht/.test(document.querySelector(".pl-tp-uhr").textContent), null, { timeout: 40000 }); const z = await uhr(page); await page.waitForTimeout(1200); expect(await uhr(page)).toBe(z);
    await page.click('[data-tp-spiel="los"]'); expect(await page.textContent(".pl-tp-uhr")).toMatch(/Wiederholung 2/); expect(await chips(page)).toBe(vorher);
    await page.click('[data-tp-spiel="ende"]'); expect(await uhr(page)).toBeNull(); await page.waitForFunction(() => window.PL_APP.zeit.jetzt === true, null, { timeout: 10000 }); expect(await page.evaluate(() => document.querySelectorAll(".pl-vl-punkt").length)).toBe(0); expect(fehler).toEqual([]);
    await context.close();
  }, 240000);

  it("③b AN : la correction tardive montre l'ancienne et la nouvelle valeur ; fermer le panneau termine la relecture", async () => {
    const { context, page, fehler } = await oeffnen({ breite: 390 }); await letzteWoche(page); await page.click('.pl-tp-tage [data-tp-tag]:nth-child(3)');
    for (let k = 0; k < 12 && !/Korrektur zu/.test(await page.textContent(".pl-tp-vl")); k += 1) await page.click('[data-tp-spiel="schritt"]');
    expect(await page.textContent(".pl-tp-korr")).toMatch(/Korrektur zu \d{2}\.\d{2}\., 05:40: vorher offen, jetzt bestätigt/); await page.evaluate(() => document.querySelector(".pl-tp-vl").scrollIntoView()); await bild(page, "tempo-390-abspielen");
    await page.click(".pl-frage .pl-zu"); await page.waitForTimeout(300); expect(await page.evaluate(() => window.PL_APP.tempoVerlauf.stand().an)).toBe(false); expect(fehler).toEqual([]);
    await context.close();
  }, 240000);

  it("④ AN, « Bewegung reduzieren » : rien ne bouge seul, un Ereignis par touche", async () => {
    const { context, page, fehler } = await oeffnen({ ruhig: true }); await letzteWoche(page); expect(await page.locator('[data-tp-spiel="los"], [data-tp-tempo]').count()).toBe(0);
    await page.click('[data-tp-spiel="schritt"]'); const a = await uhr(page); await page.waitForTimeout(1500); expect(await uhr(page)).toBe(a);
    await page.click('[data-tp-spiel="schritt"]'); expect(await uhr(page)).not.toBe(a); expect(await page.evaluate(() => document.querySelectorAll(".pl-vl-punkt").length)).toBeLessThanOrEqual(1); expect(fehler).toEqual([]);
    await context.close();
  }, 240000);

  it("⑤ AN : quatre vitesses dans l'ordre ; déplier garde le focus ; ni select, ni nom", async () => {
    const { context, page, fehler } = await oeffnen({ breite: 390 });
    expect(await page.evaluate(() => [...document.querySelectorAll(".pl-tp-v")].map((e) => e.dataset.takt))).toEqual(["unternehmen", "projekt", "profil", "schicht"]);
    await page.click('[data-tp-auf="projekt"]'); await bild(page, "tempo-390-geschwindigkeiten");
    const r = await page.evaluate(() => { const p = document.querySelector(".pl-tp"); return { auf: document.querySelector('[data-tp-auf="projekt"]').getAttribute("aria-expanded"), fokus: document.activeElement && document.activeElement.dataset.tpAuf, zeilen: document.querySelectorAll('[data-takt="projekt"] li').length, select: p.querySelectorAll("select").length, text: p.innerText }; });
    expect([r.auf, r.fokus, r.select]).toEqual(["true", "projekt", 0]); expect(r.zeilen).toBeGreaterThan(1); expect(r.text).not.toMatch(/Person [ABC]/); expect(r.text).not.toMatch(/\d{4}-\d{2}-\d{2}/); expect(fehler).toEqual([]);
    await context.close();
  }, 240000);
});
