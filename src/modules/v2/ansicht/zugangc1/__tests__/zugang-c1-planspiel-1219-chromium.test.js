// ============================================================
//  C2-ZUGANG-C1 (lot F41, 19.12.2026) · ACCESSIBILITÉ du Planspiel du compte 1 (pose m), dans Chromium — LISTE SEULEMENT.
//  Pupitre (Steuerpult), Einstellen (Probe → Ja) et les intérieurs (univers d'une Baustelle, d'un bureau) vivent dans
//  src/modules/planspiel1215/host/** : zone du compte 1 (§3), aucun correctif ici. Le banc mesure avec les outils
//  C2-MAQUETTE et C2-ZUGANG (contrastes AA, noms, cibles 2.75rem au téléphone, aria, ids, clavier + focus visible) sur la
//  vraie scène navigateur des bancs du Planspiel (browser/planspiel.html, données INVENTÉES), 390 et 1440, clair et sombre,
//  et exige que CHAQUE défaut trouvé soit dans la liste ci-dessous (GELISTET), qui est le « BESOIN COMPTE 1 » du PRÊT.
//  Un défaut nouveau fait échouer le banc ; un défaut corrigé par le compte 1 le laisse vert.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { createServer } from "vite";
import { chromium } from "playwright";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";
import { pruefen, tastatur } from "../../__tests__/_c2-maquette-gemeinsam.js";
import { zugangPruefen } from "../../__tests__/_c2-zugang-gemeinsam.js";

const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../../../../..");
const SEITE = "/src/modules/planspiel1215/host/__tests__/browser/planspiel.html";
let server, browser, basis;
beforeAll(async () => {
  server = await createServer({ root: WURZEL, configFile: path.join(WURZEL, "vite.config.js"), logLevel: "error", server: { port: 0, host: "127.0.0.1", hmr: false }, optimizeDeps: { noDiscovery: false } });
  await server.listen(); basis = "http://127.0.0.1:" + server.httpServer.address().port; browser = await chromium.launch();
}, 120000);
afterAll(async () => { if (browser) await browser.close(); if (server) await server.close(); });

async function oeffnen({ breite, dunkel }) {
  const context = await browser.newContext({ viewport: { width: breite, height: 900 }, hasTouch: breite < 600, isMobile: breite < 600, deviceScaleFactor: 1 });
  const page = await context.newPage();
  const fehler = [], anfragen = [];
  page.on("pageerror", (e) => fehler.push(e.message));
  await page.route("**/*", (r) => { const u = new URL(r.request().url()); if (u.hostname === "127.0.0.1") return r.continue(); anfragen.push(u.href); return r.abort(); });
  await page.goto(`${basis}${SEITE}?p=chefin&an=1&pult=1&bau=1&design=1&innen=1${dunkel ? "&dark=1" : ""}`, { timeout: 120000 });
  await page.waitForSelector('[data-anker="mein-zwilling"]', { timeout: 90000 });
  await page.click('[data-geste="planspiel-reiter-planspiel"]');
  await page.waitForFunction(() => window.PL_BEREIT === true, null, { timeout: 90000 });
  await page.waitForFunction(() => !!(window.PL_APP && window.PL_APP.einstellen), null, { timeout: 90000 });
  await page.waitForTimeout(900);
  return { context, page, fehler, anfragen };
}
const klick = async (page, id) => { await page.focus(`.ps1215 .o[data-o="${id}"]`); await page.keyboard.press("Enter"); };
const geladen = (page) => page.waitForFunction(() => { const s = document.querySelector(".ps1215 .pl-innen .pli"); if (!s) return false; if (s.querySelector(".pi-innen")) return true; const st = s.querySelector(".pli-stand"); return !!st && !/Wird gelesen/.test(st.textContent); }, null, { timeout: 20000 });
const ersteBau = (page) => page.evaluate(() => [...document.querySelectorAll(".ps1215 .o[data-o^='bau.']")].map((e) => e.dataset.o).find((id) => id !== "bau.ohne-name"));

const ZONEN = [
  ["Pupitre", '[data-anker="planspiel-pupitre"]', async (p) => { await p.locator('[data-anker="planspiel-pupitre"]').first().waitFor({ timeout: 30000 }); }],
  ["Intérieur · Baustelle", ".ps1215 .pl-innen .pli", async (p) => { await klick(p, await ersteBau(p)); await geladen(p); }],
  ["Intérieur · Büro (chefin)", ".ps1215 .pl-innen .pli", async (p) => { await klick(p, "prof.chefin"); await geladen(p); }],
  ["Einstellen · Probe", ".ps1215 .pl-seite", async (p) => { await klick(p, "prof.chefin"); await geladen(p); await p.locator(".ps1215 .pli .pli-einst", { hasText: "Einstellen" }).click(); await p.waitForTimeout(400); }],
];

// Les défauts LISTÉS (host/** : zone du compte 1, §3) — écrits dans docs/plan-1217/compte2/notes/C2-ZUGANG-C1.md.
export const GELISTET = [
  // lesen/innen/ansicht/InnenAnsicht.jsx:374, QuartiereAnsicht.jsx:75, ZentraleAnsicht.jsx:91 — <ol className="pi-pfad" style={{ …, margin: 0, padding: 0 }}>
  /^px en ligne \(0px\) : ol « Stadt›/,
  // host/einstellen/Einstellen.jsx:14-15 — S.titel / S.hinweis { margin: 0 } en style en ligne
  /^px en ligne \(0px\) : p « (Einstellen · |Hier gestellt · )/,
  // host/einstellen/Einstellen.jsx:19 — S.klein { color: F.grau #9a9183 } sur F.creme2 #f4ecd8 : 2.64:1 (AA demande 4.5:1)
  /^contraste 2\.64:1 : small « /,
  // host/planspiel.gen.js (script scripts/planspiel-1215/app-bauen.mjs) — .ps1215 .pl-zu{width:2.25rem;height:2.25rem} : « × » de la fiche
  /^cible < 2\.75rem \(36×(36|44)\) : button\[zu\]\.pl-zu « × »$/,
];

const BERICHT = process.env.ZC1_BERICHT || "";
describe("C2-ZUGANG-C1 · Planspiel du compte 1 (pupitre, Probe, intérieurs) : défauts listés seulement", () => {
  for (const [titel, zone, hin] of ZONEN) {
    it(`${titel} · 390/1440 · clair/sombre : rien hors de la liste`, async () => {
      const befund = []; let gesehen = 0;
      for (const breite of [390, 1440]) for (const dunkel of [false, true]) {
        const wo = `${breite}-${dunkel ? "dunkel" : "hell"}`;
        const { context, page, fehler, anfragen } = await oeffnen({ breite, dunkel });
        try {
          await hin(page); await page.waitForTimeout(300);
          if (!(await page.locator(zone).first().isVisible())) continue;
          gesehen += 1;
          const z = await page.evaluate((zz) => { const el = document.querySelector(zz); for (const d of el.querySelectorAll("details")) d.open = true; el.setAttribute("data-c2z", "1"); return '[data-c2z="1"]'; }, zone);
          await page.waitForTimeout(100);
          for (const x of [...await pruefen(page, z, { breite }), ...await zugangPruefen(page, z, { breite }), ...await tastatur(page, z)]) befund.push(`${wo} · ${x}`);
          for (const x of anfragen) befund.push(`${wo} · réseau : ${x}`);
          for (const x of fehler) befund.push(`${wo} · erreur : ${x}`);
        } finally { await context.close(); }
      }
      const rest = [...new Set(befund)].filter((x) => !GELISTET.some((r) => r.test(x.replace(/^\d+-(hell|dunkel) · /, ""))));
      if (BERICHT) fs.appendFileSync(BERICHT, `## ${titel}\n${[...new Set(befund)].map((x) => "- " + x).join("\n")}\n\n`);
      expect(gesehen, `${titel} : visible au moins à une largeur`).toBeGreaterThan(0);
      expect(rest, titel).toEqual([]);
    }, 400000);
  }
});
