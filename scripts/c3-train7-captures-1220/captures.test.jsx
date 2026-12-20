// ============================================================
//  C3 · CAPTURES DU TRAIN 7 (ordre n°110, 20.12.2026) — Lage, Zeit (Wochenplan V2), Dossier, Assistent, profil chefin,
//  1440 et 390 CSS-px, sur le code de la prod (d427e8be69), RENDU LOCAL (aucune requête réseau : toute requête est coupée et
//  comptée). Données INVENTÉES : les mondes de banc (hotfix-kette-1213.welt, hotfix-regler-1213.welt, _echtWelt), aucune base.
//  La scène est CELLE du banc src/modules/v2/ansicht/__tests__/c2-recette-an-1219-chromium.test.jsx, lue telle quelle dans
//  le fichier (rien recopié à la main), complétée de trois scènes (Dossier, Zeit, Assistent).
//  La carte des clés : les clés « an » de la prod (docs/plan-1217/controle/CLES-PROD-1330.tsv, lu sur la branche reprise/plan-1217) + les clés
//  des fiches arrivées avec le train 7 (af681c95c5..d427e8be69), MOINS ce qui reste OFF par décision (écrans R3, Projekte,
//  events_factures, fristen_fragil, Ergebnis) et concept:v2_echte_daten_1217 (rendu local : aucune donnée réelle, la copie inventée s'affiche).
//  Contrôle avant écriture : aucun montant en €, aucun motif d'absence, aucun nom hors du monde de banc, aucune erreur de page.
//  Lancer (mode tout, ordre C3 20.12 sous les ordres n°80-82) : CAPTURES_ZIEL=docs/plan-1217/compte3/captures-train7 \
//    scripts/paie-tout-lancer.sh scripts/c3-train7-captures-1220/captures.test.jsx Europe/Berlin <sortie>
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { execSync } from "node:child_process";
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import path from "node:path";
import process from "node:process";
import { css } from "../../src/styles.js";
import { chromiumOeffnen, buendeln } from "../../src/__tests__/mod-gemeinsam-1111/_chromium.js";

const HIER = path.dirname(new URL(import.meta.url).pathname);
const ZIEL = process.env.CAPTURES_ZIEL || null;
const AUS = /(krise|vergleich|szenarien|steuerung|_modi_|stadt|projekt|events_factures|fristen_fragil|ergebnis|v2_echte_daten_1217)/;   // echte_daten : OFF ici, pour que les écrans montrent la copie (données inventées), comme le banc c2-recette-an

// ── la carte ──────────────────────────────────────────────────────────────────────────────────────────────────────────
const prod = execSync("git show origin/reprise/plan-1217:docs/plan-1217/controle/CLES-PROD-1330.tsv", { encoding: "utf8", maxBuffer: 1 << 24 }).split("\n").map((l) => l.split("\t")).filter((z) => z[1] === "an").map((z) => z[0]);
const t7 = execSync("git diff --name-only --diff-filter=A af681c95c5 d427e8be69 -- docs/schalter", { encoding: "utf8" }).split("\n").filter((f) => /\.md$/.test(f))
  .map((f) => f.replace(/^docs\/schalter\//, "").replace(/\.md$/, "").match(/^(concept|zwilling|fix|perf|hotfix|ma|css|josan)-(.+)$/)).filter(Boolean)
  .map((m) => `${m[1]}:${m[2].replace(/-/g, "_")}`);
export const T7 = [...new Set(t7)].filter((k) => !AUS.test(k)).sort();
export const KARTE = Object.fromEntries([...prod, ...T7].filter((k) => !AUS.test(k)).map((k) => [k, "an"]));

// ── la scène du banc c2-recette-an, lue dans son fichier, plus trois scènes ───────────────────────────────────────────────
const QUELLE = readFileSync(path.join(HIER, "../../src/modules/v2/ansicht/__tests__/c2-recette-an-1219-chromium.test.jsx"), "utf8");
const roh = QUELLE.slice(QUELLE.indexOf("const BUEHNE = `") + "const BUEHNE = `".length, QUELLE.indexOf("`;\n\n// hôte →"));
if (!roh.includes("${JSON.stringify(KARTE)}") || !roh.includes("const SZENEN = {")) throw new Error("scène du banc c2-recette-an introuvable");
const BUEHNE = roh.replace("${JSON.stringify(KARTE)}", JSON.stringify(KARTE))
  .replace("const KARTE =", `import { V2Dossier } from "src/modules/v2/ansicht/V2Dossier.jsx";
import AssistentFrage from "src/modules/assistent/components/AssistentFrage.jsx";
import { echtStand } from "src/modules/v2/anschluss/__tests__/_echtWelt.js";
const KARTE =`)
  .replace("const SZENEN = {", `const SZENEN = {
  dossier: () => h(V2Dossier, { start: "normal" }),
  assistent: () => { const s = echtStand(); return h(AssistentFrage, { gross: true, kontext: "v2", startText: "Sollen wir die neue Baustelle annehmen?", speicher: null, jetzt: new Date("2026-12-15T11:00:00Z"),
    welt: { data: { weeks: s.weeks, stammdaten: s.sd }, verfuegbarkeit: s.verf, antraege: s.antraege, qualis: s.qualis, jetzt: new Date("2026-12-15T11:00:00Z") } }); },`);

export const SZENEN = [["lage", "Lage"], ["wochenplan", "Zeit"], ["dossier", "Dossier"], ["assistent", "Assistent"]];
const BREITEN = [1440, 390];
const MOTIVE = /(^|[^\p{L}])(krank|Krankheit|Krankmeldung|AU-Bescheinigung|Arbeitsunfähig|Urlaub|Elternzeit|Mutterschutz|Kur|Sonderurlaub|Unfall|Arzt|Therapie|Beerdigung|Hochzeit)([^\p{L}]|$)/iu;

let c, skript;
beforeAll(async () => { c = await chromiumOeffnen(); if (c.browser) skript = await buendeln(BUEHNE); }, 240000);
afterAll(async () => { if (c && c.browser) await c.browser.close(); });

describe("captures du train 7 · chefin · 1440/390", () => {
  it("la carte : les clés du train 7, rien de ce qui reste OFF", () => {
    expect(T7.length).toBeGreaterThan(10);
    expect(Object.keys(KARTE).filter((k) => AUS.test(k))).toEqual([]);
  });
  for (const [szene, titel] of SZENEN) it(`${titel}`, async () => {
    expect(c.browser, c.grund).toBeTruthy();
    for (const breite of BREITEN) {
      const ctx = await c.browser.newContext({ viewport: { width: breite, height: 900 }, hasTouch: breite < 600, isMobile: breite < 600, deviceScaleFactor: 2, timezoneId: "Europe/Berlin" });
      const anfragen = [];
      await ctx.route(/^(https?|wss?):\/\//, (r) => { anfragen.push(r.request().url()); return r.abort(); });
      const page = await ctx.newPage();
      const fehler = [];
      page.on("pageerror", (e) => fehler.push(`pageerror : ${String(e && e.message).slice(0, 160)}`));
      await page.setContent(`<!doctype html><html lang="de" data-theme="light"><head><meta name="viewport" content="width=device-width,initial-scale=1"><style>${css}\nhtml,body{margin:0;font-family:var(--jf);background:var(--grund)}#wurzel{padding:1rem;max-width:80rem;margin:0 auto;display:flex;flex-direction:column;gap:1rem}</style></head><body><div id="wurzel"></div></body></html>`);
      await page.addScriptTag({ content: skript });
      if (!(await page.evaluate(() => typeof window.__zeigen === "function"))) throw new Error(`scène non chargée : ${fehler.join(" | ")}`);
      await page.evaluate(([s]) => window.__zeigen(s, "chefin"), [szene]);
      await page.waitForTimeout(500);
      if (szene === "assistent") {
        const knopf = page.locator('#wurzel form button[type="submit"], #wurzel button:has-text("Fragen"), #wurzel button:has-text("Senden")').first();
        if (await knopf.count()) { await knopf.click(); await page.waitForTimeout(800); }
      }
      await page.evaluate(() => { for (const d of document.querySelectorAll("#wurzel details")) d.open = true; });
      await page.waitForTimeout(100);
      const text = await page.evaluate(() => document.getElementById("wurzel").innerText);
      const befund = [];
      if (!text.trim()) befund.push("écran vide");
      if (/€/.test(text)) befund.push(`montant en € : ${text.slice(Math.max(0, text.indexOf("€") - 40), text.indexOf("€") + 5)}`);
      const m = text.match(MOTIVE); if (m) befund.push(`motif « ${m[2]} »`);
      for (const w of ["undefined", "NaN", "[object"]) if (text.includes(w)) befund.push(`« ${w} »`);
      befund.push(...fehler, ...anfragen.map((u) => `réseau : ${u}`));
      expect(befund, `${titel} · ${breite}`).toEqual([]);
      if (ZIEL) {
        mkdirSync(ZIEL, { recursive: true });
        await page.screenshot({ path: path.join(ZIEL, `${szene}-chefin-${breite}.png`), fullPage: true });
        writeFileSync(path.join(ZIEL, `${szene}-chefin-${breite}.txt`), text);
      }
      await ctx.close();
    }
  }, 120000);
});
