//  PLANSPIEL 1222 · MOTOR — la planche montée dans Chromium, données inventées : vrais clics, suivi en direct, 390 et 1440.
//  CAPTURES=<dossier> : écrit les captures (deviceScaleFactor 2). Aucun réseau.
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { chromium } from "playwright";
import { rolldown } from "rolldown";
import { resolve } from "node:path";
import { GLIEDER, BEDINGUNGEN } from "../../../../../zwillingRegler/stundenKette.js";   // les vraies listes, données au banc sans tirer toute l'app
const D = resolve(__dirname, ".."), S = JSON.stringify;
let browser, code;
beforeAll(async () => {
  const entree = `import { createRoot } from "react-dom/client"; import { createElement as h } from "react"; import { MotorOrt } from ${S(`${D}/MotorOrt.jsx`)}; import { MOTOR_ORTE } from ${S(`${D}/ort.js`)}; import { motorSpeicher } from ${S(`${D}/speicher.js`)}; import { motorPunkte } from ${S(`${D}/modell.js`)}; import { probe, JETZT } from ${S(`${D}/__tests__/_probe.js`)};
    window.lese = 0; const q = window.LEER ? {} : probe(); const speicher = motorSpeicher({ uhr: () => JETZT, laden: async () => ({ motorLesen: async () => { window.lese++; return q; }, motorHoeren: (f) => { window.ruf = f; return () => {}; } }) }); window.punkte = () => motorPunkte(speicher.stand()).punkte;
    const o = (ort) => h(MotorOrt, { key: ort, ort, teile: MOTOR_ORTE[ort] || ["platz"], profil: "chefin", speicher });
    window.zeige = (...orte) => wurzel.render(h("div", null, orte.map(o))); const wurzel = createRoot(document.getElementById("a")); window.zeige("zw.tuerme", "rk.stoerung", "g5");`;
  const b = await rolldown({ input: "motor-entree", logLevel: "silent", transform: { define: { "process.env.NODE_ENV": '"production"', "import.meta.env": "({})" } }, plugins: [{ name: "banc", resolveId: (id, von) => (id === "motor-entree" ? "\0entree.js" : von && id.endsWith("/lib/rechte.js") ? "\0rechte.js" : von && id.endsWith("/schalterKarte.js") ? "\0karte.js" : id === "./lesen.js" && von && von.includes("/motor/") ? "\0lesen.js" : id.endsWith("/stundenKette.js") ? "\0kette.js" : von === "\0entree.js" && !id.startsWith("/") ? { id: resolve(D, "../../../../../../node_modules", id === "react" ? "react/index.js" : `${id}.js`) } : null),
    load: (id) => (id === "\0entree.js" ? entree : id === "\0lesen.js" ? "export const motorLesen = null, motorHoeren = null;" : id === "\0rechte.js" ? "export const hatRecht = () => false;" : id === "\0karte.js" ? "export const schalterAn = () => true, schalterWertGemerkt = () => null;" : id === "\0kette.js" ? `export const GLIEDER = ${S(GLIEDER)}, BEDINGUNGEN = ${S(BEDINGUNGEN)};` : null) }] });
  code = (await b.generate({ format: "iife", codeSplitting: false })).output[0].code; await b.close();
  browser = await chromium.launch();
}, 120000);
afterAll(async () => { if (browser) await browser.close(); });
async function seite(breite, leer = false) {
  const p = await browser.newPage({ viewport: { width: breite, height: 900 }, deviceScaleFactor: process.env.CAPTURES ? 2 : 1 }); const fehler = []; p.on("pageerror", (e) => fehler.push(String(e)));
  await p.setContent(`<!doctype html><html lang="de"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"></head><body style="margin:0;padding:1rem;background:#060E15;font-family:system-ui,sans-serif"><div id="a"></div></body></html>`);
  if (leer) await p.evaluate(() => { window.LEER = true; });
  await p.addScriptTag({ content: code }); await p.waitForSelector(".pm-gitter", { timeout: 15000 }).catch(() => { throw new Error(`non montée : ${fehler.join(" | ")}`); }); return { p, fehler };
}
const bild = (p, n) => (process.env.CAPTURES ? p.screenshot({ path: `${process.env.CAPTURES}/${n}.png`, fullPage: true }) : null);

describe("la planche dans Chromium", () => {
  for (const b of [390, 1440]) it(`${b} : vrais clics, rien ne déborde, cibles d'au moins 44`, async () => {
    const { p, fehler } = await seite(b); await bild(p, `motor-${b}`);
    await p.click('[data-geste="motor-reiter-gebremst"]'); expect(await p.textContent('[data-motor-teil="durchgang"]')).toMatch(/Schutz: geht zum Kunden/);
    await p.click('[data-platz="g5"]'); expect(await p.textContent('[data-ort="g5"] [data-motor-teil="platz"]')).toMatch(/LN prüfen/); expect(await p.textContent(".pm-zwei")).not.toMatch(/Ausfall gemeldet/);
    await p.click('[data-stufe="4"]'); expect(await p.locator('[data-motor-teil="stufen"] .pm-liste li').count()).toBe(1);
    await p.click('[data-organ="sinne"]'); expect(await p.textContent('[data-organ-offen="sinne"]')).toMatch(/LN-Prüfscore/);
    await p.click('[data-anschluss="4"] summary'); expect(await p.locator('[data-anschluss="4"] details[open]').count()).toBe(1); await bild(p, `motor-${b}-geoeffnet`);
    const r = await p.evaluate(() => ({ quer: document.documentElement.scrollWidth - innerWidth, klein: [...document.querySelectorAll(".ps-motor button")].filter((x) => x.getBoundingClientRect().height < 44).map((x) => x.textContent), raus: [...document.querySelectorAll(".ps-motor button, .ps-motor li")].filter((x) => x.scrollWidth > x.clientWidth + 1).map((x) => x.textContent) }));
    expect(r).toEqual({ quer: 0, klein: [], raus: [] }); expect(fehler).toEqual([]); await p.close();
  }, 60000);
  it("un fait arrive : la planche et les marques suivent, sans relire le serveur", async () => {
    const { p } = await seite(1440); expect(await p.evaluate(() => window.punkte().find((m) => m.an === "g5").text)).toMatch(/^2 Störungen, 1 in Sicht/);
    await p.evaluate(() => window.ruf({ fakten: [], gelesenAm: null })); await p.waitForFunction(() => /0 Störungen da/.test(document.querySelector('[data-motor-teil="stoerungen"]').textContent)); expect(await p.evaluate(() => [window.lese, window.punkte().filter((p) => /^(g|bed)/.test(p.an)).length])).toEqual([1, 0]); await p.close();
  }, 60000);
  it("chaque organe de la tour, à 390 et 1440 : rien ne déborde", async () => {
    for (const b of [390, 1440]) { const { p, fehler } = await seite(b); for (const ort of ["org.sinne", "org.voraus", "org.vorschlag", "org.sim", "org.haende", "org.stimme", "org.gedaechtnis"]) { await p.evaluate((x) => window.zeige(x), ort); await p.waitForSelector(`[data-ort="${ort}"] [data-motor-teil="organ"]`);
      expect(await p.evaluate(() => document.documentElement.scrollWidth - innerWidth), `${ort} ${b}`).toBe(0); expect(await p.evaluate(() => window.lese)).toBeLessThan(9); await bild(p, `motor-${ort}-${b}`); } expect(fehler).toEqual([]); await p.close(); }
  }, 60000);
  it("rien lu : dit « nicht gelesen »", async () => { const { p } = await seite(390, true); expect(await p.textContent("#a")).toMatch(/Alarmkanal nicht vollständig gelesen/); await bild(p, "motor-390-nicht-gelesen"); await p.close(); }, 60000);
});
