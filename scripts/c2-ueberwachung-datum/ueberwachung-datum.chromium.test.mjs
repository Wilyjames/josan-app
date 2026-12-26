// ============================================================
//  I163d · C2-UEBERWACHUNG-DATUM (compte 2, 19.12.2026) — clé fix:v2_ueberwachung_datum_1219 : l'écran « Überwachung »
//  (v2/ansicht/ueberwachung, modell.js zeitText, lignes REPRISE 30d6eb36c3) dit ses dates TT.MM.JJJJ (zeit/anzeigeDatum.js) :
//  « Fr 18.12.2026, 19:00 » au lieu de « Fr 18.12., 19:00 ». VRAI Chromium :
//   • AUS (absente, "aus", "AUS", "", false) : la page entière identique à l'octet (même sha que le code d'avant) ;
//   • AN ("an") : chaque date porte l'année ; la page = la page AUS où seules les dates changent ;
//   • contre-épreuve : sur le code d'avant, le test AN est rouge ;
//   • écran monté et non vide ; porte A61 remplie ; 0 requête réseau, 0 erreur de page.
//  Aucune paie : ni lue, ni importée, ni affichée. Données inventées.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { seite } from "../../src/modules/v2/ansicht/__tests__/_c2-maquette-gemeinsam.js";
import { chromiumOeffnen, einSkript } from "../../src/__tests__/mod-gemeinsam-1111/_chromium.js";

const UHR = "2026-12-16T08:00:00Z";
const SCHALTER = "fix:v2_ueberwachung_datum_1219";
const BASIS = {};
const BUEHNE = `
import { createElement as h } from "react";
import { createRoot } from "react-dom/client";
import { _readFromFuerBank } from "src/data/backendFlag.js";
import { schalterLeserSetzen } from "src/lib/schalterKarte.js";
import { akteurLeserSetzen } from "src/lib/akteurKarte.js";
import __faul from "src/components/FaulerBildschirm.jsx"; import { hatRecht as __hatRecht } from "src/lib/rechte.js"; import { meineProfile as __meineProfile } from "src/lib/fixProfileSicht1216.js"; import { appTorSetzen } from "src/modules/v2/kern/appTor.js";
appTorSetzen({ faul: __faul, hatRecht: __hatRecht, meineProfile: __meineProfile });
window.__porte = typeof __faul;
import { V2Ueberwachung } from "src/modules/v2/ansicht/ueberwachung/V2Ueberwachung.jsx";
// données inventées (celles du banc ueberwachung-r8-chromium) : Stand 18.12. 19:00 Berlin, un job, un navigateur
const ROH = { stand: "2026-12-18T18:00:00Z", quellen: [
  { quelle: "kompass", herkunft: "kraftstoff_offen", zuletzt: "2026-12-18T17:30:00Z", offen: 2, nicht_mehr_gemeldet: 3, geschlossen: 0, ohne_grund: 0 },
  { quelle: "ereignis", herkunft: "planaenderung", zuletzt: null, offen: 1, nicht_mehr_gemeldet: 0, geschlossen: 2, ohne_grund: 0 }],
  jobs: [{ name: "vernetzung-tick", zeitplan: "* * * * *", aktiv: true, zuletzt: "2026-12-18T17:59:00Z", status: "succeeded" },
    { name: "ln-mail", zeitplan: "0 6 * * *", aktiv: false, zuletzt: null, status: null }] };
const ruhe = () => new Promise((r) => setTimeout(() => requestAnimationFrame(() => setTimeout(r, 40)), 40));
window.__anfragen = [];
window.__zeigen = async (karte) => {
  _readFromFuerBank(karte); schalterLeserSetzen(() => karte); akteurLeserSetzen(() => ({ drole: "chefin" }));
  const rpc = async (name) => { window.__anfragen.push(name); return ROH; };
  if (window.__root) window.__root.unmount();
  const w = document.getElementById("wurzel"); w.innerHTML = "";
  window.__root = createRoot(w);
  window.__root.render(h(V2Ueberwachung, { rpc }));
  await ruhe(); await ruhe();
  for (const d of w.querySelectorAll("details")) d.open = true;   // tous les Bereiche ouverts : chaque date est dans la page
  await ruhe();
  return { html: w.innerHTML, text: w.innerText, porte: window.__porte };
};
`;
// L'assemblage de _chromium.js#zusammensetzen à l'identique, plus import.meta.env FACTICE (src/supabase.js le lit au chargement).
const ENV_FACTICE = JSON.stringify({ DEV: false, PROD: true, MODE: "production", VITE_SUPABASE_URL: "https://factice.invalid", VITE_SUPABASE_KEY: "factice",
  VITE_SUPABASE_URL_PRODUKTION: "https://factice.invalid", VITE_SUPABASE_KEY_PRODUKTION: "factice", VITE_SUPABASE_URL_STAGING: "", VITE_SUPABASE_KEY_STAGING: "" });
async function buendeln(quelle) {
  const { rolldown } = await import("rolldown");
  const dir = fs.mkdtempSync(path.join(process.cwd(), "node_modules", ".ueberwachung-datum-"));
  const eingang = path.join(dir, "eingang.jsx");
  fs.writeFileSync(eingang, quelle.replace(/from "src\//g, `from "${process.cwd().split("\\").join("/")}/src/`));
  try {
    return await einSkript((zusatz) => rolldown({ input: eingang,
      transform: { jsx: "react-jsx", define: { "process.env.NODE_ENV": '"production"', "import.meta.env.DEV": "false", "import.meta.env.PROD": "true", "import.meta.env.MODE": '"production"', "import.meta.env": ENV_FACTICE } },
      plugins: [{ name: "css-leer", load(id) { return /\.css$/.test(id) || id.startsWith("\0leer:") ? { code: "export default ''", moduleType: "js" } : null; },
        resolveId: (src) => (/\?(url|raw|worker|inline)(&|$)/.test(src) ? "\0leer:" + src : null) }, ...zusatz], logLevel: "silent" }));
  } catch (e) { const g = String((e && e.message) || e).split("\n")[0]; return `window.__buendelFehler = ${JSON.stringify(g)}; throw new Error(${JSON.stringify(g)});`; }
  finally { fs.rmSync(dir, { recursive: true, force: true }); }
}
const sha = (s) => crypto.createHash("sha256").update(String(s)).digest("hex").slice(0, 16);
const R = { absente: {}, aus: { [SCHALTER]: "aus" }, AUS: { [SCHALTER]: "AUS" }, vide: { [SCHALTER]: "" }, false: { [SCHALTER]: false }, an: { [SCHALTER]: "an" } };
let b, ERG = { anfragen: 0, fehler: [], r: {} };
beforeAll(async () => {
  const c = await chromiumOeffnen();
  b = c.browser ? { browser: c.browser, skript: await buendeln(BUEHNE) } : { grund: c.grund };
  if (!b.browser) return;
  const page = await seite(b, { breite: 390, dunkel: false });
  await page.clock.setFixedTime(new Date(UHR));
  ERG.lade = page.fehler.slice();
  // les écrans `faul()` (lazy) se chargent au premier rendu : on rend jusqu'à ce que la page ne change plus (comme t36/e2)
  let vorher = "";
  for (let runde = 0; runde < 30; runde++) { const r = await page.evaluate((x) => window.__zeigen(x), BASIS); if (r.html === vorher) break; vorher = r.html; }
  for (const [n, k] of Object.entries(R)) ERG.r[n] = await page.evaluate((x) => window.__zeigen(x), { ...BASIS, ...k });
  ERG.rpc = await page.evaluate(() => [...new Set(window.__anfragen)].sort());
  if (process.env.UEBERWACHUNG_DATUM_AUS) fs.writeFileSync(process.env.UEBERWACHUNG_DATUM_AUS, JSON.stringify(Object.fromEntries(Object.entries(ERG.r).map(([n, r]) => [n, { text: r.text.slice(0, 1200), sha: sha(r.html) }])), null, 1));
  ERG.anfragen = page.anfragen.length; ERG.fehler = page.fehler.slice();
  await page.context().close();
}, 600000);
afterAll(async () => { if (b && b.browser) await b.browser.close(); });

const AUS_N = ["aus", "AUS", "vide", "false"];
const MIT_JAHR = (x) => x.replace(/(\b(?:Mo|Di|Mi|Do|Fr|Sa|So) \d{2}\.\d{2}\.), /g, "$12026, ");
describe("I163d · fix:v2_ueberwachung_datum_1219 — Überwachung : TT.MM.JJJJ (Chromium)", () => {
  it("la scène s'assemble ; porte A61 : faul est une fonction ; 0 requête réseau, 0 erreur de page ; une seule porte lue", () => {
    expect(b.browser, b.grund).toBeTruthy();
    expect(b.skript).not.toMatch(/__buendelFehler/);
    expect(ERG.r.absente.porte).toBe("function");
    expect(ERG.anfragen).toBe(0);
    expect(ERG.fehler).toEqual([]);
    expect(ERG.rpc).toEqual(["zwilling_ueberwachung_stand"]);
  });
  it("écran monté et non vide : Stand, Befunde, Bereiche ouverts", () => {
    for (const r of Object.values(ERG.r)) { expect(r.text.length).toBeGreaterThan(200); expect(r.text).toMatch(/Was läuft ohne offenen Browser/); expect(r.text).toMatch(/vernetzung-tick/); }
  });
  it("AUS (absente, \"aus\", \"AUS\", \"\", false) : la page identique à l'octet ; dates sans année comme avant", () => {
    for (const n of AUS_N) expect(sha(ERG.r[n].html), n).toBe(sha(ERG.r.absente.html));
    expect(sha(ERG.r.absente.html)).toBe("255447244b17ae0d");   // 26.12 (LOTS-RESTES) : contre abafa2aca26fb2ba, une tâche du serveur nommée en plus (dateien-nacht ; sans ce nom : abafa2aca26fb2ba, prouvé) ; 25.12 (LOTS-RESTES) : contre 2541c806ee4e0d80, six tâches du serveur nommées en plus (zwilling-ersatz, -geprueft-weg, -vorwarnung, -server-rappel, -ereignis-ende, tagesbericht-frist-erinnern ; avec les noms d avant : 2541c806ee4e0d80, prouvé) ; avant encore 0f9ff13c769a2c73, onze tâches du serveur nommées en plus (ks-schaetz-waechter, dok-glocken-geregelt, server-heilung-*, sicherung-waechter, zwilling-nacht …) et leurs comptes ; le reste au caractère près. Avant, 24.12 (Z2) : contre cf55ea891f5828aa, 21 tâches du serveur nommées en plus (signale-v2-fuhrpark, zuordnung-suchen, netz-motor …) et leurs comptes ; le reste au caractère près. Avant, 24.12 : relevé contre d5a6880a2cb28d0b, deux écarts voulus : « Mein Überblick » au lieu de « Mein Zwilling », et la tâche « zwilling-tag-vorbei » (« 9 am Server ») ; avant : le sha du code d'AVANT le correctif, remesuré par RACCORD sur la tête fd4be69fb7 SANS le patch (UTC et Berlin) ; 33e82b0ed797829d sur bb612c980c
    expect(ERG.r.absente.html).toContain("Stand Fr 18.12., 19:00");   // html : l’en-tête est en capitales par le CSS (innerText)
    expect(ERG.r.absente.text).toContain("Letzte Meldung eines Browsers: Fr 18.12., 18:30");
  });
  it("AN : chaque date avec l'année ; rien d'autre ne change", () => {
    const an = ERG.r.an, aus = ERG.r.absente;
    expect(an.html).toContain("Stand Fr 18.12.2026, 19:00");
    expect(an.text).toContain("Letzte Meldung eines Browsers: Fr 18.12.2026, 18:30");
    expect(an.text).toContain("Fr 18.12.2026, 18:59");
    expect(an.text).not.toMatch(/\b\d{2}\.\d{2}\.,/);   // plus aucune date sans année
    expect(an.html).toBe(MIT_JAHR(aus.html));
    expect(an.html).not.toBe(aus.html);
  });
});
