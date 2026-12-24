// COUVERTURE 1218 (C24) — banc chromium de la clé fix:planungspanel_1218 (rapport docs/couverture-1218 : seule clé du
// Planungsassistent sans rendu dans un vrai navigateur). Le vrai PlanungsPanel, de vrais clics.
//  ① clé AN : « Alle übernehmen », l'hôte refuse la 2e ligne → la 3e ne part pas, l'écran dit « Angehalten: 1 / 3
//     übernommen. » et nomme la ligne refusée (data-anker « planung.alle-gestoppt ») ;
//  ② clé AUS : comme hier — les trois lignes partent malgré le refus, aucun message ;
//  390 et 1280 : 0 requête réseau, 0 erreur de page, pas de défilement en largeur.
// Comme le banc jsdom (planungspanel-1218.test.jsx), la proposition de la semaine est FIXÉE : le module
// src/lib/planung/wochenVorschlag.js est remplacé, pour CETTE scène seulement, par un module qui rend trois lignes et
// ré-exporte tout le reste du vrai module (greffon d'assemblage ci-dessous). Aucun fichier source touché.
// DONNÉES INVENTÉES (« Person A/B/C », « Baustelle Nord » ; aucune paie, aucun nom réel).
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { mkdtempSync, writeFileSync, rmSync, readFileSync } from "node:fs";
import path from "node:path";
import process from "node:process";
import { css } from "../../../styles.js";
import { chromiumOeffnen, einSkript } from "../../../__tests__/mod-gemeinsam-1111/_chromium.js";

const WURZEL = process.cwd().split("\\").join("/");
const ZIEL = `${WURZEL}/src/lib/planung/wochenVorschlag.js`;
const ERSATZ = `
export * from "${ZIEL}?vrai";
const ZEILEN = [
  { bi: 0, pi: 0, d: 0, datum: "2026-11-16", baustelle: "Baustelle Nord", funktion: "100 SI", vorschlag: "Person A", uebergangen: [], alternativen: [], fakten: {} },
  { bi: 0, pi: 1, d: 1, datum: "2026-11-17", baustelle: "Baustelle Nord", funktion: "150 SA", vorschlag: "Person B", uebergangen: [], alternativen: [], fakten: {} },
  { bi: 0, pi: 2, d: 2, datum: "2026-11-18", baustelle: "Baustelle Nord", funktion: "100 SI", vorschlag: "Person C", uebergangen: [], alternativen: [], fakten: {} },
];
export const wochenVorschlag = () => ({ gemessen: true, zeilen: ZEILEN, zahl: { vorgeschlagen: 3, offen: 3, leer: 0 } });
export const vorschlagGruende = () => [];
`;
const BUEHNE = `
import { createElement as h } from "react";
import { createRoot } from "react-dom/client";
import { flushSync } from "react-dom";
import { _readFromFuerBank } from "src/data/backendFlag.js";
import { schalterLeserSetzen } from "src/lib/schalterKarte.js";
import { medizinProfilSetzen, medizinRpcSetzen } from "src/modules/verwaltung/medizinUrteil.js";
import PlanungsPanel from "src/modules/einsatzsteuerung/components/PlanungsPanel.jsx";
const leer7 = () => Array.from({ length: 7 }, () => ({}));
const week = { tag: "KWt", monday: new Date(2026, 10, 16), blocks: [{ addr: "", rechnr: "", titles: ["Baustelle Nord", "", "", "", "", "", ""], days: leer7(),
  pers: [{ perDay: leer7() }, { perDay: leer7() }, { perDay: leer7() }] }] };
const ctxFuer = () => ({ stammdaten: { mitarbeiter: [] }, sd: { mitarbeiter: [] }, qualis: [], monatsMinuten: {}, wochenMinuten: {}, arbzg: {}, verfuegbar: () => "" });
medizinProfilSetzen("einsatzleiter");
medizinRpcSetzen(async (f) => f.map((x) => ({ maId: x.maId, datum: x.datum, planbar: true, gruende: [] })));
window.__gerufen = { an: [], aus: [] };
const ANTWORT = [true, false, true];
for (const [id, K] of [["an", { "fix:planungspanel_1218": "an" }], ["aus", {}]]) {
  _readFromFuerBank(K); schalterLeserSetzen(() => K);   // la clé est lue UNE fois, au montage du panneau
  const onUebernehmen = async (z, name) => { window.__gerufen[id].push(name); return ANTWORT[window.__gerufen[id].length - 1]; };
  flushSync(() => createRoot(document.getElementById(id)).render(h(PlanungsPanel, { week, ctxFuer, onUebernehmen })));
}
_readFromFuerBank({}); schalterLeserSetzen(() => ({}));
`;

async function assembler() {
  const { rolldown } = await import("rolldown");
  const dir = mkdtempSync(path.join(process.cwd(), "node_modules", ".couverture-1218-"));
  const eingang = path.join(dir, "eingang.jsx");
  writeFileSync(eingang, BUEHNE.replace(/from "src\//g, `from "${WURZEL}/src/`));
  try {
    return await einSkript((zusatz) => rolldown({
      input: eingang,
      transform: { jsx: "react-jsx", define: { "process.env.NODE_ENV": '"production"', "import.meta.env.DEV": "false", "import.meta.env.PROD": "true", "import.meta.env.MODE": '"production"' } },
      plugins: [{ name: "css-leer", load(id) { return /\.(?:css|webp|svg)$/.test(id) || id.startsWith("\0leer:") ? { code: "export default ''", moduleType: "js" } : null; },
        resolveId: (src) => (/\?(url|raw|worker|inline)(&|$)/.test(src) ? "\0leer:" + src : null) },
      // la proposition fixée : wochenVorschlag.js → ERSATZ ; « ?vrai » → le vrai fichier (pour tout le reste du module)
      { name: "vorschlag-fest", resolveId(src) { return src === `${ZIEL}?vrai` ? `${ZIEL}?vrai` : null; },
        load(id) { if (id === ZIEL) return { code: ERSATZ, moduleType: "js" }; if (id === `${ZIEL}?vrai`) return { code: readFileSync(ZIEL, "utf8"), moduleType: "js" }; return null; } },
      ...zusatz],
      logLevel: "silent",
    }));
  } finally { rmSync(dir, { recursive: true, force: true }); }
}

let c, skript;
beforeAll(async () => { c = await chromiumOeffnen(); if (c.browser) skript = await assembler(); }, 180000);
afterAll(async () => { if (c && c.browser) await c.browser.close(); });

describe("couverture · fix:planungspanel_1218 — « Alle übernehmen » (Chromium)", () => {
  for (const breite of [390, 1280]) it(`${breite}`, async (ctx) => {
    if (!c.browser) return ctx.skip(c.grund);
    const kx = await c.browser.newContext({ viewport: { width: breite, height: 900 }, hasTouch: breite < 600, isMobile: breite < 600 });
    const anfragen = []; await kx.route(/^https?:\/\//, (q) => { anfragen.push(q.request().url()); return q.abort(); });
    const page = await kx.newPage(); const fehler = [];
    page.on("pageerror", (e) => { const t = String(e && e.message); if (!/^Failed to resolve module specifier /.test(t)) fehler.push(t); });
    await page.setContent(`<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"><style>${css}</style></head><body><div id="an"></div><div id="aus"></div></body></html>`);
    await page.addScriptTag({ content: skript });
    let hinweis = "";
    for (const id of ["an", "aus"]) {
      // au téléphone, le corps du panneau est un tiroir : on l'ouvre, on agit, on le referme
      const tiroir = await page.locator(`#${id} [data-anker="planung.tiroir"]`).first().isVisible() ? null : `#${id} [data-anker="planung.tiroir-oeffnen"]`;
      await page.locator(`#${id} [data-anker="planung.woche-vorschlagen"]`).first().click();   // dans l'en-tête, hors tiroir
      // « Woche vorschlagen » ouvre lui-même le tiroir au téléphone ; sinon la poignée
      if (tiroir && !(await page.locator(`#${id} [data-anker="planung.tiroir"]`).first().isVisible())) await page.locator(tiroir).first().click();
      await page.locator(`#${id} [data-anker="planung.alle-uebernehmen"]`).first().click();
      await page.waitForFunction((i) => window.__gerufen[i].length >= (i === "an" ? 2 : 3), id);
      if (id === "an") {
        // ① AN : arrêt au premier refus, et l'écran le dit
        await page.locator('#an [data-anker="planung.alle-gestoppt"]').waitFor();
        hinweis = await page.locator('#an [data-anker="planung.alle-gestoppt"]').innerText();
      }
      expect(await page.evaluate(() => [document.documentElement.scrollWidth, window.innerWidth])).toSatisfy(([a, b]) => a <= b);
      if (tiroir) await page.locator(`#${id} [data-anker="planung.tiroir-schliessen"]`).first().click();
    }
    expect(hinweis).toMatch(/Angehalten: 1 \/ 3 übernommen\./);
    expect(hinweis).toContain("150 SA → Person B");
    expect(hinweis).toContain("Die folgenden Vorschläge wurden nicht übernommen.");
    // ② AUS : comme hier — les trois partent, aucun message
    await page.waitForTimeout(200);
    const gerufen = await page.evaluate(() => window.__gerufen);
    expect(gerufen.an).toEqual(["Person A", "Person B"]);
    expect(gerufen.aus).toEqual(["Person A", "Person B", "Person C"]);
    expect(await page.locator('#aus [data-anker="planung.alle-gestoppt"]').count()).toBe(0);
    expect(anfragen).toEqual([]); expect(fehler).toEqual([]);
    await kx.close();
  }, 60000);
});
