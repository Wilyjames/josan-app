// ============================================================
//  C2-RECETTE-POSE-N (compte 2, lot I23, 19.12.2026) · copie du banc C2-RECETTE-AN (c2-recette-an-1219 @ a256184cca),
//  rejouée sur l'ESSAI de la pose n (reprise/pose-1218-n-essai) : toutes les clés c2 PRÉSENTES dans l'essai (fiches
//  docs/schalter/*-1219.md) + concept:v2_pilot_1218 + TOUTES les clés de la pose m (fiches ajoutées entre la pose l
//  d454b85b13 et la pose m 2a5c88e806, liste POSE_M ci-dessous) allumées ENSEMBLE, dans Chromium.
//  (en-tête d'origine :) TOUTES les clés c2 ALLUMÉES ENSEMBLE, dans Chromium.
//  Les autres bancs prouvent chaque clé c2 ÉTEINTE (« AUS = app identique ») et chaque écran SEUL. Celui-ci pose UNE
//  carte read_from factice avec TOUTES les clés concept:*_1219 / zwilling:*_1219 du compte 2 à « an », plus leurs
//  prérequis (clés d'écran V2 1217/1218, zwilling:ein_zustand_1213, zwilling:q2_konzept_1213), et monte les VRAIS
//  hôtes V2 : Lage, Terrain · Leitung, Wochenplan, Vergleich, Krise, Pilot, Terrain · MA (avec la carte MA-Optionen),
//  à 390 et 1440 CSS-px, clair et sombre, pour les profils chefin, einsatzleiter et mitarbeiter.
//  Données INVENTÉES (copie, concept:v2_echte_daten_1217 reste éteinte : rien n'est lu). Vérifié dans chaque vue :
//   - aucune erreur de page ni console.error ;
//   - aucun « undefined », « NaN », « [object » à l'écran ;
//   - pas de « 0 Std. / 0 € / 0 % / 0 Min. » là où la donnée n'est pas lue (la copie dit « nicht gemessen ») ;
//   - profil mitarbeiter : aucun nom d'un autre Mitarbeiter, aucune zone réservée au bureau ou à la direction ;
//   - aucune ville, aucun motif d'absence, aucun montant de paie ;
//   - au téléphone : aucun tableau plus large que l'écran, pas de défilement en largeur ;
//   - aucun texte français ou anglais dans l'interface ;
//   - aucune requête réseau (toute requête http(s) est coupée et comptée).
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { execSync } from "node:child_process";
import { writeFileSync } from "node:fs";
import process from "node:process";
import { css } from "../../../../styles.js";
import { chromiumOeffnen, buendeln } from "../../../../__tests__/mod-gemeinsam-1111/_chromium.js";
import { NAMEN as KRISE_NAMEN } from "./_c2-recette-an-namen.js";

// ── 1. La carte : TOUTES les clés c2 du compte 2 (fiches docs/schalter/*-1219.md) + prérequis ──────────────────────
// A7 (compte 3) : pathspec de paie 12:06Z (noms seulement, aucune fiche lue) ; seules les fiches concept-/zwilling- (les fix-… n'ont pas cette forme)
const C2_FICHEN = execSync("git ls-files -- docs/schalter", { encoding: "utf8" }).split("\n").filter((f) => /-1219\.md$/.test(f) && !/lohn/i.test(f) && /^docs\/schalter\/(concept|zwilling)-/.test(f));
export const C2_SCHLUESSEL = C2_FICHEN.map((f) => {
  const n = f.replace(/^docs\/schalter\//, "").replace(/\.md$/, "");
  const m = n.match(/^(concept|zwilling)-(.+)$/);
  return `${m[1]}:${m[2].replace(/-/g, "_")}`;
}).sort();
const VORAUSSETZUNG = ["concept:v2_ecran_dossier_1217", "concept:v2_ecran_krise_1217", "concept:v2_ecran_lage_1217", "concept:v2_ecran_lage_voll_1218",
  "concept:v2_ecran_mz_1217", "concept:v2_ecran_selbst_1217", "concept:v2_ecran_stadt_1217", "concept:v2_ecran_terrain_1217", "concept:v2_ecran_vergleich_1217",
  "concept:v2_ecran_wochenplan_1217", "concept:v2_ergebnis_1218", "concept:v2_krise_voll_1218", "concept:v2_libellen_1218", "concept:v2_selbst_faelle_1217",
  "concept:v2_warum_1218", "concept:v2_modell_1218", "concept:v2_signal_zustaende_1218", "zwilling:ein_zustand_1213", "zwilling:q2_konzept_1213",
  "concept:v2_pilot_1218"];   // C2-PILOT-BRANCHE (F36) : le pilote 17.3/17.4 sur l’écran Pilot, clé du compte 2 au suffixe 1218
// Les 31 clés de la pose m (fiches docs/schalter ajoutées entre d454b85b13 et 2a5c88e806), relevées le 19.12 : TOUTES à « an ».
export const POSE_M = ["concept:v2_audit_19_1218", "concept:v2_audit_terrain_1218", "concept:v2_audit_zwilling_1218", "concept:v2_audit16_1218",
  "concept:v2_ausfuehrung_1218", "concept:v2_bedingungen_libell_1218", "concept:v2_befund_l2_1218", "concept:v2_dossier_1218", "concept:v2_ecran_modi_1218",
  "concept:v2_ecran_steuerung_1218", "concept:v2_ecran_szenarien_1218", "concept:v2_ereignisse_r10_1218", "concept:v2_erinnerung_sofort_1218",
  "concept:v2_krise_finition_1218", "concept:v2_lage_gesten_1218", "concept:v2_lage_kopf_details_1218", "concept:v2_pilot_1218", "concept:v2_quellen_1218",
  "concept:v2_terrain_l1_1218", "concept:v2_vergleich_tranche_1218", "concept:v2_zwilling_echt_1218", "concept:v2_zwilling_suite_1218",
  "fix:ma_suche_ersatz_1218", "fix:planungspanel_1218", "fix:zeit_berlin_ma_1218", "perf:lauf_worker_1218", "planspiel:baustellen_1218",
  "planspiel:design_premium_1218", "planspiel:innen_ansicht_1218", "v2audit:g3_messung_1218", "v2audit:g6_wohnort_1218"];
export const KARTE = Object.fromEntries([...C2_SCHLUESSEL, ...VORAUSSETZUNG, ...POSE_M].map((k) => [k, "an"]));

const BUEHNE = `
import { createElement as h } from "react";
import { createRoot } from "react-dom/client";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { _readFromFuerBank } from "src/data/backendFlag.js";
import { schalterLeserSetzen } from "src/lib/schalterKarte.js";
import { akteurLeserSetzen } from "src/lib/akteurKarte.js";
import * as KW from "src/modules/zwillingRegler/__tests__/hotfix-kette-1213.welt.js";
import * as RW from "src/modules/zwillingRegler/__tests__/hotfix-regler-1213.welt.js";
// A7 (compte 3) : porte A61 remplie comme l'app la remplit au démarrage (écrite après ce banc) — faul RÉEL (FaulerBildschirm,
// sans chaîne vers la paie) ; hatRecht / meineProfile en ATTRAPES déclarées (lib/rechte.js tire la paie : non chargé) :
// le profil de l'acteur, et tout profil sauf « mitarbeiter » a le droit demandé.
import * as FAUL from "src/components/FaulerBildschirm.jsx";
import { appTorSetzen } from "src/modules/v2/kern/appTor.js";
appTorSetzen({ faul: FAUL.faul, hatRecht: (n, profile) => Array.isArray(profile) && profile.some((x) => x && x !== "mitarbeiter"), meineProfile: (ich) => (ich && ich.drole ? [ich.drole] : []) });
import { V2LageKopf } from "src/modules/v2/ansicht/V2LageKopf.jsx";
import { V2WochenplanBand } from "src/modules/v2/ansicht/V2WochenplanBand.jsx";
import { V2Vergleich } from "src/modules/v2/ansicht/V2Vergleich.jsx";
import { V2Krise } from "src/modules/v2/ansicht/V2Krise.jsx";
import { V2PilotTor } from "src/modules/v2/ansicht/pilot/pilotHost.jsx";
import { v2TerrainHeld } from "src/modules/v2/ansicht/terrain/V2TerrainMa.jsx";
const KARTE = ${JSON.stringify(KARTE)};
const ZEIT = new Date("2026-12-18T08:00:00Z");
const SZENEN = {
  lage: () => h(V2LageKopf, { daten: RW.leitstand(KW.HEUTE), faelle: [], heute: KW.HEUTE, onGehZu: () => {} }),
  leitung: () => h(V2LageKopf, { daten: null, faelle: [], heute: "2026-12-18", onGehZu: () => {} }),
  wochenplan: () => h(V2WochenplanBand),
  vergleich: () => h(V2Vergleich, null),
  krise: () => h(V2Krise, null),
  pilot: (drole) => h(V2PilotTor, { ich: { drole } }),
  terrainMa: () => v2TerrainHeld(h("div", { "data-held": "1" }, "Heute"), { q: { onTab: () => {}, onChat: () => {} }, name: "MA-T", zeit: ZEIT }),
};
window.__zeigen = (szene, drole) => {
  _readFromFuerBank(KARTE); schalterLeserSetzen(() => KARTE); akteurLeserSetzen(() => ({ drole }));
  if (window.__root) window.__root.unmount();
  window.__root = createRoot(document.getElementById("wurzel"));
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  window.__root.render(h(QueryClientProvider, { client: qc }, SZENEN[szene](drole)));
};
`;

// hôte → [titre, scène, zones c2 qui DOIVENT se montrer pour chefin (au moins à une largeur), profils qui voient l'hôte]
// Les hôtes du bureau (Leitstand, Zwilling-Steuerung) ne s'ouvrent pas à un compte Mitarbeiter dans l'app : ils sont
// montés quand même pour ce profil (aucune erreur, aucune zone de direction), mais seuls Terrain · MA et Pilot sont
// des écrans qu'il atteint — c'est là que le contrôle « aucun autre nom » s'applique.
export const HOSTS = [
  ["Lage", "lage", ["v2.lage.voll", "v2.lage.tafel"]],
  ["Terrain · Leitung", "leitung", ["v2.terrain.leitung"]],
  ["Wochenplan", "wochenplan", ["v2.wochenplan.band", "v2.zeit"]],
  ["Vergleich", "vergleich", ["v2.vergleich", "v2.choix", "v2.strategie"]],
  ["Krise", "krise", ["v2.krise", "v2.krise.1640", "v2.nachweis"]],
  ["Pilot", "pilot", ["v2.pilot", "v2.nutzen", "pilot=je-profil"]],
  ["Terrain · MA", "terrainMa", ["v2.terrain.ma", "v2.ma.optionen"]],
];
const MA_ERREICHT = new Set(["terrainMa", "pilot"]);
export const PROFILE = ["chefin", "einsatzleiter", "mitarbeiter"];
const BREITEN = [390, 1440];
// Zones du bureau / de la direction : jamais montées pour un compte Mitarbeiter (les hôtes de bureau ne lui sont pas
// ouverts dans l'app ; ici on vérifie en plus que les cartes c2 réservées se taisent d'elles-mêmes).
const NUR_LEITUNG = ['[data-anker="v2.strategie"]', '[data-anker="v2.nutzen"]', '[data-pilot="je-profil"]'];

// ── 2. Les contrôles de texte (pure, exportés pour le banc de l'outil) ─────────────────────────────────────────────
const STAEDTE = ["Berlin", "Hamburg", "München", "Köln", "Frankfurt", "Stuttgart", "Düsseldorf", "Leipzig", "Dortmund", "Essen", "Bremen", "Dresden",
  "Hannover", "Nürnberg", "Duisburg", "Bochum", "Wuppertal", "Bielefeld", "Bonn", "Münster", "Mannheim", "Karlsruhe", "Augsburg", "Wiesbaden", "Kassel",
  "Erfurt", "Magdeburg", "Halle", "Rostock", "Potsdam", "Kiel", "Lübeck", "Mainz", "Saarbrücken", "Freiburg", "Regensburg", "Würzburg", "Ulm", "Göttingen",
  "Fulda", "Bamberg", "Chemnitz", "Braunschweig", "Aachen", "Oldenburg", "Osnabrück", "Paderborn", "Darmstadt", "Hanau", "Gießen", "Siegen", "Koblenz", "Trier",
  "Ingolstadt", "Cottbus", "Schwerin", "Jena", "Gera", "Zwickau", "Wolfsburg", "Hildesheim", "Salzgitter", "Bremerhaven", "Offenbach", "Heidelberg"];
const MOTIVE = ["krank", "Krankheit", "Krankmeldung", "AU-Bescheinigung", "Arbeitsunfähig", "Urlaub", "Elternzeit", "Mutterschutz", "Kur", "Sonderurlaub",
  "Kind krank", "Unfall", "Arzt", "Therapie", "Beerdigung", "Hochzeit"];
// un MONTANT de paie : un mot de paie suivi (à 40 signes au plus) d'un nombre en € — « Keine Änderung am Lohn: erfüllt
// (R32, R59 grün) » n'en est pas un.
const LOHN = /\b(Lohn|Stundenlohn|Stundensatz|Brutto|Netto|Verdienst|Gehalt|Lohnsatz|Lohnkosten)\b[^\n]{0,40}?\d[\d.]*(?:,\d+)?\s?€/i;
// « des » est aussi l'article allemand (Genitiv : « Bestätigung des Plans ») : il n'entre pas dans la liste.
const FR = /[àâçèéêëîïôûùœ]|\b(les|une|est|pour|avec|sans|pas|aucun|aucune|donnée|écran|clé|non lu|mesuré)\b/i;
const EN = /\b(the|and|with|without|loading|error|none|true|false|null|not measured|not read)\b/i;
const NULL_EINHEIT = /(^|[^\d,.:\-])0(?:,0+)?\s?(Std\.|€|%|Min\.)/g;
// Un « 0 » est un RÉSULTAT calculé quand il porte, dans la même phrase, son dénominateur ou sa partition (« 0 Std. von
// 16 Std. », « Nenner: 16 Std. », « gefordert 16 Std., gesichert 0 Std. », « 16 Std. bereit, 0 Std. unter Bedingungen »,
// « 200 von 200 … 0 Std. noch zu klären », « Mehr Dienst möglich 0 Std. · Kosten nicht gemessen »). Sinon c'est une
// donnée absente maquillée en 0 : défaut (la copie doit dire « nicht gelesen » / « nicht gemessen »).
// Relevé le 19.12 (toutes clés c2 AN) : Lage/Tafel Einsatzbereitschaft + Dokumentdeckung, Kette Nachgewiesen, Krise
// partitions, Vergleich/Choix options sans heure ajoutée — chacun vérifié à la main avec son dénominateur.
export const NULL_MIT_BEZUG = /\bvon \d|\bvon nicht|Nenner|gefordert \d|unter Bedingungen|\d+ Std\. bereit|bereit, \d|noch zu klären|Kosten nicht gemessen|Teilteams|Einheiten von|\d+ Std\. Quelle unbekannt|trägt eine Entscheidung|Bestätigt \d+ Std\./;

export function textPruefen(text, { mitarbeiter = false, fremdeNamen = [], gemessen = [] } = {}) {
  const e = [];
  // un maillon marqué data-gemessen="ja" (Kette der Stunde) porte une valeur MESURÉE : son 0 est une mesure
  let ohneGemessen = text.replace(/\s+/g, " "); for (const g of gemessen) if (g) ohneGemessen = ohneGemessen.split(g).join(" ");
  for (const w of ["undefined", "NaN", "[object"]) if (text.includes(w)) e.push(`« ${w} » à l'écran`);
  for (const m0 of ohneGemessen.matchAll(NULL_EINHEIT)) { if (!NULL_MIT_BEZUG.test(ausschnitt(ohneGemessen, m0.index, 60))) e.push(`« 0 ${m0[2]} » affiché sans dénominateur (donnée non lue ?) : ${ausschnitt(ohneGemessen, m0.index)}`); }
  for (const s of STAEDTE) { const r = new RegExp(`(^|[^\\p{L}])${s}([^\\p{L}]|$)`, "u"); const m = text.match(r); if (m) e.push(`ville « ${s} » : ${ausschnitt(text, m.index)}`); }
  for (const s of MOTIVE) { const r = new RegExp(`(^|[^\\p{L}])${s}([^\\p{L}]|$)`, "iu"); const m = text.match(r); if (m) e.push(`motif « ${s} » : ${ausschnitt(text, m.index)}`); }
  const ml = text.match(LOHN); if (ml) e.push(`montant de paie : ${ausschnitt(text, ml.index)}`);
  for (const zeile of text.split("\n")) {
    const f = zeile.match(FR); if (f) e.push(`français « ${f[0]} » : ${zeile.trim().slice(0, 80)}`);
    const g = zeile.match(EN); if (g) e.push(`anglais « ${g[0]} » : ${zeile.trim().slice(0, 80)}`);
  }
  if (mitarbeiter) for (const n of fremdeNamen) if (text.includes(n)) e.push(`nom d'un autre MA « ${n} » (profil mitarbeiter)`);
  return e;
}
function ausschnitt(t, i, weit = 25) { return t.slice(Math.max(0, i - weit), i + 35 + weit).replace(/\s+/g, " ").trim(); }

// ── 3. Chromium ────────────────────────────────────────────────────────────────────────────────────────────────────
const SCHRIFT = "html,body{margin:0;font-family:var(--jf);background:var(--grund)}#wurzel{padding:1rem;max-width:80rem;margin:0 auto;display:flex;flex-direction:column;gap:1rem}";
let c, skript;
beforeAll(async () => { c = await chromiumOeffnen(); if (c.browser) skript = await buendeln(BUEHNE); }, 240000);
afterAll(async () => { if (c && c.browser) await c.browser.close(); });

async function oeffnen({ breite, dunkel }) {
  const ctx = await c.browser.newContext({ viewport: { width: breite, height: 900 }, hasTouch: breite < 600, isMobile: breite < 600, deviceScaleFactor: 1, timezoneId: "Europe/Berlin" });
  const anfragen = [];
  await ctx.route(/^(https?|wss?):\/\//, (r) => { anfragen.push(r.request().url()); return r.abort(); });
  const page = await ctx.newPage();
  const fehler = [];
  page.on("pageerror", (e) => fehler.push(`pageerror : ${String(e && e.message).slice(0, 160)}`));
  page.on("console", (m) => { if (m.type() === "error") fehler.push(`console.error : ${m.text().slice(0, 160)}`); });
  await page.setContent(`<!doctype html><html lang="de" data-theme="${dunkel ? "dark" : "light"}"><head><meta name="viewport" content="width=device-width,initial-scale=1"><style>${css}\n${SCHRIFT}</style></head><body><div id="wurzel"></div></body></html>`);
  await page.addScriptTag({ content: skript });
  return { page, fehler, anfragen };
}

const BEFUNDE = {};
// ── 4. ROUGES DE L'ESSAI (relevés le 19.12 sur reprise/pose-1218-n-essai @ fb80c7f245, UTC et Europe/Berlin) ───────────
// Ils sont RAPPORTÉS (docs/plan-1217/audit/RECETTE-POSE-N-ESSAI.md), pas cachés : chaque constat a son test qui prouve
// qu'il est encore là (il devient rouge le jour où le défaut est corrigé : retirer alors la ligne). Avec C2_ROUGE=1, le
// filtre est coupé et chaque hôte touché redevient rouge.
export const BEKANNT = [
  // R1 (« (Europe/Berlin) » dans ansicht/zeit) : corrigé par c2-recette-an-1219 @ 8d813bc928 (« (Berliner Zeit) »), vu absent
  // sur la pose n enrichie (c2-essai-n-plus-1219 @ d0fb2150d5, C2-RECETTE-N-PLUS 19.12) : ligne retirée (lot I82).
  // R2 et R3 : vus absents sur l'essai 897a8647e2 (A7, compte 3, 19.12) — défauts corrigés, lignes retirées.
];
const ROUGE = process.env.C2_ROUGE === "1";
const GESEHEN_BEKANNT = new Set();
function bekannt(szene, x) { const b = BEKANNT.find((k) => k.szene === szene && k.muster.test(x)); if (b) GESEHEN_BEKANNT.add(b.id); return !ROUGE && Boolean(b); }
describe("C2-RECETTE-POSE-N · essai pose n · clés c2 + pose m AN ensemble · 7 hôtes V2 × 390/1440 × clair/sombre × 3 profils", () => {
  it("la carte porte toutes les clés c2 (une par fiche docs/schalter/*-1219.md) à « an »", () => {
    expect(C2_SCHLUESSEL.length).toBeGreaterThanOrEqual(30);
    for (const k of C2_SCHLUESSEL) expect(KARTE[k], k).toBe("an");
    for (const k of POSE_M) expect(KARTE[k], k).toBe("an");
    expect(POSE_M.length).toBe(31);
    for (const k of Object.keys(KARTE)) expect(/^(concept|zwilling|fix|perf|planspiel|v2audit):[a-z0-9_]+_12\d\d$/.test(k), k).toBe(true);
    // chaque clé de la pose m a sa fiche dans l'essai
    const fichen = new Set(execSync("git ls-files docs/schalter", { encoding: "utf8" }).split("\n"));
    for (const k of POSE_M) expect(fichen.has(`docs/schalter/${k.replace(":", "-").replace(/_/g, "-")}.md`), k).toBe(true);
  });
  it("l'outil de texte attrape ce qu'il doit attraper", () => {
    const t = (s, o) => textPruefen(s, o).length;
    expect(t("Plan prüfen · 12 Std. · nicht gemessen")).toBe(0);
    expect(t("Wert undefined")).toBe(1); expect(t("NaN Std.")).toBe(1); expect(t("[object Object]")).toBe(1);
    expect(t("Kosten 0 €")).toBe(1); expect(t("Lücke: 0 Std.")).toBe(1); expect(t("10 Std.")).toBe(0);
    expect(t("Einsatzbereitschaft 0 Std. von 16 Std.")).toBe(0); expect(t("16 Std. bereit, 0 Std. unter Bedingungen")).toBe(0);
    expect(t("Wohnort Köln")).toBe(1); expect(t("abwesend (Urlaub)")).toBe(1); expect(t("Stundenlohn 14,50 €")).toBe(1);
    expect(t("Données non lues")).toBeGreaterThan(0); expect(t("not measured")).toBeGreaterThan(0);
    expect(t("Anna Muster", { mitarbeiter: true, fremdeNamen: ["Anna Muster"] })).toBe(1);
    expect(t("Keine Änderung am Lohn: erfüllt (R32, R59 grün)")).toBe(0); expect(t("Bestätigung des Plans")).toBe(0);
    expect(t("Bezugszeit Mo 14.12.2026 18:00 (Europe/Berlin)")).toBe(1);
  });
  for (const [titel, szene, zonen] of HOSTS) for (const drole of PROFILE) {
    it(`${titel} · ${drole} · 390/1440 · clair/sombre`, async (ctx) => {
      if (!c.browser) return ctx.skip(c.grund);
      const befund = []; let mitInhalt = 0; const gesehen = new Set();
      for (const breite of BREITEN) for (const dunkel of [false, true]) {
        const wo = `${breite}-${dunkel ? "dunkel" : "hell"}`;
        const { page, fehler, anfragen } = await oeffnen({ breite, dunkel });
        await page.evaluate(([s, d]) => window.__zeigen(s, d), [szene, drole]);
        await page.waitForTimeout(400);
        // JUMEAU-2 25.12 : l'écran se charge à la demande ; sur une machine chargée, 400 ms ne suffisent pas. La direction attend ses zones, qui restent exigées plus bas.
        if (drole === "chefin") await page.waitForFunction((z) => z.every((x) => document.querySelector(x.startsWith("pilot=") ? `[data-pilot="${x.slice(6)}"]` : `[data-anker="${x}"]`)), zonen, { timeout: 15000 }).catch(() => {});
        const r = await page.evaluate(({ telefon, nurLeitung }) => {
          const w = document.getElementById("wurzel");
          for (const d of w.querySelectorAll("details")) d.open = true;
          const out = { text: w.innerText, breit: [], leitung: [], zonen: [...w.querySelectorAll("[data-anker],[data-pilot]")].map((x) => (x.hasAttribute("data-anker") ? x.getAttribute("data-anker") : `pilot=${x.getAttribute("data-pilot")}`)),
            gemessen: [...w.querySelectorAll('[data-gemessen="ja"]')].map((x) => (x.innerText || "").replace(/\s+/g, " ").trim()) };
          if (telefon) {
            if (document.documentElement.scrollWidth > window.innerWidth + 0.5) out.breit.push(`page ${document.documentElement.scrollWidth} > ${window.innerWidth}`);
            for (const t of w.querySelectorAll("table")) { const b = t.getBoundingClientRect(); if (b.width > 0 && (b.right > window.innerWidth + 0.5 || b.left < -0.5)) out.breit.push(`table ${Math.round(b.width)} (« ${(t.innerText || "").trim().slice(0, 30)} »)`); }
          }
          for (const s of nurLeitung) if (w.querySelector(s)) out.leitung.push(s);
          // un élément marqué « non mesuré / non lu » n'affiche jamais un 0
          out.nullOhne = [...w.querySelectorAll('[data-gemessen="nein"],[data-gelesen="nein"]')].map((x) => (x.innerText || "").replace(/\s+/g, " ").trim())
            .filter((t) => /(^|[^\d,.])0(?:,0+)?\s?(Std\.|€|%|Min\.|Einsätze|Einsatz)?(\s|$)/.test(t)).map((t) => t.slice(0, 80));
          return out;
        }, { telefon: breite < 600, nurLeitung: NUR_LEITUNG });
        // les <details> ouverts : relecture du texte après le rendu
        await page.waitForTimeout(50);
        const text = await page.evaluate(() => document.getElementById("wurzel").innerText);
        if (text.trim()) mitInhalt += 1;
        for (const z of r.zonen) gesehen.add(z);
        const mitarbeiter = drole === "mitarbeiter";
        for (const x of textPruefen(text, { mitarbeiter: mitarbeiter && MA_ERREICHT.has(szene), fremdeNamen: KRISE_NAMEN, gemessen: r.gemessen })) befund.push(`${wo} · ${x}`);
        for (const x of r.breit) befund.push(`${wo} · plus large que l'écran : ${x}`);
        for (const x of r.nullOhne) befund.push(`${wo} · 0 dans un élément « nicht gemessen/gelesen » : ${x}`);
        if (mitarbeiter) for (const x of r.leitung) befund.push(`${wo} · zone de direction montée pour un MA : ${x}`);
        for (const x of fehler) befund.push(`${wo} · ${x}`);
        for (const x of anfragen) befund.push(`${wo} · réseau : ${x}`);
        BEFUNDE[`${szene}/${drole}/${wo}`] = text;
        if (process.env.RECETTE_DUMP) writeFileSync(`${process.env.RECETTE_DUMP}/${szene}-${drole}-${wo}.txt`, text);
        await page.context().close();
      }
      // toutes les zones c2 de l'hôte se montrent ENSEMBLE pour la direction (chefin) ; Pilot ne s'ouvre qu'à la population
      // du pilote (pilotHost.jsx, REGLER_SICHT) : pour einsatzleiter et mitarbeiter il se tait, sans erreur.
      if (drole === "chefin") expect(zonen.filter((z) => !gesehen.has(z)), `${titel} · zones c2 absentes`).toEqual([]);
      if (drole !== "mitarbeiter" && szene !== "pilot") expect(mitInhalt, `${titel} rend quelque chose`).toBeGreaterThan(0);
      if (szene === "terrainMa") expect(mitInhalt, `${titel} rend quelque chose`).toBeGreaterThan(0);
      if (process.env.RECETTE_DUMP) writeFileSync(`${process.env.RECETTE_DUMP}/befund-${szene}-${drole}.json`, JSON.stringify([...new Set(befund)], null, 1));
      expect([...new Set(befund)].filter((x) => !bekannt(szene, x)), `${titel} · ${drole}`).toEqual([]);
    }, 180000);
  }
  for (const k of BEKANNT) {
    it(`constat ${k.id} de l'essai encore présent : ${k.szene} · ${k.wo} · ${k.branche}`, () => {
      if (!c.browser) return;
      expect(GESEHEN_BEKANNT.has(k.id), `${k.id} n'apparaît plus : défaut corrigé, retirer la ligne de BEKANNT`).toBe(true);
    });
  }
});
