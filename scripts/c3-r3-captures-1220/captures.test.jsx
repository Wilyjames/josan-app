// ============================================================
//  C3 · CAPTURES R3 (ordre n°116, 20.12.2026) — Krise, Vergleich, Stadt, Szenarien, Modi, Steuerung, Pilot, Organisation ;
//  profil chefin ; 1440 et 390 CSS-px ; code de la prod 90dcb61c36 (reprise/c2-hotfix-h11-1220), RENDU LOCAL (toute requête
//  réseau est coupée et comptée ; jamais le vrai site). Données INVENTÉES : les mondes de banc, aucune base.
//  Scène : CELLE du banc src/modules/v2/ansicht/__tests__/c2-recette-an-1219-chromium.test.jsx, lue dans le fichier, complétée
//  de quatre scènes (Stadt, Szenarien, Modi, Steuerung) montées comme dans leurs bancs ; Organisation = Modi puis clic sur l'onglet.
//  Carte : clés « an » de CLES-PROD-1330.tsv + fiches du train 7 (af681c95c5..d427e8be69) + les clés allumées en prod à 16:06Z
//  et 16:09Z (liste R3 de l'ordre n°116), MOINS ce qui reste OFF (Projekte, events_factures, fristen_fragil) et
//  concept:v2_echte_daten_1217 (rendu local : la copie inventée s'affiche, comme pour le train 7).
//  Ce banc NE CASSE PAS sur un défaut : il le relève (CAPTURES_BEFUND, JSON). Contrôle AVANT écriture : un montant, un motif
//  d'absence ou une requête réseau → pas de PNG écrit pour cet écran.
//  Lancer (mode tout, ordre C3 n°116 sous les ordres n°80-82) : CAPTURES_ZIEL=docs/plan-1217/compte3/captures-r3 \
//    CAPTURES_BEFUND=<fichier hors dépôt> scripts/paie-tout-lancer.sh scripts/c3-r3-captures-1220/captures.test.jsx Europe/Berlin <sortie>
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
const BEFUND = process.env.CAPTURES_BEFUND || null;
const AUS = /(projekt|events_factures|fristen_fragil|v2_echte_daten_1217)/i;

// ── la carte ─────────────────────────────────────────────────────────────────────────────
const prod = execSync("git show origin/reprise/plan-1217:docs/plan-1217/controle/CLES-PROD-1330.tsv", { encoding: "utf8", maxBuffer: 1 << 24 }).split("\n").map((l) => l.split("\t")).filter((z) => z[1] === "an").map((z) => z[0]);
const ausFiche = (f) => f.replace(/^docs\/schalter\//, "").replace(/\.md$/, "").match(/^(concept|zwilling|fix|perf|hotfix|ma|css|josan|planspiel)-(.+)$/);
const t7 = execSync("git diff --name-only --diff-filter=A af681c95c5 d427e8be69 -- docs/schalter", { encoding: "utf8" }).split("\n").filter((f) => /\.md$/.test(f))
  .map(ausFiche).filter(Boolean).map((m) => `${m[1]}:${m[2].replace(/-/g, "_")}`);
// ordre n°116 : les fiches des clés allumées à 16:06Z / 16:09Z (clé lue dans le titre « # <clé> » de chaque fiche)
export const R3_FICHEN = ["concept-v2-ecran-krise-1217", "concept-v2-ecran-vergleich-1217", "concept-v2-ecran-stadt-1217", "concept-v2-ecran-szenarien-1218",
  "concept-v2-ecran-modi-1218", "concept-v2-ecran-steuerung-1218", "concept-v2-ecran-choix-1219", "concept-v2-ziel-haus-1219", "concept-v2-inverse-1219",
  "concept-v2-inverse-reel-1219", "concept-v2-entlastung-belegt-1219", "concept-v2-abwaegung-rang-1219", "concept-v2-bestaetigung-verantwortlich-1219",
  "concept-v2-krise-echt-1219", "concept-v2-krise-finition-1218", "concept-v2-krise-voll-1218", "concept-v2-ressourcen-1216", "concept-v2-ressourcen-1219",
  "concept-v2-steuerung-echt-1219", "concept-v2-vergleich-tranche-1218", "concept-v2-zwilling-echt-1218", "fix-v2-zwilling-echt-zugang-1219",
  "concept-v2-zwilling-suite-1218", "concept-v2-kataloge-vergleich-1220", "concept-v2-vergleich-folgewoche-1220", "concept-v2-pilot-1219",
  "concept-v2-pilot-p3-1219", "concept-v2-pilot-profil-1219", "concept-v2-bestand-gemeinsam-1219", "fix-v2-q6-korrelation-1219",
  "fix-v2-wochen-montag-1218", "concept-v2-ergebnis-echt-1219", "concept-v2-fristen-echt-1219", "fix-planspiel-innen-organisation-1220"];
export const R3 = R3_FICHEN.map((f) => { const t = readFileSync(path.join(HIER, `../../docs/schalter/${f}.md`), "utf8"); const m = t.match(/^# `?([a-z0-9_.:]+)`?/m); if (!m) throw new Error(`clé introuvable : ${f}`); return m[1]; });
export const T7 = [...new Set(t7)].filter((k) => !AUS.test(k)).sort();
export const KARTE = Object.fromEntries([...prod, ...T7, ...R3].filter((k) => !AUS.test(k)).map((k) => [k, "an"]));

// ── la scène du banc c2-recette-an, lue dans son fichier, plus cinq scènes ─────────────────────────────────
const QUELLE = readFileSync(path.join(HIER, "../../src/modules/v2/ansicht/__tests__/c2-recette-an-1219-chromium.test.jsx"), "utf8");
const roh = QUELLE.slice(QUELLE.indexOf("const BUEHNE = `") + "const BUEHNE = `".length, QUELLE.indexOf("`;\n\n// hôte →"));
if (!roh.includes("_readFromFuerBank(KARTE); schalterLeserSetzen(() => KARTE);") || !roh.includes("${JSON.stringify(KARTE)}") || !roh.includes("const SZENEN = {")) throw new Error("scène du banc c2-recette-an introuvable");
const TABS = [["ziele", "Ziele"], ["szenarien", "Szenarien"], ["vergleich", "Vergleich"], ["autonomie", "Selbstständigkeit"], ["uebersicht", "Übersicht"], ["verlauf", "Dossier"], ["planspiel", "Planspiel"]];
const BUEHNE = roh.replace("${JSON.stringify(KARTE)}", JSON.stringify(KARTE))
  .replace("const KARTE =", `import { V2Steuerung, V2Szenarien, V2Modi } from "src/modules/v2/ansicht/zwilling/V2Zwilling.jsx";
import { V2StadtTor } from "src/modules/v2/ansicht/stadt/stadtHost.jsx";
const TABS = ${JSON.stringify(TABS)};
const KARTE =`)
  .replace("_readFromFuerBank(KARTE); schalterLeserSetzen(() => KARTE);", "const K = (window.__echt || szene === \"organisation\") ? { ...KARTE, \"concept:v2_echte_daten_1217\": \"an\" } : KARTE; _readFromFuerBank(K); schalterLeserSetzen(() => K);")   // passe « prod » (window.__echt) : echte_daten AN comme en prod ; Organisation n'existe que copie verrouillée
  .replace("const SZENEN = {", `const SZENEN = {
  stadt: () => h(V2StadtTor, null),
  szenarien: () => h(V2Szenarien, { zuTab: () => {} }),
  modi: () => h(V2Modi, null),
  steuerung: () => h(V2Steuerung, { tabs: TABS, zuTab: () => {} }),
  organisation: () => h(V2Modi, null),   // le chemin de l'app : Digitaler Zwilling › onglet « Organisation » (cliqué ci-dessous)`);

export const SZENEN = [["krise", "Krise"], ["vergleich", "Vergleich"], ["stadt", "Stadt"], ["szenarien", "Szenarien"], ["modi", "Modi"], ["steuerung", "Steuerung"], ["pilot", "Pilot"], ["organisation", "Organisation"]];
const BREITEN = [1440, 390];
const MOTIVE = /(^|[^\p{L}])(krank|Krankheit|Krankmeldung|AU-Bescheinigung|Arbeitsunfähig|Urlaub|Elternzeit|Mutterschutz|Kur|Sonderurlaub|Unfall|Arzt|Therapie|Beerdigung|Hochzeit)([^\p{L}]|$)/iu;
const FRANZ = /(^|[^\p{L}])(le|la|les|aucun|aucune|écran|données|clé|lecture|pas de|n'est|c'est|avec|sans|pour|selon)([^\p{L}]|$)/u;
const befunde = {};

let c, skript;
beforeAll(async () => { c = await chromiumOeffnen(); if (c.browser) skript = await buendeln(BUEHNE); }, 240000);
afterAll(async () => { if (c && c.browser) await c.browser.close(); if (BEFUND) writeFileSync(BEFUND, JSON.stringify({ karte: Object.keys(KARTE).length, r3: R3, befunde }, null, 1)); });

describe("captures R3 · chefin · 1440/390", () => {
  it("la carte : les clés R3 de l'ordre n°116 AN, rien de ce qui reste OFF", () => {
    expect(R3.length).toBe(34);
    for (const k of R3) expect(KARTE[k], k).toBe("an");
    expect(Object.keys(KARTE).filter((k) => AUS.test(k))).toEqual([]);
  });
  for (const [szene, titel] of SZENEN) for (const echt of [true, false]) it(`${titel} · ${echt ? "prod (echte_daten AN)" : "copie (echte_daten AUS)"}`, async () => {
    if (!echt && szene === "organisation") return;   // Organisation : copie verrouillée seulement
    expect(c.browser, c.grund).toBeTruthy();
    for (const breite of BREITEN) {
      const name = `${szene}${echt ? "" : "-kopie"}-chefin-${breite}`;
      const ctx = await c.browser.newContext({ viewport: { width: breite, height: 900 }, hasTouch: breite < 600, isMobile: breite < 600, deviceScaleFactor: 2, timezoneId: "Europe/Berlin" });
      const anfragen = [];
      await ctx.route(/^(https?|wss?):\/\//, (r) => { anfragen.push(new URL(r.request().url()).host); return r.abort(); });
      const page = await ctx.newPage();
      const fehler = [];
      page.on("pageerror", (e) => fehler.push(`erreur de page : ${String(e && e.message).replace(/[0-9][0-9.,]*\s*(€|EUR)/g, "###").slice(0, 160)}`));
      page.on("console", (m) => { if (m.type() === "error") fehler.push(`console : ${String(m.text()).replace(/[0-9][0-9.,]*\s*(€|EUR)/g, "###").slice(0, 160)}`); });
      await page.setContent(`<!doctype html><html lang="de" data-theme="light"><head><meta name="viewport" content="width=device-width,initial-scale=1"><style>${css}\nhtml,body{margin:0;font-family:var(--jf);background:var(--grund)}#wurzel{padding:1rem}</style></head><body><div id="wurzel"></div></body></html>`);
      await page.addScriptTag({ content: skript });
      if (!(await page.evaluate(() => typeof window.__zeigen === "function"))) throw new Error(`scène non chargée`);
      await page.evaluate(([s, e]) => { window.__echt = e; window.__zeigen(s, "chefin"); }, [szene, echt]);
      await page.waitForTimeout(1500);
      if (szene === "organisation") {
        const k = page.locator('#wurzel button:has-text("Organisation")').first();
        if (await k.count()) { await k.click(); await page.waitForTimeout(800); } else fehler.push("onglet « Organisation » introuvable dans Modi");
      }
      await page.evaluate(() => { for (const d of document.querySelectorAll("#wurzel details")) d.open = true; });
      await page.waitForTimeout(150);
      const text = await page.evaluate(() => document.getElementById("wurzel").innerText);
      const breiter = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
      const befund = [], sperre = [];
      if (!text.trim()) befund.push("écran vide");
      const BETRAG = /[0-9][0-9.,]*\s*€|€\s*[0-9]/;
      if (BETRAG.test(text)) {   // montant vu : relevé (lignes, chiffres masqués), puis MASQUÉ dans la page avant toute capture, et recontrôlé
        befund.push(`montant en € à l'écran (${text.split("\n").filter((l) => BETRAG.test(l)).length} ligne(s), chiffres masqués : ${text.split("\n").filter((l) => BETRAG.test(l)).slice(0, 3).map((l) => l.replace(/[0-9]/g, "#").slice(0, 70)).join(" | ")}) — masqué « ### € » sur la capture`);
        await page.evaluate(() => { const w = document.createTreeWalker(document.getElementById("wurzel"), NodeFilter.SHOW_TEXT); const r = /[+\u2212-]?[0-9][0-9.,\u00a0 ]*(\s*€)|(€\s*)[0-9][0-9.,]*/g; let n; while ((n = w.nextNode())) n.nodeValue = n.nodeValue.replace(r, (x, e1, e2) => (e2 ? "€ ###" : "###" + (e1 || ""))); });
        const nachher = await page.evaluate(() => document.getElementById("wurzel").innerText);
        if (BETRAG.test(nachher.replace(/###\s*€|€\s*###/g, ""))) sperre.push("montant en € (masquage incomplet)");
      }
      const m = text.match(MOTIVE); if (m) sperre.push("motif d'absence");
      if (anfragen.length) sperre.push(`réseau : ${[...new Set(anfragen)].join(", ")}`);
      for (const w of ["undefined", "NaN", "[object"]) if (text.includes(w)) befund.push(`« ${w} » à l'écran`);
      const f = text.split("\n").find((l) => FRANZ.test(l)); if (f) befund.push(`texte français ? « ${f.slice(0, 80)} »`);
      if (breiter) befund.push("défilement horizontal (mise en page)");
      befund.push(...fehler, ...sperre);
      befunde[name] = { befund, zeichen: text.length, png: !!ZIEL && !sperre.length };
      if (ZIEL && !sperre.length) {
        mkdirSync(ZIEL, { recursive: true });
        await page.screenshot({ path: path.join(ZIEL, `${name}.png`), fullPage: true });
      }
      await ctx.close();
    }
  }, 180000);
});
