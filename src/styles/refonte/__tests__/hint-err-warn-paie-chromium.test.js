// ============================================================
//  M9 (30.11.2026) — `hint err` ET `hint warn` : DEUX CLASSES SANS AUCUNE RÈGLE (ni styles.js ni la refonte). L'erreur ou
//  l'avertissement s'affichait donc comme une note neutre (même défaut que Verbandbuch.jsx:38 avant le train48). Correctif :
//  `hint err` → `hint rot` (l'erreur), `hint warn` → `hint orange` (l'avertissement, comme la couche HINTORANGE), sur la même
//  ligne, avec un commentaire en fin de ligne ; aucune feuille ne change : chaque racine a déjà sa règle. Décision de la
//  coordination (30.11) : le bandeau ③ est une ERREUR (liste inconnue, risque au 15) : `hint warn` → `hint rot`.
//   ① ZuschlagSaetze.jsx:96 (role="alert") — le VRAI composant (rolldown), amené en erreur par un vrai geste (une Art choisie,
//      un Satz vide, « Übernehmen »), dans KonditionenTab (LohnBereich.jsx:2764 .rf-lohn-auto > :2218 .kf-lt.stk marqué
//      data-rf-form par le VRAI useWurzelMarke de :1918/:2340) : attendu l'erreur Lohn (lohn.js:69), posée là par
//      hintFehlerPaie.js (RACINE_PAIE_LOHN, (0,9,0) > controlling.js:52 (0,7,0)).
//   ② ZuschlagRegelZusatz.jsx:85 (role="alert", UezHinweis) — le VRAI composant, amené en erreur par un vrai geste
//      (« umwandeln » sans le droit), dans App.jsx#LohnMonatView (:16663 .rf-lohn-monat > :16912 fieldset.zs-lesend >
//      ZuschlagConfig :16018-:16021 > table.zr-regeln > td.zr-name :16032) : attendu l'erreur Lohn (lohn.js:69).
//   ③ LohnabzuegeTab.jsx:473 (role="alert", « konnte nicht gelesen werden ») — balisage exact (garde ⑤), sous .rf-lohn-auto
//      (LohnBereich.jsx:2799) : attendu l'erreur Lohn (lohn.js:69), même mesure que ①.
//   ④ AbwesenheitenView.jsx:180 (role="status") et UrlaubArbeitHinweis.jsx:28 (role="status") — balisage exact, sous
//      .rf-komm-abw (AbwesenheitenView.jsx:525/:562) et à même .content (App.jsx:5878/:5891) : attendu l'avertissement de la
//      maison (styles.js:5241-5242), que kommunikation.js:87 laisse passer (`div.hint:not(.orange)`).
//  La classe des sites en balisage exact est LUE dans la ligne source : le banc rougit sur la base et verdit sur la pointe.
//  Chromium, feuille entière de la maison (styles.js + refonte), Inter de public/fonts avec son témoin, montage commun,
//  clair et sombre, 390 et 1280 px.
//  ⑤ garde statique : lignes citées, liste exacte des `hint err` / `hint warn` restants dans src (hors tests), règles en jeu.
//  ⑥ GARDE D'INVARIANCE DE LA PAIE : le diff des cinq JSX contre la base ne touche QUE le className et le commentaire ; et
//     ZuschlagSaetze, UezHinweis, UezSchwelle, ZuschlagEinheitWahl rendus sur des cas INVENTÉS donnent, base et pointe, le
//     même balisage (taux, Zuschläge, versions) hors le seul jeton de classe.
//  BANC_BILDER=<dossier> : une capture par contexte. BANC_MESS=<fichier> : les mesures, une ligne par contexte.
//  DONNÉES INVENTÉES.
// ============================================================
import { lot11Zeilen, LOT11 } from "../../../modules/lohn/__tests__/_a5Lot11.js";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { execFileSync } from "node:child_process";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { css, C } from "../../../styles.js";
import { zitateLesen } from "./_zitate.js";
import { chromiumOeffnen, einSkript } from "../../../__tests__/mod-gemeinsam-1111/_chromium.js";

const BASIS = "50274fbde6";   // la veille du lot M9 (30.11) — le rendu ⑥ et hintFehlerPaie.js se jugent toujours contre elle
// 10.12 (rot-d) — LA BASE DE LA GARDE ⑥ SE DÉPLACE. Le lot M9 = c461fec2d7 puis 9bba50fb6c (sa pointe). Depuis, des cinq JSX, seul
// LohnabzuegeTab.jsx a changé, par l'audit Lohn 1208 de M3 (08.12, en production) : 0666081097, c57f6c1e13, b5aedc6454 — dix lignes
// HORS du site M9 (l. 473 intacte : lecture des Abzüge sous auditFix1208An, lesefehler Kraftstoff l. 641 …), et ces commits touchent
// aussi d'autres fichiers de src (ils ont leurs propres bancs ; ce banc ne modifie aucun fichier de paie). La garde juge donc :
//   (a) le lot M9 lui-même, BASIS → M9_SPITZE : une ligne par fichier, className et commentaire seuls, rien d'autre dans src ;
//   (b) la liste EXACTE des commits entre M9_SPITZE et BASIS_NEU sur les cinq JSX (NACH_M9 — un commit de plus rougit ici) ;
//   (c) depuis BASIS_NEU (le dernier d'entre eux) jusqu'à la pointe : la même règle qu'en (a).
const M9_SPITZE = "9bba50fb6c";
const BASIS_NEU = "c7234f4d4a";   // A3-PERSONAL 23.12 : base déplacée après la première vue (LageZuerst) dans AbwesenheitenView, commits nommés (hors du site M9, l. 473 intacte)
const NACH_M9 = ["c7234f4d4a", "a1b9c50236", "7bbb85cc5d", "0bd05a4f61", "315c749549", "745320bef2", "909e594831", "b5aedc6454", "c57f6c1e13", "0666081097"];   // git log --no-merges M9_SPITZE..BASIS_NEU -- <les cinq JSX>, du plus récent au plus ancien
const lies = (rel) => fs.readFileSync(path.join(process.cwd(), rel), "utf8");
const zeile = (rel, n) => (lies(rel).split("\n")[n - 1] || "").trim();
/** 10.12 (rot-d) : la SEULE ligne qui porte `marke` (1-basé) — les citations de LohnBereich.jsx s'ancrent sur une marque, plus sur un
 *  numéro : 1304bed6b9 (gros-1 08.12, stamm:fix_gros1_1208 AUS) y a ajouté 33 lignes, l'audit Lohn 1208 en a changé le contenu. */
const nr = (rel, marke) => {
  const z = lies(rel).split("\n"); const t = z.map((x, i) => (x.includes(marke) ? i : -1)).filter((i) => i >= 0);
  if (t.length !== 1) throw new Error(`${rel} : « ${marke} » ${t.length} fois (attendu : 1) — la marque d'une citation`);
  return t[0] + 1;
};
const BILDER = process.env.BANC_BILDER || "";
const SCHRIFT = "html,body{margin:0;font-family:var(--jf)}";   // comme index.html:43
const SCHRIFT_HOST = "http://banc-schrift.invalid";
const INTER = lies("public/fonts/inter.css").replace(/url\('\/fonts\//g, `url('${SCHRIFT_HOST}/fonts/`);

const APP = "src/legacy/App.jsx";
const LB = "src/modules/lohn/components/LohnBereich.jsx";
const ZS = "src/modules/lohn/components/ZuschlagSaetze.jsx";
const ZRZ = "src/modules/lohn/components/ZuschlagRegelZusatz.jsx";
const LAT = "src/modules/lohn/components/LohnabzuegeTab.jsx";
const ABW = "src/modules/abwesenheit/components/AbwesenheitenView.jsx";
const UAH = "src/modules/abwesenheit/components/UrlaubArbeitHinweis.jsx";
const FLH = "src/modules/stammdaten/FicheLueckenHinweis.jsx";

// La classe d'un site, lue à SA marque (balisage exact : base → `hint warn`, pointe → `hint rot` pour ③, `hint orange` pour ④).
const klasseAus = (rel, n, testid) => {
  const m = lies(rel).match(new RegExp(`<div className="([^"]+)"[^>]*data-testid="${testid}"`));
  if (!m) throw new Error(`${rel}:${n} : div[data-testid=${testid}] introuvable`);
  return m[1];
};
const K_ABZ = klasseAus(LAT, "Vorschuss", "vorschuss-nicht-lesbar");
const K_EFG = klasseAus(ABW, "Einsatzfreigaben", "einsatzfreigaben-nicht-geladen");
const K_UAH = klasseAus(UAH, 28, "urlaub-arbeit-hinweis");

// ---------------------------------------------------------------- la scène
const n = (tag, cls, kids = [], extra = {}) => ({ tag, cls, kids, ...extra });
const kopf = (t) => n("div", "sec-h", [n("span", "sec-n", ["▣"]), n("span", "sec-t", [t])]);
const note = (t) => n("div", "hint", [t], { m: "note" });
const FS = { border: 0, padding: 0, margin: 0, minWidth: 0 };   // ZS_FS (src/modules/lohn/zuschlagSaetze.js:67)
// la taille « 12.5px » de lohn.js:69-70, telle que REFONTE_CSS l'écrit (refonte/index.js:32-36 : × le facteur de l'utilisateur, jamais
// sous le palier --fs-sm ; au téléphone la maison relève ce palier, lib/ui-schrift.js TELEFON_FS) : 12.5 px au bureau, 13 px au pouce.
const GROESSE = "max(calc(var(--fs-5xl,30px) * 12.5 / 30), var(--fs-sm))";
const jetons = (w) => [n("span", "", ["J"], { id: `${w}-gefahr`, style: { background: "var(--st-gefahr-fl)", color: "var(--st-gefahr)", fontSize: GROESSE } }),
  n("span", "", ["J"], { id: `${w}-warn`, style: { background: "var(--st-warn-fl)", color: "var(--st-warn)", fontSize: GROESSE } })];
// ① KonditionenTab : LohnBereich.jsx:2764 (.rf-lohn-auto) > :2804 > :2218 (.kf-lt.stk) > :2219 le VRAI ZuschlagSaetze, puis
// :2336-:2340 (section > .sec-b > .st-form : la marque, le VRAI useWurzelMarke + stFormKette).
const KON = n("div", "rf-lohn-auto", [n("div", "kf-lt stk", [{ zs: true },
  n("section", "sec", [kopf("AUTOMATISCHER LOHN — REGELN"), n("div", "sec-b", [n("div", "st-form", [n("label", "", ["Probe"])], { marke: "form" })])]),
], { anker: "lohn-konfig-auto" }), ...jetons("kon")], { anker: "lohnauto", id: "lohn-konditionen" });
// ② LohnMonatView : App.jsx:16663 (.rf-lohn-monat.rf-lohn-monat-alt) > :16912 (fieldset.zs-lesend, ZS_FS) > ZuschlagConfig
// :16018 (div) > :16019 Sec (App.jsx:882-885 : section.sec > .sec-h, .sec-sub, .sec-b) > :16021 (.tbl-wrap.ts-karten.zr-wrap >
// table.tbl.tbl-karten.zr-regeln) > tbody > tr > :16032 td.zr-name > input + le VRAI UezHinweis.
const MON = n("div", "rf-lohn-monat rf-lohn-monat-alt", [
  n("fieldset", "zs-lesend", [n("div", "", [n("section", "sec", [kopf("ZUSCHLAG-REGELN (PROBE)"), n("div", "sec-sub", ["Probe."]), n("div", "sec-b", [
    n("div", "tbl-wrap ts-karten zr-wrap", [n("table", "tbl tbl-karten zr-regeln", [n("tbody", "", [n("tr", "", [
      n("td", "zr-name", [n("input", "inp cell w-monat"), { uez: true }], { lbl: "Name" })])])])])])])])], { style: FS }),
  ...jetons("mon")], { anker: "lohnmonat", id: "lohn-monat" });
// ③ LohnabzuegeTab (fragment, LohnBereich.jsx:2799) : .rf-lohn-auto > :459 section.sec > :471 .sec-b > :472 note + :473 le bandeau.
const ABZ = n("div", "rf-lohn-auto", [
  n("section", "sec", [kopf("VORSCHÜSSE — ÜBERSICHT & ABZUG AM 15. (?)"), n("div", "sec-b", [note("Jeder gewährte Vorschuss (Probe)."),
    n("div", K_ABZ, ["Vorschuss-Anträge konnten nicht gelesen werden (Probe). ", n("button", "linkbtn", ["Neu laden"], { type: "button" })], { role: "alert", testid: "vorschuss-nicht-lesbar" })])]),
  ...jetons("abz")], { anker: "lohnauto", id: "lohn-abzuege" });
// ④ Abwesenheiten : App.jsx:5847 (.seg) puis AbwesenheitenView.jsx:525 (racine) > :526-:535 (section > .sec-b > note :536),
// :562 UrlaubArbeitHinweis (UrlaubArbeitHinweis.jsx:28) et EinsatzFreigaben (AbwesenheitenView.jsx:180), enfants directs de la racine.
const uah = (id) => n("div", K_UAH, [n("b", "", ["⚠ Urlaub an Arbeitstagen — die Arbeit geht vor (1)"]), n("div", "", ["Probe."]),
  n("ul", "", [n("li", "", ["Probe · 01.01.27 — gearbeitet"])], { style: { margin: "0.3em 0 0", paddingLeft: "1.2em" } })], { role: "status", testid: "urlaub-arbeit-hinweis", id });
const SEG = n("div", "seg no-print rf-komm-volet", [n("button", "on", ["Übersicht"]), n("button", "", ["Zeiterfassung"])], { anker: "abw-volet", style: { marginBottom: 10 } });
const ABWB = n("div", "kf-lt stk rf-komm rf-komm-abw", [
  n("section", "sec", [kopf("ABWESENHEITEN — WER FEHLT WANN"), n("div", "sec-b", [note("Genehmigte Urlaube (Probe).")])]),
  uah("uah-abw"),
  n("div", K_EFG, ["⚠ Einsatz-Freigaben nicht geladen (Probe). ", n("button", "btn-ghost sm", ["Erneut laden"], { type: "button" })], { role: "status", testid: "einsatzfreigaben-nicht-geladen" }),
], { anker: "abwesenheiten", id: "abw" });
// ④ App.jsx:5878 (lohnmonat) / :5891 (lohnauto) : UrlaubArbeitHinweis à même .content (App.jsx:5620), avant la racine Lohn.
const UAH_CONTENT = uah("uah-content");
const ZEUGEN = n("div", "hors", [n("div", "hint rot", ["Zeuge"], { id: "ref-rot" }), n("div", "hint orange", ["Zeuge"], { id: "ref-orange" }), n("div", "hint", ["Zeuge"], { id: "ref-note" })]);
const SZENE = [ZEUGEN, KON, MON, ABZ, SEG, ABWB, UAH_CONTENT];

const BUEHNE = `
import { createElement as h } from "react";
import { createRoot } from "react-dom/client";
import ZuschlagSaetze from "src/modules/lohn/components/ZuschlagSaetze.jsx";
import { UezHinweis } from "src/modules/lohn/components/ZuschlagRegelZusatz.jsx";
import { abschlussRepository } from "src/modules/abschluss/repository.js";
import { ZUSCHLAG_DEF } from "src/lib/lohn.js";
import { useWurzelMarke, stFormKette } from "src/modules/gemeinsam/wurzelMarke.js";
// les mois clos lus : aucun (le banc ne lit aucun magasin)
abschlussRepository.list = async () => ({});
function Form(p) { const m = useWurzelMarke("data-rf-form", stFormKette); return h("div", { ...p, ref: m }); }
const kopie = (x) => JSON.parse(JSON.stringify(x));
// DONNÉES INVENTÉES : les règles par défaut + une règle ÜZ posée en Wochentag Mo–So (le cas que UezHinweis marque)
const UEZ = { id: "z-uez-probe", name: "ÜZ", proz: 25, typ: "tag", von: "", bis: "", tage: [0, 1, 2, 3, 4, 5, 6], aktiv: true, lohnart: 8104 };
const SD = { zuschlaege: { ...kopie(ZUSCHLAG_DEF), regeln: [...kopie(ZUSCHLAG_DEF).regeln, UEZ] } };
const verweigert = async () => { throw new Error("Probe: Schreiben verweigert"); };
const bauen = (x, k) => {
  if (typeof x === "string") return x;
  if (x.zs) return h(ZuschlagSaetze, { key: k, sd: SD, setStammdaten: verweigert, drole: "lohn", geschlossen: [] });
  if (x.uez) return h(UezHinweis, { key: k, sd: SD, regeln: SD.zuschlaege.regeln, i: SD.zuschlaege.regeln.length - 1, drole: "probe-ohne-recht", setStammdaten: verweigert });
  const props = { key: k, className: x.cls || undefined, id: x.id, style: x.style, type: x.type, role: x.role, "data-m": x.m, "data-anker": x.anker, "data-testid": x.testid, "data-lbl": x.lbl };
  if (x.tag === "input") return h("input", { ...props, defaultValue: "ÜZ" });
  const kids = (x.kids || []).map(bauen);
  if (x.marke === "form") return h(Form, props, ...kids);
  return h(x.tag, props, ...kids);
};
window.__zeigen = (baeume) => { createRoot(document.querySelector(".content")).render(baeume.map(bauen)); };
`;

async function buendeln(q) {
  const { rolldown } = await import("rolldown");
  const dir = fs.mkdtempSync(path.join(process.cwd(), ".banc-hint-err-warn-"));   // dans le dépôt : react se résout par node_modules
  const eingang = path.join(dir, "eingang.jsx");
  fs.writeFileSync(eingang, q.replace(/from "src\//g, `from "${process.cwd().split("\\").join("/")}/src/`));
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

const KONTEXTE = [
  { name: "pouce", breite: 390, hoehe: 844, pouce: true },
  { name: "bureau", breite: 1280, hoehe: 1000, pouce: false },
  { name: "pouce-sombre", breite: 390, hoehe: 844, pouce: true, dunkel: true },
  { name: "bureau-sombre", breite: 1280, hoehe: 1000, pouce: false, dunkel: true },
];
let c, skript;
beforeAll(async () => { c = await chromiumOeffnen(); if (c.browser) skript = await buendeln(BUEHNE); }, 120000);
afterAll(async () => { if (c && c.browser) await c.browser.close(); });
const rgb = (hex) => { const h = hex.replace("#", ""); return `rgb(${[0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)).join(", ")})`; };

// Les sites mesurés : où les trouver, et l'aspect attendu.
const SITES = [
  { name: "ZuschlagSaetze.jsx:96", sel: '#lohn-konditionen [data-testid="zs-fehler"]', ziel: "lohn-rot", jeton: "kon",
    pfad: /^div\.app-bg > div\.shell > main\.main > div\.content > div\.rf-lohn-auto > div\.kf-lt\.stk > section\.sec > div\.sec-b > div\.hint\.(rot|err)$/ },
  { name: "ZuschlagRegelZusatz.jsx:85", sel: '#lohn-monat [data-testid="uez-falsch"] > [role="alert"]', ziel: "lohn-rot", jeton: "mon",
    pfad: /^div\.app-bg > div\.shell > main\.main > div\.content > div\.rf-lohn-monat\.rf-lohn-monat-alt > fieldset\.zs-lesend > div > section\.sec > div\.sec-b > div\.tbl-wrap\.ts-karten\.zr-wrap > table\.tbl\.tbl-karten\.zr-regeln > tbody > tr > td\.zr-name > div\.fns\.zr-uez > div\.hint\.(rot|err)$/ },
  { name: "LohnabzuegeTab.jsx:473", sel: '#lohn-abzuege [data-testid="vorschuss-nicht-lesbar"]', ziel: "lohn-rot", jeton: "abz", note: "#lohn-abzuege [data-m=note]",
    pfad: /^div\.app-bg > div\.shell > main\.main > div\.content > div\.rf-lohn-auto > section\.sec > div\.sec-b > div\.hint\.(rot|warn)$/ },
  { name: "AbwesenheitenView.jsx:180", sel: '#abw > [data-testid="einsatzfreigaben-nicht-geladen"]', ziel: "maison-orange",
    pfad: /^div\.app-bg > div\.shell > main\.main > div\.content > div\.kf-lt\.stk\.rf-komm\.rf-komm-abw > div\.hint\.(orange|warn)$/ },
  { name: "UrlaubArbeitHinweis.jsx:28 (AbwesenheitenView.jsx:562)", sel: "#uah-abw", ziel: "maison-orange",
    pfad: /^div\.app-bg > div\.shell > main\.main > div\.content > div\.kf-lt\.stk\.rf-komm\.rf-komm-abw > div\.hint\.(orange|warn)\.no-print$/ },
  { name: "UrlaubArbeitHinweis.jsx:28 (App.jsx:5878/:5891)", sel: "#uah-content", ziel: "maison-orange",
    pfad: /^div\.app-bg > div\.shell > main\.main > div\.content > div\.hint\.(orange|warn)\.no-print$/ },
];
// la note voisine, par cible (ou par site, `note`) : plus aucun site ne vise l'avertissement Lohn (③ est passé à l'erreur, 30.11).
const NOTEN = { "lohn-rot": null, "maison-orange": "#abw [data-m=note]", ...Object.fromEntries(SITES.filter((s) => s.note).map((s) => [s.name, s.note])) };

async function messen(k) {
  const ctx = await c.browser.newContext({ viewport: { width: k.breite, height: k.hoehe }, hasTouch: k.pouce, isMobile: k.pouce });
  await ctx.route(/^https?:\/\//, (x) => x.abort());
  await ctx.route((u) => u.href.startsWith(SCHRIFT_HOST + "/fonts/"), (x) => x.fulfill({ contentType: "font/woff2",
    body: fs.readFileSync(path.join(process.cwd(), "public/fonts", path.basename(new URL(x.request().url()).pathname))) }));
  const page = await ctx.newPage();
  const fehler = [];
  page.on("pageerror", (e) => fehler.push(String(e && e.message)));
  await page.setContent(`<!doctype html><html data-theme="${k.dunkel ? "dark" : "light"}"><head><meta name="viewport" content="width=device-width,initial-scale=1"><style>${INTER}\n${css}\n${SCHRIFT}</style></head>`
    + `<body><div class="app-bg"><div class="shell"><aside class="side no-print"></aside><main class="main"><div class="content"></div></main></div></div></body></html>`);
  await page.evaluate(async () => { await document.fonts.load("600 16px Inter"); await document.fonts.load("400 16px Inter"); await document.fonts.ready; });
  await page.addScriptTag({ content: skript });
  await page.evaluate((b) => window.__zeigen(b), SZENE);
  // ① le vrai geste : une Art choisie, le Satz laissé vide, « Übernehmen »
  await page.locator('#lohn-konditionen [data-testid="zs-art"]').click();
  await page.locator('[role="listbox"] [role="option"]').nth(1).click();
  await page.locator('#lohn-konditionen [data-testid="zs-uebernehmen"]').click();
  await page.locator('#lohn-konditionen [data-testid="zs-fehler"]').waitFor();
  // ② le vrai geste : « In ÜZ nach 8 h umwandeln » puis « Ab diesem Datum umwandeln », sans le droit
  await page.locator('#lohn-monat [data-testid="uez-umwandeln"]').click();
  await page.locator('#lohn-monat [data-testid="uez-umwandeln-ok"]:not([disabled])').click();
  await page.locator('#lohn-monat [data-testid="uez-falsch"] > [role="alert"]').waitFor();
  const m = await page.evaluate(({ sites, noten }) => {
    const lesen = (x) => { const cs = getComputedStyle(x);
      return { farbe: cs.color, fond: cs.backgroundColor, gras: cs.fontWeight, radius: cs.borderTopLeftRadius, groesse: cs.fontSize, familie: cs.fontFamily, klasse: x.className, rolle: x.getAttribute("role"), text: x.textContent,
        rand: ["Top", "Right", "Bottom", "Left"].map((s) => `${cs[`border${s}Width`]} ${cs[`border${s}Style`]}${cs[`border${s}Style`] === "none" ? "" : " " + cs[`border${s}Color`]}`) }; };
    const pfad = (el) => { const p = []; for (let x = el; x && x !== document.body; x = x.parentElement) p.unshift(x.tagName.toLowerCase() + (x.className ? "." + String(x.className).trim().split(/\s+/).join(".") : "")); return p.join(" > "); };
    const probe = (fam) => { const sp = document.createElement("span"); sp.textContent = "Keine gültige Zahl"; sp.style.cssText = `font:600 16px ${fam};position:absolute;white-space:nowrap`; document.body.append(sp); const w = sp.getBoundingClientRect().width; sp.remove(); return w; };
    const q = (s) => document.querySelector(s);
    return {
      inter: { geladen: [...document.fonts].some((f) => f.family.replace(/['"]/g, "") === "Inter" && f.status === "loaded"), check: document.fonts.check("600 16px Inter"),
        breiteInter: probe("Inter, monospace"), breiteRepli: probe("monospace") },
      ref: { rot: lesen(q("#ref-rot")), orange: lesen(q("#ref-orange")), note: lesen(q("#ref-note")) },
      jeton: Object.fromEntries(["kon", "mon", "abz"].map((w) => [w, { gefahr: lesen(q(`#${w}-gefahr`)), warn: lesen(q(`#${w}-warn`)) }])),
      marke: document.querySelectorAll("#lohn-konditionen > .kf-lt.stk[data-rf-form]").length,
      sites: Object.fromEntries(sites.map((s) => { const el = q(s.sel); return [s.name, el ? { ...lesen(el), pfad: pfad(el) } : null]; })),
      noten: Object.fromEntries(Object.entries(noten).filter(([, s]) => s).map(([z, s]) => [z, lesen(q(s))])),
    };
  }, { sites: SITES.map((s) => ({ name: s.name, sel: s.sel })), noten: NOTEN });
  if (process.env.BANC_MESS) fs.appendFileSync(process.env.BANC_MESS, `${k.name} ${k.breite} ${JSON.stringify({ ref: m.ref, jeton: m.jeton, sites: m.sites })}\n`);
  if (BILDER) { fs.mkdirSync(BILDER, { recursive: true }); await page.locator(".content").screenshot({ path: path.join(BILDER, `hint-err-warn-paie-${k.name}-${k.breite}.png`) }); }
  await ctx.close();
  return { ...m, fehler };
}
const MESSUNGEN = new Map();
const gemessen = (k) => { if (!MESSUNGEN.has(k.name)) MESSUNGEN.set(k.name, messen(k)); return MESSUNGEN.get(k.name); };
const KEIN_RAND = ["0px none", "0px none", "0px none", "0px none"];

describe("①②③④ l'erreur en rouge, l'avertissement en orange, sous la racine réelle de chaque site", () => {
  for (const k of KONTEXTE) {
    it(`témoins ${k.name} ${k.breite} : Inter appliquée ; l'erreur et l'avertissement de la maison ; la marque de KonditionenTab`, async (ctx) => {
      if (!c.browser) return ctx.skip(c.grund);
      const m = await gemessen(k);
      expect(m.fehler).toEqual([]);
      expect(m.inter.geladen && m.inter.check, "Inter chargée depuis public/fonts").toBe(true);
      expect(m.ref.rot.familie, "les bandeaux héritent de var(--jf)").toMatch(/^"?'?Inter/);
      expect(Math.abs(m.inter.breiteInter - m.inter.breiteRepli), "Inter rendue (largeur différente du repli)").toBeGreaterThan(5);
      expect(m.ref.rot.farbe).toBe(k.dunkel ? rgb("#E39A96") : rgb(C.red));
      expect(m.ref.rot.fond).toBe(k.dunkel ? rgb("#2E1616") : rgb(C.redSoft));
      expect(m.ref.orange.farbe, "styles.js:5241-5242 : couleur").toBe(k.dunkel ? rgb("#D9A05B") : rgb(C.amber));
      expect(m.ref.orange.fond, "styles.js:5241-5242 : fond").toBe(k.dunkel ? rgb("#2E2213") : rgb(C.amberSoft));
      expect(m.ref.orange.rand[3], "styles.js:5241 : la barre gauche").toMatch(/^3px solid /);
      expect(m.ref.orange.fond).not.toBe(m.ref.note.fond);
      expect(m.marke, "la marque data-rf-form posée par le vrai useWurzelMarke sur la racine de KonditionenTab").toBe(1);
    }, 90000);
    for (const s of SITES) {
      it(`${s.name} ${k.name} ${k.breite} : ${s.ziel === "lohn-rot" ? "l'erreur Lohn (lohn.js:69)" : s.ziel === "lohn-orange" ? "l'avertissement Lohn (lohn.js:70)" : "l'avertissement de la maison (styles.js:5241-5242)"}`, async (ctx) => {
        if (!c.browser) return ctx.skip(c.grund);
        const m = await gemessen(k);
        const x = m.sites[s.name];
        expect(x, `${s.name} rendu`).toBeTruthy();
        expect(x.pfad, "le montage commun et la chaîne de la racine").toMatch(s.pfad);
        expect(x.text.trim().length).toBeGreaterThan(0);
        const w = `${s.name} (${k.name} ${k.breite}) [classe « ${x.klasse} »]`;
        if (s.ziel === "maison-orange") {
          for (const p of ["farbe", "fond", "rand", "gras"]) expect(x[p], `${w} : ${p} = .hint.orange témoin`).toEqual(m.ref.orange[p]);
        } else {
          const j = m.jeton[s.jeton][s.ziel === "lohn-rot" ? "gefahr" : "warn"];
          expect(x.farbe, `${w} : couleur ${s.ziel === "lohn-rot" ? "var(--st-gefahr)" : "var(--st-warn)"}`).toBe(j.farbe);
          expect(x.fond, `${w} : fond ${s.ziel === "lohn-rot" ? "var(--st-gefahr-fl)" : "var(--st-warn-fl)"}`).toBe(j.fond);
          expect(x.rand, `${w} : sans cadre (border:0)`).toEqual(KEIN_RAND);
          expect(x.radius, `${w} : rayon`).toBe("12px");
          expect(x.gras, `${w} : graisse`).toBe("600");
          expect(x.groesse, `${w} : taille (12.5px de la planche, plancher --fs-sm)`).toBe(j.groesse);
          expect(x.groesse).toBe(k.pouce ? "13px" : "12.5px");
        }
        const nk = s.note ? s.name : s.ziel;
        const nt = NOTEN[nk] && m.noten[nk];
        if (nt) { expect(x.fond, `${w} : pas le fond de la note voisine`).not.toBe(nt.fond); expect(x.farbe, `${w} : pas la couleur de la note voisine`).not.toBe(nt.farbe); }
      }, 90000);
    }
  }
});

// ---------------------------------------------------------------- ⑤ la garde statique
const QUELLEN = (d, out = []) => { for (const e of fs.readdirSync(path.join(process.cwd(), d), { withFileTypes: true })) { const p = `${d}/${e.name}`;
  if (e.isDirectory()) { if (!/^(__tests__|__vorschau__|node_modules)$/.test(e.name)) QUELLEN(p, out); } else if (/\.(jsx?|mjs)$/.test(e.name) && !/\.test\./.test(e.name)) out.push(p); } return out; };

// Jede zitierte Zeile mit ihrer Nummer vom Tag der Setzung ; heute gefunden wird sie am Text (_zitate.js).
const ZITATE = [
  [ZS, 59, '<section className="sec" data-testid="zuschlag-saetze">'],
  [ZS, 62, '<div className="sec-b">'],
  [ZRZ, 78, '<div className="fns zr-uez" data-testid="uez-falsch">'],
  [APP, 882, 'function Sec({n,t,sub,children,actions,anker,ordnung,sprung,rf}){return(<section className={"sec"+(rf?" "+rf:"")}'],
  [APP, 883, '<div className="sec-h"><span className="sec-n">{secIkone(n)}</span><span className="sec-t">{ttSatz('],
  [APP, 885, '{sub&&<div className="sec-sub">{ttSatz(sub)}</div>}<div className="sec-b">{children}</div></section>);}'],
  [APP, 16018, "return(<div>"],
  [APP, 16019, '<Sec n="%" t="ZUSCHLAG-REGELN'],
  [APP, 16021, '<div className="tbl-wrap ts-karten zr-wrap"><table className="tbl tbl-karten zr-regeln">'],
  [APP, 16032, '<td className="zr-name" data-lbl={tt("Name")}><input className="inp cell w-monat"'],
  [APP, 16032, "<UezHinweis sd={sd} regeln={Z.regeln} i={i} drole={drole}"],
  [APP, 16663, 'return(<div className="rf-lohn-monat rf-lohn-monat-alt" data-anker="lohnmonat">'],
  [APP, 16912, '{seg==="regeln"&&<fieldset className="zs-lesend" disabled={!darfZuschlaegeBearbeiten(drole)} style={ZS_FS}>'],
  [APP, 16912, "<ZuschlagConfig sd={sd} setStammdaten={setStammdaten} drole={drole} toast={toast}/></fieldset>}"],
  [APP, 5620, '<div className="content">'],
  [APP, 5847, '<div className="seg no-print rf-komm-volet" data-anker="abw-volet" role="tablist"'],
  [APP, 5856, '{abwVolet==="uebersicht"&&<AbwesenheitenView '],
  [APP, 5878, '{view==="lohnmonat"&&<><LohnBetragHinweis drole={drole}/><UrlaubArbeitHinweis antraege={props.antraege} data={data}/>'],
  [APP, 5891, '{view==="lohnauto"&&<><LohnBetragHinweis drole={drole} schirm="lohnauto"/><UrlaubArbeitHinweis antraege={props.antraege} data={data}/>'],
  [LAT, 457, "<>"],
  [LAT, 459, '<section className="sec">'],
  [LAT, 471, '<div className="sec-b">'],
  [LAT, 472, '<div className="hint">'],
  [ABW, 528, '<div className="kf-lt stk rf-komm rf-komm-abw" data-anker="abwesenheiten">{suchKopf}'],
  [ABW, 529, '<section className="sec">'],
  [ABW, 538, '<div className="sec-b">'],
  [ABW, 539, '<div className="hint">'],
  [ABW, 565, "<UrlaubArbeitHinweis antraege={antraege} data={data} /><EinsatzFreigaben "],
  ["src/modules/lohn/zuschlagSaetze.js", 67, "export const ZS_FS = Object.freeze({ border: 0, padding: 0, margin: 0, minWidth: 0 });"],
  [ZS, 96, 'data-testid="zs-fehler"'],
  [ZRZ, 85, '{fehler && <div className="hint rot" role="alert">{tt(fehler)}</div>}'],
  [LAT, 473, 'data-testid="vorschuss-nicht-lesbar"'],
  [ABW, 180, 'data-testid="einsatzfreigaben-nicht-geladen"'],
  [UAH, 28, 'data-testid="urlaub-arbeit-hinweis"'],
  [FLH, 17, '<details className="hint warn fiche-luecken"'],
];
const hier = zitateLesen(ZITATE, lies);
describe("⑤ garde statique", () => {
  it("il ne reste, dans src hors tests, qu'un seul `hint err` / `hint warn` : FicheLueckenHinweis.jsx:17 (une alerte de fiche, pas une erreur)", () => {
    const treffer = QUELLEN("src").flatMap((d) => lies(d).split("\n").map((l, i) => (/\bhint (err|warn)\b/.test(l.replace(/\/\/.*$|\{\/\*.*?\*\/\}|\/\*.*?\*\//g, "")) ? `${d}:${i + 1}` : null)).filter(Boolean));
    expect(treffer).toEqual([`${FLH}:${hier(FLH, 17)}`]);
    expect(zeile(FLH, hier(FLH, 17))).toMatch(/^<details className="hint warn fiche-luecken"/);
    expect(zeile(FLH, hier(FLH, 17)), "pas de role=alert : un avertissement, non corrigé ici (exception du brief)").not.toMatch(/role="alert"/);
  });

  it("les cinq lignes corrigées : la classe, et le commentaire M9 en fin de ligne", () => {
    const L = (rel, z, re) => expect(zeile(rel, z), `${rel}:${z}`).toMatch(re);
    const ROT = "\\{/\\* M9 \\(30\\.11\\) : hint rot, l'erreur de la maison \\(hier : hint err, sans règle\\) \\*/\\}$";
    const OR = "M9 \\(30\\.11\\) : hint orange, l'avertissement de la maison, comme la couche HINTORANGE \\(hier : hint warn, sans règle\\)( \\*/\\})?$";
    L(ZS, hier(ZS, 96), new RegExp(`^\\{fehler\\.length > 0 && <div className="hint rot" role="alert" data-testid="zs-fehler">.*</div>\\}${ROT}`));
    L(ZRZ, hier(ZRZ, 85), new RegExp(`^\\{fehler && <div className="hint rot" role="alert">\\{tt\\(fehler\\)\\}</div>\\}${ROT}`));
    L(LAT, hier(LAT, 473), new RegExp(`^\\{vq\\.isError && <div className="hint rot" role="alert" data-testid="vorschuss-nicht-lesbar">.*\\{/\\* M9 \\(30\\.11\\) : hint rot, l'erreur de la maison \\(hier : hint warn, sans règle\\) \\*/\\}$`));
    L(ABW, hier(ABW, 180), new RegExp(`^if \\(q\\.isError\\) return <div className="hint orange" role="status" data-testid="einsatzfreigaben-nicht-geladen">.*return null;   // ${OR}`));
    L(UAH, hier(UAH, 28), new RegExp(`^<div className="hint orange no-print" data-testid="urlaub-arbeit-hinweis" role="status">\\{/\\* ${OR}`));
  });

  it("les lignes citées portent toujours le balisage reproduit dans la scène", () => {
    const L = (rel, z, s) => expect(zeile(rel, z), `${rel}:${z}`).toContain(s);
    for (const [rel, n, t] of ZITATE) L(rel, hier(rel, n), t);
    // 10.12 (rot-d) : LohnBereich.jsx ancré sur ses marques (pose : 1918, 2218-2219, 2336-2340, 2764, 2799, 2804) ; les balises
    // génériques à leur écart de la pose (section -4, .sec-b -1 du .st-form marqué ; ZuschlagSaetze +1 de la racine).
    const kt = nr(LB, "function KonditionenTab("), auto = nr(LB, '<div className="kf-lt stk" data-anker="lohn-konfig-auto">'), form = nr(LB, '<div className="st-form" ref={formMarke}>');
    L(LB, kt, 'function KonditionenTab({ sd, setStammdaten, kf, toast, drole = null, goto = null }) { const formMarke = useWurzelMarke("data-rf-form", stFormKette);');
    L(LB, auto, '<div className="kf-lt stk" data-anker="lohn-konfig-auto">'); L(LB, auto + 1, "<ZuschlagSaetze sd={sd} setStammdaten={setStammdaten} drole={drole}");
    L(LB, form - 4, '<section className="sec">'); L(LB, form - 1, '<div className="sec-b">'); L(LB, form, '<div className="st-form" ref={formMarke}>');
    expect(kt < auto && auto < form, "KonditionenTab > racine lohn-konfig-auto > .st-form marqué, dans cet ordre").toBe(true);
    const wurzel = nr(LB, '<div className="rf-lohn-auto" data-anker="lohnauto">');
    L(LB, wurzel, '<div className="rf-lohn-auto" data-anker="lohnauto">'); L(LB, nr(LB, '{seg === "konditionen" && <KonditionenTab '), '{seg === "konditionen" && <KonditionenTab ');
    L(LB, nr(LB, '{seg === "abzuege" && <LohnabzuegeTab '), '{seg === "abzuege" && <LohnabzuegeTab ');
    expect(nr(LB, '{seg === "abzuege" && <LohnabzuegeTab ') > wurzel && nr(LB, '{seg === "konditionen" && <KonditionenTab ') > wurzel, "les deux onglets sous la racine .rf-lohn-auto").toBe(true);
   // le titre lui-même : t, ou titelOhneNull(t) depuis le 23.12.

  });

  it("les règles en jeu : lohn.js:69-70, hintFehlerPaie.js (RACINE_PAIE_LOHN), styles.js:5241-5242, kommunikation.js:87 ; aucune règle pour .hint.err ni .hint.warn", async () => {
    expect(zeile("src/styles/refonte/lohn.js", 69)).toBe('${k(".hint.rot")}{background:var(--st-gefahr-fl);color:var(--st-gefahr);border:0;border-radius:12px;font-size:12.5px;font-weight:600}');
    expect(zeile("src/styles/refonte/lohn.js", 70)).toBe('${k(".hint.orange")}{background:var(--st-warn-fl);color:var(--st-warn);border:0;border-radius:12px;font-size:12.5px;font-weight:600}');
    const { RACINE_PAIE_LOHN, REFONTE_HINT_FEHLER_PAIE_CSS: F } = await import("../hintFehlerPaie.js");
    expect(RACINE_PAIE_LOHN).toBe(".rf-lohn-auto .kf-lt.stk.stk.stk.stk[data-rf-form]");
    expect(F).toContain(`${RACINE_PAIE_LOHN} .hint.rot,[data-theme=dark] ${RACINE_PAIE_LOHN} .hint.rot{background:var(--st-gefahr-fl);color:var(--st-gefahr);border:0;border-radius:12px;font-size:12.5px;font-weight:600}`);
    expect(zeile("src/styles.js", 5241)).toBe(".hint.orange{background:${C.amberSoft};color:${C.amber};border-left:3px solid ${C.amber}}");
    expect(zeile("src/styles.js", 5242)).toBe("[data-theme=dark] .hint.orange{background:#2E2213;color:#D9A05B}");
    expect(zeile("src/styles/refonte/kommunikation.js", 87)).toContain('${k("div.hint:not(.orange)")}');
    expect(css, "aucune règle .hint.err / .hint.warn dans la feuille entière").not.toMatch(/\.hint\.(err|warn)\b|\.(err|warn)\.hint\b/);
    expect(hintFehlerPaieUnveraendert(), "hintFehlerPaie.js n'a pas changé : chaque racine avait déjà sa règle").toBe(true);
  });
});
function git(...a) { try { return execFileSync("git", a, { cwd: process.cwd(), encoding: "utf8", stdio: ["ignore", "pipe", "ignore"], maxBuffer: 64 * 1024 * 1024 }); } catch { return null; } }
function hintFehlerPaieUnveraendert() { const b = git("show", `${BASIS}:src/styles/refonte/hintFehlerPaie.js`); return b == null || b === lies("src/styles/refonte/hintFehlerPaie.js"); }

// ---------------------------------------------------------------- ⑥ la garde d'invariance de la paie
const JSX = [ZS, ZRZ, LAT, ABW, UAH];
const basisDa = [BASIS, M9_SPITZE, BASIS_NEU].every((c) => git("cat-file", "-e", `${c}^{commit}`) != null);
// A5 lot 11 (23.12) : dans ZuschlagSaetze.jsx, SEULE la typographie d'un texte change (« 2026 ; davor » → « 2026; davor »).
// Le commit est nommé ici (comme NACH_M9) ; la ligne, elle, reste comparée mot pour mot à la base, au blanc devant « ; » et « : » près.
// Il n'est accepté que si ses lignes sont, mot pour mot, celles de lohn/__tests__/fixtures/a5-lot11-1223.diff.txt ; a5-lot11-paie-unveraendert-1223 prouve qu'aucun montant ne bouge.
const A5_LOT11 = lot11Zeilen(git) ? LOT11 : "aucun";
// 23.12.2026, soir : cinq commits changent des mots d'AbwesenheitenView.jsx (« nicht gelesen » au lieu d'un faux 0, le Resturlaub avec son année) et relisent la
// Vertretung après une décision. Ils sont NOMMÉS ; un ⑥ de plus prouve qu'aucun n'écrit un fichier de calcul de la paie. Leurs mots sont une LISTE FERMÉE
// [aujourd'hui, base], chacun trouvé au plus le nombre de fois dit ; retirés, l'écran est celui de BASIS_NEU. Tout autre écart reste rouge.
// (782ae638f47 et 976d306c5db ne sont que dans la version d'après : leurs paires ne retirent rien ici.)
const SICHT_1223 = ["22b513686c1", "eb1ef0a47ab", "d152033adde", "782ae638f47", "976d306c5db", "0fa44742fe1", "52c0a98857", "e12feab09b", "3e0f3ac431", "d0d7003e93c", "a9f1d0e2a8"];   // MA-3 24.12 : 52c0a98857 (782ae638f47 posé sur h98), e12feab09b (ses imports) · MA-TELEFON 24.12 : le dernier, l'ouverture depuis le Prüfassistent
const benannt = (c) => c.startsWith(A5_LOT11) || [...SICHT_1223, WENN_1224, ...PAIE_1224].some((x) => c.startsWith(x));
const ABW_PAARE = [
  // b349d31dd13 (25.12) : « zurücknehmen » nennt, wer im Plan bleibt ; ein Satz mehr in der Frage
  [/ import \{ satzFreigabeZurueck \} from "\.\.\/\.\.\/zwillingFolgen\/bleibtImPlan1225\.js";/g, "", 1],
  [/toast, schreibRechte = null, weeks = null \}\)/g, "toast, schreibRechte = null })", 1],
  [/details: \[satzFreigabeZurueck\(f, weeks\)\]\.filter\(Boolean\)\.map\(\(x\) => `\$\{x\}\\n\\n`\)\.join\(""\) \+ tt\(/g, "details: tt(", 1],
  [/<EinsatzFreigaben weeks=\{\(data && data\.weeks\) \|\| null\} /g, "<EinsatzFreigaben ", 1],
  // ZWILLING-SMART-2 25.12 (d0d7003e93c) : « Freigeben und <Name> einsetzen » neben der Entscheidung ; Anzeige und Wochenplan, keine Lohn-Datei
  [/ import \{ FolgenFreigabeTor \} from "\.\.\/\.\.\/zwillingFolgen\/FolgenTor\.jsx";/g, "", 1],
  [/ setBusy\(null\); return true; {3}\/\/ « Freigeben und … einsetzen »[^\n]*/g, "", 1],
  [/<FolgenFreigabeTor f=\{f\} toast=\{toast\} freigeben=[^\n]*? \/>(?=<div className="fakt">)/g, "", 1],
  [/\{darfEntscheiden && <FolgenFreigabeTor f=\{f\} toast=\{toast\} entscheidungZurueck=[^\n]*? \/>\}/g, "", 1],
  // 25.12, retouche : une solution à l'écran → son bouton d'abord, « Nur freigeben » en blanc ; un seul « Rückgängig ». La porte (einsatzFreigabeEntscheiden / …Zurueckziehen) reçoit les mêmes champs
  [/ const \[loest, setLoest\] = useState\(\{\}\);[^\n]*/g, "", 1],
  [/\(f, status, direkt = false\)/g, "(f, status)", 1],
  [/const ja = direkt \|\| await frage/g, "const ja = await frage", 1],
  [/\(f, fest = ""\) => /g, "(f) => ", 1],
  [/const a = fest \? \{ ok: true, text: fest \} : await frage/g, "const a = await frage", 1],
  [/if \(fest\) \{ setBusy\(null\); return true; \} /g, "", 1],
  [/className=\{loest\[f\.antragId\] \? "btn-ghost" : "bst-ok"\}/g, 'className="bst-ok"', 1],
  [/\{loest\[f\.antragId\] \? tt\([^\n]*?\) : tt\("✓ Freigeben — er geht aus der Schicht"\)\}/g, '{tt("✓ Freigeben — er geht aus der Schicht")}', 1],
  [/ data-fg=\{f\.antragId\}/g, "", 1],
  [/ import WennZahl from "\.\.\/\.\.\/smart\/components\/WennZahl\.jsx";/g, "", 1],
  [/<WennZahl view="abwesenheiten" zahl="Heute abwesend" woche="diese" \/>/g, "", 1],
  [/^import \{ oderLuecke, zahlOderStrich(?:, QUELLE)? \} from "\.\.\/\.\.\/\.\.\/lib\/planUngelesen\.js"; /gm, "", 1],
  [/darfResturlaubLesen, resturlaubWort, resturlaubJeName/g, "darfResturlaubLesen, resturlaubJeName", 1],
  [/\{titel\} \(\{zahlOderStrich\(sichtbar\.length(?:, QUELLE\.abwesend)?\)\}\)/g, "{titel} ({sichtbar.length})", 1],
  [/tt\(oderLuecke\("Niemand — zurzeit keine Einträge\."(?:, QUELLE\.abwesend)?\)\)/g, 'tt("Niemand — zurzeit keine Einträge.")', 1],
  [/\(\{zahlOderStrich\(heute\.length, (?:"state:antraege"|QUELLE\.abwesend)\)\}\)/g, "({heute.length})", 1],
  [/\(\{zahlOderStrich\(offen\.length, QUELLE\.abwesend\)\}\)/g, "({offen.length})", 2],
  [/ queryClient\.invalidateQueries\(\{ queryKey: \["vertretung"\] \}\);/g, "", 2],
  [/\{resturlaubWort\(rest\.get\(z\.name\), z\)\}/g, '{(() => { const r = rest.get(z.name); return !r || r.unbekannt ? "—" : String(r.wert).replace(".", ","); })()}', 1],
  // MA-TELEFON 24.12.2026 : ouvert depuis « Abwesend und trotzdem Stunden », l'écran part du mois, de la personne et des jours en cause
  [/ import \{ abwesenheitWunsch \} from "\.\.\/\.\.\/lohn\/monatWunsch1223\.js"; import StundenTrotzAbwesenheit from "\.\/StundenTrotzAbwesenheit\.jsx";/g, "", 1],
  [/const \[wunsch\] = useState\(abwesenheitWunsch\), \[nurAktuelle/g, "const [nurAktuelle", 1],
  [/useState\(wunsch \? wunsch\.name : ""\)/g, 'useState("")', 1],
  [/useState\(wunsch \? wunsch\.monat : ""\)/g, 'useState("")', 1],
  [/\{wunsch && wunsch\.faelle\.length && filterMonat === wunsch\.monat && filterName === wunsch\.name \? <StundenTrotzAbwesenheit faelle=\{wunsch\.faelle\} zeilen=\{raster\.zeilen\} \/> : null\}/g, "", 1],
  // 20f6f6e22e8 (24.12.2026) : la liste compte les jours dans l'unité du compte ; les quatre lignes du Resturlaub sont montées telles quelles, avant la liste
  [/^const KEINE_KONTEN = Object\.freeze\(\{\}\);\n/gm, "", 1],
  [/(  \/\/ QCM ABW\.1 : la colonne « Resturlaub »(?:[^\n]*\n){5})  const kontoUngelesen = useLeseFehler\("state:verwaltung"\), urlaubKonto = darfRest && vwQ\.data && !kontoUngelesen \? vwQ\.data\.urlaubKonto \|\| KEINE_KONTEN : null;[^\n]*\n([\s\S]*?)    urlaubKonto,\n  \}\), \[antraege, verf, data, heuteTag, urlaubKonto\]\);\n((?:[^\n]*\n){9})/g, (_, block, vor, nach) => `${vor}  }), [antraege, verf, data, heuteTag]);\n${nach}${block}`, 1],
  // 24.12.2026 : ein gewählter Monat sagt nicht « Niemand … », wenn die Abwesenheiten nicht gelesen wurden
  [/\{raster\.zeilen\.length \|\| !abwUngelesen \? (<MonatsRaster raster=\{raster\} \/>) : <div className="hint" role="status">\{tt\("nicht gelesen — die Abwesenheiten konnten nicht geladen werden"\)\}<\/div>\}/g, "<MonatsRaster raster={raster} />", 1],
];
const abwZurueck = (t) => ABW_PAARE.reduce((x, [neu, alt, n]) => { const da = [...x.matchAll(neu)].length; if (da > n) throw new Error(`NON PROUVÉ : ${neu} trouvé ${da} fois`); return x.replace(neu, typeof alt === "function" ? alt : () => alt); }, t);
// 24.12.2026 (Z5) : trois commits d'A6 touchent aussi les cinq JSX. 20f6f6e22e8 : les jours dans l'unité du compte (affichage) ; 94c75a6f82f : on retire la coupe
// du Vorschuss vue à l'ouverture ; 7ab161baf08 : « Zu viel abgezogen: zurückzahlen » (lohn:abzug_erstattung_1224, éteinte). Les deux derniers changent des
// fichiers de la paie, avec leurs propres essais (paie-1224-*) ; ils ne sont pas du lot M9. Leurs mots sont une LISTE FERMÉE, chacun une fois.
// 25.12 (A6) : « Folgen vor jeder Geste ». Die drei Commits, gelesen : kein Satz, kein Zuschlag, keine Rechnung ändert sich. Außerhalb der Schirme berühren sie in der Paie nur
// diese vier Dateien : lesen.js (dieselbe Monatsrechnung zur Probe), konditionen.js (die Probe stellt danach den alten Stand her), die Rücklesung und « abgebrochen ». Ein ⑥ hält es fest.
const FOLGEN_1225 = ["40c5731f7ab", "3b1142641ea", "b349d31dd13"];
const FOLGEN_PAIE = ["src/modules/lohn/feiertagSchreiben.js", "src/modules/lohn/kette1223/lesen.js", "src/modules/lohn/konditionen.js", "src/modules/lohn/stammdatenRueckleser.js"];
const WENN_1224 = "2986081cec5";   // S5 24.12 : « Was wäre, wenn … » neben « Heute abwesend » ; der Commit berührt keine Lohn-Datei (⑥, nächster Test)
const PAIE_1224 = ["20f6f6e22e8", "94c75a6f82f", "7ab161baf08", "106adf3a97e", "85b09f592f9", ...FOLGEN_1225];   // 25.12 (K7) : 106adf3a97e, Pfändung, Kurzarbeit et Schlechtwetter (3 clés, éteintes à la livraison), avec ses essais (ausfall-motive-1224, ausfall-vor-ort-1224, pfaendung-1224)
const LAT_PAARE = [
  // 40c5731f7ab (A6, 25.12) : vor dem « Ja » steht, was der Abzug mit dem Lohn macht ; Anzeige, die Schreibwege bleiben
  [" import { FolgenLohnTor } from \"../../zwillingFolgen/FolgenTor.jsx\";", ""],
  ["function AbzugZeile({ l, drole = null, ", "function AbzugZeile({ l, "],
  ["details: <>{auditFix1208An() && l.monat ?", "details: auditFix1208An() && l.monat ?"],
  ["}<FolgenLohnTor geste=\"auszahlung\" drole={drole} daten={{ maId: l.maId, name: l.maName || \"\", betrag: l.betrag, monat: l.monat || \"\" }} /></>,", ","],
  ["details: (zu) => <>{[", "details: ["],
  [".filter(Boolean).join(\"\\n\")}<FolgenLohnTor geste=\"auszahlung\" drole={drole} onBesser={(s) => { setTeilFuer(a.id); setTeilBetrag(String(s.neu.betrag)); setTeilGrund(\"\"); zu(); }} daten={{ maId: a.mitarbeiterId || \"\", name: a.name || \"\", betrag: teil == null ? offenerRest(a) : teil, teilbar: teil == null, monat: a.abzugFaellig || abzugFaelligkeit(a.entschiedenAm || a.updatedAt || a.createdAt) || \"\" }} /></>,", ".filter(Boolean).join(\"\\n\"),"],
  ["                          {+teilBetrag > 0 && <FolgenLohnTor geste=\"auszahlung\" drole={drole} onBesser={(s) => setTeilBetrag(String(s.neu.betrag))} daten={{ maId: a.mitarbeiterId || \"\", name: a.name || \"\", betrag: +teilBetrag, teilbar: true, monat: a.abzugFaellig || abzugFaelligkeit(a.entschiedenAm || a.updatedAt || a.createdAt) || \"\" }} />}\n", ""],
  ["<AbzugZeile key={l.id} l={l} drole={drole} ", "<AbzugZeile key={l.id} l={l} "],
  // 106adf3a97e (25.12) : la carte « Pfändungen » et sa lecture ; le site M9 (l. 473) n'est pas touché
  ["import PfaendungTeil from \"./PfaendungTeil.jsx\"; import { pfaendungAn, pfaendungRepository, PFAENDUNG_QK } from \"../pfaendung.js\"; ", ""],
  [", pfQ = useQuery({ queryKey: PFAENDUNG_QK, queryFn: () => pfaendungRepository.stand(), enabled: pfaendungAn() })", ""],
  [", pfaendungen: pfQ.data || null", ""],
  ["<PfaendungTeil sd={sd} drole={drole} bearbeiter={bearbeiter} toast={toast} />", ""],
  ["hrparkAbzuegeTeil.jsx\"; import ZuVielAbgezogenTeil from \"./ZuVielAbgezogenTeil.jsx\"; import { erstattetSumme, erstattungen } from \"../../kraftstoff/erstattung1224.js\";   // T07", "hrparkAbzuegeTeil.jsx\";   // T07"],
  ["euro(l.gekuerzt)}` : \"\"}{erstattungen(l).map((e) => ` · ↩ ${euro(e.betrag)} ${tt(\"zurück mit Lohn\")} ${anzeigeDatum(e.monat)}`).join(\"\")}", "euro(l.gekuerzt)}` : \"\"}"],
  [" => s + (+l.betrag || 0) - erstattetSumme(l), 0);", " => s + (+l.betrag || 0), 0);"],
  ["StoIndex] = useState(0); const [stoAbzug, setStoAbzug] = useState(null);   // A6 24.12 : la coupe vue à l'ouverture", "StoIndex] = useState(0);"],
  ["id: a.id, abzugIndex: i, abzug: stoAbzug,", "id: a.id, abzugIndex: i,"],
  ["; setStoIndex(i); setStoAbzug(z); setStoGrund(\"\"); }} data-anker", "; setStoIndex(i); setStoGrund(\"\"); }} data-anker"],
  ["    </section><ZuVielAbgezogenTeil bearbeiter={bearbeiter} toast={toast} drole={drole} schreibRechte={schreibRechte} darf={darfZurueck && darfAbzug} /><FuhrparkAbzuegeTeil mona", "    </section><FuhrparkAbzuegeTeil mona"],
];
const latZurueck = (t) => LAT_PAARE.reduce((x, [neu, alt]) => { if (x.split(neu).length > 2) throw new Error(`NON PROUVÉ : ${neu} plus d'une fois`); return x.replace(neu, () => alt); }, t);
// 3b1142641ea (A6, 25.12) : die Vorschau eines Satzes vor « Übernehmen », drei ganze Zeilen ; satzAbDatum rechnet nur, geschrieben wird wie zuvor
const ZS_ZEILEN = [
  "import { FolgenLohnTor } from \"../../zwillingFolgen/FolgenTor.jsx\"; import { regelUnterschied } from \"../../zwillingFolgen/regelFragen.jsx\"; import { satzAbDatum } from \"../zuschlagSaetze.js\";",
  "  const vorschau = darf && gewaehlt && !sperre && wert !== \"\" && !eingabePruefen(eingabe, { sd, geschlossen }).length ? regelUnterschied(sd, satzAbDatum(sd, eingabe).sd) : null;   // 25.12 (A6) : was der Satz mit dem Lohn macht, vor « Übernehmen »",
  "        {vorschau && <FolgenLohnTor geste=\"satz\" drole={drole} daten={{ ab, regel: vorschau }} />}",
];
const zsZurueck = (t) => ZS_ZEILEN.reduce((x, z) => { if (x.split(`${z}\n`).length > 2) throw new Error(`NON PROUVÉ : ${z} plus d'une fois`); return x.replace(`${z}\n`, () => ""); }, t);
// 85b09f592f9 (A6, 25.12) : une ligne par personne et par raison au-delà de cinq jours, les jours au toucher ; affichage seul, aucun fichier de calcul
const UAH_PAARE = [
  ["import { folgenVorGesteAn } from \"../../zwillingFolgen/schalter.js\"; import { urlaubArbeitKonflikte } from \"../arbeitStattUrlaub.js\"; import { useIstFuerUrlaub } from \"../useIstFuerUrlaub.js\";   // B1c (17.11)\n", "import { urlaubArbeitKonflikte } from \"../arbeitStattUrlaub.js\"; import { useIstFuerUrlaub } from \"../useIstFuerUrlaub.js\";   // B1c (17.11)\n"],
  ["/** A6 (25.12) : 27 Zeilen untereinander waren eine Wand. Ab sechs Tagen eine Zeile je Person und Grund ; ein Druck zeigt ihre Tage. Es fehlt kein Tag. */\nexport function jePerson(konflikte) {\n  const M = new Map(); for (const k of konflikte) { const s = `${k.name}|${k.grund}`, g = M.get(s) || { name: k.name, grund: k.grund, tage: [] }; g.tage.push(k.datum); M.set(s, g); }\n  return [...M.values()].map((g) => ({ ...g, tage: [...g.tage].sort() })).sort((a, b) => b.tage.length - a.tage.length || a.name.localeCompare(b.name));\n}\nconst grundText = (g) => (g === \"gearbeitet\" ? tt(\"gearbeitet: Urlaubstag zählt nicht\") : tt(\"Einsatz-Freigabe abgelehnt: die Schicht bleibt; wird sie gearbeitet, zählt der Tag nicht als Urlaub\"));\n\n", ""],
  ["      {folgenVorGesteAn() && konflikte.length > 5 ? jePerson(konflikte).map((g) => (\n        <details key={`${g.name}|${g.grund}`} data-grund={g.grund}>\n          <summary style={{ cursor: \"pointer\", padding: \"0.6em 0\" }}><b>{g.name}</b> · {g.tage.length} {tt(g.tage.length === 1 ? \"Tag\" : \"Tage\")}, {datumDe(g.tage[0])}{g.tage.length > 1 ? ` – ${datumDe(g.tage.at(-1))}` : \"\"} — {grundText(g.grund)}</summary>\n          <div style={{ paddingBottom: \"0.6em\" }}>{g.tage.map(datumDe).join(\" · \")}</div>\n        </details>)) : <ul style={{ margin: \"0.3em 0 0\", paddingLeft: \"1.2em\" }}>\n", "      <ul style={{ margin: \"0.3em 0 0\", paddingLeft: \"1.2em\" }}>\n"],
  ["            {k.name} · {datumDe(k.datum)} — {grundText(k.grund)}\n", "            {k.name} · {datumDe(k.datum)} — {k.grund === \"gearbeitet\"\n              ? tt(\"gearbeitet: Urlaubstag zählt nicht\")\n              : tt(\"Einsatz-Freigabe abgelehnt: die Schicht bleibt; wird sie gearbeitet, zählt der Tag nicht als Urlaub\")}\n"],
  ["      </ul>}\n", "      </ul>\n"],
];
const uahZurueck = (t) => UAH_PAARE.reduce((x, [neu, alt]) => { if (x.split(neu).length > 2) throw new Error(`NON PROUVÉ : ${neu} plus d'une fois`); return x.replace(neu, () => alt); }, t);
const heim = (rel, t) => (rel === ABW ? abwZurueck(t) : rel === LAT ? latZurueck(t) : rel === ZS ? zsZurueck(t) : rel === UAH ? uahZurueck(t) : t);
const strichpunkt = (t) => t.replaceAll(" ; ", "; ").replaceAll("Inhaber-Entscheid : je", "Inhaber-Entscheid: je");
// Une ligne de la pointe, ramenée à la base : la classe d'avant, sans le commentaire M9 de fin de ligne.
const zurueck = (l) => l.replace(/\{\/\* M9 \(30\.11\) : [^*]*\*\/\}$/, "").replace(/ {3}\/\/ M9 \(30\.11\) : .*$/, "")
  .replace('<div className="hint rot" role="alert" data-testid="vorschuss-nicht-lesbar">', '<div className="hint warn" role="alert" data-testid="vorschuss-nicht-lesbar">')
  .replace('className="hint rot"', 'className="hint err"')
  .replace(/className="hint orange( no-print)?"/, 'className="hint warn$1"');

describe("⑥ garde d'invariance de la paie (condition de la coordination)", () => {
  const nurKlasse = (von, bis, lesen) => {   // la règle : une ligne au plus par fichier, et hors className/commentaire, celle de `von`
    for (const rel of JSX) {
      const b = git("show", `${von}:${rel}`).split("\n"); const roh = lesen(rel), p = (bis === "pointe" ? heim(rel, roh) : roh).split("\n");
      expect(p.length, `${rel} (${von} → ${bis}) : même nombre de lignes`).toBe(b.length);
      const anders = p.map((l, i) => (l !== b[i] ? i : -1)).filter((i) => i >= 0);
      expect(anders.length, `${rel} (${von} → ${bis}) : une seule ligne change`).toBeLessThanOrEqual(1);
      for (const i of anders) expect(strichpunkt(zurueck(p[i])), `${rel}:${i + 1} (${von} → ${bis}) : hors className et commentaire, la ligne est celle de la base`).toBe(strichpunkt(b[i]));
    }
  };
  it("le diff des cinq JSX contre la base : une seule ligne chacun, et seuls le className et le commentaire changent", (ctx) => {
    if (!basisDa) return ctx.skip(`une des bases ${BASIS}, ${M9_SPITZE}, ${BASIS_NEU} n'est pas dans ce dépôt`);
    nurKlasse(BASIS, M9_SPITZE, (rel) => git("show", `${M9_SPITZE}:${rel}`));   // (a) le lot M9
    nurKlasse(BASIS_NEU, "pointe", lies);                                          // (c) depuis la base déplacée
  });
  it("(b) entre la pointe M9 et la base déplacée, les cinq JSX n'ont changé QUE par les commits nommés (audit Lohn 1208)", (ctx) => {
    if (!basisDa) return ctx.skip(`une des bases ${BASIS}, ${M9_SPITZE}, ${BASIS_NEU} n'est pas dans ce dépôt`);
    const zwischen = git("log", "--no-merges", "--format=%h", "--abbrev=10", `${M9_SPITZE}..${BASIS_NEU}`, "--", ...JSX).trim().split("\n").filter(Boolean);
    expect(zwischen).toEqual(NACH_M9);
    // le site M9 de LohnabzuegeTab (l. 473) est resté celui de la pointe M9, mot pour mot
    const m9 = git("show", `${M9_SPITZE}:${LAT}`).split("\n")[472];
    expect(m9).toContain('data-testid="vorschuss-nicht-lesbar"');
    expect(lies(LAT).split("\n")[hier(LAT, 473) - 1], "LohnabzuegeTab.jsx : la ligne M9 intacte").toBe(m9);
  });
  it("les commits nommés du 23.12 : dans la paie, des écrans et des bancs seulement, aucun calcul", (ctx) => {
    const da = [...SICHT_1223, WENN_1224].filter((c) => git("merge-base", "--is-ancestor", c, "HEAD") != null);
    if (!basisDa || !da.length) return ctx.skip("les commits nommés ne sont pas dans ce dépôt");
    for (const c of da) {
      const paie = git("show", "--format=", "--name-only", c, "--", "src", "supabase").trim().split("\n").filter((d) => /lohn|zuschlag|gehalt|abschluss|datev|zeitbefund|spesen/i.test(d));
      expect(paie.filter((d) => !/\/components\/[^/]+\.jsx$|\/__tests__\//.test(d)), c).toEqual([]);
    }
  });
  it("les trois commits « Folgen » du 25.12 : dans la paie, des écrans et quatre fichiers nommés ; aucun fichier de calcul de src/lib", (ctx) => {
    const da = FOLGEN_1225.filter((c) => git("merge-base", "--is-ancestor", c, "HEAD") != null);
    if (!da.length) return ctx.skip("les commits nommés ne sont pas dans ce dépôt");
    const alle = [...new Set(da.flatMap((c) => git("show", "--format=", "--name-only", c, "--", "src/lib", "src/modules/lohn", "src/modules/abschluss", "src/modules/zeitbefund", "supabase").trim().split("\n").filter(Boolean)))];
    const rest = alle.filter((d) => !/\/components\/|\/__tests__\//.test(d)).filter((d) => /^src\/modules|lohn|zuschlag|datev|sql$/i.test(d));
    expect(rest.sort()).toEqual(FOLGEN_PAIE);
  });
  it("une autre ligne changée dans AbwesenheitenView.jsx reste vue", (ctx) => {
    if (!basisDa) return ctx.skip("une des bases n'est pas dans ce dépôt");
    const b = git("show", `${BASIS_NEU}:${ABW}`), heute = lies(ABW);
    expect(abwZurueck(heute)).toBe(b);
    expect(abwZurueck(heute.replace("sichtbar.length", "sichtbar.length + 1"))).not.toBe(b);
  });
  it("les fichiers de calcul et de logique de la paie ne changent pas contre la base", (ctx) => {
    if (!basisDa) return ctx.skip(`une des bases ${BASIS}, ${M9_SPITZE}, ${BASIS_NEU} n'est pas dans ce dépôt`);
    // 10.12 (rot-d) : (a) le lot M9 (BASIS..M9_SPITZE) et (c) tout ce qui vient après la base déplacée (BASIS_NEU..HEAD) ;
    // les trois commits de l'audit Lohn 1208 entre les deux sont nommés en (b), ils ne sont pas le lot M9.
    const eigene = [`${BASIS}..${M9_SPITZE}`, `${BASIS_NEU}..HEAD`].map((r) => git("log", "--no-merges", "--format=%H", r, "--", ...JSX)).join("\n").trim().split("\n").filter(Boolean).filter((c) => !benannt(c)); const geaendert = [...new Set(eigene.flatMap((c) => git("show", "--format=", "--name-only", c, "--", "src").trim().split("\n").filter(Boolean)))];   // M9 (30.11) : relecture M3 — les fichiers des SEULS commits P5 (ceux qui touchent les cinq JSX), pour qu'une fusion de P2/P3/train ne rougisse pas (hier : git diff de l'arbre contre la base, 34/35 sur l'union)
    const erlaubt = [...JSX, "src/styles/refonte/__tests__/hint-err-warn-paie-chromium.test.js", "src/styles/refonte/__tests__/hint-fehler-paie-chromium.test.js"];
    expect(geaendert.filter((f) => !erlaubt.includes(f)), "rien d'autre dans src").toEqual([]);
  });
  it("ZuschlagSaetze, UezHinweis, UezSchwelle, ZuschlagEinheitWahl sur des cas INVENTÉS : base et pointe rendent les mêmes taux et Zuschläge", async (ctx) => {
    if (!basisDa) return ctx.skip(`la base ${BASIS} n'est pas dans ce dépôt`);
    const { ZUSCHLAG_DEF } = await import("../../../lib/lohn.js");
    const kopie = (x) => JSON.parse(JSON.stringify(x));
    const UEZ = { id: "z-uez-probe", name: "ÜZ", proz: 25, typ: "tag", von: "", bis: "", tage: [0, 1, 2, 3, 4, 5, 6], aktiv: true, lohnart: 8104 };
    const UEZ_NEU = { ...UEZ, id: "z-uez-probe-2", typ: "ueberstunden", tage: [], referenzStunden: 7.5, gueltigAb: "2026-02-01" };
    const def = kopie(ZUSCHLAG_DEF).regeln;
    const nacht = def.find((r) => r && r.typ !== "ueberstunden") || def[0];
    const FAELLE = [
      { name: "défaut", sd: { zuschlaege: { ...kopie(ZUSCHLAG_DEF) } } },
      { name: "ÜZ en Wochentag", sd: { zuschlaege: { ...kopie(ZUSCHLAG_DEF), regeln: [...def, UEZ] } } },
      { name: "ÜZ relevée + versions datées + VMA", sd: { zuschlaege: { ...kopie(ZUSCHLAG_DEF), regeln: [...def, UEZ, UEZ_NEU,
        { ...nacht, id: "z-probe-v2", proz: 31.5, gueltigAb: "2026-03-01" }, { ...nacht, id: "z-probe-eur", einheit: "eur", eurProStunde: 2.75, gueltigAb: "2026-06-01" }] },
        vma: { satz: 14, schwelle: 8, versionen: [{ ab: "2026-01-01", satz: 15, schwelle: 8 }] } } },
    ];
    const dir = path.join(process.cwd(), "src/modules/lohn/components");
    const tmp = { zs: path.join(dir, `.banc-basis-ZuschlagSaetze-${process.pid}.jsx`), zrz: path.join(dir, `.banc-basis-ZuschlagRegelZusatz-${process.pid}.jsx`) };
    try { fs.writeFileSync(tmp.zs, git("show", `${BASIS}:${ZS}`)); fs.writeFileSync(tmp.zrz, git("show", `${BASIS}:${ZRZ}`));   // M9 (30.11) : relecture M3 — l'écriture dans le try, le finally retire les fichiers même si elle plante (hier : hors du try)
      const basis = { ZS: (await import(/* @vite-ignore */ tmp.zs)).default, ZRZ: await import(/* @vite-ignore */ tmp.zrz) };
      const spitze = { ZS: (await import("../../../modules/lohn/components/ZuschlagSaetze.jsx")).default, ZRZ: await import("../../../modules/lohn/components/ZuschlagRegelZusatz.jsx") };
      const rendern = (M, f) => {
        const regeln = f.sd.zuschlaege.regeln;
        const out = [renderToStaticMarkup(createElement(M.ZS, { sd: f.sd, setStammdaten: () => {}, drole: "lohn", geschlossen: [] })),
          renderToStaticMarkup(createElement(M.ZS, { sd: f.sd, setStammdaten: () => {}, drole: "probe-ohne-recht", geschlossen: [] }))];
        regeln.forEach((r, i) => { for (const drole of ["lohn", "probe-ohne-recht"]) out.push(renderToStaticMarkup(createElement(M.ZRZ.UezHinweis, { sd: f.sd, regeln, i, drole, setStammdaten: () => {} })));
          out.push(renderToStaticMarkup(createElement(M.ZRZ.UezSchwelle, { r, onReferenz: () => {} })), renderToStaticMarkup(createElement(M.ZRZ.ZuschlagEinheitWahl, { r, onEinheit: () => {} }))); });
        return out;
      };
      for (const f of FAELLE) {
        const b = rendern(basis, f); const p = rendern(spitze, f);
        expect(p.length).toBe(b.length);
        expect(p[0], `${f.name} : le tableau des taux est rendu`).toMatch(/<table class="tbl tbl-karten">/);
        expect(p[0], `${f.name} : un taux « Heute » au moins`).toMatch(/data-lbl="Heute">\d/);
        p.forEach((x, i) => expect(strichpunkt(x), `${f.name} #${i} : même balisage, mêmes taux, mêmes Zuschläge`).toBe(strichpunkt(b[i])));
      }
      // le chemin d'erreur (état) n'est pas rendu par renderToStaticMarkup : il ne porte que tt(message) ; le message vient de
      // ../zuschlagSaetze.js (eingabePruefen, uezUmwandelnEintragen), inchangé (test précédent), et seule la classe a changé (diff).
    } finally { fs.rmSync(tmp.zs, { force: true }); fs.rmSync(tmp.zrz, { force: true }); }
  });
});
