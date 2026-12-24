// ============================================================
//  V2 · ÉCRANS · tranche 17.2 dans Chromium (plan 1217, fenêtre V2) — les VRAIS composants, clés AN, 390 et 1280,
//  clair et sombre, avec les vrais gestes :
//   ① Lage : la phrase au-dessus de la VRAIE ouverture de la Lage (LeitstandPremiumAnsicht, monde inventé
//      hotfix-regler-1213), « Schichten prüfen » ouvre « unbest » par onGehZu ; « Dossier öffnen » ouvre le dossier ;
//   ② Wochenplan : toucher la pastille de B montre le MÊME id que la Lage ;
//   ③ Dossier : « Verstärkung auf der Kopie hinzufügen » → Y sur A, X sur B, 16 → 32 Std. ; contre-épreuves cliquées ;
//   ④ aucune requête réseau, aucune erreur, pas de défilement en largeur, focus visible.
//  Captures : seulement si V2_CAPTURES=<dossier> (docs/v2-1217/ecrans/captures). DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { css } from "../../../../styles.js";
import { chromiumOeffnen, einSkript } from "../../../../__tests__/mod-gemeinsam-1111/_chromium.js";

// L'assembleur du banc hf-lage/kacheln : les imports DYNAMIQUES restent hors du paquet (ville générée, outils Unterkunft :
// chargés au clic seulement, jamais par ce banc).
async function buendeln(quelle) {
  const { rolldown } = await import("rolldown");
  const dir = fs.mkdtempSync(path.join(process.cwd(), "node_modules", ".v2-ecrans-"));
  const eingang = path.join(dir, "eingang.jsx");
  fs.writeFileSync(eingang, quelle.replace(/from "src\//g, `from "${process.cwd().split("\\").join("/")}/src/`));
  try {
    return await einSkript((zusatz) => rolldown({   // LOT 3d : un seul morceau (mod-gemeinsam-1111/_chromium.js einSkript)
      input: eingang,
      transform: { jsx: "react-jsx", define: { "process.env.NODE_ENV": '"production"', "import.meta.env.DEV": "false", "import.meta.env.PROD": "true", "import.meta.env.MODE": '"production"' } },
      plugins: [...zusatz, { name: "leer", resolveId(id, _von, extra) { return extra && extra.kind === "dynamic-import" ? { id, external: true } : null; },
        load(id) { return /\.(?:css|webp|svg)$/.test(id) ? { code: "export default ''", moduleType: "js" } : null; } }],
      logLevel: "silent",
    }));
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
}

const SCHRIFT = "html,body{margin:0;font-family:var(--jf);background:var(--grund)}#wurzel{padding:1rem;max-width:80rem;margin:0 auto;display:flex;flex-direction:column;gap:1rem}";
const BUEHNE = `
import { createElement as h, Fragment } from "react";
import { createRoot } from "react-dom/client";
import { _readFromFuerBank } from "src/data/backendFlag.js";
import { schalterLeserSetzen } from "src/lib/schalterKarte.js";
import * as KW from "src/modules/zwillingRegler/__tests__/hotfix-kette-1213.welt.js";
import * as RW from "src/modules/zwillingRegler/__tests__/hotfix-regler-1213.welt.js";
import { LeitstandPremiumAnsicht } from "src/modules/zwillingRegler/leitstandPremium/LeitstandPremium.jsx";
import { V2LageKopf } from "src/modules/v2/ansicht/V2LageKopf.jsx";
import { V2Dossier } from "src/modules/v2/ansicht/V2Dossier.jsx";
import { V2Vergleich } from "src/modules/v2/ansicht/V2Vergleich.jsx";
import { V2Krise } from "src/modules/v2/ansicht/V2Krise.jsx";
import { V2Selbst } from "src/modules/v2/ansicht/V2Selbst.jsx";
import { V2StadtSchicht } from "src/modules/v2/ansicht/stadt/V2StadtSchicht.jsx";
import { FINITION_CSS } from "src/modules/planspiel1215/host/PlanspielTor.jsx";
const SELBST = { global: 3, darf: true, bereiche: [["planung", null], ["terrain", 4], ["leistung", null], ["projekte", null], ["ressourcen", null], ["konformitaet", null], ["kommunikation", null], ["ablaeufe", null], ["zentral", null]].map(([bereich, stufe]) => ({ bereich, stufe, wirksam: stufe == null ? 3 : stufe })) };
const selbstPortenBank = () => { const d = JSON.parse(JSON.stringify(SELBST)); window.__gesetzt = [];
  return { lesen: async () => JSON.parse(JSON.stringify(d)), heute: async () => ({ automatisch_heute: 3, alle: { terrain: 44, geld: 0, kommunikation: 2, planung: 1 } }),
    setzen: async ({ stufe, bereich }) => { window.__gesetzt.push({ stufe, bereich }); const b = d.bereiche.find((x) => x.bereich === bereich); b.stufe = stufe; b.wirksam = stufe == null ? d.global : stufe; return { bereich, stufe }; } }; };
import * as ZwVh from "src/modules/zwillingRegler/f5bAppHosts.js";
window.__zeigen = (ansicht) => {
  const karte = { "zwilling:leitstand_voll_1213": "an", "zwilling:leitstand_premium_1213": "an", "zwilling:q1_konzept_1213": "an",
    "zwilling:stundenkette_1213": "an", "fix:stundenkette_wahrheit_1213": "an", "zwilling:messung_alles_1213": "an",
    "concept:v2_ecran_lage_1217": "an", "concept:v2_ecran_wochenplan_1217": "an", "concept:v2_ecran_dossier_1217": "an", "concept:v2_ecran_vergleich_1217": "an", "concept:v2_ecran_krise_1217": "an", "concept:v2_ecran_selbst_1217": "an", "concept:v2_ecran_stadt_1217": "an" };
  _readFromFuerBank(karte); schalterLeserSetzen(() => karte);
  window.__geh = [];
  const w = document.getElementById("wurzel");
  if (window.__root) window.__root.unmount();
  window.__root = createRoot(w);
  const daten = RW.leitstand(KW.HEUTE);
  const geh = (z) => window.__geh.push(z);
  const el = ansicht === "lage"
    ? h(Fragment, null, h(V2LageKopf, { daten, faelle: [], heute: KW.HEUTE, onGehZu: geh }), h(LeitstandPremiumAnsicht, { daten, faelle: [], heute: KW.HEUTE, jetzt: new Date(KW.JETZT), darf: true, porten: { autonomieMelden: () => {} }, onGehZu: geh }))
    : ansicht === "wochenplan" ? h(ZwVh.PlanZwilling, { weeks: [], week: null, sd: { mitarbeiter: [] } })
    : ansicht === "vergleich" ? h(V2Vergleich, null)
    : ansicht === "krise" ? h(V2Krise, null)
    : ansicht === "selbst" ? h(V2Selbst, { porten: selbstPortenBank() })
    : ansicht === "stadt" ? (() => { if (!document.getElementById("ps1215-finition")) { const st = document.createElement("style"); st.id = "ps1215-finition"; st.textContent = FINITION_CSS; document.head.appendChild(st); } return h("div", { className: "ps1215-tor", "data-ps-tor": "planspiel" }, h(V2StadtSchicht, null)); })()
    : h(V2Dossier, null);
  window.__root.render(el);
};
`;

const ZIEL = process.env.V2_CAPTURES ? path.resolve(process.env.V2_CAPTURES) : null;
let c, skript;
beforeAll(async () => { c = await chromiumOeffnen(); if (c.browser) skript = await buendeln(BUEHNE); }, 180000);
afterAll(async () => { if (c && c.browser) await c.browser.close(); });

async function seite({ breite, dunkel }) {
  const ctx = await c.browser.newContext({ viewport: { width: breite, height: 900 }, hasTouch: breite < 600, isMobile: breite < 600, deviceScaleFactor: 1 });
  const anfragen = [];
  await ctx.route(/^https?:\/\//, (r) => { const u = r.request().url(); if (!/^http:\/\/127\.0\.0\.1:\d+\/[\w./-]+\.js$/.test(u)) anfragen.push(u); return r.abort(); });   // 24.12 : un module de l'app chargé à la demande n'est pas une lecture de données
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

describe("V2 · tranche 17.2 dans Chromium (clés AN)", () => {
  for (const breite of [390, 1280]) for (const dunkel of [false, true]) {
    const wo = `${breite}-${dunkel ? "dunkel" : "hell"}`;
    it(`Lage, Wochenplan, Dossier · ${wo}`, async (ctx) => {
      if (!c.browser) return ctx.skip(c.grund);
      const page = await seite({ breite, dunkel });
      // ① Lage
      await page.evaluate(() => window.__zeigen("lage"));
      await page.locator("[data-v2-satz]").waitFor();
      const satz = await page.locator("[data-v2-satz]").innerText();
      expect(satz, wo).toMatch(/^\d+(,\d)? Std\. noch zu klären$|^Bestätigung nicht gemessen$/);
      const reihenfolge = await page.evaluate(() => { const v = document.querySelector('[data-anker="v2.lage.kopf"]'); const l = document.querySelector('[data-anker="zwilling.leitstand"]'); return !!(v && l && (v.compareDocumentPosition(l) & Node.DOCUMENT_POSITION_FOLLOWING)); });
      expect(reihenfolge, `${wo} : la phrase AU-DESSUS de la Lage d'aujourd'hui`).toBe(true);
      await page.locator('[data-geste="v2-schichten-pruefen"]').click();
      expect(await page.evaluate(() => window.__geh)).toEqual([{ view: "unbest", anker: null }]);
      await page.locator("[data-v2-verdikte] > summary").click();
      const lageIds = await page.locator("[data-v2-verdikte] [data-verdikt]").evaluateAll((l) => l.map((x) => x.getAttribute("data-verdikt")));
      expect(lageIds.length).toBe(2);
      expect(await page.evaluate(breitOk), `${wo} : pas de défilement en largeur`).toSatisfy(([a, b]) => a <= b);
      await knipsen(page, `lage-${wo}`);
      await page.locator('[data-geste="v2-dossier"]').click();
      await page.locator('[data-anker="v2.dossier.172"]').waitFor();
      // ② Wochenplan
      await page.evaluate(() => window.__zeigen("wochenplan"));
      await page.locator('[data-anker="v2.wochenplan.band"]').waitFor();
      await page.locator('[data-baustelle="B"] button.v2e-vd').click();
      const wpId = await page.locator('[data-anker="v2.wochenplan.band"] [data-verdikt]').getAttribute("data-verdikt");
      expect(wpId, `${wo} : même id que la Lage`).toBe(lageIds[1]);
      expect(await page.evaluate(breitOk)).toSatisfy(([a, b]) => a <= b);
      await knipsen(page, `wochenplan-${wo}`);
      // ③ Dossier
      await page.evaluate(() => window.__zeigen("dossier"));
      await page.locator('[data-geste="v2-verstaerkung"]').waitFor();
      expect(await page.locator('[data-ergebnis="posten-fehlt"]').innerText()).toContain("1 Posten fehlt: B · 1 × SA.");
      await knipsen(page, `dossier-${wo}`);
      await page.locator('[data-geste="v2-verstaerkung"]').click();
      const tabelle = await page.locator('[data-tabelle="vorher-nachher"]').innerText();
      expect(tabelle).toMatch(/Teams vollständig\s+1 von 2\s+2 von 2/);
      expect(tabelle).toMatch(/Std\. Dienst möglich\s+16 Std\.\s+32 Std\./);
      expect(tabelle).toContain("nicht gemessen");
      expect(await page.locator('[data-tabelle="einzeln-zusammen"]').innerText()).toMatch(/A · SI\s+machbar mit X\s+Y[\s\S]*B · SA\s+machbar mit X\s+X/);
      await knipsen(page, `dossier-mit-y-${wo}`);
      await page.locator('[data-szenario="tausch"]').click();
      expect(await page.locator('[data-tabelle="vorher-nachher"]').innerText()).toMatch(/32 Std\./);
      await page.locator('[data-szenario="quelle"]').click();
      expect(await page.locator('[data-ergebnis="daten-fehlen"]').innerText()).toContain("Daten fehlen: Abwesenheiten nicht gelesen.");
      expect(await page.locator('[data-geste="v2-verstaerkung"]').isDisabled()).toBe(true);
      await page.locator('[data-szenario="sonntag"]').click();
      expect(await page.locator('[data-ergebnis="posten-fehlt"]').innerText()).toContain("B · 1 × SA");
      // ④ focus visible, aucune requête, aucune erreur
      await page.locator('[data-szenario="tausch"]').focus();
      await page.keyboard.press("Shift+Tab");
      const ring = await page.evaluate(() => { const s = getComputedStyle(document.activeElement); return parseFloat(s.outlineWidth) > 0 && s.outlineStyle !== "none"; });
      expect(ring, `${wo} : focus visible`).toBe(true);
      expect(await page.evaluate(breitOk)).toSatisfy(([a, b]) => a <= b);
      // ⑤ Vergleich : téléphone = cartes, ordinateur = tableau ; au moins deux variantes
      await page.evaluate(() => window.__zeigen("vergleich"));
      await page.locator('[data-anker="v2.vergleich"]').waitFor();
      const sicht = await page.evaluate(() => ["tabelle", "karten"].map((a) => getComputedStyle(document.querySelector(`[data-ansicht="${a}"]`)).display !== "none"));
      expect(sicht, `${wo} : tableau / cartes`).toEqual(breite < 600 ? [false, true] : [true, false]);
      expect(await page.evaluate(breitOk), `${wo} : Vergleich sans défilement en largeur`).toSatisfy(([a, b]) => a <= b);
      await knipsen(page, `vergleich-${wo}`);
      await page.locator('.v2e-wahl [data-variante="P1"]').click();
      expect(await page.locator('[data-ansicht="karten"] > [data-variante]').count()).toBe(2);
      expect(await page.locator('.v2e-wahl [data-variante="P0"]').isDisabled()).toBe(true);
      expect(await page.locator('[data-tabelle="vergleich"]').innerText()).toContain("nicht gemessen");
      // ⑥ Krise : événements, 32/48 Std., plans, lit « zu bestätigen » ; aucun lien externe ouvert
      await page.evaluate(() => window.__zeigen("krise"));
      await page.locator('[data-anker="v2.krise"]').waitFor();
      expect(await page.locator('[data-anker="v2.krise"]').innerText()).toMatch(/Fest \(A \+ B\)\s+32 Std\.[\s\S]*Mit C\s+48 Std\./);
      await page.locator('[data-plan="P0"]').click();
      expect(await page.locator('[data-anker="v2.krise.plaene"]').innerText()).toContain("P0 · A und B halten");
      await page.locator('[data-plan="P1"]').click();
      expect(await page.locator('[data-anker="v2.krise.bett"]').innerText()).toContain("1 von 2 Betten belegt.");
      expect(await page.evaluate(breitOk), `${wo} : Krise sans défilement en largeur`).toSatisfy(([a, b]) => a <= b);
      await knipsen(page, `krise-${wo}`);
      // ⑦ Selbstständigkeit : Stopp = niveau 1 par la porte ; Wieder starten = la valeur d'avant ; Lohn / Geld exclus
      await page.evaluate(() => window.__zeigen("selbst"));
      await page.locator('[data-anker="v2.selbst"] tr[data-bereich="terrain"] [data-geste="v2-stopp"]').waitFor();
      expect(await page.locator('tr[data-bereich="terrain"]').innerText()).toMatch(/44/);
      expect(await page.locator('tr[data-bereich="leistung"]').innerText()).toContain("nicht gemessen");
      expect(await page.locator('tr[data-ausgeschlossen] [data-geste]').count()).toBe(0);
      expect(await page.evaluate(breitOk), `${wo} : Selbst sans défilement en largeur`).toSatisfy(([a, b]) => a <= b);
      await knipsen(page, `selbst-${wo}`);
      await page.locator('tr[data-bereich="terrain"] [data-geste="v2-stopp"]').click();
      await page.locator('tr[data-bereich="terrain"][data-gestoppt]').waitFor();
      await page.locator('tr[data-bereich="terrain"] [data-geste="v2-stopp"]').click();
      await page.locator('tr[data-bereich="terrain"]:not([data-gestoppt])').waitFor();
      expect(await page.evaluate(() => window.__gesetzt)).toEqual([{ stufe: 1, bereich: "terrain" }, { stufe: 4, bereich: "terrain" }]);
      // ⑧ la ville : couche allumée par défaut, mêmes ids (A, B de la Lage ; lit de C de la Krise), an/aus, « Was wäre, wenn? »
      await page.evaluate(() => window.__zeigen("stadt"));
      await page.locator('[data-anker="v2.stadt"] [data-v2-schicht]').waitFor();
      const stadtIds = await page.locator('[data-v2-schicht] button.v2e-vd').evaluateAll((l) => l.map((x) => x.getAttribute("data-verdikt-id")));
      expect(stadtIds.slice(0, 2), `${wo} : mêmes ids que la Lage`).toEqual(lageIds);
      expect(stadtIds).toHaveLength(3);
      await page.locator('[data-v2-schicht] button.v2e-vd').nth(1).click();
      expect(await page.locator('[data-anker="v2.stadt"] [data-verdikt]').getAttribute("data-verdikt")).toBe(lageIds[1]);
      expect(await page.evaluate(breitOk), `${wo} : ville sans défilement en largeur`).toSatisfy(([a, b]) => a <= b);
      await knipsen(page, `stadt-${wo}`);
      await page.locator('[data-geste="v2-stadt-schicht"]').click();
      expect(await page.locator("[data-v2-schicht]").count()).toBe(0);
      await page.locator('[data-geste="v2-wenn-dossier"]').click();
      await page.locator('[data-anker="v2.stadt"] [data-anker="v2.dossier.172"]').waitFor();
      expect(page.anfragen, wo).toEqual([]);
      expect(page.fehler, wo).toEqual([]);
      await page.context().close();
    }, 180000);
  }
});
