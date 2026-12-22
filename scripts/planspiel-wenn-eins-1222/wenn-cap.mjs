// ============================================================
//  C2-PS-WENN-EINS · 22.12.2026 — ville montée + CAPTURES Chromium de l'entrée unique « Wenn? » (planspiel:wenn_eins_1222).
//  Montage : celui de scripts/planspiel-versuche-wenn-1222/ausfall-cap.mjs (vite local, toute requête hors 127.0.0.1 coupée).
//  Horloge du navigateur figée au 15.12.2026 12:00 (Berlin), la semaine inventée du banc. DONNÉES INVENTÉES.
//  Usage : node scripts/planspiel-wenn-eins-1222/wenn-cap.mjs --aus=<dossier> [--breite=390,1440] [--schluessel=k1,k2]
// ============================================================
import { createServer } from "vite";
import { chromium } from "playwright";
import fs from "node:fs";
import path from "node:path";

const DEPOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), "../..");
const ARG = Object.fromEntries(process.argv.slice(2).map((a) => { const m = /^--([a-z-]+)=(.*)$/.exec(a); return m ? [m[1], m[2]] : [a, true]; }));
const ZIEL = path.resolve(ARG.aus || "wenn-eins-captures");
const KEY = ARG.schluessel || "planspiel:wenn_eins_1222", P1 = "planspiel:wenn_simulation_1221";
const { paieAttrappe } = await import(path.join(DEPOT, "scripts/paie-attrappe/vite-plugin.mjs"));
const server = await createServer({ root: DEPOT, plugins: [paieAttrappe()], configFile: path.join(DEPOT, "vite.config.js"), server: { port: 0, host: "127.0.0.1" }, logLevel: "error", clearScreen: false });
await server.listen();
const basis = `http://127.0.0.1:${server.httpServer.address().port}`, browser = await chromium.launch();
fs.mkdirSync(ZIEL, { recursive: true });
const TEXT = {};
async function lauf(breite, id, an) {
  const ctx = await browser.newContext({ viewport: { width: breite, height: breite < 600 ? 844 : 900 }, colorScheme: "light", timezoneId: "Europe/Berlin", locale: "de-DE", deviceScaleFactor: 2, ...(breite < 600 ? { hasTouch: true, isMobile: true } : {}) });
  const page = await ctx.newPage(), fehler = [];
  page.on("pageerror", (e) => fehler.push(e.message.slice(0, 300)));
  await page.clock.setFixedTime(new Date("2026-12-15T11:00:00Z"));
  await page.route("**/*", (r) => { const u = new URL(r.request().url()); return u.hostname === "127.0.0.1" || u.protocol === "data:" || u.protocol === "blob:" ? r.continue() : r.abort(); });
  await page.goto(`${basis}/scripts/planspiel-wenn-eins-1222/szene/wenn.html?p=chefin&alle=1&an=${an}`, { timeout: 180000 });
  await page.click('[data-geste="planspiel-reiter-planspiel"]', { timeout: 180000 });
  await page.waitForFunction(() => window.PL_BEREIT === true, null, { timeout: 180000 });
  await page.waitForTimeout(1500);
  const start = await page.$(".pl-start:not([hidden]) .pl-zu"); if (start) await start.click();
  await page.click('[data-frage="wenn"]');
  const bild = (n) => page.screenshot({ path: path.join(ZIEL, `${id}-${n}-${breite}.jpg`), quality: 82, type: "jpeg" });
  if (id === "aus") { await page.waitForSelector("[data-planspiel-wenn-sim]", { timeout: 60000 }); await page.waitForTimeout(800); await bild("1-liste"); }
  else {
    await page.waitForSelector("[data-we-frage]", { timeout: 60000 }); await page.waitForTimeout(800); await bild("1-fragen");
    if (KEY.includes("plan_konzept")) {   // P6 : 05:40 → 05:52 sur l'état présent
      const da = async () => { await page.locator("[data-wt]").scrollIntoViewIfNeeded(); await page.waitForTimeout(500); };
      await page.waitForSelector("[data-wt-start]", { timeout: 60000 }); await da(); await bild("16-heute-0"); await page.click("[data-wt-start]"); await page.waitForSelector("[data-wt-weiter]", { timeout: 60000 });
      for (let i = 1; i <= 7; i += 1) { await da(); await bild(`16-heute-${i}`); const w = page.locator("[data-wt-weiter]"); if (!(await w.count())) break; await w.click(); }
      if (ARG.nur === "heute") { await page.click("[data-wt-uebernehmen]"); await page.waitForSelector("[data-we-ergebnis]", { timeout: 120000 }); await page.waitForTimeout(2500); await page.locator("[data-we-ergebnis]").scrollIntoViewIfNeeded(); await bild("17-weiter");
        TEXT[`${id}-${breite}`] = { fehler, breiter: await page.evaluate(() => [...document.querySelectorAll(".pl-frage *")].filter((e) => e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).overflowX === "visible" && e.clientWidth > 0).length) }; await ctx.close(); return; }
      if (ARG.nur === "stopp") {   // P7 (R36) : la recherche arrêtée à la main, puis reprise (processeur ralenti : la recherche dure)
        const cdp = await ctx.newCDPSession(page); await page.click('[data-we-frage="person"]'); await page.click('[data-we-wahl] .we-z:has-text("SI-1")');
        await page.waitForSelector("[data-we-ergebnis]", { timeout: 60000 }); await page.waitForTimeout(1500);
        await page.evaluate(() => { const m = new MutationObserver(() => { const k = document.querySelector("[data-wo-stopp]"); if (k) { m.disconnect(); setTimeout(() => k.click(), 0); } }); m.observe(document.body, { childList: true, subtree: true }); });
        await cdp.send("Emulation.setCPUThrottlingRate", { rate: 10 }); await page.click('[data-we-wahl] .we-z:has-text("SA-2")');
        await page.waitForSelector("[data-wo-weitersuchen]", { timeout: 60000 }); await cdp.send("Emulation.setCPUThrottlingRate", { rate: 1 });
        await page.locator("[data-we-ergebnis]").scrollIntoViewIfNeeded(); await page.evaluate(() => document.querySelector("[data-we-ergebnis]").scrollIntoView({ block: "start" })); await page.waitForTimeout(500); await bild("18-beendet");
        const vor = await page.locator(".wo-tafel > *").count(); await page.click("[data-wo-weitersuchen]"); await page.waitForFunction(() => !document.querySelector("[data-wo-weitersuchen], [data-wo-stopp]"), null, { timeout: 60000 }); await page.waitForTimeout(500); await bild("19-weitergesucht");
        TEXT[`${id}-${breite}`] = { fehler, vor, nach: await page.locator(".wo-tafel > *").count() }; await ctx.close(); return;
      }
      while (await page.locator(".wt-fuss .we-k").count()) await page.locator(".wt-fuss .we-k").first().click();
    }
    if (KEY.includes("wenn_eins_montag")) {   // P4 : le lundi, avant tout événement réel ; puis la liste de ce qui n'est pas calculé
      await page.waitForSelector("[data-wm-start]", { timeout: 60000 });
      const zu = () => page.evaluate(() => document.querySelector("[data-wm]").scrollIntoView({ block: "start" }));
      await zu(); await bild("9-montag-0"); await page.click("[data-wm-start]"); await page.waitForSelector("[data-wm-weiter]", { timeout: 60000 });
      for (let i = 1; i <= 8; i += 1) { await zu(); await page.waitForTimeout(1100); await bild(`9-montag-${i}`); const w = page.locator("[data-wm-weiter]"), ende = (await w.textContent()) === "Fertig"; await w.click(); if (ende) break; }
      await page.click("[data-wm-nicht] summary"); await page.evaluate(() => document.querySelector("[data-wm-nicht]").scrollIntoView({ block: "start" })); await page.waitForTimeout(300); await bild("10-nicht-gerechnet");
      if (ARG.nur === "montag") { TEXT[`${id}-${breite}`] = { fehler, breiter: await page.evaluate(() => [...document.querySelectorAll(".pl-frage *")].filter((e) => e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).overflowX === "visible" && e.clientWidth > 0).length) }; await ctx.close(); return; }
    }
    const frage = (f) => page.click(`[data-we-frage="${f}"]`), waehlen = (t) => page.click(`[data-we-wahl] .we-z:has-text("${t}")`);
    await frage("person"); for (const t of ["SI-1", "SA-1", "SA-2"]) await waehlen(t); await bild("2-personen");
    await frage("fahrzeug"); await waehlen("XX-1");
    await frage("auftrag"); await page.click('[data-we-wahl] [aria-label="Tag"] button:has-text("Di 15.12.2026")'); await page.click('[aria-label="150 SA: einer mehr"]'); await bild("3-auftrag");
    await page.click("[data-we-wahl] .we-haupt"); await frage("auftrag");
    await page.waitForSelector("[data-we-ergebnis]", { timeout: 60000 }); await page.waitForTimeout(1200);
    await page.evaluate(() => document.querySelector("[data-we-ereignisse]").scrollIntoView({ block: "start" })); await page.waitForTimeout(500); await bild("4-ergebnis");
    await page.evaluate(() => document.querySelector(".we-erg").scrollIntoView({ block: "start" })); await page.waitForTimeout(300); await bild("5-schichten");
    if (KEY.includes("wenn_eins_optionen")) {   // P2 : les possibilités, les maillons, la propagation pas à pas
      await page.waitForSelector("[data-wo-option]", { timeout: 60000 });
      const zu = (w) => page.evaluate((x) => document.querySelector(x).scrollIntoView({ block: "start" }), w);
      await zu("[data-wo]"); await page.waitForTimeout(400); await bild("6-moeglichkeiten");
      await zu("[data-wo-glieder]"); await page.waitForTimeout(300); await bild("7-glieder");
      if (KEY.includes("plan_konzept")) {   // P3 : « Übernehmen » sous la possibilité, la liste de la main, le Ja, puis les réglages du lieu
        await page.click('[data-we-teilbar] button:has-text("Die anderen")'); await page.waitForSelector("[data-wo-option]", { timeout: 60000 }); await zu("[data-wo]"); await page.waitForTimeout(500); await bild("15-teilbar");   // P5 (R45)
        await page.click('[data-we-teilbar] button:has-text("Das ganze")'); await page.waitForSelector("[data-wo-option]", { timeout: 60000 });
        await zu("[data-wh]"); await page.waitForTimeout(400); await bild("11-uebernehmen");
        if (await page.$("[data-wh-regler]")) { await zu("[data-wh-regler]"); await page.waitForTimeout(400); await bild("12-regler"); }
        await page.click("[data-wh-start]"); await page.waitForSelector('[data-hand="liste"]', { timeout: 60000 }); await zu("[data-wh-hand]"); await page.waitForTimeout(400); await bild("13-liste");
        const gepr = page.locator('[data-wh-hand] button:has-text("Liste geprüft")'); if (await gepr.count()) await gepr.click();
        const ja = page.locator("[data-hand-ja]"); if (await ja.count() && !(await ja.isDisabled()) && (await ja.getAttribute("aria-disabled")) !== "true") { await ja.click(); await page.waitForSelector('[data-hand="ganz"], [data-hand="teilweise"], [data-hand="nichts"]', { timeout: 60000 }); await zu("[data-wh-hand]"); await bild("14-erledigt"); }
        TEXT[`hand-${breite}`] = await page.evaluate(() => document.querySelector("[data-wh-hand]").innerText);
        if (ARG.nur === "hand") { TEXT[`${id}-${breite}`] = { fehler, breiter: await page.evaluate(() => [...document.querySelectorAll(".pl-frage *")].filter((e) => e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).overflowX === "visible" && e.clientWidth > 0).length) }; await ctx.close(); return; }
        await page.click('[data-wh-hand] button:has-text("Schließen"), [data-wh-hand] button:has-text("Abbrechen")'); await page.waitForSelector("[data-wo-option]", { timeout: 60000 });
      }
      await page.click('[data-wo-stadt="start"]'); await zu("[data-wo-stadt]");
      for (let i = 2; i <= 9; i += 1) { await page.waitForTimeout(1100); await bild(`8-stadt-${i - 1}`); const w = page.locator("[data-wo-weiter]"); if ((await w.textContent()) === "Fertig") break; await w.click(); }
    }
  }
  TEXT[`${id}-${breite}`] = { fehler, ...(await page.evaluate(() => ({ text: (document.querySelector(".pl-frage") || document.body).innerText.replace(/\n{2,}/g, "\n"), breiter: [...document.querySelectorAll(".pl-frage *")].filter((e) => e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).overflowX === "visible" && e.clientWidth > 0).length,
    marken: [...document.querySelectorAll("*")].filter((e) => !e.children.length && /^Probe: /.test(e.textContent)).map((e) => e.textContent) }))) };
  await ctx.close();
}
try { await Promise.all(String(ARG.breite || "390,1440").split(",").map(Number).flatMap((b) => [lauf(b, "aus", P1), lauf(b, "an", `${P1},${KEY}`)])); }
finally { fs.writeFileSync(path.join(ZIEL, "texte.json"), JSON.stringify(TEXT, null, 1)); await browser.close(); await server.close(); }
process.exit(0);
