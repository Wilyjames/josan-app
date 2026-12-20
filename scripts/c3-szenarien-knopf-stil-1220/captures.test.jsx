// ============================================================
//  C3 · AVANT/APRÈS fix:v2_szenarien_knopf_stil_1220 (ordre n°116, défaut 1 des captures R3). Scène = l'onglet « Szenarien »
//  de la Zwilling-Steuerung tel que ReglerSeite.jsx:198 le monte (V2Szenarien + V2Krise, SANS V2Steuerung), carte de la prod
//  (echte_daten AN), clé absente (vorher) puis AN (nachher). En-tête d'origine (banc des captures R3, même cadre) :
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
const FIX = "fix:v2_szenarien_knopf_stil_1220";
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
  .replace("_readFromFuerBank(KARTE); schalterLeserSetzen(() => KARTE);", "const K = { ...KARTE, \"concept:v2_echte_daten_1217\": \"an\", ...(window.__nachher ? { \"fix:v2_szenarien_knopf_stil_1220\": \"an\" } : {}) }; _readFromFuerBank(K); schalterLeserSetzen(() => K);")   // passe « prod » (window.__echt) : echte_daten AN comme en prod ; Organisation n'existe que copie verrouillée
  .replace("const SZENEN = {", `const SZENEN = {
  tab: () => h("div", null, h(V2Szenarien, { zuTab: () => {} }), h(V2Krise, null)),   // ReglerSeite.jsx:198, onglet « szenarien »
  stadt: () => h(V2StadtTor, null),
  szenarien: () => h(V2Szenarien, { zuTab: () => {} }),
  modi: () => h(V2Modi, null),
  steuerung: () => h(V2Steuerung, { tabs: TABS, zuTab: () => {} }),
  organisation: () => h(V2Modi, null),   // le chemin de l'app : Digitaler Zwilling › onglet « Organisation » (cliqué ci-dessous)`);

const MOTIVE = /(^|[^\p{L}])(krank|Krankheit|Krankmeldung|AU-Bescheinigung|Arbeitsunfähig|Urlaub|Elternzeit|Mutterschutz|Kur|Sonderurlaub|Unfall|Arzt|Therapie|Beerdigung|Hochzeit)([^\p{L}]|$)/iu;
const BREITEN = [1440, 390];
const befunde = {};
let c, skript;
beforeAll(async () => { c = await chromiumOeffnen(); if (c.browser) skript = await buendeln(BUEHNE); }, 240000);
afterAll(async () => { if (c && c.browser) await c.browser.close(); if (BEFUND) writeFileSync(BEFUND, JSON.stringify(befunde, null, 1)); });

describe("Szenarien · boutons réels · vorher/nachher · chefin", () => {
  it("la carte : la clé du fix n'est pas dans la carte de base", () => { expect(KARTE[FIX]).toBeUndefined(); expect(KARTE["concept:v2_ecran_szenarien_1218"]).toBe("an"); });
  for (const nachher of [false, true]) it(nachher ? "nachher (clé AN)" : "vorher (clé absente)", async () => {
    expect(c.browser, c.grund).toBeTruthy();
    for (const breite of BREITEN) {
      const name = `szenarien-knopf-${nachher ? "nachher" : "vorher"}-chefin-${breite}`;
      const ctx = await c.browser.newContext({ viewport: { width: breite, height: 900 }, hasTouch: breite < 600, isMobile: breite < 600, deviceScaleFactor: 2, timezoneId: "Europe/Berlin" });
      const anfragen = []; await ctx.route(/^(https?|wss?):\/\//, (r) => { anfragen.push(new URL(r.request().url()).host); return r.abort(); });
      const page = await ctx.newPage(); const fehler = [];
      page.on("pageerror", (e) => fehler.push(`erreur de page : ${String(e && e.message).replace(/[0-9]/g, "#").slice(0, 160)}`));
      await page.setContent(`<!doctype html><html lang="de" data-theme="light"><head><meta name="viewport" content="width=device-width,initial-scale=1"><style>${css}\nhtml,body{margin:0;font-family:var(--jf);background:var(--grund)}#wurzel{padding:1rem}</style></head><body><div id="wurzel"></div></body></html>`);
      await page.addScriptTag({ content: skript });
      await page.evaluate(([n]) => { window.__nachher = n; window.__zeigen("tab", "chefin"); }, [nachher]);
      await page.waitForTimeout(1500);
      const knoepfe = await page.evaluate(() => [...document.querySelectorAll("#wurzel .v2z-fragen button")].map((b) => { const s = getComputedStyle(b); return { text: b.innerText, radius: s.borderTopLeftRadius, breite: s.width, rand: `${s.borderTopStyle} ${s.borderTopWidth}`, hoehe: s.minHeight }; }));
      const text = await page.evaluate(() => document.getElementById("wurzel").innerText);
      const sperre = [];
      if (/[0-9][0-9.,]*\s*€|€\s*[0-9]/.test(text)) sperre.push("montant en €");
      if (MOTIVE.test(text)) sperre.push("motif d'absence");
      if (anfragen.length) sperre.push(`réseau : ${[...new Set(anfragen)].join(", ")}`);
      befunde[name] = { knoepfe, fehler, sperre, steuerung: text.includes("Was willst du steuern?") };
      expect(sperre).toEqual([]); expect(fehler).toEqual([]);
      expect(knoepfe.map((k) => k.text)).toEqual(["Wer fehlt im Büro?", "Einstellen oder schulen: was bringt es?"]);
      expect(befunde[name].steuerung).toBe(false);   // l'onglet « szenarien » n'a pas V2Steuerung
      if (ZIEL) { mkdirSync(ZIEL, { recursive: true }); await page.locator("#wurzel").screenshot({ path: path.join(ZIEL, `${name}.png`) }); }
      await ctx.close();
    }
  }, 180000);
});
