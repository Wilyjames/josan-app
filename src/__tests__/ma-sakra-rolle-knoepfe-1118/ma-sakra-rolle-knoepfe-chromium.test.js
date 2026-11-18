// ============================================================
//  18.11.2026 · Décision du propriétaire (via M6) — MA › Plan › fiche du Sakra, « Zeiterfassung — mein Team »
//  (Zeiterfassung sicht="sakra") : sous la clé NEUVE `ze:sakra_rolle_knoepfe_aus` (AUS par défaut), les boutons que
//  le rôle Sakra ne peut jamais utiliser ici sont MASQUÉS (sakraRolleKnoepfe.js) ; un bouton désactivé pour une
//  autre raison reste visible ; AUS = l'écran d'hier.
//  Le banc ouvre l'app ENTIÈRE en démo (`/ma/plan?dev=ma&welt=palette&mid=ma-13`, horloge 09.11.2026 07:30 — MA-13 est
//  le Sakra de BS-014 ce jour-là), pose la carte des clés (backendFlag._readFromFuerBank) AVANT d'ouvrir la fiche, et à
//  390 (toucher) et 1280 :
//    ① AUS : les boutons fermés par le rôle sont là, désactivés (rien ne change) ;
//    ② AN : aucun d'eux n'est rendu ; il ne reste AUCUN bouton désactivé dont la raison est le rôle (title = refus du
//       rôle ou renvoi ailleurs) ; « Speichern » (désactivé faute de changement) reste, puis s'active après une saisie
//       Ist ; Präsenz, Verlauf et les filtres restent.
//  ③ pur : la clé n'agit que pour sicht="sakra" et seulement sur « an ».
//  Rouge sur 78561884d0 (② les boutons sont là), vert avec. Captures : SAKRA_ROLLE_CAPTURES=<dossier> (noms floutés).
//  Rien ne sort de 127.0.0.1.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { createServer } from "vite";
import { chromium } from "playwright";
import path from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";
import * as SRK from "../../modules/zeitbefund/sakraRolleKnoepfe.js";

const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");
const KEY = "ze:sakra_rolle_knoepfe_aus";
// fermés par le RÔLE dans la vue du Sakra (titres mesurés : refus du rôle ou « wird im Lohn-Monat … / liegt im LN-Management »)
const ROLLE = ["ze-export-nachweis", "ze-export-lnw", "ze-abschluss", "ze-alle-anwesend", "ze-nach-plan", "ze-kasten-durchgefuehrt",
  "ze-ist-freigeben", "ze-abr-oeffnen", "ze-korrektur", "ze-durch-wahl", "ze-abwesenheit", "ze-ruecknahme"];
const ROLLE_TITEL = /nur Ist-Zeiten ein|im Lohn-Monat (übergeben|abgeschlossen)|liegt im LN-Management/;
let server, browser;
const fremd = [];

beforeAll(async () => {
  server = await createServer({ root: WURZEL, configFile: path.join(WURZEL, "vite.config.js"), logLevel: "error", server: { port: 0, host: "127.0.0.1", hmr: false } });
  await server.listen();
  browser = await chromium.launch();
}, 240000);
afterAll(async () => {
  if (browser) await browser.close();
  if (server) await server.close();
  expect(fremd, "aucune requête hors 127.0.0.1").toEqual([]);
});

async function blatt(breite, an) {
  const ctx = await browser.newContext({ viewport: { width: breite, height: 844 }, timezoneId: "Europe/Berlin", ...(breite < 820 ? { hasTouch: true, isMobile: true } : {}) });
  const p = await ctx.newPage();
  await p.route("**/*", (r) => { const u = new URL(r.request().url()); if (u.hostname === "127.0.0.1" || u.protocol === "data:") return r.continue(); fremd.push(u.href); return r.abort(); });
  await p.clock.setFixedTime(new Date("2026-11-09T07:30:00+01:00"));
  await p.goto("http://127.0.0.1:" + server.httpServer.address().port + "/ma/plan?dev=ma&welt=palette&mid=ma-13");
  await p.waitForSelector('[data-anker="ma-tabbar"]', { timeout: 180000 }); await p.waitForTimeout(2500);
  // en chaîne : vitest réécrirait un import() écrit dans une fonction ; le module est celui de l'app (même URL vite)
  await p.evaluate(`(async () => { const m = await import("/src/data/backendFlag.js"); m._readFromFuerBank(${JSON.stringify(an ? { [KEY]: "an" } : {})}); })()`);
  await p.locator('[data-anker="ma-tab-plan"]').first().click(); await p.waitForTimeout(1500);
  const karten = p.locator(".mx-pl-days button, .mx-pl-days article");
  for (let i = 0; i < Math.min(await karten.count(), 5); i++) { await karten.nth(i).click({ timeout: 3000 }).catch(() => {}); await p.waitForTimeout(800); if (await p.locator('[data-anker="ma-sakra-zeit"]').count()) break; }
  expect(await p.locator('[data-anker="ma-sakra-zeit"]').count(), "la carte « Zeiterfassung — mein Team » est dans la fiche").toBe(1);
  return { ctx, p };
}
const messe = (p) => p.evaluate((rolle) => {
  const k = document.querySelector('[data-anker="ma-sakra-zeit"]');
  const da = (a) => k.querySelectorAll(`[data-anker="${a}"]`).length;
  const zu = [...k.querySelectorAll("button:disabled, select:disabled")].filter((e) => e.getClientRects().length).map((e) => ({ a: e.getAttribute("data-anker") || "", t: e.title || "" }));
  return { rolle: Object.fromEntries(rolle.map((a) => [a, da(a)])), zu, rest: ["ze-ist-speichern", "ze-praesenz-wahl", "ze-historie", "ze-filter-vor_abschluss"].map((a) => [a, da(a)]) };
}, ROLLE);
const fang = async (p, name) => {
  const d = process.env.SAKRA_ROLLE_CAPTURES; if (!d) return;
  await p.addStyleTag({ content: '[data-anker="ma-sakra-zeit"] :is(.ze-person, .ze-name){filter:blur(5px)}' });
  for (const [teil, sel] of [["kopf", '[data-anker="ma-sakra-zeit"] .ze-kopf'], ["kasten", '[data-anker="ma-sakra-zeit"] .ze-kasten'], ["zeile", '[data-anker="ma-sakra-zeit"] tr.ze-zeile']]) {
    if (!(await p.locator(sel).count())) continue;
    await p.locator(sel).first().evaluate((e) => e.scrollIntoView({ block: "start" })); await p.waitForTimeout(300);
    await p.screenshot({ path: path.join(d, `${name}-${teil}.png`) });
  }
};

describe("MA › fiche du Sakra : ce que le rôle ferme se masque, sous sa clé (Chromium, app entière en démo)", () => {
  for (const breite of [390, 1280]) {
    it(`${breite} px : ① AUS, les boutons fermés par le rôle sont là, désactivés`, async () => {
      const { ctx, p } = await blatt(breite, false);
      try {
        const m = await messe(p);
        for (const a of ["ze-export-nachweis", "ze-export-lnw", "ze-abschluss", "ze-ist-freigeben", "ze-abr-oeffnen", "ze-korrektur", "ze-alle-anwesend"])
          expect(m.rolle[a], `① AUS : ${a} rendu`).toBeGreaterThan(0);
        expect(m.zu.filter((x) => ROLLE_TITEL.test(x.t)).length, "① AUS : désactivés par le rôle, comme hier").toBeGreaterThan(5);
        await fang(p, `aus-${breite}`);
      } finally { await ctx.close(); }
    }, 400000);

    it(`${breite} px : ② AN, rien de ce que le rôle ferme ; le reste est là ; Speichern s'active après une saisie`, async () => {
      const { ctx, p } = await blatt(breite, true);
      try {
        const m = await messe(p);
        expect(Object.entries(m.rolle).filter(([, n]) => n > 0).map(([a]) => a), "② AN : aucun bouton fermé par le rôle").toEqual([]);
        expect(m.zu.filter((x) => ROLLE_TITEL.test(x.t)).map((x) => `${x.a} « ${x.t.slice(0, 50)} »`), "② AN : plus aucun désactivé « par le rôle »").toEqual([]);
        for (const [a, n] of m.rest) expect(n, `② AN : ${a} reste`).toBeGreaterThan(0);
        expect(m.zu.some((x) => x.a === "ze-ist-speichern"), "② AN : « Speichern » désactivé pour une autre raison (rien à enregistrer) reste visible").toBe(true);
        await fang(p, `an-${breite}`);
        await p.locator('[data-anker="ze-ist-von"]').first().fill("07:00");
        await p.locator('[data-anker="ze-ist-bis"]').first().fill("15:30");
        await p.waitForTimeout(300);
        expect(await p.locator('[data-anker="ma-sakra-zeit"] [data-anker="ze-ist-speichern"]:not(:disabled)').count(), "② AN : Speichern s'active après une saisie Ist").toBeGreaterThan(0);
      } finally { await ctx.close(); }
    }, 400000);
  }

  it("③ pur : seulement sicht=\"sakra\", seulement « an »", () => {
    expect(SRK.SAKRA_ROLLE_KNOEPFE_SCHALTER).toBe(KEY);
    expect(SRK.rolleKnoepfeVerstecken("sakra", true)).toBe(true);
    for (const [s, an] of [["sakra", false], ["durchfuehrung", true], ["lohn", true], ["", true]]) expect(SRK.rolleKnoepfeVerstecken(s, an), `${s} ${an}`).toBe(false);
    expect(SRK.sakraRolleKnoepfeAn(() => true)).toBe(true);
    expect(SRK.sakraRolleKnoepfeAn(() => false)).toBe(false);
    expect(SRK.sakraRolleKnoepfeAn(() => { throw new Error("x"); })).toBe(false);
  });
});
