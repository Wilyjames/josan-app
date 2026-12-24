//  PLANSPIEL 1222 · K7 — le morceau monté dans Chromium, données inventées : vrais clics à 390 et 1440. Aucun réseau.
//  CAPTURES=<dossier> : écrit les captures (deviceScaleFactor 2).
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { chromium } from "playwright";
import { rolldown } from "rolldown";
import { resolve } from "node:path";
import { GLIEDER, BEDINGUNGEN } from "../../../../../zwillingRegler/stundenKette.js";
import { SELBST_BEREICHE } from "../../../../../zwillingRegler/selbst/selbst.js";
const D = resolve(__dirname, ".."), S = JSON.stringify, NM = resolve(D, "../../../../../../node_modules");
let browser, code;
const STUB = { "stopp/StoppEmpfang.jsx": "export default () => null;", "antwort/AntwortEmpfang.jsx": "export default () => null;", "/hand/fenster.js": "export const handAn = () => false, handFenster = () => null, handFensterMelden = () => null;", "/components/FaulerBildschirm.jsx": "export const faul = () => () => null;", "hand/HandInnen.jsx": "export default () => null;", "geste/GesteEmpfang.jsx": "export default () => null;", "regeln/EinstellenEmpfang.jsx": "export default () => null;", "/lib/rechte.js": "export const hatRecht = () => false;", "/schalterKarte.js": "export const schalterAn = () => true, readFromKarte = () => null;", "/stundenKette.js": `export const GLIEDER = ${S(GLIEDER)}, BEDINGUNGEN = ${S(BEDINGUNGEN)};`,
  "/selbst/selbst.js": `export const SELBST_BEREICHE = ${S(SELBST_BEREICHE)};`, "motor/lesen.js": "export const motorLesen = null, motorHoeren = null;", "ville-autopilot/lesen.js": "export const autopilotLesen = null, stufeSetzen = null, bereichSetzen = null;", "/i18n.js": "export const tt = (x) => x, activeLocale = () => \"de-DE\";", "/ansicht/selbst/faelle.js": "export const bereichLesen = (b) => ({ losgeschickt: null, beantwortet: null, geschlossen: null, ...(b || {}) });" };
beforeAll(async () => {
  const entree = `import { createRoot } from "react-dom/client"; import { createElement as h } from "react"; import { VilleAutopilot } from ${S(`${D}/VilleAutopilot.jsx`)}; import { autopilotOrt } from ${S(`${D}/schalter.js`)}; import { motorSpeicher } from ${S(`${D}/../motor/speicher.js`)}; import { probe, JETZT } from ${S(`${D}/__tests__/_probe.js`)};
    window.lese = 0; window.gesetzt = []; window.ziele = []; const q = window.LEER ? {} : probe({ folge: window.FOLGE }); if (window.OHNE) q.autonomie.darf_autonomie = false;
    const speicher = motorSpeicher({ uhr: () => window.JETZT ?? JETZT, laden: async () => ({ motorLesen: async () => { window.lese++; return q; }, motorHoeren: () => () => {} }) });
    const setzen = async (e, o) => { window.gesetzt.push([e, o]); return window.NEIN ? { ok: false, text: window.NEIN } : { ok: true }; }, laden = async () => ({ faelle: q.faelle, regler: q.regler, seite: window.SEITE === undefined ? q.seite : window.SEITE }), stoppen = async (e, o) => { window.gehalten = [...(window.gehalten || []), [e, o]]; const b = q.seite.bereiche.find((x) => x.bereich === e.bereich); b.stufe = e.stufe; b.wirksam = e.stufe ?? 4; q.seite = { ...q.seite }; return { ok: true }; }; window.JETZT = JETZT; const uhr = () => window.JETZT, onZiel = (z) => window.ziele.push(z);
    const wurzel = createRoot(document.getElementById("a")); window.zeige = (id) => wurzel.render(h(VilleAutopilot, { key: id, ort: autopilotOrt(id), profil: "chefin", bild: window.BILD === undefined ? null : window.BILD, speicher, setzen, stoppen, uhr, laden, onZiel })); window.zeige("ap.netz");`;
  const b = await rolldown({ input: "k7-entree", logLevel: "silent", transform: { define: { "process.env.NODE_ENV": '"production"', "import.meta.env": "({})", "import.meta.glob": "(() => ({}))" } }, plugins: [{ name: "banc",
    async resolveId(id, von) { if (id === "k7-entree") return "\0entree.js"; if (von === "\0entree.js" && !id.startsWith("/")) return { id: resolve(NM, id === "react" ? "react/index.js" : `${id}.js`) }; if (!von || !/^[./]/.test(id)) return null;
      const r = id.startsWith("/") ? id : resolve(von.replace(/\/[^/]*$/, ""), id), k = Object.keys(STUB).find((x) => r.endsWith(x)); return k ? `\0stub:${k}` : null; },
    load: (id) => (id === "\0entree.js" ? entree : /\.css(\?|$)/.test(id) ? { code: "export default \"\";", moduleType: "js" } : id.startsWith("\0stub:") ? { code: STUB[id.slice(6)], moduleType: "js" } : null) }] });
  code = (await b.generate({ format: "iife", codeSplitting: false })).output[0].code; await b.close();
  browser = await chromium.launch();
}, 120000);
afterAll(async () => { if (browser) await browser.close(); });
async function seite(breite, vor = {}) {
  const p = await browser.newPage({ viewport: { width: breite, height: 900 }, deviceScaleFactor: process.env.CAPTURES ? 2 : 1 }); const fehler = []; p.on("pageerror", (e) => fehler.push(String(e)));
  await p.setContent(`<!doctype html><html lang="de"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"></head><body style="margin:0;background:#060E15;font-family:system-ui,sans-serif"><div id="a"></div></body></html>`);
  await p.evaluate((v) => Object.assign(window, v), vor); await p.addScriptTag({ content: code });
  await p.waitForSelector(".va-lauf", { timeout: 15000 }).catch(() => { throw new Error(`non montée : ${fehler.join(" | ")}`); }); await p.waitForTimeout(100); return { p, fehler };
}
const bild = (p, n) => (process.env.CAPTURES ? p.screenshot({ path: `${process.env.CAPTURES}/${n}.png`, fullPage: true }) : null);

describe("K7 · l'autopilote dans Chromium", () => {
  for (const b of [390, 1440]) it(`${b} : passage, 28 jours, six pièces ; un jour filtre ; rien ne déborde`, async () => {
    const { p, fehler } = await seite(b); await bild(p, `netz-${b}`);
    expect(await p.textContent(".va-lauf")).toMatch(/22\.12\.2026, 10:00 Uhr.*etwa 10:15 Uhr/); expect(await p.locator("[data-tag]").count()).toBe(28); expect(await p.locator(".gb-raum").count()).toBe(6);
    await p.click('[data-tag="2026-12-22"]'); expect(await p.textContent(".va h2")).toMatch(/am 22\.12\.2026/); await p.click(".va-alle"); expect(await p.textContent(".va h2")).toMatch(/in 28 Tagen/);
    const r = await p.evaluate(() => ({ quer: document.documentElement.scrollWidth - innerWidth, klein: [...document.querySelectorAll(".va :is(.va-knopf,.va-alle,summary,.el-geste)")].filter((x) => { const h = x.getBoundingClientRect().height; return h && h < 43.5; }).map((x) => x.textContent) }));
    expect(r).toEqual({ quer: 0, klein: [] }); expect(fehler).toEqual([]); await p.close();
  }, 60000);
  for (const b of [390, 1440]) it(`${b} : la fiche dit quoi, pourquoi, avec quel résultat ; la montée se prend et se rend`, async () => {
    const { p, fehler } = await seite(b); const auf = (id) => p.evaluate((x) => document.querySelector(`[data-oid="${x}"]`).click(), id);   // la carte défile : clic par le bouton lui-même
    const id = await p.evaluate(() => [...document.querySelectorAll('.gb-schild[data-oid^="ausfuehrung|"]')].find((e) => /2-mal/.test(e.textContent)).dataset.oid); await p.click(`[data-oid="${id}"]`);
    expect(await p.textContent(".el-fiche")).toMatch(/Was hat er getan\?.*2-mal ausgeführt.*Warum\?.*noch offen, Frist 21\.12\.2026.*Netz-Stufe 3.*Mit welchem Ergebnis\?.*0 von 2 mit Nachweis/); await bild(p, `netz-fiche-${b}`);
    await auf("stufe:k_hoch"); expect(await p.textContent(".el-fiche")).toMatch(/Übernehmen: Stufe 3.*Künftig: Er macht es nach deinem Ja/); expect(await p.evaluate(() => window.gesetzt.length)).toBe(0); await bild(p, `netz-stufe-${b}`);
    await p.click('[data-geste="autopilot-stufe"]'); await p.waitForSelector(".va-meldung"); expect(await p.textContent(".va-meldung")).toMatch(/Leistungsnachweis anfordern: Stufe 2 → 3 gespeichert/); await bild(p, `netz-uebernommen-${b}`);
    await p.click('[data-geste="autopilot-zurueck"]'); await p.waitForFunction(() => /folgt wieder dem Bereich/.test(document.querySelector(".va-meldung")?.textContent || ""));
    expect(await p.evaluate(() => window.gesetzt)).toEqual([[{ id: "k_hoch", stufe: 3, grund: "Verlauf: 14 ausgeführt, 1 korrigiert, 0 Fehler in 28 Tagen" }, { profil: "chefin", darf: true }], [{ id: "k_hoch", stufe: null, grund: "Rückgängig" }, { profil: "chefin", darf: true }]]); expect(await p.evaluate(() => window.lese)).toBe(3);
    expect(fehler).toEqual([]); await p.close();
  }, 60000);
  it("sans le droit : pas de bouton ; un refus du serveur se dit ; la sortie mène au Gedächtnis", async () => {
    const a = await seite(1440, { OHNE: true }); await a.p.evaluate(() => document.querySelector('[data-oid="stufe:k_hoch"]').click()); expect(await a.p.textContent(".el-fiche")).toMatch(/nur die Geschäftsführung/); expect(await a.p.locator('[data-geste="autopilot-stufe"]').count()).toBe(0); await a.p.close();
    const { p } = await seite(1440, { NEIN: "Noch zu wenig Verlauf." }); await p.evaluate(() => document.querySelector('[data-oid="stufe:k_hoch"]').click()); await p.click('[data-geste="autopilot-stufe"]'); await p.waitForSelector(".va-meldung[data-fehler]"); expect(await p.textContent(".va-meldung")).toMatch(/Noch zu wenig Verlauf/); expect(await p.locator('[data-geste="autopilot-zurueck"]').count()).toBe(0);
    await p.evaluate(() => document.querySelector(".gb-tor[data-aus]").click()); expect(await p.evaluate(() => window.ziele)).toEqual(["org.gedaechtnis"]); await p.close();
  }, 60000);
  for (const b of [390, 1440]) it(`${b} : la rue : huit maisons ; un clic entre, « Alle Autopiloten » ressort, rien n'est relu`, async () => {
    const { p, fehler } = await seite(b); expect(await p.locator(".va-strasse").count()).toBe(0); await p.evaluate(() => window.zeige("org.haende")); await p.waitForSelector(".va-strasse"); expect(await p.locator("[data-haus]").count()).toBe(8); await bild(p, `strasse-${b}`);
    const vorher = await p.evaluate(() => window.lese), satz = await p.textContent('[data-haus="ap.netz"]'); expect(await p.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBe(0);
    await p.click('[data-haus="ap.netz"]'); expect(await p.textContent(".va h3")).toBe("Autopilot Netz"); expect(await p.evaluate(() => document.activeElement.textContent)).toBe("Autopilot Netz"); expect(await p.locator(".va-strasse").count()).toBe(0);
    expect(await p.textContent(".va h2")).toContain(`${/(\d+) ausgeführt/.exec(satz)[1]} Aktionen`);
    await p.click('[data-geste="autopilot-alle"]'); await p.waitForSelector(".va-strasse"); expect(await p.textContent(".va h3")).toBe("Alle Autopiloten"); expect(await p.evaluate(() => window.lese)).toBe(vorher); expect(fehler).toEqual([]); await p.close();
  }, 60000);
  for (const b of [390, 1440]) it(`${b} : l'escalier : cinq marches ; une marche montre ses actions avec leur historique`, async () => {
    const { p, fehler } = await seite(b); expect(await p.locator("[data-stufe]").count()).toBe(5); await p.click('[data-stufe="2"]'); const t = await p.textContent(".vt-liste"); await bild(p, `treppe-${b}`);
    expect(t).toMatch(/Leistungsnachweis anfordern.*14 ausgeführt, 1 korrigiert, 0 Fehler in 28 Tagen.*Stufe 3 möglich.*noch kein Verlauf/); expect(await p.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBe(0);
    await p.click('[data-stufe="2"]'); expect(await p.locator(".vt-liste").count()).toBe(0); expect(fehler).toEqual([]); await p.close();
  }, 60000);
  for (const b of [390, 1440]) it(`${b} : erreur répétée : expliquée ; « Bereich anhalten » par la porte existante, puis retour ; quatre nombres, relance, cinq niveaux`, async () => {
    const { p, fehler } = await seite(b, { FOLGE: true }); await bild(p, `lage-${b}`); const w = await p.textContent(".va-wache"); expect(w).toMatch(/3-mal hintereinander nicht gelungen.*Nichts davon zählt als erledigt.*Selbst weitermachen/);
    await p.click('[data-geste="autopilot-stopp"]'); await p.waitForSelector('.vw-karte[data-art="gestoppt"]'); expect(await p.textContent(".va-wache")).toMatch(/Abläufe & Netz: angehalten/); expect(await p.locator('[data-geste="autopilot-stopp"]').count()).toBe(0);
    await p.click('[data-geste="autopilot-halt-zurueck"]'); await p.waitForFunction(() => !document.querySelector('.vw-karte[data-art="gestoppt"]')); expect(await p.evaluate(() => window.gehalten)).toEqual([[{ bereich: "ablaeufe", stufe: 1 }, { profil: "chefin", darf: true }], [{ bereich: "ablaeufe", stufe: 3 }, { profil: "chefin", darf: true }]]);
    await p.click('[data-zahl="blockiert"]'); expect(await p.textContent(".vz-offen")).toMatch(/Regel: Er hat es versucht.*Ausnahmen: .*zum Lohn/); expect(await p.textContent(".va-gerade")).toMatch(/Nachweis von: .*Nächste Erinnerung: /);
    await p.click('[data-stufe="5"]'); expect(await p.textContent(".vt-liste")).toMatch(/Beispiele: Zurzeit hat keine Aktion.*Zeit zum Widersprechen.*Letzter Fehler.*Höher stellen/); await p.click('[data-stufe="4"]'); expect(await p.textContent(".vt-karte")).toMatch(/24 Stunden/); await bild(p, `stufe4-${b}`);
    const r = await p.evaluate(() => ({ quer: document.documentElement.scrollWidth - innerWidth, klein: [...document.querySelectorAll(".va :is(.va-knopf,.vz-reihe button,.vt-stufen button)")].filter((x) => { const h = x.getBoundingClientRect().height; return h && h < 43.5; }).map((x) => x.textContent) })); expect(r).toEqual({ quer: 0, klein: [] }); expect(fehler).toEqual([]); await p.close();
  }, 60000);
  it("les nombres vieillissent : dit, les gestes restent, « Neu lesen » ôte la carte ; sans droit, aucun bouton d'arrêt", async () => {
    const { p } = await seite(1440, { FOLGE: true }); await p.evaluate(() => { window.JETZT += 61 * 60000; document.dispatchEvent(new Event("visibilitychange")); }); await p.waitForSelector('.vw-karte[data-art="alt"]'); expect(await p.locator('[data-geste="autopilot-stopp"]').isDisabled()).toBe(false);
    await p.evaluate(() => document.querySelector('[data-oid="stufe:k_hoch"]').click()); expect(await p.locator('[data-geste="autopilot-stufe"]').isDisabled()).toBe(false); await p.click('.vw-karte[data-art="alt"] button'); await p.waitForFunction(() => !document.querySelector('.vw-karte[data-art="alt"]')); expect(await p.locator('[data-geste="autopilot-stufe"]').isDisabled()).toBe(false); await p.close();
    const o = await seite(1440, { FOLGE: true, SEITE: null }); expect(await o.p.locator('[data-geste="autopilot-stopp"]').count()).toBe(0); expect(await o.p.textContent(".va-wache")).toMatch(/Nicht gelesen: Ob ein Bereich angehalten ist/); await o.p.close();
  }, 60000);
  for (const b of [390, 1440]) it(`${b} : clé des dessins AUS : ni rue ni escalier ; les niveaux restent, avec leur explication`, async () => {
    const { p, fehler } = await seite(b, { BILD: false }); await p.evaluate(() => window.zeige("org.haende")); await p.waitForSelector(".va-treppe [data-stufe]"); expect(await p.evaluate(() => [document.querySelectorAll(".va-strasse,[data-haus],.vt-stufen").length, document.querySelectorAll(".va-treppe [data-stufe]").length])).toEqual([0, 5]);
    const hoch = await p.evaluate(() => [...document.querySelectorAll(".va-treppe [data-stufe]")].map((x) => Math.round(x.getBoundingClientRect().height))); if (b === 1440) expect(Math.max(...hoch) - Math.min(...hoch)).toBeLessThan(80);
    await p.click('[data-stufe="4"]'); expect(await p.textContent(".vt-karte")).toMatch(/Zeit zum Widersprechen.*Letzter Fehler.*Anhalten/); expect(await p.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0); await bild(p, `ohne-dessins-${b}`); expect(fehler).toEqual([]); await p.close();
  }, 60000);
  it("chaque bâtiment d'Autopilot et les Hände s'ouvrent ; rien lu : dit « nicht gelesen »", async () => {
    const { p, fehler } = await seite(390); for (const o of ["ap.plan", "ap.terrain", "ap.ln", "ap.geld", "ap.res", "ap.verw", "ap.komm", "org.haende"]) { await p.evaluate((x) => window.zeige(x), o); await p.waitForSelector(`[data-ort="${o}"] .gb-raum`); expect(await p.evaluate(() => document.documentElement.scrollWidth - innerWidth), o).toBe(0); }
    expect(fehler).toEqual([]); await p.close(); const l = await seite(390, { LEER: true }); expect(await l.p.textContent("#a")).toMatch(/Noch nichts gelesen/); await bild(l.p, "nicht-gelesen-390"); await l.p.close();
  }, 60000);
});
