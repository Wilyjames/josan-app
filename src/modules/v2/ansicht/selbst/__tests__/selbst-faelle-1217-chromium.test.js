// ============================================================
//  V2-SELBST · Fälle je Bereich dans Chromium (plan 1217, fenêtre V2-SELBST) — le VRAI composant monté par V2Selbst,
//  les deux clés AN, 390 et 1280, clair et sombre, avec les vrais gestes :
//   ① sept domaines dans l'ordre, dossiers et « von N », tentatives à part, « nicht gemessen » jamais 0 ;
//   ② Stopp (Terrain) → niveau 1 par la porte, « keine neuen Starts », les comptes restent ; Rückgängig → la valeur d'avant ;
//   ③ Wieder starten d'un domaine déjà à 1 → null (wie für alle Bereiche) ;
//   ④ Heute / 7 Tage relit v2_selbst_faelle(7) ;
//   ⑤ Lohn et Geld · Lexoffice : « ausgeschlossen », aucun bouton ;
//   ⑥ hors Geschäftsführung (darf false) : aucun bouton, la phrase « Nur die Geschäftsführung… » ;
//   ⑦ aucune requête réseau, aucune erreur, pas de défilement en largeur, focus visible.
//  Captures : seulement si V2_CAPTURES=<dossier> (docs/v2-1217/ecrans/captures). DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { css } from "../../../../../styles.js";
import { chromiumOeffnen } from "../../../../../__tests__/mod-gemeinsam-1111/_chromium.js";

// L'assembleur du banc ecrans-172 (fenêtre V2) : les imports DYNAMIQUES restent hors du paquet (client serveur de
// SelbstFaelle, lectures à la demande d'anschluss/QuellenBand) — ce banc injecte ses portes, il ne les appelle jamais.
async function buendeln(quelle) {
  const { rolldown } = await import("rolldown");
  const dir = fs.mkdtempSync(path.join(process.cwd(), "node_modules", ".v2-selbst-"));
  const eingang = path.join(dir, "eingang.jsx");
  fs.writeFileSync(eingang, quelle.replace(/from "src\//g, `from "${process.cwd().split("\\").join("/")}/src/`));
  try {
    const b = await rolldown({
      input: eingang,
      transform: { jsx: "react-jsx", define: { "process.env.NODE_ENV": '"production"', "import.meta.env.DEV": "false", "import.meta.env.PROD": "true", "import.meta.env.MODE": '"production"' } },
      plugins: [{ name: "leer", resolveId(id, _von, extra) { return extra && extra.kind === "dynamic-import" ? { id, external: true } : null; },
        load(id) { return /\.(?:css|webp|svg)$/.test(id) ? { code: "export default ''", moduleType: "js" } : null; } }],
      logLevel: "silent",
    });
    const { output } = await b.generate({ format: "iife", codeSplitting: false });
    return output[0].code;
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
}

const SCHRIFT = "html,body{margin:0;font-family:var(--jf);background:var(--grund)}#wurzel{padding:1rem;max-width:80rem;margin:0 auto;display:flex;flex-direction:column;gap:1rem}";
const BUEHNE = `
import { createElement as h } from "react";
import { createRoot } from "react-dom/client";
import { _readFromFuerBank } from "src/data/backendFlag.js";
import { schalterLeserSetzen } from "src/lib/schalterKarte.js";
import { V2Selbst } from "src/modules/v2/ansicht/V2Selbst.jsx";
const SEITE = { global: 3, vorschau: [{ stufe: 3, aktionen: 1483, allein: 2, nach_ja: 1467, bleiben: 1481 }, { stufe: 4, aktionen: 1483, allein: 1469, nach_ja: 0, bleiben: 14 }], bereiche: [["planung", null], ["terrain", 4], ["leistung", null], ["ressourcen", null], ["konformitaet", null], ["kommunikation", 1], ["ablaeufe", null], ["projekte", 2], ["geld", 1]].map(
  ([bereich, stufe]) => ({ bereich, stufe, wirksam: stufe == null ? 3 : stufe })) };
const FAELLE = (tage) => ({ tage, von: "2026-12-18", bis: "2026-12-18", bereiche: {
  ablaeufe: tage === 1 ? { losgeschickt: 12, versuche: 15, beantwortet: 6, geschlossen: 4 } : { losgeschickt: 41, versuche: 57, beantwortet: 30, geschlossen: 22 },
  planung: { losgeschickt: tage === 1 ? 1 : 3, versuche: tage === 1 ? 5 : 19, beantwortet: null, geschlossen: null },
  terrain: { losgeschickt: tage === 1 ? 9 : 44, versuche: tage === 1 ? 9 : 44, beantwortet: null, geschlossen: null },
  kommunikation: { losgeschickt: tage === 1 ? 3 : 8, versuche: tage === 1 ? 6 : 21, beantwortet: tage === 1 ? 1 : 4, geschlossen: tage === 1 ? 2 : 6 },
  konformitaet: { losgeschickt: tage === 1 ? 2 : 3, versuche: tage === 1 ? 2 : 3, beantwortet: tage === 1 ? 1 : 3, geschlossen: null },
  ressourcen: { losgeschickt: tage === 1 ? 2 : 6, versuche: tage === 1 ? 3 : 9, beantwortet: null, geschlossen: null } } });
const bank = (darf) => { const d = JSON.parse(JSON.stringify({ ...SEITE, darf })); window.__gesetzt = []; window.__tage = [];
  return { lesen: async () => JSON.parse(JSON.stringify(d)), faelle: async (t) => { window.__tage.push(t); return FAELLE(t); },
    setzen: async ({ stufe, bereich }) => { window.__gesetzt.push({ stufe, bereich }); const b = d.bereiche.find((x) => x.bereich === bereich); const vorher = b.stufe; b.stufe = stufe; b.wirksam = stufe == null ? d.global : stufe; return { bereich, stufe, vorher }; } }; };
window.__zeigen = ({ darf = true, nurLesen = false, libellen = false, geld = false } = {}) => {
  const karte = { "concept:v2_ecran_selbst_1217": "an", "concept:v2_selbst_faelle_1217": "an", ...(libellen ? { "concept:v2_libellen_1218": "an" } : {}), ...(geld ? { "fix:selbst_geld_zeile_1219": "an" } : {}) };
  _readFromFuerBank(karte); schalterLeserSetzen(() => karte);
  const w = document.getElementById("wurzel");
  if (window.__root) window.__root.unmount();
  window.__root = createRoot(w);
  window.__root.render(h(V2Selbst, { porten: bank(darf), nurLesen }));
};
`;

const ZIEL = process.env.V2_CAPTURES ? path.resolve(process.env.V2_CAPTURES) : null;
let c, skript;
beforeAll(async () => { c = await chromiumOeffnen(); if (c.browser) skript = await buendeln(BUEHNE); }, 180000);
afterAll(async () => { if (c && c.browser) await c.browser.close(); });

async function seite({ breite, dunkel }) {
  const ctx = await c.browser.newContext({ viewport: { width: breite, height: 900 }, hasTouch: breite < 600, isMobile: breite < 600, deviceScaleFactor: ZIEL ? 2 : 1 });
  const anfragen = [];
  await ctx.route(/^https?:\/\//, (r) => { anfragen.push(r.request().url()); return r.abort(); });
  const page = await ctx.newPage();
  const fehler = [];
  page.on("pageerror", (e) => { const t = String(e && e.message); if (!/^Failed to resolve module specifier /.test(t)) fehler.push(t); });
  await page.setContent(`<!doctype html><html data-theme="${dunkel ? "dark" : "light"}"><head><meta name="viewport" content="width=device-width,initial-scale=1"><style>${css}\n${SCHRIFT}</style></head><body><div id="wurzel"></div></body></html>`);
  await page.addScriptTag({ content: skript });
  page.fehler = fehler; page.anfragen = anfragen;
  return page;
}
const breitOk = () => [document.documentElement.scrollWidth, window.innerWidth];
async function knipsen(page, name) {
  if (!ZIEL) return;
  fs.mkdirSync(ZIEL, { recursive: true });
  await page.screenshot({ path: path.join(ZIEL, `${name}.png`), fullPage: true });
}
const Z = (b) => `[data-anker="v2.selbst.faelle"] [data-v2s-zeile][data-bereich="${b}"]`;

describe("V2-SELBST · Fälle je Bereich dans Chromium (clés AN)", () => {
  for (const breite of [390, 1280]) for (const dunkel of [false, true]) {
    const wo = `${breite}-${dunkel ? "dunkel" : "hell"}`;
    it(`Selbstständigkeit · ${wo}`, async (ctx) => {
      if (!c.browser) return ctx.skip(c.grund);
      const page = await seite({ breite, dunkel });
      await page.evaluate(() => window.__zeigen());
      await page.locator(`${Z("ablaeufe")} b`).first().waitFor();
      await page.locator(`${Z("ablaeufe")} [data-spalte="geschlossen"] b`).waitFor();
      // ① ordre, dossiers, tentatives à part, « nicht gemessen »
      const reihe = await page.locator('[data-v2s-zeile]:not([data-ausgeschlossen])').evaluateAll((l) => l.map((x) => x.getAttribute("data-bereich")));
      expect(reihe, wo).toEqual(["planung", "terrain", "leistung", "ressourcen", "konformitaet", "kommunikation", "ablaeufe", "projekte"]);
      const ab = await page.locator(Z("ablaeufe")).innerText();
      expect(ab).toMatch(/12 Fälle/); expect(ab).toMatch(/6 von 12/); expect(ab).toMatch(/4 von 12/); expect(ab).toContain("15 Versuche in 12 Fällen");
      expect(await page.locator(Z("leistung")).innerText()).toContain("nicht gemessen");
      expect(await page.locator(Z("leistung")).innerText()).not.toMatch(/\b0\b/);
      expect(await page.locator(Z("leistung")).innerText(), `${wo} : LOT 2, ce qui manque est dit`).toContain("Kein eigener Autopilot in diesem Bereich");
      expect(await page.locator(Z("konformitaet")).innerText()).toMatch(/2 Fälle[\s\S]*1 von 2/);
      expect(await page.locator(Z("ressourcen")).innerText()).toMatch(/2 Fälle[\s\S]*3 Versuche in 2 Fällen|3 Versuche in 2 Fällen[\s\S]*2 Fälle/);
      expect(await page.locator(Z("kommunikation")).innerText()).toMatch(/1 von 3[\s\S]*2 von 3/);
      expect(await page.locator("[data-v2s-summe]").innerText()).toMatch(/29[\s\S]*Fälle/);
      expect(await page.locator("[data-v2s-summe]").innerText(), `${wo} : « von N » = les seuls dossiers suivis`).toMatch(/8\s+von 17 Fällen[\s\S]*6\s+von 15 Fällen/);
      expect(await page.evaluate(breitOk), `${wo} : pas de défilement en largeur`).toSatisfy(([a, b]) => a <= b);
      await knipsen(page, `selbst-faelle-${wo}`);
      // ⑤ exclus, sans bouton
      expect(await page.locator('[data-v2s-zeile][data-ausgeschlossen]').evaluateAll((l) => l.map((x) => x.getAttribute("data-bereich")))).toEqual(["lohn", "geld"]);
      expect(await page.locator('[data-v2s-zeile][data-ausgeschlossen] button').count()).toBe(0);
      // ② Stopp → Rückgängig
      await page.locator(`${Z("terrain")} [data-geste="v2-stopp"]`).click();
      await page.locator(`${Z("terrain")}[data-gestoppt]`).waitFor();
      expect(await page.locator(Z("terrain")).innerText()).toMatch(/keine neuen Starts/);
      expect(await page.locator(Z("terrain")).innerText(), `${wo} : ce qui est parti reste vérifiable`).toMatch(/9 Fälle/);
      expect(await page.locator("[data-v2s-meldung]").innerText()).toContain("Mitarbeiter & Baustelle: gestoppt");
      await knipsen(page, `selbst-stopp-${wo}`);
      await page.locator('[data-geste="v2s-rueckgaengig"]').click();
      await page.locator(`${Z("terrain")}:not([data-gestoppt])`).waitFor();
      // ③ Wieder starten
      await page.locator(`${Z("kommunikation")} [data-geste="v2-stopp"]`).click();
      await page.locator(`${Z("kommunikation")}:not([data-gestoppt])`).waitFor();
      expect(await page.evaluate(() => window.__gesetzt)).toEqual([{ stufe: 1, bereich: "terrain" }, { stufe: 4, bereich: "terrain" }, { stufe: null, bereich: "kommunikation" }]);
      // ④ 7 Tage
      await page.locator('[data-geste="v2s-zeitraum"]', { hasText: "7 Tage" }).click();
      await page.locator(`${Z("ablaeufe")} [data-spalte="losgeschickt"]`, { hasText: "41 Fälle" }).waitFor();
      expect(await page.evaluate(() => window.__tage)).toEqual([1, 7]);
      expect(await page.locator(".v2e-ueber").first().innerText()).toMatch(/Letzte 7 Tage/i);
      // ⑦ focus visible, réseau, erreurs
      await page.locator('[data-geste="v2s-zeitraum"]').first().focus();
      await page.keyboard.press("Tab");
      const ring = await page.evaluate(() => { const s = getComputedStyle(document.activeElement); return parseFloat(s.outlineWidth) > 0 && s.outlineStyle !== "none"; });
      expect(ring, `${wo} : focus visible`).toBe(true);
      expect(await page.evaluate(breitOk)).toSatisfy(([a, b]) => a <= b);
      // ⑧ LOT 5 : libellé §10.2 (clé AUS ci-dessus : absent) ; AN : chiffres du catalogue lu, « Ausführung ansehen » → la liste
      expect(await page.locator('[data-anker="v2.libell"]').count()).toBe(0);
      await page.evaluate(() => window.__zeigen({ libellen: true }));
      await page.locator('[data-anker="v2.libell"][data-ort="selbst"]').waitFor();
      expect(await page.locator('[data-anker="v2.libell"]').innerText()).toMatch(/2 Aktionen laut Einstellung automatisch[\s\S]*1481 bleiben bei dir/);
      expect(await page.locator('[data-anker="v2.libell"]').innerText()).not.toMatch(/661|104/);
      await page.locator(`${Z("ablaeufe")} [data-spalte="losgeschickt"]`, { hasText: "12 Fälle" }).waitFor();
      expect(await page.evaluate(breitOk), `${wo} : libellé sans défilement en largeur`).toSatisfy(([a, b]) => a <= b);
      await knipsen(page, `selbst-libell-${wo}`);
      await page.locator('[data-geste="v2-libell-aktion"]').click();
      expect(await page.evaluate(() => document.activeElement && document.activeElement.getAttribute("data-tabelle"))).toBe("selbst-faelle");
      // ⑥ hors Geschäftsführung, et Übung
      await page.evaluate(() => window.__zeigen({ darf: false }));
      await page.locator("[data-nur-gf]").waitFor();
      expect(await page.locator('[data-anker="v2.selbst.faelle"] button[data-geste="v2-stopp"]').count()).toBe(0);
      await page.evaluate(() => window.__zeigen({ nurLesen: true }));
      await page.locator("[data-nur-gf]").waitFor();
      expect(await page.locator('[data-geste="v2-stopp"]').count()).toBe(0);
      expect(page.anfragen, wo).toEqual([]);
      expect(page.fehler, wo).toEqual([]);
      await page.context().close();
    }, 180000);
  }
});

// AUDIT-SELBST D3 (19.12, fix:selbst_geld_zeile_1219 AN) : Geld est une ligne ordinaire — après Abläufe & Netz, la phrase
// Lexoffice en sous-texte, ses Fälle « nicht gemessen » (jamais 0), son bouton (ici déjà à 1 : « Wieder starten » → null).
describe("AUDIT-SELBST D3 · Geld, ligne ordinaire (Chromium)", () => {
  for (const breite of [390, 1280]) {
    it(`Geld · ${breite}`, async (ctx) => {
      if (!c.browser) return ctx.skip(c.grund);
      const page = await seite({ breite, dunkel: false });
      await page.evaluate(() => window.__zeigen({ geld: true }));
      await page.locator(Z("geld")).waitFor();
      const reihe = await page.locator('[data-v2s-zeile]:not([data-ausgeschlossen])').evaluateAll((l) => l.map((x) => x.getAttribute("data-bereich")));
      expect(reihe.indexOf("geld")).toBe(reihe.indexOf("ablaeufe") + 1);
      expect(await page.locator('[data-v2s-zeile][data-ausgeschlossen]').evaluateAll((l) => l.map((x) => x.getAttribute("data-bereich")))).toEqual(["lohn"]);
      const text = await page.locator(Z("geld")).innerText();
      expect(text).toContain("nur nach deinem Ja an Lexoffice");
      expect(text).toContain("nicht gemessen");
      expect(text).not.toMatch(/(^|\s)0 F/);
      await page.locator(`${Z("geld")} button[data-geste="v2-stopp"]`).click();
      await page.waitForFunction(() => window.__gesetzt.length === 1);
      expect(await page.evaluate(() => window.__gesetzt)).toEqual([{ stufe: null, bereich: "geld" }]);
      expect(await page.evaluate(breitOk)).toSatisfy(([a, b]) => a <= b);
      await knipsen(page, `selbst-geld-d3-${breite}`);
      expect(page.anfragen).toEqual([]);
      expect(page.fehler).toEqual([]);
      await page.context().close();
    }, 180000);
  }
});
