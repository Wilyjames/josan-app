// ============================================================
//  RACCORD (19.12.2026, ordre COORD 06:12Z) — LA PORTE DES ZIELE de « Heute zuerst » (audit 10.4 E-1/E-2).
//  Cause corrigée : f172f69a52 faisait importer koordination/repository.js par tagesbericht/index.js (zieleLesen), ce que la
//  Brandmauer ⑨ de ziele-pglite interdit. Désormais :
//   ① câblage : tagesbericht ne nomme jamais koordination (index.js lit tagesbericht/zieleQuelle.js) ; koordination/repository.js
//      pose la porte à son chargement, une fois ; la coque (App.jsx) charge koordination/repository.js EN DUR et le Tagesbericht
//      à la demande → la porte est posée avant que l'écran ne se monte ;
//   ② la porte : sans elle `null` (« nicht gelesen ») ; posée par koordination, elle lit uebersicht({ drole }) et rend son résultat ;
//   ③ Chromium, 390 / 1280, clair / sombre : porte posée avant le montage → l'objectif du jour s'affiche dès le premier rendu,
//      sans geste ; sans porte → « Tagesziel: nicht gelesen », jamais un objectif inventé ; aucune requête réseau, aucune erreur.
//  DONNÉES INVENTÉES. Aucune paie. À lancer seul, --maxWorkers=1, TZ=UTC puis Europe/Berlin.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { mkdtempSync, writeFileSync, rmSync, readFileSync } from "node:fs";
import { css } from "../../../styles.js";
import { chromiumOeffnen, einSkript } from "../../../__tests__/mod-gemeinsam-1111/_chromium.js";
import { ZP_CSS } from "../../zwillingRegler/premium/stil.js";

vi.mock("../../../supabase.js", () => ({ supabase: { from: () => ({ select: () => ({ order: () => ({ limit: async () => ({ data: [], error: null }) }) }) }), rpc: async () => ({ data: null, error: null }) } }));

const WURZEL = path.resolve(__dirname, "../../../..");
const lies = (p) => fs.readFileSync(path.join(WURZEL, p), "utf8");
const ZIELE = { ziele: [{ id: "z1", periode: "tag", datum: "2026-12-14T07:00:00Z", rolle: "einsatzleiter", titel: "KW 51 vollständig bestätigt", status: "offen" }] };

describe("① câblage : Tagesbericht ne nomme pas koordination ; koordination pose la porte ; la coque la charge avant l'écran", () => {
  it("tagesbericht/index.js lit la porte, aucun import de koordination ; la porte n'importe rien", () => {
    const i = lies("src/modules/tagesbericht/index.js");
    expect(i).not.toMatch(/(from|import)\s*\(?\s*["'][^"']*\/koordination[/"']/);
    expect(i.split("zieleLesen: zieleQuelleLesen").length - 1).toBe(1);
    expect(i.split(' import { zieleQuelleLesen } from "./zieleQuelle.js";').length - 1).toBe(1);
    expect(lies("src/modules/tagesbericht/zieleQuelle.js")).not.toMatch(/^\s*import\s/m);
  });
  it("koordination/repository.js pose la porte une seule fois, avec uebersicht({ drole })", () => {
    const r = lies("src/modules/koordination/repository.js");
    expect(r.split('import { zieleQuellePorteSetzen } from "../tagesbericht/zieleQuelle.js";').length - 1).toBe(1);
    expect(r.split("zieleQuellePorteSetzen((drole) => koordinationRepository.uebersicht({ drole }));").length - 1).toBe(1);
  });
  it("la coque : koordination/repository.js en dur, le Tagesbericht (MeinZwilling) à la demande → porte posée avant le montage", () => {
    const a = lies("src/legacy/App.jsx");
    expect(a).toMatch(/import[^;]*from ?"\.\.\/modules\/koordination\/repository\.js"/);
    expect(a).toContain('MeinZwilling=faul(()=>import("../modules/tagesbericht/index.js")');
    expect(a).not.toMatch(/import[^;(]*from ?"\.\.\/modules\/tagesbericht\/index\.js"/);
  });
});

describe("② la porte", () => {
  it("sans porte : null (l'écran dit « nicht gelesen ») ; posée par koordination : uebersicht({ drole }) et son résultat", async () => {
    vi.resetModules();
    const leer = await import("../zieleQuelle.js");
    expect(leer.zieleQuelleGesetzt()).toBe(false);
    expect(await leer.zieleQuelleLesen("einsatzleiter")).toBe(null);
    const { koordinationRepository } = await import("../../koordination/repository.js");
    const q = await import("../zieleQuelle.js");
    expect(q).toBe(leer);   // même module : c'est bien la porte que lit index.js
    expect(q.zieleQuelleGesetzt()).toBe(true);
    const spion = vi.spyOn(koordinationRepository, "uebersicht").mockResolvedValue(ZIELE);
    expect(await q.zieleQuelleLesen("einsatzleiter")).toEqual(ZIELE);
    expect(spion).toHaveBeenCalledWith({ drole: "einsatzleiter" });
    spion.mockRestore();
    q.zieleQuellePorteSetzen(null);
    expect(await q.zieleQuelleLesen("einsatzleiter")).toBe(null);
  });
});

async function buendeln(quelle) {
  const { rolldown } = await import("rolldown");
  const dir = mkdtempSync(path.join(process.cwd(), "node_modules", ".zp-1219-"));
  const eingang = path.join(dir, "eingang.jsx");
  writeFileSync(eingang, quelle.replace(/from "src\//g, `from "${process.cwd().split("\\").join("/")}/src/`));
  const leer = { name: "leer", load(id) { if (/\.json$/.test(id) && !id.startsWith("\0")) return { code: `export default ${readFileSync(id, "utf8")};`, moduleType: "js" };
    return /\.(?:css|webp|svg)$/.test(id) || id.startsWith("\0leer:") ? { code: "export default ''", moduleType: "js" } : null; },
    // C2-ROUGES p11 (22.12) : « ?worker&url » (pdfjsLaden.js, f93bf79dc8 COMPAT-IOS) rend aussi un module vide — même règle que _chromium.js.
    resolveId: (src, von) => (/\?(url|raw|worker|inline)(&|$)/.test(src) || (src === "./pont.js" && /pontHoerer\.js$/.test(String(von || "").split("\\").join("/"))) ? "\0leer:" + src : null) };
  try {
    return await einSkript((extra) => rolldown({
      input: eingang,
      transform: { jsx: "react-jsx", define: { "process.env.NODE_ENV": '"production"', "import.meta.env.DEV": "false", "import.meta.env.PROD": "true", "import.meta.env.MODE": '"production"' } },
      plugins: [leer, ...extra], logLevel: "silent",
    }));
  } finally { rmSync(dir, { recursive: true, force: true }); }
}

const HEUTE = "2026-12-14";
const DATEN = { heute: HEUTE, funktionen: [], schritte: [], schritte_gelesen: true, auftraege: [], signale: [], vertretung: { ich_vertrete: [], mich_vertreten: [] } };
const SCHRIFT = "html,body{margin:0;font-family:var(--jf);background:var(--grund)}#wurzel{padding:1rem;max-width:80rem;margin:0 auto;display:flex;flex-direction:column;gap:1rem}";
// La scène suit l'ordre de la coque : la porte est posée (comme koordination/repository.js à son chargement) AVANT le montage,
// puis l'écran est monté avec zieleLesen = zieleQuelleLesen (comme tagesbericht/index.js).
const BUEHNE = `
import { createElement as h } from "react";
import { createRoot } from "react-dom/client";
import { _readFromFuerBank } from "src/data/backendFlag.js";
import { schalterLeserSetzen } from "src/lib/schalterKarte.js";
import { setVerlaufAkteur } from "src/lib/verlauf.js";
import { mitAudit104 } from "src/modules/v2/audit104/HeuteZuerst.jsx";
import { zieleQuellePorteSetzen, zieleQuelleLesen } from "src/modules/tagesbericht/zieleQuelle.js";
const DATEN = ${JSON.stringify(DATEN)};
const ZIELE = ${JSON.stringify(ZIELE)};
const Schirm = () => h("section", { "data-anker": "mein-zwilling" }, h("p", null, "das Bild von heute"));
window.__gelesen = [];
window.__zeigen = (mitPorte) => {
  const karte = { "concept:v2_ecran_mz_1217": "an", "concept:v2_audit_10_4_1219": "an" };
  _readFromFuerBank(karte); schalterLeserSetzen(() => karte); setVerlaufAkteur({ drole: "einsatzleiter" });
  zieleQuellePorteSetzen(mitPorte ? (drole) => { window.__gelesen.push(drole); return Promise.resolve(ZIELE); } : null);
  const W = mitAudit104(Schirm, { zieleLesen: zieleQuelleLesen });
  if (window.__root) window.__root.unmount();
  window.__root = createRoot(document.getElementById("wurzel"));
  window.__root.render(h(W, { start: DATEN }));
};
`;

let c, skript;
beforeAll(async () => { c = await chromiumOeffnen(); if (c.browser) skript = await buendeln(BUEHNE); }, 300000);
afterAll(async () => { if (c && c.browser) await c.browser.close(); });

describe("③ Chromium · 390 / 1280 · clair / sombre · l'objectif du jour dès le premier rendu", () => {
  for (const breite of [390, 1280]) for (const dunkel of [false, true]) {
    const wo = `${breite}-${dunkel ? "dunkel" : "hell"}`;
    it(`porte posée avant le montage → Ziel heute ; sans porte → « nicht gelesen » · ${wo}`, async (ctx) => {
      if (!c.browser) return ctx.skip(c.grund);
      const kx = await c.browser.newContext({ viewport: { width: breite, height: 900 }, hasTouch: breite < 600, isMobile: breite < 600, deviceScaleFactor: 1 });
      const anfragen = [];
      await kx.route(/^https?:\/\//, (rr) => { anfragen.push(rr.request().url()); return rr.abort(); });
      const page = await kx.newPage();
      const fehler = [];
      page.on("pageerror", (e) => fehler.push(String(e && e.message)));
      await page.setContent(`<!doctype html><html lang="de" data-theme="${dunkel ? "dark" : "light"}"><head><meta name="viewport" content="width=device-width,initial-scale=1"><style>${css}\n${ZP_CSS}\n${SCHRIFT}</style></head><body><div id="wurzel"></div></body></html>`);
      await page.addScriptTag({ content: skript });
      expect(await page.evaluate(() => typeof window.__zeigen), JSON.stringify(fehler)).toBe("function");
      await page.evaluate(() => window.__zeigen(true));
      await page.locator('[data-v2hz="ziel"]', { hasText: "Ziel heute: KW 51 vollständig bestätigt" }).waitFor({ timeout: 10000 });
      expect(await page.evaluate(() => window.__gelesen), `${wo} : une lecture, pour le rôle de l'acteur`).toEqual(["einsatzleiter"]);
      await page.evaluate(() => window.__zeigen(false));
      await page.locator('[data-v2hz="ziel"]', { hasText: "nicht gelesen" }).waitFor({ timeout: 10000 });
      expect((await page.locator('[data-v2hz="ziel"]').innerText()).replace(/\s+/g, " "), wo).not.toContain("KW 51");
      expect(await page.evaluate(() => [document.documentElement.scrollWidth, window.innerWidth]), `${wo} : pas de défilement en largeur`).toSatisfy(([a, b]) => a <= b);
      expect(anfragen, wo).toEqual([]);
      expect(fehler, wo).toEqual([]);
      await kx.close();
    }, 240000);
  }
});
