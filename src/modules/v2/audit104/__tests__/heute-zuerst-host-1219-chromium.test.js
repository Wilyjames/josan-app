// ============================================================
//  RACCORD (19.12.2026, ordre COORD) — « Heute zuerst » (audit 10.4 E-1/E-2) MONTÉ par l'hôte non épinglé
//  tagesbericht/index.js (relais mitAudit104 autour de mitV2Mz), clé concept:v2_audit_10_4_1219.
//   ① l'hôte réel, rendu serveur, carte des clés de la prod : clé AUS (absente, « aus », « AN ») → même HTML, aucun bloc ;
//      clé AN (+ V2-MZ) → « Heute zuerst » au-dessus du bloc V2-MZ, pour chaque profil de bureau
//      (public.zwilling_buero_profile, la porte serveur de « Mein Zwilling »), son nom de rôle, sans profil → « nicht gemessen » ;
//   ② Chromium, 390 et 1280, clair et sombre : sans prop `ich` (App.jsx monte <MeinZwilling/>), le rôle vient de l'acteur
//      courant ; objectif du jour, trois actions au plus, l'urgente marquée, le geste marche ; pas de défilement en largeur,
//      aucune requête réseau, aucune erreur, focus visible.
//  DONNÉES INVENTÉES. Aucune paie.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import { createElement as hh } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { css } from "../../../../styles.js";
import { mkdtempSync, writeFileSync, rmSync, readFileSync } from "node:fs";
import { chromiumOeffnen, einSkript } from "../../../../__tests__/mod-gemeinsam-1111/_chromium.js";
import { ZP_CSS } from "../../../zwillingRegler/premium/stil.js";
import { BUERO_PROFILE } from "../../../zwillingRegler/stand.js";
import { PROFIL_NAME } from "../../ansicht/mz/modell.js";

// Assemblage : einSkript (comme ROUGES c49d7898c5), pont hors scène, .json en module JS (fix403-gardes.json, pose n).
async function buendeln(quelle) {
  const { rolldown } = await import("rolldown");
  const dir = mkdtempSync(path.join(process.cwd(), "node_modules", ".hz-1219-"));
  const eingang = path.join(dir, "eingang.jsx");
  writeFileSync(eingang, quelle.replace(/from "src\//g, `from "${process.cwd().split("\\").join("/")}/src/`));
  const leer = { name: "leer", load(id) { if (/\.json$/.test(id) && !id.startsWith("\0")) return { code: `export default ${readFileSync(id, "utf8")};`, moduleType: "js" };
    return /\.css$/.test(id) || id.startsWith("\0leer:") ? { code: "export default ''", moduleType: "js" } : null; },
    resolveId: (src, von) => (/\?(url|raw|worker|inline)$/.test(src) || (src === "./pont.js" && /pontHoerer\.js$/.test(String(von || "").split("\\").join("/"))) ? "\0leer:" + src : null) };
  try {
    return await einSkript((extra) => rolldown({
      input: eingang,
      transform: { jsx: "react-jsx", define: { "process.env.NODE_ENV": '"production"', "import.meta.env.DEV": "false", "import.meta.env.PROD": "true", "import.meta.env.MODE": '"production"' } },
      plugins: [leer, ...extra], logLevel: "silent",
    }));
  } finally { rmSync(dir, { recursive: true, force: true }); }
}

vi.mock("../../../../supabase.js", () => ({ supabase: { from: () => ({ select: () => ({ order: () => ({ limit: async () => ({ data: [], error: null }) }) }) }), rpc: async () => ({ data: null, error: null }) } }));
const PROD = JSON.parse(fs.readFileSync(new URL("../../../../__tests__/chiffres-zwilling-1215/fixtures/karte-prod-cea39e9d30.json", import.meta.url), "utf8"));
const HEUTE = "2026-12-14";
const DATEN = { heute: HEUTE, funktionen: [], schritte: [{ aufgabe_id: "s1", titel: "Bericht prüfen", funktion: "Einsatzleitung", frist: "2026-12-13" }], schritte_gelesen: true,
  auftraege: [{ id: "a1", titel: "Ersatz für Baustelle 4", funktion: "Einsatzleitung", frist: "2026-12-14" }], signale: [],
  vertretung: { ich_vertrete: [{ funktion_id: "unterkunft", funktion: "Unterkunft", datum: HEUTE, titular: "Titular U" }], mich_vertreten: [] } };
const MZ_AN = { "concept:v2_ecran_mz_1217": "an", "concept:v2_libellen_1218": "an" };
async function hostHtml(extra, drole) {
  const k = { ...PROD, ...MZ_AN, ...extra };
  (await import("../../../../data/backendFlag.js"))._readFromFuerBank(k);
  (await import("../../../../lib/schalterKarte.js")).schalterLeserSetzen(() => k);
  const { MeinZwilling: MZ } = await import("../../../tagesbericht/index.js");   // l'écran tel que la coque le prend : relais compris
  return renderToStaticMarkup(hh(MZ, { start: DATEN, heute: HEUTE, ...(drole === undefined ? {} : { ich: { kontoId: "k-x", name: "", drole } }), netzLesen: async () => ({ schritte: [] }) }));
}

const SCHRIFT = "html,body{margin:0;font-family:var(--jf);background:var(--grund)}#wurzel{padding:1rem;max-width:80rem;margin:0 auto;display:flex;flex-direction:column;gap:1rem}";
const BUEHNE = `
import { createElement as h } from "react";
import { createRoot } from "react-dom/client";
import { _readFromFuerBank } from "src/data/backendFlag.js";
import { schalterLeserSetzen } from "src/lib/schalterKarte.js";
import { setVerlaufAkteur } from "src/lib/verlauf.js";
import { mitAudit104 } from "src/modules/v2/audit104/HeuteZuerst.jsx";
const DATEN = ${JSON.stringify(DATEN)};
const ZIELE = { ziele: [{ id: "z1", periode: "tag", datum: "2026-12-14T07:00:00Z", rolle: "einsatzleiter", titel: "KW 51 vollständig bestätigt", status: "offen" }] };
const Schirm = () => h("section", { "data-anker": "mein-zwilling" }, h("h2", { "data-anker": "meine-aufgaben" }, "Meine Aufgaben"), h("p", null, "das Bild von heute"));
window.__zeigen = (an, akteur) => {
  const karte = { "concept:v2_ecran_mz_1217": "an", ...(an ? { "concept:v2_audit_10_4_1219": "an" } : {}) };
  _readFromFuerBank(karte); schalterLeserSetzen(() => karte); setVerlaufAkteur(akteur);
  const W = mitAudit104(Schirm, { zieleLesen: async () => ZIELE });
  if (window.__root) window.__root.unmount();
  window.__root = createRoot(document.getElementById("wurzel"));
  window.__root.render(h(W, { start: DATEN }));   // sans prop ich, comme App.jsx
};
`;

let c, skript; const HOST = {};
beforeAll(async () => {
  vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(new Date("2026-12-14T07:00:00.000Z"));
  HOST.ohne = await hostHtml({}, "fuhrpark"); HOST.aus = await hostHtml({ "concept:v2_audit_10_4_1219": "aus" }, "fuhrpark");
  HOST.AN_gross = await hostHtml({ "concept:v2_audit_10_4_1219": "AN" }, "fuhrpark");
  for (const p of BUERO_PROFILE) HOST[`an:${p}`] = await hostHtml({ "concept:v2_audit_10_4_1219": "an" }, p);
  HOST.anOhneProfil = await hostHtml({ "concept:v2_audit_10_4_1219": "an" }, undefined);
  HOST.anOhneMz = await hostHtml({ "concept:v2_audit_10_4_1219": "an", "concept:v2_ecran_mz_1217": "aus" }, "fuhrpark");
  HOST.ausOhneMz = await hostHtml({ "concept:v2_ecran_mz_1217": "aus" }, "fuhrpark");
  vi.useRealTimers();
  c = await chromiumOeffnen(); if (c.browser) skript = await buendeln(BUEHNE);
}, 300000);
afterAll(async () => { if (c && c.browser) await c.browser.close(); });

describe("① l'hôte réel (tagesbericht/index.js) · clé AUS = app d'hier, AN = « Heute zuerst » au-dessus de V2-MZ", () => {
  it("AUS (absente, « aus », « AN ») : même HTML, aucun bloc ; V2-MZ éteinte : clé AN sans effet", () => {
    expect(HOST.aus).toBe(HOST.ohne);
    expect(HOST.AN_gross).toBe(HOST.ohne);
    expect(HOST.ohne).not.toContain('data-anker="v2.hz"');
    expect(HOST.anOhneMz).toBe(HOST.ausOhneMz);
  });
  it("AN : pour chaque profil de bureau (zwilling_buero_profile), le bloc en tête, son rôle, la Vertretung, puis l'écran d'hier", () => {
    expect(BUERO_PROFILE.length).toBe(15);
    for (const p of BUERO_PROFILE) {
      const html = HOST[`an:${p}`];
      const i = html.indexOf('data-anker="v2.hz"');
      expect(i, p).toBeGreaterThan(-1);
      expect(i, p).toBeLessThan(html.indexOf('data-anker="v2.mz"'));
      expect(html, p).toContain(`<b>${PROFIL_NAME[p] || p}</b>`);
      expect(html, p).toContain("Unterkunft");
      const block = html.slice(i, html.indexOf("</section>", i));
      expect(block, p).not.toMatch(/\d\s?h\b(?!\w)/);
      expect(html, p).not.toContain("<select");
      expect(html.replace(/<section class="v2hz"[\s\S]*?<\/section>/, ""), `${p} : sans le bloc, l'écran AN de V2-MZ inchangé`).not.toContain('data-anker="v2.hz"');
    }
  });
  it("AN sans profil connu : « nicht gemessen », jamais un rôle inventé", () => {
    expect(HOST.anOhneProfil).toContain("Deine Rolle heute: <b>nicht gemessen</b>");
  });
});

describe("② Chromium · 390 / 1280 · clair / sombre", () => {
  async function seite({ breite, dunkel }) {
    const ctx = await c.browser.newContext({ viewport: { width: breite, height: 900 }, hasTouch: breite < 600, isMobile: breite < 600, deviceScaleFactor: 1 });
    const anfragen = [];
    await ctx.route(/^https?:\/\//, (rr) => { anfragen.push(rr.request().url()); return rr.abort(); });
    const page = await ctx.newPage();
    const fehler = [];
    page.on("pageerror", (e) => fehler.push(String(e && e.message)));
    await page.setContent(`<!doctype html><html lang="de" data-theme="${dunkel ? "dark" : "light"}"><head><meta name="viewport" content="width=device-width,initial-scale=1"><style>${css}\n${ZP_CSS}\n${SCHRIFT}</style></head><body><div id="wurzel"></div></body></html>`);
    await page.addScriptTag({ content: skript });
    page.fehler = fehler; page.anfragen = anfragen;
    return page;
  }
  const breitOk = () => [document.documentElement.scrollWidth, window.innerWidth];
  for (const breite of [390, 1280]) for (const dunkel of [false, true]) {
    const wo = `${breite}-${dunkel ? "dunkel" : "hell"}`;
    it(`Einsatzleitung (acteur, sans prop ich) · ${wo}`, async (ctx) => {
      if (!c.browser) return ctx.skip(c.grund);
      const page = await seite({ breite, dunkel });
      expect(await page.evaluate(() => typeof window.__zeigen), JSON.stringify(page.fehler)).toBe("function");
      await page.evaluate(() => window.__zeigen(false, { drole: "einsatzleiter" }));
      await page.locator('[data-anker="mein-zwilling"]').waitFor();
      expect(await page.locator('[data-anker="v2.hz"]').count(), `${wo} : AUS, aucun bloc`).toBe(0);
      await page.evaluate(() => window.__zeigen(true, { drole: "einsatzleiter" }));
      const hz = page.locator('[data-anker="v2.hz"]');
      await hz.waitFor();
      await page.locator('[data-v2hz="ziel"]', { hasText: "KW 51 vollständig bestätigt" }).waitFor();
      const text = (await hz.innerText()).replace(/\s+/g, " ");
      // compte 2 · R1 (COORD 1, 18.12 23:00) : rôle, Vertretung et ligne §10.2 sont ceux de V2-MZ (① les montre sur l'hôte réel),
      // jamais en double dans « Heute zuerst ». L'acteur est lu (sans prop ich) : l'objectif attendu ci-dessus est celui de l'Einsatzleitung.
      expect(text).not.toMatch(/Deine Rolle heute|Heute in Vertretung|in Vertretung:/);
      expect(await page.locator('[data-v2hz="prio"] > li').count()).toBeLessThanOrEqual(3);
      expect(await page.locator('[data-v2hz="prio"] > li[data-dringend]').count()).toBeGreaterThan(0);
      expect(text).not.toMatch(/\d\s?h\b(?!\w)/);
      const vorne = await page.evaluate(() => { const v = document.querySelector('[data-anker="v2.hz"]'); const m = document.querySelector('[data-anker="mein-zwilling"]'); return !!(v && m && (v.compareDocumentPosition(m) & Node.DOCUMENT_POSITION_FOLLOWING)); });
      expect(vorne, `${wo} : le bloc au-dessus de l'écran`).toBe(true);
      // R1 : le bouton de la ligne §10.2 est celui de V2-MZ ; le bloc n'a aucun élément focalisable (rien ne piège le clavier)
      expect(await page.locator('[data-geste="v2-hz-aktion"]').count(), `${wo} : pas de 2e bouton`).toBe(0);
      expect(await hz.locator("button, a[href], input, [tabindex]").count(), `${wo} : rien à focaliser dans le bloc`).toBe(0);
      expect(await page.evaluate(breitOk), `${wo} : pas de défilement en largeur`).toSatisfy(([a, b]) => a <= b);
      // compte Mitarbeiter (aucun profil de bureau) : rôle non inventé
      await page.evaluate(() => window.__zeigen(true, { maId: "m-1" }));
      await page.locator('[data-anker="v2.hz"]').waitFor();
      await page.locator('[data-v2hz="ziel"]', { hasText: "Tagesziel: nicht gemessen" }).waitFor();   // aucun profil de bureau : rien d’inventé
      const maText = (await page.locator('[data-anker="v2.hz"]').innerText()).replace(/\s+/g, " ");
      expect(maText).not.toContain("KW 51 vollständig bestätigt");   // l'objectif de l'Einsatzleitung n'est pas prêté au Mitarbeiter
      expect(maText).not.toMatch(/Deine Rolle heute/);
      expect(page.anfragen, wo).toEqual([]);
      expect(page.fehler, wo).toEqual([]);
      await page.context().close();
    }, 240000);
  }
});
