// ============================================================
//  K-DOSSIER-WARUM (compte 3, 19.12) — le parcours dans Chromium, clé concept:v2_dossier_warum_1219 AN, Wochenplan RÉEL
//  (vrais composants, état déposé comme par le relais de l'app ; données inventées de _echtWelt.js), 390 clair et 1280 sombre :
//  ① ligne → « Dossier öffnen » → le dossier (Warum? en clair) → « Dossier schließen » : même ligne choisie, même position
//    de lecture, focus sur le geste de départ, filtre de l'adresse intact ;
//  ② adresse `?v2dossier=` → le dossier ouvert → « Im Wochenplan zeigen » : sa ligne choisie, focus sur son geste, le
//    paramètre retiré de l'adresse (sans rechargement), le filtre gardé ;
//  ③ semaine changée pendant la lecture → « Inzwischen wird eine andere Woche gezeigt » et aucune ligne choisie à l'aveugle ;
//    filtre changé → dit, la position n'est pas rendue ;
//  ④ aucune requête réseau, aucune erreur de page, aucune largeur qui déborde.
//  La paie n'est jamais lue : les modules de paie atteints sont servis par l'attrape (scripts/paie-attrappe, PAR NOM).
//  C3 K-R3-C (20.12) : la scène n'atteint plus aucun module de paie (le paquet est lu : 0 région de paie, ⑤).
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import path from "node:path";
import process from "node:process";
import { mkdtempSync, writeFileSync, rmSync } from "node:fs";
import { css } from "../../../../../styles.js";
import { chromiumOeffnen, einSkript } from "../../../../../__tests__/mod-gemeinsam-1111/_chromium.js";
import { paieAttrappe, unbekannt } from "../../../../../../scripts/paie-attrappe/vite-plugin.mjs";

async function buendeln(quelle) {
  const { rolldown } = await import("rolldown");
  const dir = mkdtempSync(path.join(process.cwd(), "node_modules", ".dw-1219-"));
  const eingang = path.join(dir, "eingang.jsx");
  writeFileSync(eingang, quelle.replace(/from "src\//g, `from "${process.cwd().split("\\").join("/")}/src/`));
  try {
    return await einSkript((zusatz) => rolldown({
      input: eingang,
      transform: { jsx: "react-jsx", define: { "process.env.NODE_ENV": '"production"', "import.meta.env.DEV": "false", "import.meta.env.PROD": "true", "import.meta.env.MODE": '"production"' } },
      plugins: [paieAttrappe(), { name: "leer", load(id) { return /\.(?:css|webp|svg)$/.test(id) || id.startsWith("\0leer:") ? { code: "export default ''", moduleType: "js" } : null; },
        resolveId: (src, von) => (/\?(url|raw|worker|inline)(&|$)/.test(src) || (src === "./pont.js" && /pontHoerer\.js$/.test(String(von || ""))) ? "\0leer:" + src : null) }, ...zusatz],
      logLevel: "silent",
    }));
  } finally { rmSync(dir, { recursive: true, force: true }); }
}

const SCHRIFT = "html,body{margin:0;font-family:var(--jf);background:var(--grund)}#wurzel{padding:1rem;max-width:80rem;margin:0 auto;display:flex;flex-direction:column;gap:1rem}#luft{height:250vh}";
const BUEHNE = `
import { createElement as h } from "react";
import { createRoot } from "react-dom/client";
import { flushSync } from "react-dom";
import { schalterLeserSetzen } from "src/lib/schalterKarte.js";
import { EchtWochenplan } from "src/modules/v2/anschluss/EchtAnsicht.jsx";
import { appStandMelden } from "src/modules/v2/anschluss/appStand.js";
import { echtStand, echtWoche } from "src/modules/v2/anschluss/__tests__/_echtWelt.js";
import { alsProfil } from "src/modules/v2/anschluss/__tests__/_rechte.js";
const KARTE = { "concept:v2_echte_daten_1217": "an", "concept:v2_ecran_wochenplan_1217": "an", "concept:v2_dossier_warum_1219": "an" };
schalterLeserSetzen(() => KARTE);   // C3 K-R3-C 20.12 : sans src/data/backendFlag.js (il appelle la paie à son init ; depuis la garde native dd1995abb4f elle est refusée AVANT l'attrape) ; la carte passe par schalterLeserSetzen seul, comme vergleich-ng-1219
alsProfil("einsatzleiter");
window.__start = (adresse) => {
  history.replaceState(null, "", adresse);
  appStandMelden(echtStand());
  const w = document.getElementById("wurzel");
  const ort = document.createElement("div"); w.appendChild(ort);
  const luft = document.createElement("div"); luft.id = "luft"; w.appendChild(luft);
  window.__root = createRoot(ort);
  flushSync(() => window.__root.render(h(EchtWochenplan)));
};
window.__andereWoche = () => { const s = echtStand(); const w = { ...echtWoche(), tag: "KW52-2026", monday: "2026-12-21T11:00:00.000Z" }; appStandMelden({ ...s, weeks: [w], week: w }); };
`;

let c, skript;
beforeAll(async () => { c = await chromiumOeffnen(); if (c.browser) skript = await buendeln(BUEHNE); }, 240000);
afterAll(async () => { if (c && c.browser) await c.browser.close(); });

async function seite({ breite, dunkel }, adresse) {
  const ctx = await c.browser.newContext({ viewport: { width: breite, height: 800 }, hasTouch: breite < 600, isMobile: breite < 600 });
  const anfragen = [];
  await ctx.route(/^https?:\/\//, (rr) => { const u = rr.request().url(); if (u.startsWith("https://josan.test/")) return rr.fulfill({ contentType: "text/html", body: `<!doctype html><html data-theme="${dunkel ? "dark" : "light"}"><head><meta name="viewport" content="width=device-width,initial-scale=1"><style>${css}\n${SCHRIFT}</style></head><body><div id="wurzel"></div></body></html>` }); anfragen.push(u); return rr.abort(); });
  const page = await ctx.newPage();
  const fehler = [];
  page.on("pageerror", (e) => fehler.push(String(e && e.message)));
  await page.goto("https://josan.test/");
  await page.addScriptTag({ content: skript });
  await page.evaluate((a) => window.__start(a), adresse);
  page.fehler = fehler; page.anfragen = anfragen;
  return page;
}
const fokus = (page) => page.evaluate(() => { const e = document.activeElement; return e ? (e.getAttribute("data-dossier-start") || e.getAttribute("data-geste") || e.tagName) : ""; });
const adresse = (page) => page.evaluate(() => location.pathname + location.search);
const scrollY = (page) => page.evaluate(() => Math.round(window.scrollY));
const breitOk = (page) => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth);
const klick = (page, sel) => page.evaluate((x) => document.querySelector(x).click(), sel);   // clic DOM : le navigateur ne fait pas défiler la page vers le bouton
const zeileWahl = async (page, n = 0) => { await page.locator("tr[data-engagement] button.v2e-vd").nth(n).click(); };
const offeneZeile = (page) => page.evaluate(() => { const b = document.querySelector('tr[data-engagement] button.v2e-vd[aria-expanded="true"]'); return b ? b.closest("tr").getAttribute("data-engagement") : null; });

describe("K-DOSSIER-WARUM · le parcours dans Chromium (clé AN)", () => {
  for (const [breite, dunkel] of [[390, false], [1280, true]]) {
    const wo = `${breite}-${dunkel ? "dunkel" : "hell"}`;
    it(`① ${wo} : ligne → dossier → fermer : même ligne, même position, focus sur le geste de départ, filtre intact`, async () => {
      const page = await seite({ breite, dunkel }, "/plan?ansicht=nacht");
      await zeileWahl(page, 1);
      const zeile = await offeneZeile(page);
      expect(zeile).toBeTruthy();
      await page.evaluate(() => window.scrollTo({ top: 300, behavior: "instant" })); const y0 = await scrollY(page);
      expect(y0).toBeGreaterThan(100);
      await klick(page, '[data-geste="v2-dossier-oeffnen"]');   // la position retenue est celle du moment du geste
      const dossier = page.locator('[data-anker="v2.dossier.engagement"]');
      await expect.poll(() => dossier.count()).toBe(1);
      expect(await dossier.getAttribute("data-dossier")).toBe(zeile);
      const text = await dossier.innerText();
      for (const t of ["Auftrag", "Ausgangslage", "Warum?", "Regel", "Quellen", "Ergebnis", "nicht gelesen", "Varianten", "Entscheidung"]) expect(text, t).toContain(t);
      expect(text).toMatch(/gelesen am \d{2}\.\d{2}\.\d{4}, \d{2}:\d{2}/);
      expect(text).not.toContain(zeile);   // aucun id visible
      await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
      await klick(page, '[data-geste="v2-dossier-zu"]');
      await expect.poll(() => dossier.count()).toBe(0);
      await expect.poll(() => fokus(page)).toBe(`dossier:${zeile}`);
      expect(await offeneZeile(page)).toBe(zeile);
      await expect.poll(() => scrollY(page)).toBe(y0);
      expect(await adresse(page)).toBe("/plan?ansicht=nacht");
      expect(await page.locator("[data-dossier-hinweis]").count()).toBe(0);
      expect(await breitOk(page)).toBe(true);
      expect(page.fehler).toEqual([]); expect(page.anfragen).toEqual([]);
      await page.context().close();
    }, 120000);

    it(`② ${wo} : adresse ?v2dossier= → dossier → « Im Wochenplan zeigen » : sa ligne, son geste, paramètre retiré, filtre gardé`, async () => {
      const p0 = await seite({ breite, dunkel }, "/plan"); const id = await p0.evaluate(() => document.querySelectorAll("tr[data-engagement]")[2].getAttribute("data-engagement")); await p0.context().close();
      const page = await seite({ breite, dunkel }, `/plan?ansicht=nacht&v2dossier=${encodeURIComponent(id)}`);
      const dossier = page.locator('[data-anker="v2.dossier.engagement"]');
      expect(await dossier.getAttribute("data-dossier")).toBe(id);
      expect(await page.locator("[data-dossier-ankunft]").count()).toBe(1);
      expect(await offeneZeile(page)).toBe(null);
      await page.locator('[data-geste="v2-dossier-zum-plan"]').click();
      await expect.poll(() => dossier.count()).toBe(0);
      expect(await offeneZeile(page)).toBe(id);
      await expect.poll(() => fokus(page)).toBe(`dossier:${id}`);
      expect(await adresse(page)).toBe("/plan?ansicht=nacht");
      expect(page.fehler).toEqual([]); expect(page.anfragen).toEqual([]);
      await page.context().close();
    }, 120000);

    it(`③ ${wo} : semaine changée → dit, rien choisi ; filtre changé → dit, position non rendue`, async () => {
      const page = await seite({ breite, dunkel }, "/plan?ansicht=nacht");
      await zeileWahl(page, 0);
      await page.locator('[data-geste="v2-dossier-oeffnen"]').click();
      await page.evaluate(() => window.__andereWoche());
      await expect.poll(() => page.locator('[data-anker="v2.dossier.engagement"]').count()).toBe(0);   // la Schicht n'est plus dans la semaine montrée
      expect(await page.locator("[data-dossier-unsichtbar]").count()).toBe(1);   // une phrase, aucun libellé du cas
      await klick(page, '[data-dossier-unsichtbar] [data-geste="v2-dossier-zu"]');
      await expect.poll(() => page.locator("[data-dossier-hinweis]").innerText()).toContain("andere Woche");
      expect(await offeneZeile(page)).toBe(null);   // rien choisi à l'aveugle
      expect(page.fehler).toEqual([]); expect(page.anfragen).toEqual([]);
      await page.context().close();

      const p2 = await seite({ breite, dunkel }, "/plan?ansicht=nacht");
      await zeileWahl(p2, 0);
      await p2.evaluate(() => window.scrollTo({ top: 300, behavior: "instant" }));
      await p2.locator('[data-geste="v2-dossier-oeffnen"]').click();
      await p2.evaluate(() => { history.replaceState(null, "", "/plan?ansicht=tag"); window.scrollTo({ top: 0, behavior: "instant" }); });
      await klick(p2, '[data-geste="v2-dossier-zu"]');
      await expect.poll(() => p2.locator("[data-dossier-hinweis]").innerText()).toContain("Filter");
      expect(await scrollY(p2)).toBe(0);
      expect(p2.fehler).toEqual([]); expect(p2.anfragen).toEqual([]);
      await p2.context().close();
    }, 120000);
  }
  it("l'attrape a reconnu chaque module de paie atteint (aucun inconnu)", () => { expect([...unbekannt]).toEqual([]); });
  it("⑤ C3 K-R3-C : le paquet de la scène ne contient aucun module de paie (régions du bundler, lues sur le texte assemblé)", () => {
    const regionen = (skript.match(/\/\/#region [^\n]+/g) || []).map((x) => x.slice(10));
    expect(regionen.length).toBeGreaterThan(50);
    expect(regionen.filter((x) => /lohn|lib\/woche\.js|vertretungQuelle|Abwesenheiten|roles\.js|backendFlag|styles\.js/i.test(x))).toEqual([]);
  });
});
