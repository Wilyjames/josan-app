// ============================================================
//  TAGESBERICHT · LA FEUILLE DU MODULE (lot A9, Stufe A, SUIVI 1065n).
//  Ce que ce banc prouve, sur la feuille CONSTRUITE (src/styles.js → css) :
//   ① chaque classe du contrat §4 (docs/tagesbericht/VERTRAG-STUFE-A.md) est déclarée,
//     les 12 tb-farbe-<key> et les 10 tb-status-<key> compris, lus dans konstanten.js ;
//   ② aucune couleur en dur, aucun !important, dégradé, z-index, position fixe ou
//     collante, transform, filtre ni bloc d'impression ;
//   ③ la feuille est bien concaténée par qualitaet.js, avant la fin que ui-bilanz garde ;
//   ④ le thème sombre est couvert : chaque couleur de registre et de statut est calculée
//     (color-mix évalué ici en oklab/oklch sur les jetons LUS dans la feuille) et tient
//     4,5:1 sur la surface et sur son aplat, clair ET sombre ; la carte de chaleur aussi ;
//   ⑤ le téléphone : les cibles font 44 px, les matrices défilent dans leur cadre,
//     prefers-reduced-motion arrête le mouvement.
//   ⑥ A11, le champ d'écriture : les 4 feutres (tb-marker-*) tiennent 4,5:1 sous --tinte, clair ET
//     sombre, se voient sur la surface et se distinguent ; la zone d'écriture (≥ 16 px, 1,6, 8 lignes),
//     la barre (44 px, défile dans son cadre), la feuille <dialog> sans position fixe ni z-index ;
//     button.tb-hinweis (A5) atteint 44 px.
//   ⑦ A12, le stand de saisie (§17) : les classes tb-stand-* sont au contrat §4 et déclarées ; les pastilles de
//     jours ouverts et les comptes se lisent (4,5:1, clair ET sombre) ; « Erinnern » et « Über Team senden »
//     font 44 px (375 et 1500 px) ; la section est la DERNIÈRE de la feuille.
//   ⑧ A+2, Datenschutz (§18) : les classes tb-datenschutz*, tb-meine-daten*, tb-korrektur*, tb-schwaerzen,
//     tb-geschwaerzt sont au contrat §4 et déclarées ; texte, liens, « Schwärzen » et « — geschwärzt — » tiennent
//     4,5:1 clair ET sombre ; « Verstanden », « Schwärzen », « Als Datei herunterladen », « Verlauf schwärzen » et
//     les liens font 44 px (375 et 1500 px) ; rien ne déborde (min-width 0, passage à la ligne) ; §18 avant §17.
//   ⑨ F1, la saisie éclair (§19) : les classes de la fiche 3 sont au contrat §4 et déclarées ; puces (choisie, entourée),
//     Punkts, aperçu, barre et deux colonnes se lisent (4,5:1, clair ET sombre) ; chaque cible fait 44 px (375 et 1500 px) ;
//     la SEULE position collante du module est .tb-schnell-leiste (bottom 0), statique au téléphone tant qu'un champ du
//     jour a le focus ; deux colonnes ≥ 640 px, une seule en dessous ; rien ne déborde ; §19 avant 17.
//   ⑩ G3, Lernen (§21) : les classes tb-lernen-* sont au contrat §4 et déclarées ; texte, preuve et titres de fonction
//     tiennent 4,5:1 clair ET sombre ; « Als Thema übernehmen », « Ablehnen », « Übernehmen », « Abbrechen » font 44 px
//     (375 et 1500 px) ; rien ne déborde (min-width 0, passage à la ligne) ; §21 après 18, avant 19 et 17 (la dernière).
//   ⑪ D3, la Vertretung (§20) ; ⑫ C1-c, le Wochenvorrat (§27, avant 17) : classes au contrat §4, 4,5:1, 44 px, rien ne déborde.
//   ⑬ G1, Aufträge (§26) : les classes tb-auftrag* sont au contrat §4 et déclarées ; titre, méta, pastilles d'état et
//     tuile tiennent 4,5:1 clair ET sombre ; les gestes font 44 px (375 et 1500 px) ; rien ne déborde ; §26 entre 15 et 18
//     (donc avant 21, 19 et 17, la dernière).
//   ⑯ F3/F4, Josan et dictée (§24) : les classes tb-josan*, tb-diktat* sont au contrat §4 et déclarées ; textes et
//     provisoire tiennent 4,5:1 clair ET sombre ; « In den Tagesbericht », « Vorschlag ansehen », « Diktieren » font
//     44 px (375 et 1500 px) ; rien ne déborde, rupture à 639.98px comme F1 ; §24 après §18, avant §21, §19 et §17 (la dernière).
//   ⑰ D4, Übergabe (§28, table TB.2) : les classes tb-uebergabe-* sont au contrat §4 et déclarées ; textes 4,5:1 clair ET sombre ;
//     « Speichern », « Ändern », « Archivieren », « Abbrechen » font 44 px (375 et 1500 px) ; rien ne déborde à 360 px ;
//     §28 après 21, avant 19 et 17 (la dernière) ; la note garde ses retours à la ligne (pre-wrap).
//   ⑱ A+2b, les Angaben Art. 13 (§29, table commune des sections) : les classes tb-angaben-* sont au contrat §4 et déclarées ; l'état (vollständig /
//     noch offen), les méta, le titre, « Gespeichert » et l'aperçu tiennent 4,5:1 clair ET sombre ; « Speichern »,
//     « Vorschau », « Neu laden » font 44 px (375 et 1500 px) ; rien ne déborde ; §29 après 21, avant 19 et 17 (la dernière).
//  Un banc n'est pas un navigateur : la capture à 390 et 1500 px reste à faire à l'écran.
//  Chaque garde a son TÉMOIN POSITIF (elle sait dire non).
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import postcss from "postcss";
import { describe, it, expect } from "vitest";
import { css } from "../../../styles.js";
import { QUALITAET_CSS } from "../../../styles/qualitaet.js";
import { BREITE_FEIN_CSS } from "../../../styles/breiteFein.js";
import { REFONTE_CSS } from "../../../styles/refonte/index.js";
import { MOBIL_FEIN_CSS } from "../../../styles/mobilFein.js";
import {
  TAGESBERICHT_CSS, TB_REGISTER_MISCHUNG, TB_STATUS_MISCHUNG, TB_MARKER_MISCHUNG,
} from "../../../styles/tagesbericht.js";
import { MARKER_FARBEN } from "../textFormat.js";
import { REGISTERFARBEN, STATUS_KEYS } from "../konstanten.js";
import { resolveur, kontrast, ohneKommentare } from "../../../__tests__/_kaskade.js";

const RACINE = process.cwd();
const lire = (rel) => fs.readFileSync(path.join(RACINE, rel), "utf8");

/** Les classes du contrat §4, lues dans le document, les deux familles dépliées. */
const KLASSEN = (() => {
  const doc = lire("docs/tagesbericht/VERTRAG-STUFE-A.md");
  const a = doc.indexOf("## 4.");
  const b = doc.indexOf("## 5.");
  const bloc = doc.slice(a, b);
  const code = bloc.slice(bloc.indexOf("```") + 3, bloc.lastIndexOf("```"));
  const noms = new Set();
  for (const m of code.matchAll(/tb-[a-z0-9-]+(<[A-Za-z_.]+>)?/g)) {
    if (m[1] === "<REGISTERFARBEN.key>") REGISTERFARBEN.forEach((f) => noms.add("tb-farbe-" + f.key));
    else if (m[1] === "<STATUS_KEYS>") STATUS_KEYS.forEach((k) => noms.add("tb-status-" + k));
    else if (!m[1]) noms.add(m[0]);
  }
  return [...noms];
})();
const deklariert = (feuille, k) => new RegExp("\\." + k.replace(/-/g, "\\-") + "(?![\\w-])").test(ohneKommentare(feuille));

const ARBRE = postcss.parse(TAGESBERICHT_CSS);
const DECLS = [];
ARBRE.walkDecls((d) => DECLS.push({ sel: d.parent.selector || "", at: d.parent.parent && d.parent.parent.type === "atrule" ? d.parent.parent.params : "", prop: d.prop, value: d.value }));

describe("① chaque classe du contrat §4 est déclarée", () => {
  it("le contrat se lit : une centaine de classes, dont 12 couleurs et 10 statuts", () => {
    expect(KLASSEN.length).toBeGreaterThan(90);
    expect(KLASSEN.filter((k) => k.startsWith("tb-farbe-"))).toHaveLength(12);
    // F1 : tb-status-puecke / tb-status-puck* (les puces de la saisie éclair) ne sont pas des statuts
    expect(KLASSEN.filter((k) => k.startsWith("tb-status-") && !/^tb-status-pu(ec|c)k/.test(k))).toHaveLength(10);
    expect(KLASSEN).toContain("tb-heat-4");
    expect(KLASSEN).toContain("tb-monat-tag--feiertag");
  });
  it("chacune est dans la feuille du module ET dans la feuille construite de l'app", () => {
    expect(KLASSEN.filter((k) => !deklariert(TAGESBERICHT_CSS, k))).toEqual([]);
    expect(KLASSEN.filter((k) => !deklariert(css, k))).toEqual([]);
  });
  it("les classes demandées après le contrat (A4, A6) sont posées aussi", () => {
    const NACHTRAG = ["tb-filter-liste", "tb-hinweis--zukunft"];
    expect(NACHTRAG.filter((k) => !deklariert(TAGESBERICHT_CSS, k) || !deklariert(css, k))).toEqual([]);
  });
  it("chaque classe écrite EN CLAIR par les écrans du module existe (garde de design.klassen-existieren)", () => {
    // Après le rassemblement des lots A4–A8, les écrans vivent ici ; avant, le dossier peut manquer.
    const dir = path.join(RACINE, "src/modules/tagesbericht/components");
    const ecrans = fs.existsSync(dir) ? fs.readdirSync(dir).filter((f) => f.endsWith(".jsx")) : [];
    const manquent = [];
    // G1 : une classe se juge UNE fois (la feuille de l'app nettoyée une seule fois) — même verdict, sans relire
    // 13 000 lignes à chaque occurrence (le cas passait la limite de 20 s sous la charge du banc complet).
    const nuApp = ohneKommentare(css);
    const vu = new Map();
    const da = (k) => { if (!vu.has(k)) vu.set(k, new RegExp("\\." + k.replace(/-/g, "\\-") + "(?![\\w-])").test(nuApp)); return vu.get(k); };
    for (const f of ecrans) {
      const src = fs.readFileSync(path.join(dir, f), "utf8");
      // 10.12 : comme design.klassen-existieren (`re.test(src)`), un écran qui pose SA feuille en <style> (MeinZwillingFokus.jsx,
      // préfixe tb-mzf-, const CSS rendue avec lui sous zwilling:mein_fokus_1208) définit ses classes dans son propre fichier.
      // Seule une RÈGLE `.classe` hors commentaire compte (className="tb-…" n'a pas de point) : une classe sans règle reste rouge.
      const nuSrc = ohneKommentare(src);
      const ici = (k) => new RegExp("\\." + k.replace(/-/g, "\\-") + "(?![\\w-])").test(nuSrc);
      for (const m of src.matchAll(/["'`]([^"'`]*\btb-[^"'`]*)["'`]/g)) {
        for (const k of m[1].split(/[\s{}$]+/)) {
          if (/^tb-[a-z0-9-]*[a-z0-9]$/.test(k) && !/^tb-(tag|thema|zeit)-/.test(k) && !da(k) && !ici(k)) manquent.push(f + " : " + k);
        }
      }
    }
    expect([...new Set(manquent)]).toEqual([]);
  });
  it("chaque couleur de registre et chaque statut a son mélange, et rien de plus", () => {
    expect(Object.keys(TB_REGISTER_MISCHUNG).sort()).toEqual(REGISTERFARBEN.map((f) => f.key).sort());
    expect(Object.keys(TB_STATUS_MISCHUNG).sort()).toEqual([...STATUS_KEYS].sort());
  });
  it("TÉMOIN POSITIF · une classe absente est vue", () => {
    expect(deklariert(TAGESBERICHT_CSS, "tb-gibt-es-nicht")).toBe(false);
    expect(deklariert(".tb-heat-10{}", "tb-heat-1")).toBe(false);
  });
});

/** F1 (fiche TB.2 FICHE 3, règle 6) : la seule position collante permise, nommée — la barre basse de la saisie éclair. */
const KLEBT_ERLAUBT = /(^|[}\s])\.tb-schnell-leiste\{position:sticky;bottom:0;/;
/** Les fautes d'une feuille au regard de la discipline de modulPremium.js. */
function fautes(feuille) {
  const nu = ohneKommentare(feuille).replace(KLEBT_ERLAUBT, "$1.tb-schnell-leiste{");
  const f = [];
  if (/#[0-9a-fA-F]{3,8}\b/.test(nu)) f.push("hex");
  if (/\b(rgba?|hsla?|hwb|lab|lch)\(/.test(nu.replace(/\bok(lab|lch)\b/g, ""))) f.push("fonction de couleur en dur");
  if (/!important/.test(nu)) f.push("!important");
  if (/(linear|radial|conic)-gradient/.test(nu)) f.push("dégradé");
  if (/z-index/.test(nu)) f.push("z-index");
  if (/position:\s*(fixed|sticky)/.test(nu)) f.push("position fixe/collante");
  if (/@media[^{]*print/.test(nu)) f.push("bloc d'impression");
  postcss.parse(nu).walkDecls((d) => {
    const sel = d.parent.selector || "";
    if (d.prop === "transform" && !/::?(after|before)/.test(sel)) f.push("transform " + sel);
    if (/^(backdrop-)?filter$/.test(d.prop)) f.push("filtre " + sel);
    if (/^(color|background(-color)?|border(-[a-z-]+)?|outline(-color)?|box-shadow|fill|stroke|accent-color|--.*)$/.test(d.prop)
      && /\b(white|black|red|green|blue|gray|grey|silver|orange|yellow|purple|navy|gold)\b/i.test(d.value)) f.push("couleur nommée " + sel + " " + d.prop);
  });
  return f;
}

describe("② aucune couleur en dur, rien qui passe par-dessus les barres", () => {
  it("la feuille construite du module est propre", () => {
    expect(fautes(TAGESBERICHT_CSS)).toEqual([]);
  });
  it("le SOURCE non plus ne porte aucun hex (commentaires compris)", () => {
    expect(lire("src/styles/tagesbericht.js")).not.toMatch(/#[0-9a-fA-F]{3,8}\b/);
  });
  it("chaque couleur passe par un jeton : var(--…) ou color-mix de jetons", () => {
    // lot « Schrift » (26.11.2026) : --tb-schrift et --tb-schriftgroesse portent une pile de polices et une taille, pas
    // une couleur ; toute autre variable --tb-* reste jugée comme une couleur.
    const COULEUR = /^(color|background(-color)?|border(-[a-z-]*)?-color|accent-color|--tb-(?!schrift(groesse)?$)[a-z-]+)$/;
    const hors = DECLS.filter((d) => COULEUR.test(d.prop) && !/var\(--|^transparent$|^currentColor$|^inherit$/.test(d.value.trim()));
    expect(hors.map((d) => d.sel + " " + d.prop + ":" + d.value)).toEqual([]);
  });
  it("TÉMOIN POSITIF · le détecteur dit non", () => {
    expect(fautes(".x{color:#123456}")).toContain("hex");
    expect(fautes(".x{background:rgba(0,0,0,.2)}")).toContain("fonction de couleur en dur");
    expect(fautes(".x{color:white}")).toContain("couleur nommée .x color");
    expect(fautes(".x{z-index:3}")).toContain("z-index");
    expect(fautes(".x{position:sticky;bottom:0}")).toContain("position fixe/collante");
    expect(fautes(".tb-schnell-leiste .x{position:sticky;bottom:0;}")).toContain("position fixe/collante");   // F1 : l'exception ne vaut que pour la barre
    expect(fautes(".tb-schnell-leiste{position:fixed;bottom:0;}")).toContain("position fixe/collante");
    expect(fautes(".a{color:var(--a)}.tb-schnell-leiste{position:sticky;bottom:0;}.tb-schnell-leiste{position:sticky;bottom:0;}")).toContain("position fixe/collante");
    expect(fautes(".x{transform:scale(2)}")).toContain("transform .x");
    expect(fautes(".x{color:red!important}")).toContain("!important");
    expect(fautes("@media print{.x{color:var(--a)}}")).toContain("bloc d'impression");
    expect(fautes(".x{background:color-mix(in oklch,var(--a) 50%,var(--b))}")).toEqual([]);
  });
});

describe("③ qualitaet.js concatène la feuille", () => {
  it("QUALITAET_CSS et la feuille de l'app la portent, une seule fois", () => {
    expect(QUALITAET_CSS.split(TAGESBERICHT_CSS)).toHaveLength(2);
    expect(css.split(TAGESBERICHT_CSS)).toHaveLength(2);
  });
  it("une seule ligne de qualitaet.js la nomme, et la fin gardée par ui-bilanz ne bouge pas", () => {
    const src = lire("src/styles/qualitaet.js");
    expect(src.split("\n").filter((l) => l.includes("TAGESBERICHT_CSS"))).toHaveLength(1);
    expect(src).toMatch(/import \{ TAGESBERICHT_CSS \} from "\.\/tagesbericht\.js"/);
    expect(QUALITAET_CSS.endsWith(BREITE_FEIN_CSS + REFONTE_CSS + MOBIL_FEIN_CSS)).toBe(true);
  });
});

describe("⑱ A+2b : les Angaben du Datenschutzhinweis (§29) — l'éditeur de la GF", () => {
  const ANG = ["tb-angaben", "tb-angaben-kopf", "tb-angaben-meta", "tb-angaben-stand", "tb-angaben-stand--voll", "tb-angaben-stand--offen",
    "tb-angaben-form", "tb-angaben-aktion", "tb-angaben-vorschau", "tb-angaben-meldung", "tb-angaben-ok"];
  const regel = (sel) => DECLS.filter((d) => d.sel === sel || d.sel.split(",").includes(sel));
  const wert = (sel, prop) => (regel(sel).find((d) => d.prop === prop && !d.at) || {}).value;

  it("les classes sont au contrat §4 et déclarées, dans la feuille du module et dans celle de l'app", () => {
    expect(ANG.filter((k) => !KLASSEN.includes(k))).toEqual([]);
    expect(KLASSEN.filter((k) => k.startsWith("tb-angaben")).sort()).toEqual([...ANG].sort());
    expect(ANG.filter((k) => !deklariert(TAGESBERICHT_CSS, k) || !deklariert(css, k))).toEqual([]);
  });
  it("la section 29 (table commune : 19 F1 … 28 D4) est posée après 21, avant 19 (F1) et 17, qui reste la dernière (banc ⑦) ; rien de tb-angaben avant", () => {
    const a = TAGESBERICHT_CSS.indexOf("/* — 29 ·");
    expect(a).toBeGreaterThan(TAGESBERICHT_CSS.indexOf("/* — 21 ·"));
    expect(a).toBeLessThan(TAGESBERICHT_CSS.indexOf("/* — 19 ·"));
    expect(a).toBeLessThan(TAGESBERICHT_CSS.indexOf("/* — 17 ·"));
    expect(TAGESBERICHT_CSS.slice(0, a)).not.toMatch(/\.tb-angaben/);
    expect(TAGESBERICHT_CSS.slice(TAGESBERICHT_CSS.indexOf("/* — 19 ·"))).not.toMatch(/\.tb-angaben/);
  });
  for (const thema of THEMEN) {
    it(`[${thema}] l'état, les méta, le titre, « Gespeichert » et l'aperçu se lisent (≥ 4,5:1)`, () => {
      const F = wert(".tb-angaben", "background");
      const paires = [
        ["angaben", wert(".tb-angaben", "color"), F],
        ["angaben-kopf h3", wert(".tb-angaben-kopf>h3", "color"), F],
        ["angaben-meta", wert(".tb-angaben-meta", "color"), F],
        ["angaben-stand--voll", wert(".tb-angaben-stand--voll", "color"), wert(".tb-angaben-stand--voll", "background")],
        ["angaben-stand--offen", wert(".tb-angaben-stand--offen", "color"), wert(".tb-angaben-stand--offen", "background")],
        ["angaben-ok", wert(".tb-angaben-ok", "color"), F],
        ["aperçu (tb-datenschutz-text>p)", wert(".tb-datenschutz-text>p", "color"), wert(".tb-angaben-vorschau", "background")],
        ["feld-label", "var(--tx-body)", F],
      ];
      for (const [n, e, f] of paires) { expect(e, n + " encre").toBeTruthy(); expect(f, n + " fond").toBeTruthy(); }
      const faux = paires.filter(([, e, f]) => kon(auswerten(e, {}, thema), auswerten(f, {}, thema)) < 4.5)
        .map(([n, e, f]) => `${n} = ${kon(auswerten(e, {}, thema), auswerten(f, {}, thema)).toFixed(2)}`);
      expect(faux).toEqual([]);
      // les deux états se distinguent (fond)
      expect(wert(".tb-angaben-stand--voll", "background")).not.toBe(wert(".tb-angaben-stand--offen", "background"));
    });
  }
  it("« Speichern », « Vorschau », « Neu laden » et les champs font 44 px (375 et 1500 px, cascade de toute l'app)", () => {
    for (const breite of [375, 1500]) {
      for (const k of ["tb-knopf", "tb-knopf-prim"]) {
        const m = R.rechnen(PILE("hell", el("section", "tb-angaben"), el("form", "tb-angaben-form"), el("div", "tb-angaben-aktion"), el("button", k)), { breite });
        expect(m.get("min-height").wert, k + " @" + breite).toBe("var(--tap)");
        expect(m.get("min-width").wert, k + " @" + breite).toBe("var(--tap)");
        const n = R.rechnen(PILE("hell", el("section", "tb-angaben"), el("div", "tb-angaben-meldung"), el("div", "tb-angaben-aktion"), el("button", k)), { breite });
        expect(n.get("min-height").wert, "Neu laden " + k + " @" + breite).toBe("var(--tap)");
      }
      const f = R.rechnen(PILE("hell", el("form", "tb-angaben-form"), el("label", "tb-feld"), el("input", "tb-feld-text")), { breite });
      expect(f.get("min-height").wert, "champ @" + breite).toBe("var(--tap)");
    }
    // TÉMOIN : l'état est un texte, pas une cible
    expect(R.rechnen(PILE("hell", el("p", "tb-angaben-stand")), { breite: 375 }).get("min-height")).toBeUndefined();
  });
  it("rien ne déborde à 360 px : cadres à min-width 0, le texte passe à la ligne, aucune largeur fixe", () => {
    for (const k of [".tb-angaben", ".tb-angaben-kopf", ".tb-angaben-form", ".tb-angaben-aktion", ".tb-angaben-vorschau", ".tb-angaben-meldung"]) {
      expect(wert(k, "min-width"), k).toBe("0");
    }
    for (const k of [".tb-angaben", ".tb-angaben-kopf>h3", ".tb-angaben-meta", ".tb-angaben-stand", ".tb-angaben-ok"]) expect(wert(k, "overflow-wrap"), k).toBe("break-word");
    expect(wert(".tb-angaben-aktion", "flex-wrap")).toBe("wrap");
    expect(wert(".tb-angaben", "max-width")).toBe("100%");
    expect(wert(".tb-angaben-form .tb-feld-text", "max-width")).toBe("100%");
    const sec = TAGESBERICHT_CSS.slice(TAGESBERICHT_CSS.indexOf("/* — 29 ·"), TAGESBERICHT_CSS.indexOf("/* — 19 ·"));
    expect(sec).not.toMatch(/(?<![\w(-])(width|min-width|max-width):\s*\d{3,}px/);   // (max-width:640px) de @media n'est pas une largeur
    expect(sec).not.toMatch(/white-space:\s*nowrap|text-overflow|ellipsis/);
  });
});

// ------------------------------------------------------------------ couleurs
const R = resolveur(css);
const hexRgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
const rgbHex = (c) => "#" + c.map((v) => Math.round(v * 255).toString(16).padStart(2, "0")).join("").toUpperCase();
const lin = (c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const delin = (c) => (c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055);
function oklab(rgb) {
  const [r, g, b] = rgb.map(lin);
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s];
}
function vonOklab([L, a, b]) {
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s].map((c) => Math.min(1, Math.max(0, delin(c))));
}
/** color-mix(in <raum>, A p%, B) selon CSS Color 5 (oklch : teinte par le plus court arc). */
function mischen(raum, a, p, b) {
  const A = oklab(a), B = oklab(b);
  if (raum === "oklab") return vonOklab(A.map((v, i) => v * p + B[i] * (1 - p)));
  if (raum === "srgb") return a.map((v, i) => v * p + b[i] * (1 - p));
  const C1 = Math.hypot(A[1], A[2]), C2 = Math.hypot(B[1], B[2]);
  const h1 = Math.atan2(A[2], A[1]), h2 = Math.atan2(B[2], B[1]);
  let d = h2 - h1;
  if (d > Math.PI) d -= 2 * Math.PI;
  if (d < -Math.PI) d += 2 * Math.PI;
  const h = h1 + d * (1 - p), C = C1 * p + C2 * (1 - p), L = A[0] * p + B[0] * (1 - p);
  return vonOklab([L, C * Math.cos(h), C * Math.sin(h)]);
}
const teile = (s) => { const out = []; let t = 0, cur = ""; for (const ch of s) { if (ch === "(") t++; if (ch === ")") t--; if (ch === "," && t === 0) { out.push(cur.trim()); cur = ""; } else cur += ch; } out.push(cur.trim()); return out; };
/** R.jeton reparcourt toute la feuille de l'app à chaque appel : on garde ses réponses. */
const MEMO = new Map();
const jetonMemo = (nom, thema) => {
  const k = nom + "|" + thema;
  if (!MEMO.has(k)) MEMO.set(k, R.jeton(nom, thema));
  return MEMO.get(k);
};
/** Évalue une valeur de couleur : var(--x), color-mix(…), ou hex — avec la carte des variables. */
function auswerten(v, vars, thema) {
  v = v.trim();
  const ref = /^var\((--[\w-]+)\)$/.exec(v);
  if (ref) {
    if (vars[ref[1]]) return auswerten(vars[ref[1]], vars, thema);
    const j = jetonMemo(ref[1], thema);
    if (!j) throw new Error("jeton introuvable " + ref[1] + " [" + thema + "]");
    return auswerten(j, vars, thema);
  }
  if (/^#[0-9a-fA-F]{6}$/.test(v)) return hexRgb(v);
  const m = /^color-mix\((.*)\)$/s.exec(v);
  if (!m) throw new Error("valeur non évaluable : " + v);
  const [raum, x, y] = teile(m[1]);
  const pct = (s) => { const r = /\s(\d+(?:\.\d+)?)%$/.exec(s); return r ? [s.slice(0, r.index), Number(r[1]) / 100] : [s, null]; };
  const [xa, xp] = pct(x), [ya, yp] = pct(y);
  const p = xp != null ? xp : (yp != null ? 1 - yp : 0.5);
  return mischen(raum.replace(/^in\s+/, ""), auswerten(xa, vars, thema), p, auswerten(ya, vars, thema));
}
/** Les variables locales qu'une classe pose, dans un thème (la règle sombre vient après). */
function lokal(klasse, thema) {
  const vars = {};
  const decls = {};
  ARBRE.walkRules((r) => {
    if (r.parent && r.parent.type === "atrule") return;
    const sombre = /\[data-theme=dark\]/.test(r.selector);
    if (sombre && thema !== "dunkel") return;
    const trifft = r.selectors.some((s) => (sombre ? s.includes("." + klasse + ",") || s.includes("." + klasse + ")") || s.endsWith("." + klasse) : s.trim() === "." + klasse));
    if (!trifft) return;
    r.walkDecls((d) => { if (d.prop.startsWith("--")) vars[d.prop] = d.value; else decls[d.prop] = d.value; });
  });
  return { vars, decls };
}
const THEMEN = ["hell", "dunkel"];
const fl = (thema) => hexRgb(jetonMemo("--flaeche", thema));
const kon = (a, b) => kontrast(rgbHex(a), rgbHex(b));

describe("④ les couleurs de registre et de statut, clair ET sombre", () => {
  it("l'évaluateur est calibré (TÉMOIN) : un mélange connu, et la mesure sait échouer", () => {
    const g = mischen("srgb", [1, 1, 1], 0.5, [0, 0, 0]);
    expect(rgbHex(g)).toBe("#808080");
    expect(rgbHex(mischen("oklab", hexRgb("#2E5C8A"), 1, hexRgb("#FFFFFF")))).toBe("#2E5C8A");
    expect(kontrast("#B0893C", "#F4EBD6")).toBeLessThan(4.5);
  });

  for (const thema of THEMEN) {
    it(`[${thema}] chaque couleur de registre : trait et monogramme ≥ 4,5:1 (surface, surface haute, aplat)`, () => {
      const faux = [];
      for (const { key } of REGISTERFARBEN) {
        const { vars } = lokal("tb-farbe-" + key, thema);
        expect(vars["--tb-farbe"], key).toBeTruthy();
        expect(vars["--tb-farbe-fl"], key).toBeTruthy();
        const c = auswerten("var(--tb-farbe)", vars, thema);
        const aplat = auswerten("var(--tb-farbe-fl)", vars, thema);
        for (const [nom, fond] of [["flaeche", fl(thema)], ["flaeche-hoch", hexRgb(jetonMemo("--flaeche-hoch", thema))], ["aplat", aplat]]) {
          const r = kon(c, fond);
          if (r < 4.5) faux.push(`${key} sur ${nom} = ${r.toFixed(2)} (${rgbHex(c)})`);
        }
      }
      expect(faux).toEqual([]);
    });

    it(`[${thema}] chaque statut : encre sur son aplat et sur la surface ≥ 4,5:1`, () => {
      const faux = [];
      for (const key of STATUS_KEYS) {
        const { vars, decls } = lokal("tb-status-" + key, thema);
        expect(decls.color, key).toBe("var(--tb-st)");
        expect(decls.background, key).toBe("var(--tb-st-fl)");
        const c = auswerten("var(--tb-st)", vars, thema);
        for (const [nom, fond] of [["aplat", auswerten("var(--tb-st-fl)", vars, thema)], ["flaeche", fl(thema)]]) {
          const r = kon(c, fond);
          if (r < 4.5) faux.push(`${key} sur ${nom} = ${r.toFixed(2)} (${rgbHex(c)})`);
        }
      }
      expect(faux).toEqual([]);
    });

    it(`[${thema}] les teintes se distinguent : aucune paire trop proche (ΔE oklab ≥ 0,04)`, () => {
      for (const [prefix, keys] of [["tb-farbe-", REGISTERFARBEN.map((f) => f.key)], ["tb-status-", STATUS_KEYS]]) {
        const lab = keys.map((k) => { const { vars } = lokal(prefix + k, thema); return [k, oklab(auswerten(vars[prefix === "tb-farbe-" ? "--tb-farbe" : "--tb-st"], vars, thema))]; });
        const nah = [];
        for (let i = 0; i < lab.length; i++) for (let j = i + 1; j < lab.length; j++) {
          const d = Math.hypot(...lab[i][1].map((v, n) => v - lab[j][1][n]));
          if (d < 0.04) nah.push(`${lab[i][0]} ~ ${lab[j][0]} (${d.toFixed(3)})`);
        }
        expect(nah, prefix).toEqual([]);
      }
    });

    it(`[${thema}] la carte de chaleur tb-heat-0..4 se lit (≥ 4,5:1) et monte vraiment`, () => {
      const faux = [];
      let avant = -1;
      for (let n = 0; n <= 4; n++) {
        const { decls } = lokal("tb-heat-" + n, thema);
        const fond = auswerten(decls.background, {}, thema);
        const encre = auswerten(decls.color, {}, thema);
        const r = kon(encre, fond);
        if (r < 4.5) faux.push(`heat-${n} = ${r.toFixed(2)}`);
        // l'intensité : de heat-1 à heat-4, la part d'or monte (distance à la surface) ;
        // heat-0 est le gris neutre « rien », hors de l'échelle d'or
        const d = Math.hypot(...oklab(fond).map((v, i) => v - oklab(fl(thema))[i]));
        if (n > 1 && !(d > avant)) faux.push(`heat-${n} ne monte pas`);
        avant = d;
      }
      expect(faux).toEqual([]);
    });

    it(`[${thema}] le bouton premier, le monogramme, les petites pastilles maison`, () => {
      const paires = [
        ["knopf-prim", "var(--akzent-tinte)", "var(--akzent)"],
        ["knopf-prim:hover", "var(--akzent-tinte)", "color-mix(in oklab,var(--akzent) 88%,var(--akzent-tinte))"],
        ["tag-stunden", "var(--akzent-tx)", "var(--akzent-weich)"],
        ["thema-nr", "var(--akzent-tx)", "var(--akzent-weich)"],
        ["navi-heute", "var(--akzent-tx)", "color-mix(in oklab,var(--akzent) 8%,var(--flaeche))"],
        ["fehler", "var(--st-gefahr)", "var(--st-gefahr-fl)"],
        ["gespeichert", "var(--st-ok)", "var(--st-ok-fl)"],
        ["nachgetragen", "var(--st-warn)", "var(--st-warn-fl)"],
        ["monat-tag--we", "var(--tx-muted)", "var(--flaeche-tief)"],
        ["kw-seite", "var(--akzent-tx)", "var(--flaeche)"],
        ["hinweis--zukunft", "var(--st-info)", "var(--st-info-fl)"],
        ["hinweis", "var(--tx-muted)", "var(--flaeche)"],
      ];
      const faux = paires.filter(([, e, f]) => kon(auswerten(e, {}, thema), auswerten(f, {}, thema)) < 4.5).map(([n]) => n);
      expect(faux).toEqual([]);
      // les valeurs mesurées sont bien celles de la feuille
      for (const [n, e, f] of paires.filter(([n]) => !n.includes(":"))) {
        const regel = DECLS.filter((d) => d.sel === ".tb-" + n || d.sel.split(",").includes(".tb-" + n));
        expect(regel.some((d) => d.prop === "color" && d.value === e), n + " color").toBe(true);
        if (!["kw-seite", "hinweis"].includes(n)) expect(regel.some((d) => /^background/.test(d.prop) && d.value === f), n + " fond").toBe(true);
      }
    });
  }

  it("N3 (TB.2) · la rangée TEAM GESAMT : td.tb-matrix-zelle.tb-heat-n dans tr.tb-matrix-summe tient 4,5:1, clair ET sombre (cascade de toute l'app)", () => {
    // « [data-theme=dark] td{color:#CDD6E2} » de la maison battait .tb-heat-4 : texte clair sur l'or, 1,26:1.
    const faux = [];
    for (const thema of THEMEN) {
      for (let n = 0; n <= 4; n++) {
        for (const [tag, zeile] of [["td", ["tb-matrix-zeile", "tb-matrix-summe"]], ["td", ["tb-matrix-zeile"]], ["button", ["tb-matrix-zeile"]]]) {
          const els = [el("div", "tb-matrix"), el("table"), el("tbody"), el("tr", ...zeile)];
          if (tag === "button") els.push(el("td"));
          els.push(el(tag, "tb-matrix-zelle", "tb-heat-" + n));
          const m = R.rechnen(PILE(thema, ...els), { breite: 390, thema });
          const fond = auswerten(m.get("background").wert, {}, thema);
          const encre = auswerten(m.get("color").wert, {}, thema);
          const r = kon(encre, fond);
          if (r < 4.5) faux.push(`${thema} ${tag} heat-${n} ${zeile.join(".")} = ${r.toFixed(2)} (${m.get("color").sel} / ${m.get("background").sel})`);
        }
      }
    }
    expect(faux).toEqual([]);
  });

  it("le sombre a ses propres règles : aplats plus francs, chaleur relevée, tâches lisérées", () => {
    const sombres = DECLS.filter((d) => /\[data-theme=dark\]/.test(d.sel));
    expect(sombres.some((d) => d.prop === "--tb-farbe-fl")).toBe(true);
    expect(sombres.some((d) => d.prop === "--tb-st-fl")).toBe(true);
    expect(sombres.some((d) => /tb-heat-3/.test(d.sel))).toBe(true);
    expect(sombres.some((d) => /tb-thema/.test(d.sel))).toBe(true);
    // et aucune encre de texte figée : --tx-gold (qui ne change pas en sombre) n'est jamais cité
    expect(TAGESBERICHT_CSS).not.toContain("--tx-gold");
  });

  it("TÉMOIN POSITIF · une couleur trop claire en clair serait refusée", () => {
    const c = mischen("oklab", hexRgb("#C9A44C"), 1, hexRgb("#FFFFFF"));
    expect(kon(c, [1, 1, 1])).toBeLessThan(4.5);
  });
});

// ------------------------------------------------------------------ téléphone
const HTML = (thema) => ({ tag: "html", classes: [], attrs: thema === "dunkel" ? { "data-theme": "dark" } : {} });
const PILE = (thema, ...els) => [HTML(thema), { tag: "main", classes: ["content"], attrs: {} }, { tag: "div", classes: ["tb-modul"], attrs: {} }, ...els];
const el = (tag, ...classes) => ({ tag, classes, attrs: {}, etat: [] });

describe("⑤ le téléphone d'abord : 44 px, le cadre qui défile, le mouvement qu'on arrête", () => {
  it("à 375 et 1500 px, chaque cible du module fait au moins 44 px de haut (cascade de toute l'app)", () => {
    const ZIELE = [
      [el("button", "tb-knopf")], [el("button", "tb-knopf-prim")], [el("button", "tb-navi-pfeil")],
      [el("button", "tb-navi-heute")], [el("nav", "tb-reiter"), el("button", "tb-reiter-aktiv")],
      [el("button", "tb-monat-tag")], [el("button", "tb-kw-tag")], [el("button", "tb-person-karte")],
      [el("button", "tb-teamkal-zelle")], [el("li", "tb-stamm-zeile")], [el("div", "tb-matrix-zelle")],
      [el("div", "tb-kw-seite")], [el("div", "tb-teamkal-name")],
    ];
    const zu_klein = [];
    for (const breite of [375, 1500]) {
      for (const els of ZIELE) {
        const m = R.rechnen(PILE("hell", ...els), { breite });
        const g = m.get("min-height") || m.get("height");
        const wert = g ? g.wert : "";
        const ok = /var\(--tap\)/.test(wert) || (R.px(m, "min-height") || 0) >= 44;
        if (!ok) zu_klein.push(`${els.map((e) => e.classes.join(".")).join(" ")} @${breite} = ${wert}`);
      }
    }
    expect(zu_klein).toEqual([]);
    expect(R.jeton("--tap", "hell")).toBe("44px");
  });

  it("A4 : tb-feld-text sur select, input et textarea — 44 px, la zone de texte plus haute", () => {
    for (const breite of [375, 1500]) {
      for (const tag of ["select", "input", "textarea"]) {
        const m = R.rechnen(PILE("hell", el("div", "tb-thema"), el("div", "tb-feld"), el(tag, "tb-feld-text")), { breite });
        expect(m.get("min-height").wert, tag + " @" + breite).toBe(tag === "textarea" ? "5.5rem" : "var(--tap)");
        expect(m.get("font-size").wert, tag).toBe("var(--fs-md)");
      }
    }
    const m = R.rechnen(PILE("dunkel", el("select", "tb-feld-text")), { breite: 375, thema: "dunkel" });
    expect(m.get("color-scheme").wert).toBe("dark");
  });

  it("TB-3 · JosanWahl.tb-feld-text : l'enveloppe div.jw n'a plus de cadre (un seul cadre, celui du bouton), clair et sombre, 390 et 1500", () => {
    const voir = [];
    for (const thema of ["hell", "dunkel"]) {
      for (const breite of [390, 1500]) {
        for (const eltern of [[el("section", "tb-vorrat"), el("div", "tb-vorrat-aktion")], [el("section", "tb-stamm-form"), el("label", "tb-feld")], [el("div", "tb-auftrag-form")]]) {
          const m = R.rechnen(PILE(thema, ...eltern, el("div", "jw", "tb-feld-text")), { breite, thema });
          const w = (p) => (m.get(p) || {}).wert;
          voir.push(thema + breite);
          expect(w("border"), thema + " @" + breite).toBe("0");
          for (const s of ["top", "right", "bottom", "left"]) expect(w("padding-" + s), thema + " @" + breite + " " + s).toBe("0");
          expect(w("background"), thema + " @" + breite).toBe("transparent");
          // la place de l'enveloppe ne change pas : bloc, pleine ligne
          expect(w("display")).toBe("block");
          expect(w("width")).toBe("100%");
        }
      }
    }
    // un vrai champ tb-feld-text garde son cadre
    const f = R.rechnen(PILE("hell", el("div", "tb-feld"), el("input", "tb-feld-text")), { breite: 1500 });
    expect(f.get("border").wert).toBe("1px solid var(--linie-stark)");
    expect(voir.length).toBe(12);
  });
  it("TB-3 · « Diktieren » : au téléphone un bouton-icône 44 × 44 (plus de pleine largeur), au PC le mot seul ; clair et sombre", () => {
    for (const thema of ["hell", "dunkel"]) {
      const knopf = (breite) => R.rechnen(PILE(thema, el("div", "tb-diktat"), el("div", "tb-werkzeug"), el("button", "tb-knopf", "tb-diktat-knopf", "tb-diktat-knopf--mikro")), { breite, thema });
      const kind = (breite, k) => R.rechnen(PILE(thema, el("div", "tb-diktat"), el("div", "tb-werkzeug"), el("button", "tb-knopf", "tb-diktat-knopf", "tb-diktat-knopf--mikro"), el("span", k)), { breite, thema });
      const w = (m, p) => (m.get(p) || {}).wert;
      for (const breite of [360, 390]) {
        const m = knopf(breite);
        expect(w(m, "flex"), thema + " @" + breite).toBe("0 0 auto");
        for (const p of ["width", "height", "min-width", "min-height"]) expect(w(m, p), p + " @" + breite).toBe("var(--tap)");
        expect(w(kind(breite, "tb-diktat-wort"), "display"), "le mot se tait @" + breite).toBe("none");
        expect(w(kind(breite, "tb-diktat-ic"), "display"), "l'icône se montre @" + breite).toBe("inline-flex");
      }
    }
    // PC : le résolveur ne lit pas « 639.98px » (il applique la règle partout) ; la feuille dit donc elle-même que tout ce qui
    // touche le bouton compact et le mot vit sous @media(max-width:639.98px), et que l'icône est masquée hors de ce bloc.
    const regeln = [];
    postcss.parse(TAGESBERICHT_CSS).walkRules((r) => { if (/tb-diktat-(knopf--mikro|wort|ic)\b/.test(r.selector)) regeln.push(r); });
    expect(regeln.length).toBe(4);
    for (const r of regeln) {
      const media = r.parent && r.parent.type === "atrule" ? r.parent.name + " " + r.parent.params : "racine";
      if (r.selector === ".tb-diktat-ic") { expect(media).toBe("racine"); expect(r.toString()).toContain("display:none"); }
      else expect(media, r.selector).toBe("media (max-width:639.98px)");
    }
  });
  it("TB-3 · MonatsMatrix au PC : le tableau prend la largeur de son cadre ; au téléphone il défile DANS le cadre ; Cockpit et Vertretungsplan intouchés", () => {
    const rahmen = (attrs) => ({ tag: "div", classes: ["tb-matrix"], attrs, etat: [] });
    for (const thema of ["hell", "dunkel"]) {
      for (const breite of [360, 390, 1500, 1920]) {
        for (const art of ["tage", "stunden"]) {
          const t = R.rechnen(PILE(thema, rahmen({ "data-matrix": art }), el("table")), { breite, thema });
          expect((t.get("width") || {}).wert, art + " " + thema + " @" + breite).toBe("100%");
          const r = R.rechnen(PILE(thema, rahmen({ "data-matrix": art })), { breite, thema });
          expect(r.get("overflow-x").wert, "le défilement reste dans le cadre @" + breite).toBe("auto");
          expect(r.get("max-width").wert).toBe("100%");
        }
        // les autres tb-matrix (TeamCockpit, Vertretungsplan) : pas de data-matrix, rien ne change
        const andere = R.rechnen(PILE(thema, rahmen({}), el("table")), { breite, thema });
        expect((andere.get("width") || {}).wert, "sans data-matrix @" + breite).toBeUndefined();
      }
    }
    // la colonne Person garde son plancher (le résolveur ne lit pas :first-child : la feuille le dit), les noms courts ne se coupent pas
    expect(TAGESBERICHT_CSS).toContain(".tb-matrix-zeile>:first-child{min-width:9rem;");
    expect(TAGESBERICHT_CSS).toContain(".tb-matrix-zeile>:first-child,.tb-teamkal-name{min-width:7.5rem}");
    expect(TAGESBERICHT_CSS).toMatch(/\.tb-matrix\[data-matrix\]>table\{width:100%\}/);
    // MonatsMatrix porte bien data-matrix sur son cadre
    const quelle = fs.readFileSync(path.join(process.cwd(), "src/modules/tagesbericht/components/MonatsMatrix.jsx"), "utf8");
    expect(quelle).toMatch(/<div className="tb-matrix" data-matrix=\{art\}/);
  });
  it("A6 : tb-matrix-zelle sur un <button> est remise à zéro, la chaleur garde son fond, le focus reste", () => {
    const nu = R.rechnen(PILE("hell", el("div", "tb-matrix"), el("div", "tb-matrix-zeile"), el("button", "tb-matrix-zelle")), { breite: 375 });
    expect(nu.get("background").wert).toBe("transparent");
    expect(nu.get("font").wert).toBe("inherit");
    expect(String((nu.get("border") || nu.get("border-top-width") || nu.get("border-width") || {}).wert)).toMatch(/^0/);
    const heiss = R.rechnen(PILE("hell", el("div", "tb-matrix"), el("div", "tb-matrix-zeile"), el("button", "tb-matrix-zelle", "tb-heat-3")), { breite: 375 });
    expect(heiss.get("background").wert).toMatch(/var\(--akzent\) 70%/);
    const fokus = R.rechnen(PILE("hell", { tag: "button", classes: ["tb-matrix-zelle"], attrs: {}, etat: ["focus", "focus-visible"] }), { breite: 375 });
    expect(fokus.get("outline").wert).toMatch(/2px solid var\(--fokus\)/);
  });

  it("A6 : la barre empilée — flex, hauteur fixe, segments en bloc qui gardent leur largeur en ligne", () => {
    const b = R.rechnen(PILE("hell", el("div", "tb-spiegel"), el("div", "tb-spiegel-balken")), { breite: 375 });
    expect(b.get("display").wert).toBe("flex");
    expect(b.get("height").wert).toBe("14px");
    const seg = R.rechnen(PILE("hell", el("div", "tb-spiegel"), el("div", "tb-spiegel-balken"), el("span", "tb-status-buero")), { breite: 375 });
    expect(seg.get("display").wert).toBe("block");
    expect(seg.get("background").wert).toBe("var(--tb-st,var(--tb-farbe,var(--st-neutral)))");
    expect(seg.get("padding-top").wert).toBe("0");
    expect(seg.get("width"), "aucune largeur de feuille : celle posée en ligne décide").toBeUndefined();
  });

  it("A7 : les modificateurs du mois valent aussi pour tb-teamkal-zelle et tb-legende-punkt", () => {
    const zelle = (...mods) => R.rechnen(PILE("hell", el("section", "tb-teamkal"), el("div", "tb-teamkal-zeile"), el("button", "tb-teamkal-zelle", ...mods)), { breite: 390 });
    expect(zelle().get("background").wert).toBe("var(--flaeche)");
    expect(zelle("tb-monat-tag--we").get("background").wert).toBe("var(--flaeche-tief)");
    expect(zelle("tb-monat-tag--erfasst").get("background").wert).toMatch(/var\(--st-ok\) 8%/);
    expect(zelle("tb-monat-tag--offen").get("border-top-style") || zelle("tb-monat-tag--offen").get("border-style")).toBeTruthy();
    expect(zelle("tb-monat-tag--feiertag").get("background").wert).toBe("var(--tb-st-fl)");
    expect(zelle("tb-status-krank").get("color").wert).toBe("var(--tb-st)");
    expect(zelle("tb-monat-tag--heute").get("box-shadow").wert).toMatch(/var\(--akzent\)/);
    expect(zelle("tb-monat-kopf").get("background").wert).toBe("transparent");
    // un point VIDE (TeamKalender) : l'état « empty » est donné au résolveur, qui ne le devine pas
    const punkt = (...mods) => R.rechnen(PILE("hell", el("ul", "tb-legende"), el("li"), { ...el("span", "tb-legende-punkt", ...mods), etat: ["empty"] }), { breite: 390 });
    expect(punkt("tb-monat-tag--erfasst").get("background").wert).toBe("var(--st-ok)");
    expect(punkt("tb-monat-tag--we").get("background").wert).toBe("var(--flaeche-tief)");
    expect(punkt("tb-monat-tag--heute").get("box-shadow").wert).toMatch(/var\(--akzent\)/);
    expect(punkt("tb-status-urlaub").get("background").wert).toMatch(/^var\(--tb-st/);
    expect(punkt("tb-status-urlaub").get("padding-top").wert).toBe("0");
    // un point qui porte un glyphe (MonatKalender : ● ○ ▶) : le glyphe seul, à la couleur de l'état
    const glyphe = (...mods) => R.rechnen(PILE("hell", el("ul", "tb-legende"), el("li"), el("span", "tb-legende-punkt", ...mods)), { breite: 390 });
    expect(glyphe("tb-monat-tag--erfasst").get("background").wert).toBe("transparent");
    expect(glyphe("tb-monat-tag--erfasst").get("color").wert).toBe("var(--st-ok)");
    expect(glyphe("tb-monat-tag--offen").get("color").wert).toBe("var(--st-warn)");
    // et la légende de l'année garde sa chaleur
    expect(punkt("tb-heat-4").get("background").wert).toBe("var(--akzent)");
    expect(punkt("tb-heat-2").get("background").wert).toMatch(/var\(--akzent\) 42%/);
    // leurs encres se lisent, clair et sombre
    for (const thema of THEMEN) {
      expect(kon(auswerten("var(--st-ok)", {}, thema), auswerten("color-mix(in oklab,var(--st-ok) 8%,var(--flaeche))", {}, thema)), thema).toBeGreaterThanOrEqual(4.5);
      expect(kon(auswerten("var(--st-warn)", {}, thema), fl(thema)), thema).toBeGreaterThanOrEqual(4.5);
    }
  });

  it("A9b · le balisage réel des vues (TB.2 B3/B4) : mois = div > table + légende, année = liste, KW = 7 × 44 px", () => {
    for (const breite of [360, 390, 1500]) {
      const monat = R.rechnen(PILE("hell", el("div", "tb-monat")), { breite });
      expect(monat.get("display").wert, "le cadre du mois n'est plus une grille " + breite).toBe("flex");
      const tabelle = R.rechnen(PILE("hell", el("div", "tb-monat"), el("table")), { breite });
      expect(tabelle.get("table-layout").wert).toBe("fixed");
      expect(tabelle.get("width").wert).toBe("100%");
      const kwTd = R.rechnen(PILE("hell", el("div", "tb-monat"), el("table"), el("tbody"), el("tr"), el("td", "tb-kw-seite")), { breite });
      expect(kwTd.get("display"), "une cellule de table reste une cellule").toBeUndefined();
      const kwKnopf = R.rechnen(PILE("hell", el("td", "tb-kw-seite"), el("button", "tb-knopf")), { breite });
      expect(kwKnopf.get("min-width").wert).toBe("var(--tap)");
      expect(kwKnopf.get("white-space").wert).toBe("normal");
      const leiste = R.rechnen(PILE("hell", el("section", "tb-kw"), { tag: "div", classes: [], attrs: { role: "toolbar" }, etat: [] }), { breite });
      expect(leiste.get("grid-template-columns").wert).toBe("repeat(7,minmax(var(--tap),1fr))");
      expect(leiste.get("overflow-x").wert).toBe("auto");
      const kwTag = R.rechnen(PILE("hell", el("button", "tb-kw-tag")), { breite });
      expect(kwTag.get("min-width").wert).toBe("var(--tap)");
      const jahr = R.rechnen(PILE("hell", el("div", "tb-jahr"), el("ul", "tb-jahr-monat")), { breite });
      expect(jahr.get("display").wert).toBe("grid");
      expect(jahr.get("list-style").wert).toBe("none");
      const zelle = R.rechnen(PILE("hell", el("ul", "tb-jahr-monat"), el("li"), el("button", "tb-jahr-zelle")), { breite });
      expect(zelle.get("width").wert).toBe("100%");
      const quote = R.rechnen(PILE("hell", el("button", "tb-jahr-zelle"), el("span")), { breite });
      expect(quote.get("white-space").wert, "« 0 % » n'est jamais coupé").toBe("nowrap");
    }
    const kopfKw = (breite) => R.rechnen(PILE("hell", el("table"), el("thead"), el("tr", "tb-monat-kopf"), el("th")), { breite });
    // (le résolveur ne sait pas :last-child : la règle se lit dans la feuille)
    expect(TAGESBERICHT_CSS).toMatch(/\.tb-monat-kopf>th:last-child\{width:var\(--tap\)\}/);
    expect(kopfKw(390).get("text-align").wert).toBe("center");
    // la colonne KW du mois a ses textes en clair, jamais une barre qui les cache
    expect(TAGESBERICHT_CSS).not.toMatch(/\.tb-kw-fortschritt:not\(progress\)\{[^}]*height:6px/);
  });

  it("les matrices et le calendrier d'équipe défilent dans leur cadre, jamais la page", () => {
    for (const k of ["tb-matrix", "tb-teamkal", "tb-spiegel"]) {
      const m = R.rechnen(PILE("hell", el("div", k)), { breite: 375 });
      expect(m.get("overflow-x").wert, k).toBe("auto");
      expect(m.get("max-width").wert, k).toBe("100%");
    }
    // leurs rangées prennent la largeur de leur contenu : c'est le cadre qui défile
    for (const k of ["tb-matrix-zeile", "tb-teamkal-zeile"]) {
      const m = R.rechnen(PILE("hell", el("div", k === "tb-matrix-zeile" ? "tb-matrix" : "tb-teamkal"), el("div", k)), { breite: 375 });
      expect(m.get("width").wert, k).toBe("max-content");
    }
    // et le module lui-même ne pousse pas la page : min-width 0, pas plus large que 100 %
    const m = R.rechnen(PILE("hell"), { breite: 375 });
    expect(m.get("min-width").wert).toBe("0");
    expect(m.get("max-width").wert).toBe("100%");
  });

  it("aucune largeur fixe en px qui dépasse 360 px, et les grilles se replient (min(100%,…))", () => {
    const larges = DECLS.filter((d) => /(^|-)width$|^flex-basis$|grid-template-columns/.test(d.prop))
      .filter((d) => [...d.value.matchAll(/(\d+(?:\.\d+)?)(px|rem)/g)].some(([, n, u]) => (u === "px" ? Number(n) : Number(n) * 16) > 360));
    expect(larges.map((d) => d.sel + " " + d.prop + ":" + d.value)).toEqual([]);
    const autos = DECLS.filter((d) => d.prop === "grid-template-columns" && /auto-(fit|fill)/.test(d.value));
    expect(autos.length).toBeGreaterThan(3);
    expect(autos.filter((d) => !/minmax\(min\(100%/.test(d.value)).map((d) => d.sel)).toEqual([]);
  });

  it("les libellés ne sont jamais coupés : aucune ellipse, les titres de tâche passent à la ligne", () => {
    expect(TAGESBERICHT_CSS).not.toMatch(/text-overflow|line-clamp/);
    // et jamais au milieu d'un mot : « anywhere » et break-all sont réservés aux jetons (banc v10.ein-wort-bricht-nicht)
    expect(TAGESBERICHT_CSS).not.toMatch(/overflow-wrap:\s*anywhere|word-break:\s*break-all/);
    const kopf = DECLS.filter((d) => d.sel === ".tb-thema-kopf");
    expect(kopf.find((d) => d.prop === "white-space").value).toBe("normal");
    expect(kopf.find((d) => d.prop === "overflow-wrap").value).toBe("break-word");
  });

  it("l'entête est une ligne de titre discrète (n°1058), pas une scène", () => {
    const kopf = DECLS.filter((d) => d.sel === ".tb-kopf");
    expect(kopf.some((d) => /^background/.test(d.prop) || d.prop === "box-shadow")).toBe(false);
    const titel = DECLS.find((d) => d.sel === ".tb-kopf-titel" && d.prop === "font-size" && !d.at);
    expect(["var(--fs-lg)", "var(--fs-xl)"]).toContain(titel.value);
  });

  it("prefers-reduced-motion arrête transitions et animations du module (cascade)", () => {
    const m = R.rechnen(PILE("hell", el("span", "tb-gespeichert")), { breite: 375, bewegung: "reduziert" });
    expect(m.get("animation").wert).toMatch(/^none/);
    const t = R.rechnen(PILE("hell", el("button", "tb-knopf")), { breite: 375, bewegung: "reduziert" });
    expect(String((t.get("transition") || t.get("transition-duration") || {}).wert)).toMatch(/none|^0/);
  });
});

// ------------------------------------------------------------------ A11 · le champ d'écriture
describe("⑥ A11 : le champ d'écriture, ses feutres, sa barre, sa feuille", () => {
  it("les classes du champ sont au contrat §4 (lues plus haut) et déclarées", () => {
    const A11 = ["tb-schreib", "tb-werkzeugleiste", "tb-schreib-knopf", "tb-schreib-text", "tb-schreib-zaehler--nah", "tb-schreib-anzeige",
      "tb-schreib-vorschau", "tb-schreib-blatt", "tb-schreib-blatt-koerper--zwei", ...MARKER_FARBEN.map((f) => "tb-marker-" + f)];
    expect(A11.filter((k) => !KLASSEN.includes(k))).toEqual([]);
    expect(A11.filter((k) => !deklariert(css, k))).toEqual([]);
    expect(Object.keys(TB_MARKER_MISCHUNG)).toEqual(MARKER_FARBEN);
  });

  for (const thema of THEMEN) {
    it(`[${thema}] chaque feutre : --tinte dessus ≥ 4,5:1, visible sur la surface, les 4 se distinguent`, () => {
      const faux = [];
      const lab = [];
      for (const f of MARKER_FARBEN) {
        const { vars, decls } = lokal("tb-marker-" + f, thema);
        expect(vars["--tb-mk"], f).toBeTruthy();
        expect(decls.background, f).toBe("var(--tb-mk)");    // la règle commune : le fond par --tb-mk, l'encre --tinte
        expect(decls.color, f).toBe("var(--tinte)");
        const fond = auswerten("var(--tb-mk)", vars, thema);
        const r = kon(auswerten("var(--tinte)", {}, thema), fond);
        if (r < 4.5) faux.push(`${f} = ${r.toFixed(2)} (${rgbHex(fond)})`);
        const d = Math.hypot(...oklab(fond).map((v, i) => v - oklab(fl(thema))[i]));
        if (d < 0.06) faux.push(`${f} se voit à peine sur la surface (ΔE ${d.toFixed(3)})`);
        lab.push([f, oklab(fond)]);
      }
      for (let i = 0; i < lab.length; i++) for (let j = i + 1; j < lab.length; j++) {
        const d = Math.hypot(...lab[i][1].map((v, n) => v - lab[j][1][n]));
        if (d < 0.04) faux.push(`${lab[i][0]} ~ ${lab[j][0]} (${d.toFixed(3)})`);
      }
      expect(faux).toEqual([]);
    });
    it(`[${thema}] le compteur près de la limite (st-warn) se lit sur la carte de tâche et sur la surface`, () => {
      for (const fond of ["var(--flaeche)", "var(--flaeche-hoch)"]) {
        expect(kon(auswerten("var(--st-warn)", {}, thema), auswerten(fond, {}, thema)), fond).toBeGreaterThanOrEqual(4.5);
      }
      expect(DECLS.some((d) => d.sel === ".tb-schreib-zaehler--nah" && d.prop === "color" && d.value === "var(--st-warn)")).toBe(true);
    });
  }

  it("la règle commune des feutres : fond --tb-mk, encre --tinte (cascade)", () => {
    for (const f of MARKER_FARBEN) {
      const m = R.rechnen(PILE("hell", el("div", "tb-schreib-anzeige"), el("p"), el("mark", "tb-marker-" + f)), { breite: 375 });
      expect(m.get("background").wert, f).toBe("var(--tb-mk)");
      expect(m.get("color").wert, f).toBe("var(--tinte)");
    }
  });

  it("la zone d'écriture : ≥ 16 px, interligne 1,6, au moins 8 lignes, pleine largeur, grandit (cascade de toute l'app)", () => {
    for (const breite of [375, 1500]) {
      const m = R.rechnen(PILE("hell", el("article", "tb-thema"), el("div", "tb-feld"), el("div", "tb-schreib"), el("textarea", "tb-schreib-text")), { breite });
      expect(m.get("font-size").wert, "font-size @" + breite).toMatch(/^max\(1rem,|^var\(--fs-xl\)$/);
      expect(m.get("line-height").wert).toBe("1.6");
      expect(m.get("min-height").wert, "min-height @" + breite).toBe("calc(8 * 1.6em + 2 * var(--sp-3) + 2px)");
      expect(m.get("width").wert).toBe("100%");
      expect(m.get("field-sizing").wert).toBe("content");
    }
    expect(R.jeton("--fs-xl", "hell")).toMatch(/^1[6-9]px$/);       // la règle iOS de la maison (≤ 1024 px) reste ≥ 16 px
  });

  it("la barre : chaque bouton fait 44 px, la barre défile dans son cadre sans pousser la page", () => {
    for (const breite of [375, 1500]) {
      const k = R.rechnen(PILE("hell", el("div", "tb-schreib"), el("div", "tb-werkzeugleiste"), el("button", "tb-schreib-knopf")), { breite });
      expect(k.get("min-height").wert).toBe("var(--tap)");
      expect(k.get("min-width").wert).toBe("var(--tap)");
      expect(k.get("font").wert).toBe("inherit");
      expect(k.get("font-size").wert).toBe("var(--fs-sm)");
      const l = R.rechnen(PILE("hell", el("div", "tb-schreib"), el("div", "tb-werkzeugleiste")), { breite });
      expect(l.get("overflow-x").wert).toBe("auto");
      expect(l.get("flex-wrap").wert).toBe("nowrap");
      expect(l.get("max-width").wert).toBe("100%");
    }
    const f = R.rechnen(PILE("hell", el("div", "tb-werkzeugleiste"), { tag: "button", classes: ["tb-schreib-knopf"], attrs: {}, etat: ["focus", "focus-visible"] }), { breite: 375 });
    expect(f.get("outline").wert).toMatch(/2px solid var\(--fokus\)/);
  });

  it("A5 : button.tb-hinweis atteint 44 px, sans fond ni bordure, souligné", () => {
    for (const breite of [375, 1500]) {
      const m = R.rechnen(PILE("hell", el("button", "tb-hinweis")), { breite });
      expect(m.get("min-height").wert, "@" + breite).toBe("var(--tap)");
      expect(m.get("background").wert).toBe("transparent");
      expect(String((m.get("border") || m.get("border-top-width") || {}).wert)).toMatch(/^0/);
      expect(m.get("text-decoration").wert).toBe("underline");
    }
    // TÉMOIN : un <p class="tb-hinweis"> reste un texte (aucune hauteur de cible imposée)
    expect(R.rechnen(PILE("hell", el("p", "tb-hinweis")), { breite: 375 }).get("min-height")).toBeUndefined();
  });

  it("la feuille « Groß schreiben » : un <dialog> plein écran, sans position fixe, sans z-index, sans transform", () => {
    const regeln = DECLS.filter((d) => /tb-schreib-blatt/.test(d.sel));
    expect(regeln.length).toBeGreaterThan(5);
    expect(regeln.filter((d) => /^(position|z-index|inset|top|left|transform)$/.test(d.prop))).toEqual([]);
    const b = R.rechnen(PILE("hell", el("dialog", "tb-schreib-blatt")), { breite: 375 });
    expect(b.get("width").wert).toBe("100%");
    expect(b.get("height").wert).toBe("100%");
    expect(b.get("margin-top").wert).toBe("0");
    const offen = R.rechnen(PILE("hell", { tag: "dialog", classes: ["tb-schreib-blatt"], attrs: { open: "" }, etat: [] }), { breite: 375 });
    expect(offen.get("display").wert).toBe("flex");
    // à côté sur écran large, l'un sous l'autre au téléphone
    expect(TAGESBERICHT_CSS).toMatch(/@media\(min-width:900px\)\{\.tb-schreib-blatt-koerper--zwei\{grid-template-columns:repeat\(2,minmax\(0,1fr\)\)/);
  });

  it("la lecture formatée garde les sauts et les espaces tapés, la puce est un tiret (Spiegelstrich)", () => {
    expect(DECLS.some((d) => d.sel === ".tb-schreib-anzeige :is(p,li)" && d.prop === "white-space" && d.value === "pre-wrap")).toBe(true);
    expect(DECLS.some((d) => d.sel === "ul.tb-schreib-liste" && d.prop === "list-style-type" && d.value === '"– "')).toBe(true);
    expect(TAGESBERICHT_CSS).not.toMatch(/overflow-wrap:\s*anywhere/);
  });
});

// ------------------------------------------------------------------ A12 · le stand de saisie
describe("⑦ A12 : le stand de saisie (§17)", () => {
  const STAND = ["tb-stand", "tb-stand-filter", "tb-stand-gruppe", "tb-stand-gruppe-titel", "tb-stand-liste", "tb-stand-person",
    "tb-stand-person--offen", "tb-stand-person--ok", "tb-stand-kopf", "tb-stand-name", "tb-stand-zahl", "tb-stand-tage", "tb-stand-chip",
    "tb-stand-meta", "tb-stand-aktion", "tb-stand-grund", "tb-stand-vorschau", "tb-stand-an", "tb-stand-text", "tb-stand-meldung"];
  it("les classes tb-stand-* sont au contrat §4 et déclarées, dans la feuille du module et dans celle de l'app", () => {
    expect(STAND.filter((k) => !KLASSEN.includes(k))).toEqual([]);
    expect(KLASSEN.filter((k) => k.startsWith("tb-stand")).sort()).toEqual([...STAND].sort());
    expect(STAND.filter((k) => !deklariert(TAGESBERICHT_CSS, k) || !deklariert(css, k))).toEqual([]);
  });
  it("la section 17 est la dernière de la chaîne (A9 corrige les autres en parallèle)", () => {
    const nu = TAGESBERICHT_CSS;
    const a = nu.indexOf("/* — 17 ·");
    expect(a).toBeGreaterThan(nu.indexOf("/* — 15 ·"));
    expect(nu.slice(a).match(/\/\* — \d+ ·/g)).toEqual(["/* — 17 ·"]);
    expect(nu.slice(0, a)).not.toMatch(/tb-stand/);
  });
  for (const thema of THEMEN) {
    it(`[${thema}] une pastille de jour ouvert, les comptes en retard / à jour et la raison grisée se lisent (≥ 4,5:1)`, () => {
      const chip = DECLS.find((d) => d.sel === ".tb-stand-chip" && d.prop === "background");
      expect(chip.value).toMatch(/^color-mix\(in oklab,var\(--st-warn\) \d+%,var\(--flaeche\)\)$/);
      const fond = auswerten(chip.value, {}, thema);
      expect(kon(auswerten("var(--tinte)", {}, thema), fond), "encre de la pastille").toBeGreaterThanOrEqual(4.5);
      for (const farbe of ["var(--st-warn)", "var(--st-ok)", "var(--tx-muted)", "var(--tinte)"]) {
        expect(kon(auswerten(farbe, {}, thema), fl(thema)), farbe + " sur la surface").toBeGreaterThanOrEqual(4.5);
      }
      expect(kon(auswerten("var(--tinte)", {}, thema), hexRgb(jetonMemo("--flaeche-hoch", thema))), "texte de l'aperçu").toBeGreaterThanOrEqual(4.5);
    });
  }
  it("« Erinnern », « Über Team senden » et les filtres font 44 px (375 et 1500 px, cascade de toute l'app)", () => {
    for (const breite of [375, 1500]) {
      for (const k of ["tb-knopf", "tb-knopf-prim"]) {
        const m = R.rechnen(PILE("hell", el("div", "tb-stand"), el("ul", "tb-stand-liste"), el("li", "tb-stand-person"), el("div", "tb-stand-aktion"), el("button", k)), { breite });
        expect(m.get("min-height").wert, k + " @" + breite).toBe("var(--tap)");
        expect(m.get("min-width").wert, k + " @" + breite).toBe("var(--tap)");
        const f = R.rechnen(PILE("hell", el("div", "tb-stand"), el("div", "tb-werkzeug", "tb-stand-filter"), el("button", k)), { breite });
        expect(f.get("min-height").wert, "filtre " + k + " @" + breite).toBe("var(--tap)");
      }
    }
    expect(R.jeton("--tap", "hell")).toMatch(/^(4[4-9]|[5-9]\d)px$/);
  });
  it("la pastille ne coupe jamais une date, le nom passe à la ligne, rien ne sort du cadre", () => {
    expect(DECLS.find((d) => d.sel === ".tb-stand-chip" && d.prop === "white-space").value).toBe("nowrap");
    expect(DECLS.find((d) => d.sel === ".tb-stand-name" && d.prop === "overflow-wrap").value).toBe("break-word");
    for (const k of [".tb-stand-person", ".tb-stand-liste", ".tb-stand-tage", ".tb-stand-vorschau"]) {
      expect(DECLS.find((d) => d.sel === k && d.prop === "min-width").value, k).toBe("0");
    }
  });
});

describe("⑧ A+2 : Datenschutz (§18) — la carte Art. 13, « Meine Daten », « Schwärzen »", () => {
  const DS = ["tb-datenschutz", "tb-datenschutz-kopf", "tb-datenschutz-text", "tb-datenschutz-aktion", "tb-meine-daten",
    "tb-meine-daten-jahr", "tb-meine-daten-tag", "tb-korrektur", "tb-korrektur--geschwaerzt", "tb-schwaerzen", "tb-geschwaerzt"];
  const regel = (sel) => DECLS.filter((d) => d.sel === sel || d.sel.split(",").includes(sel));
  const wert = (sel, prop) => (regel(sel).find((d) => d.prop === prop && !d.at) || {}).value;

  it("les classes de la fiche sont au contrat §4 et déclarées, dans la feuille du module et dans celle de l'app", () => {
    expect(DS.filter((k) => !KLASSEN.includes(k))).toEqual([]);
    expect(DS.filter((k) => !deklariert(TAGESBERICHT_CSS, k) || !deklariert(css, k))).toEqual([]);
  });
  it("la section 18 est posée avant 17, qui reste la dernière (banc ⑦)", () => {
    const a = TAGESBERICHT_CSS.indexOf("/* — 18 ·");
    expect(a).toBeGreaterThan(TAGESBERICHT_CSS.indexOf("/* — 15 ·"));
    expect(a).toBeLessThan(TAGESBERICHT_CSS.indexOf("/* — 17 ·"));
    expect(TAGESBERICHT_CSS.slice(0, a)).not.toMatch(/tb-(datenschutz|meine-daten|korrektur|schwaerzen|geschwaerzt)/);
  });
  for (const thema of THEMEN) {
    it(`[${thema}] le texte du Hinweis, les liens, les vermerks, « Schwärzen » et « — geschwärzt — » se lisent (≥ 4,5:1)`, () => {
      const F = "var(--flaeche)", H = "var(--flaeche-hoch)";
      const paires = [
        ["datenschutz-text>p", wert(".tb-datenschutz-text>p", "color"), F],
        ["datenschutz-kopf>span", wert(".tb-datenschutz-kopf>span", "color"), F],
        ["meine-daten h4", wert(".tb-meine-daten :is(h4,h5,h6)", "color"), F],
        ["meine-daten-tag", wert(".tb-meine-daten-tag", "color"), H],
        ["meine-daten-tag h5", wert(".tb-meine-daten :is(h4,h5,h6)", "color"), H],
        ["korrektur", wert(".tb-korrektur", "color"), H],
        ["korrektur--geschwaerzt", wert(".tb-korrektur--geschwaerzt", "color"), H],
        ["schwaerzen", wert(".tb-schwaerzen", "color"), wert(".tb-schwaerzen", "background")],
        ["schwaerzen:hover", wert(".tb-schwaerzen", "color"), wert(".tb-schwaerzen:hover", "background")],
        ["schwaerzen sur la carte de tâche", wert(".tb-schwaerzen", "color"), H],
        ["geschwaerzt sur la carte de tâche", wert(".tb-geschwaerzt", "color"), H],
        ["geschwaerzt sur la surface", wert(".tb-geschwaerzt", "color"), F],
        ["lien (button.tb-hinweis)", "var(--tx-muted)", F],
      ];
      for (const [n, e, f] of paires) { expect(e, n + " encre").toBeTruthy(); expect(f, n + " fond").toBeTruthy(); }
      const faux = paires.filter(([, e, f]) => kon(auswerten(e, {}, thema), auswerten(f, {}, thema)) < 4.5)
        .map(([n, e, f]) => `${n} = ${kon(auswerten(e, {}, thema), auswerten(f, {}, thema)).toFixed(2)}`);
      expect(faux).toEqual([]);
    });
  }
  it("« Verstanden », « Schwärzen », « Verlauf schwärzen », « Anzeigen », « Als Datei herunterladen » et les liens font 44 px (375 et 1500 px, cascade de toute l'app)", () => {
    for (const breite of [375, 1500]) {
      const ziele = [
        ["Verstanden", [el("section", "tb-datenschutz"), el("div", "tb-datenschutz-aktion"), el("button", "tb-knopf", "tb-knopf-prim")]],
        ["Schließen", [el("section", "tb-datenschutz"), el("div", "tb-datenschutz-aktion"), el("button", "tb-knopf")]],
        ["Schwärzen (lecteur)", [el("article", "tb-thema"), el("div", "tb-feld"), el("button", "tb-schwaerzen")]],
        ["Verlauf schwärzen", [el("section", "tb-meine-daten"), el("section", "tb-meine-daten-jahr"), el("article", "tb-meine-daten-tag"), el("button", "tb-schwaerzen")]],
        ["Anzeigen / Datei", [el("section", "tb-meine-daten"), el("section", "tb-meine-daten-jahr"), el("div", "tb-werkzeug"), el("button", "tb-knopf")]],
        ["Datenschutzhinweis / Meine Daten", [el("div", "tb-werkzeug"), el("button", "tb-hinweis")]],
      ];
      for (const [n, els] of ziele) {
        const m = R.rechnen(PILE("hell", ...els), { breite });
        expect((m.get("min-height") || {}).wert, n + " @" + breite).toBe("var(--tap)");
      }
      const s = R.rechnen(PILE("hell", el("button", "tb-schwaerzen")), { breite });
      expect(s.get("min-width").wert).toBe("var(--tap)");
    }
    // TÉMOIN : le champ vidé est un texte, pas une cible
    expect(R.rechnen(PILE("hell", el("span", "tb-geschwaerzt")), { breite: 375 }).get("min-height")).toBeUndefined();
  });
  it("rien ne déborde à 360 px : cadres à min-width 0, le texte passe à la ligne, aucune largeur fixe", () => {
    for (const k of [".tb-datenschutz", ".tb-meine-daten", ".tb-datenschutz-kopf", ".tb-datenschutz-text", ".tb-datenschutz-aktion",
      ".tb-meine-daten-jahr", ".tb-meine-daten-tag"]) expect(wert(k, "min-width"), k).toBe("0");
    for (const k of [".tb-datenschutz", ".tb-datenschutz-text>p", ".tb-korrektur", ".tb-meine-daten li"]) expect(wert(k, "overflow-wrap"), k).toBe("break-word");
    expect(wert(".tb-datenschutz", "max-width")).toBe("100%");
    for (const k of [".tb-datenschutz-kopf", ".tb-datenschutz-aktion"]) expect(wert(k, "flex-wrap"), k).toBe("wrap");
    const sec = TAGESBERICHT_CSS.slice(TAGESBERICHT_CSS.indexOf("/* — 18 ·"), TAGESBERICHT_CSS.indexOf("/* — 17 ·"));
    expect(sec).not.toMatch(/(?<![\w-])(width|min-width):\s*\d{3,}px/);
    expect(sec).not.toMatch(/white-space:\s*nowrap/);
  });
});

describe("⑨ F1 : la saisie éclair (§19) — puces, Geplant, repli, barre collante, deux colonnes, entwürfe", () => {
  const F1 = ["tb-status-puecke", "tb-status-puck", "tb-status-puck--an", "tb-status-puck--zuletzt", "tb-zeit-wieimmer", "tb-geplant-block",
    "tb-geplant-kopf", "tb-geplant-punkt", "tb-geplant-text", "tb-geplant-aktion", "tb-thema--zu", "tb-thema-vorschau", "tb-thema-umschalter",
    "tb-schnell-leiste", "tb-schnell-stand", "tb-schnell-aktion", "tb-konflikt-zwei", "tb-konflikt-spalte", "tb-entwuerfe"];
  const regel = (sel) => DECLS.filter((d) => d.sel === sel || d.sel.split(",").includes(sel));
  const wert = (sel, prop, at = "") => (regel(sel).find((d) => d.prop === prop && d.at === at) || {}).value;
  const SEC = TAGESBERICHT_CSS.slice(TAGESBERICHT_CSS.indexOf("/* — 19 ·"), TAGESBERICHT_CSS.indexOf("/* — 17 ·"));

  it("les classes de la fiche 3 sont au contrat §4 et déclarées, dans la feuille du module et dans celle de l'app", () => {
    expect(F1.filter((k) => !KLASSEN.includes(k))).toEqual([]);
    expect(F1.filter((k) => !deklariert(TAGESBERICHT_CSS, k) || !deklariert(css, k))).toEqual([]);
  });
  it("la section 19 est posée après 18 et avant 17, qui reste la dernière (banc ⑦) ; rien de F1 ailleurs", () => {
    const a = TAGESBERICHT_CSS.indexOf("/* — 19 ·");
    expect(a).toBeGreaterThan(TAGESBERICHT_CSS.indexOf("/* — 18 ·"));
    expect(a).toBeLessThan(TAGESBERICHT_CSS.indexOf("/* — 17 ·"));
    const ailleurs = TAGESBERICHT_CSS.replace(SEC, "");
    for (const k of F1) expect(deklariert(ailleurs, k), k).toBe(false);
  });
  it("la seule position collante : .tb-schnell-leiste, bottom 0, opaque ; statique au téléphone tant qu'un champ du jour a le focus", () => {
    const klebt = DECLS.filter((d) => d.prop === "position" && /sticky|fixed/.test(d.value));
    expect(klebt.map((d) => d.sel + "|" + d.at)).toEqual([".tb-schnell-leiste|"]);
    expect(wert(".tb-schnell-leiste", "bottom")).toBe("0");
    expect(wert(".tb-schnell-leiste", "background")).toBe("var(--flaeche)");
    expect(DECLS.filter((d) => d.prop === "z-index")).toEqual([]);
    // R1 k1jh : le repli :focus-within ne vit que sous @supports not selector(:has(…)) — banc suivant
    const statisch = DECLS.filter((d) => d.prop === "position" && d.value === "static" && !/^not selector\(:has\(/.test(d.at));
    // FIX9 · M3-4 n°1 : seul le focus d'un CHAMP (le clavier) rend la barre statique — jamais celui d'un bouton (puce, Wie immer…)
    expect(statisch.map((d) => d.sel + "|" + d.at)).toEqual([".tb-tag:has(:is(textarea,input):focus)>.tb-schnell-leiste|(max-width:639.98px)"]);
    expect(statisch.some((d) => /focus-within/.test(d.sel))).toBe(false);
  });
  it("R1 k1jh : au téléphone, les DEUX sélecteurs — :has() (navigateur moderne) ET le repli :focus-within, seul sous @supports not selector(:has(…))", () => {
    // chaque règle `position: static` de la barre, avec la chaîne de ses @-règles (de l'intérieur vers l'extérieur)
    const regeln = [];
    ARBRE.walkDecls((d) => {
      if (d.prop !== "position" || d.value !== "static" || !/tb-schnell-leiste/.test(d.parent.selector || "")) return;
      const kette = [];
      for (let p = d.parent.parent; p && p.type === "atrule"; p = p.parent) kette.push("@" + p.name + " " + p.params.replace(/\s+/g, " ").trim());
      regeln.push({ sel: d.parent.selector.replace(/\s+/g, " ").trim(), kette });
    });
    const modern = regeln.find((r) => /:has\(/.test(r.sel));
    const repli = regeln.find((r) => /:focus-within/.test(r.sel));
    expect(modern, "règle :has()").toBeTruthy();
    expect(repli, "repli :focus-within (sans lui, Safari < 15.4 garde la barre collante sur le clavier)").toBeTruthy();
    expect(regeln).toHaveLength(2);
    expect(modern.kette).toEqual(["@media (max-width:639.98px)"]);
    expect(repli.sel).toBe(".tb-tag:focus-within>.tb-schnell-leiste:not(:focus-within)");   // un focus DANS la barre la laisse collante
    expect(repli.kette).toEqual(["@supports not selector(:has(a))", "@media (max-width:639.98px)"]);
    // jamais dans une même liste : un navigateur sans :has() jetterait la règle entière
    expect(/:has\(/.test(repli.sel) || /focus-within/.test(modern.sel)).toBe(false);
    // le moteur de cascade du banc (navigateur moderne) ignore @supports : le focus d'un bouton laisse la barre collante
    const knopf = R.rechnen(PILE("hell", el("div", "tb-tag"), el("div", "tb-schnell-leiste")), { breite: 390 });
    expect(knopf.get("position").wert).toBe("sticky");
  });
  it("R3 k1jh : la fiche de la clé décrit la barre SERVIE (40001 = « Neu laden » seul, « Noch nichts gespeichert », .mobbar, Josan, :has() + repli) et le banc à 480 px", () => {
    const fiche = lire("docs/schalter/tagesbericht-schnell.md");
    const leiste = fiche.slice(fiche.indexOf("- **Untere Leiste**"), fiche.indexOf("- **40001 in zwei Spalten**"));
    expect(leiste.length).toBeGreaterThan(0);
    expect(leiste).not.toMatch(/40001: Hinweis und „Neu laden“ in der Leiste\./);          // la phrase d'avant FIX9
    expect(leiste).toMatch(/„Neu laden“ als einzigem Knopf/);
    expect(leiste).toMatch(/„Tag fertig“ und „Nächster offener Tag“ werden \*\*nicht\*\* gezeigt/);
    expect(leiste).toMatch(/Noch nichts gespeichert/);
    // les sélecteurs et les seuils cités sont ceux de la feuille
    for (const s of [".tb-tag:has(:is(textarea,input):focus)", ".tb-tag:focus-within>.tb-schnell-leiste:not(:focus-within)", "@supports not selector(:has(a))",
      "calc(var(--mobbar-raum,0px) + var(--sp-1) + var(--sicher-unten,0px))", "calc(56px + var(--sp-4) + var(--sp-2))"]) {
      expect(leiste, "fiche : " + s).toContain(s);
      expect(TAGESBERICHT_CSS, "feuille : " + s).toContain(s);
    }
    expect(leiste).toMatch(/≤ 620 px/);
    expect(leiste).toMatch(/Ab 621 px/);
    expect(fiche).toMatch(/360 \/ 390 \/ 480 \/ 1500 px, hell und dunkel/);
  });
  it("FIX9 · B1 : au téléphone (≤ 620 px, la barre mobile fixe de la coque), la barre colle AU-DESSUS de .mobbar ; au bureau, elle laisse la place du rond Josan", () => {
    expect(wert(".tb-schnell-leiste", "bottom", "(max-width:620.98px)")).toBe("calc(var(--mobbar-raum,0px) + var(--sp-1) + var(--sicher-unten,0px))");
    expect(wert(".tb-schnell-leiste", "bottom")).toBe("0");                       // sans barre mobile : le bord de l'écran
    expect(wert(".tb-schnell-leiste", "padding-inline-end", "(min-width:620.99px)")).toBe("calc(56px + var(--sp-4) + var(--sp-2))");   // .jd-knopf 56 px à --sp-4 du bord
    expect(wert(".tb-schnell-leiste", "padding-inline-end", "(max-width:620.98px)")).toBeUndefined();   // au téléphone, le rond vit dans .mobbar
  });
  it("40001 : deux colonnes ≥ 640 px, une seule en dessous ; les boutons sur toute la ligne", () => {
    expect(wert(".tb-konflikt-zwei", "grid-template-columns")).toBe("repeat(2,minmax(0,1fr))");
    expect(wert(".tb-konflikt-zwei", "grid-template-columns", "(max-width:639.98px)")).toBe("minmax(0,1fr)");
    expect(wert(".tb-konflikt-zwei>.tb-werkzeug", "grid-column")).toBe("1/-1");
  });
  for (const thema of THEMEN) {
    it(`[${thema}] puce choisie, puce entourée, Punkt, aperçu, barre, deux colonnes et entwürfe se lisent (≥ 4,5:1)`, () => {
      const F = "var(--flaeche)", H = "var(--flaeche-hoch)";
      const paires = [
        ["status-puck", wert(".tb-status-puck", "color"), wert(".tb-status-puck", "background")],
        ["status-puck:hover", wert(".tb-status-puck", "color"), wert(".tb-status-puck:hover", "background")],
        ["status-puck--zuletzt", wert(".tb-status-puck--zuletzt", "color"), wert(".tb-status-puck", "background")],
        ["status-puck--zuletzt (liseré)", "var(--akzent-tx)", wert(".tb-status-puck", "background")],
        ["status-puck--an", wert(".tb-status-puck--an", "color"), wert(".tb-status-puck--an", "background")],
        ["geplant-text", wert(".tb-geplant-text", "color"), wert(".tb-geplant-block", "background")],
        ["geplant-kopf h3", wert(".tb-geplant-kopf>h3", "color"), wert(".tb-geplant-block", "background")],
        ["thema-umschalter", wert(".tb-thema-umschalter", "color"), H],
        ["thema-umschalter:hover", wert(".tb-thema-umschalter:hover", "color"), H],
        ["thema-vorschau", wert(".tb-thema-vorschau", "color"), H],
        ["schnell-leiste", wert(".tb-schnell-leiste", "color"), wert(".tb-schnell-leiste", "background")],
        ["schnell-stand (tb-gespeichert)", "var(--st-ok)", "var(--st-ok-fl)"],
        ["konflikt-spalte", wert(".tb-konflikt-spalte", "color"), wert(".tb-konflikt-zwei", "background")],
        ["konflikt-spalte sur la carte", wert(".tb-konflikt-spalte", "color"), H],
        ["entwuerfe", wert(".tb-entwuerfe", "color"), wert(".tb-entwuerfe", "background")],
        ["feld-label dans les colonnes", "var(--tx-body)", wert(".tb-konflikt-zwei", "background")],
      ];
      for (const [n, e, f] of paires) { expect(e, n + " encre").toBeTruthy(); expect(f, n + " fond").toBeTruthy(); }
      const faux = paires.filter(([, e, f]) => kon(auswerten(e, {}, thema), auswerten(f, {}, thema)) < 4.5)
        .map(([n, e, f]) => `${n} = ${kon(auswerten(e, {}, thema), auswerten(f, {}, thema)).toFixed(2)}`);
      expect(faux).toEqual([]);
      // FIX9 · M3-4 n°8 : la puce choisie se détache de la surface (fond de la puce au repos, carte) à 4,5:1 au moins, clair ET sombre
      const anFond = auswerten(wert(".tb-status-puck--an", "background"), {}, thema);
      for (const surf of [wert(".tb-status-puck", "background"), F, H]) expect(kon(anFond, auswerten(surf, {}, thema)), "puce choisie / " + surf).toBeGreaterThanOrEqual(4.5);
      // la puce choisie se distingue de la puce au repos (fond), l'entourée par son liseré (≥ 3:1 sur la surface)
      expect(wert(".tb-status-puck--an", "background")).not.toBe(wert(".tb-status-puck", "background"));
      expect(kon(auswerten("var(--akzent-tx)", {}, thema), auswerten(F, {}, thema))).toBeGreaterThanOrEqual(3);
    });
  }
  it("chaque cible fait 44 px : puces, « Wie immer », Erledigt/Noch offen/Entfällt, « Alles wie geplant », la ligne repliée, « Tag fertig », les entwürfe (375 et 1500 px, cascade de toute l'app)", () => {
    for (const breite of [375, 1500]) {
      const ziele = [
        ["puce", [el("div", "tb-tag-status"), el("div", "tb-status-puecke"), el("button", "tb-status-puck")]],
        ["puce choisie", [el("div", "tb-status-puecke"), el("button", "tb-status-puck", "tb-status-puck--an")]],
        ["Wie immer", [el("header", "tb-tag-kopf"), el("button", "tb-knopf", "tb-zeit-wieimmer")]],
        ["Erledigt", [el("section", "tb-geplant-block"), el("li", "tb-geplant-punkt"), el("div", "tb-geplant-aktion"), el("button", "tb-knopf")]],
        ["Alles wie geplant", [el("section", "tb-geplant-block"), el("header", "tb-geplant-kopf"), el("button", "tb-knopf")]],
        ["ligne repliée", [el("article", "tb-thema", "tb-thema--zu"), el("header", "tb-thema-kopf"), el("h4"), el("button", "tb-thema-umschalter")]],
        ["Tag fertig", [el("div", "tb-schnell-leiste"), el("div", "tb-schnell-aktion"), el("button", "tb-knopf", "tb-knopf-prim")]],
        ["Nächster offener Tag", [el("div", "tb-schnell-leiste"), el("div", "tb-schnell-aktion"), el("button", "tb-knopf")]],
        ["Neu laden", [el("div", "tb-schnell-leiste"), el("div", "tb-fehler"), el("button", "tb-knopf")]],
        ["Meine übernehmen", [el("div", "tb-konflikt-zwei"), el("div", "tb-werkzeug"), el("button", "tb-knopf", "tb-knopf-prim")]],
        ["entwurf öffnen", [el("div", "tb-entwuerfe"), el("button", "tb-knopf")]],
        ["Alle aufklappen", [el("div", "tb-werkzeug"), el("button", "tb-knopf")]],
      ];
      for (const [n, els] of ziele) {
        const m = R.rechnen(PILE("hell", ...els), { breite });
        expect((m.get("min-height") || {}).wert, n + " @" + breite).toBe("var(--tap)");
        expect((m.get("min-width") || {}).wert, n + " @" + breite).toBe("var(--tap)");
      }
    }
    // TÉMOIN : le texte d'un Punkt n'est pas une cible
    expect(R.rechnen(PILE("hell", el("p", "tb-geplant-text")), { breite: 375 }).get("min-height")).toBeUndefined();
  });
  it("rien ne déborde à 360 px : cadres à min-width 0, passage à la ligne, aucune largeur fixe, aucune coupe", () => {
    for (const k of [".tb-status-puecke", ".tb-geplant-block", ".tb-geplant-kopf", ".tb-geplant-punkt", ".tb-geplant-text", ".tb-geplant-aktion",
      ".tb-schnell-leiste", ".tb-schnell-stand", ".tb-schnell-aktion", ".tb-konflikt-zwei", ".tb-konflikt-spalte", ".tb-entwuerfe", ".tb-thema-vorschau"]) {
      expect(wert(k, "min-width"), k).toBe("0");
    }
    for (const k of [".tb-status-puecke", ".tb-geplant-kopf", ".tb-geplant-aktion", ".tb-schnell-leiste", ".tb-schnell-aktion", ".tb-entwuerfe", ".tb-thema-umschalter"]) {
      expect(wert(k, "flex-wrap"), k).toBe("wrap");
    }
    for (const k of [".tb-geplant-block", ".tb-geplant-text", ".tb-schnell-stand", ".tb-konflikt-spalte", ".tb-entwuerfe", ".tb-thema-umschalter", ".tb-status-puck", ".tb-thema-vorschau"]) {
      expect(wert(k, "overflow-wrap"), k).toBe("break-word");
    }
    expect(SEC).not.toMatch(/(?<![\w-])(width|min-width|max-width):\s*\d{3,}px/);
    expect(SEC).not.toMatch(/white-space:\s*nowrap|text-overflow|ellipsis/);
    // le champ d'écriture ne rétrécit jamais (ordre A11) : §19 ne touche ni tb-schreib* ni tb-feld-text
    expect(SEC).not.toMatch(/tb-schreib|tb-feld-text/);
  });
});

describe("⑩ G3 : Lernen (§21) — les propositions de tâches fixes, par fonction", () => {
  const LERNEN = ["tb-lernen", "tb-lernen-kopf", "tb-lernen-meta", "tb-lernen-gruppe", "tb-lernen-gruppe-titel", "tb-lernen-liste",
    "tb-lernen-vorschlag", "tb-lernen-text", "tb-lernen-form", "tb-lernen-aktion"];
  const regel = (sel) => DECLS.filter((d) => d.sel === sel || d.sel.split(",").includes(sel));
  const wert = (sel, prop) => (regel(sel).find((d) => d.prop === prop && !d.at) || {}).value;

  it("les classes sont au contrat §4 et déclarées, dans la feuille du module et dans celle de l'app", () => {
    expect(LERNEN.filter((k) => !KLASSEN.includes(k))).toEqual([]);
    expect(KLASSEN.filter((k) => k.startsWith("tb-lernen")).sort()).toEqual([...LERNEN].sort());
    expect(LERNEN.filter((k) => !deklariert(TAGESBERICHT_CSS, k) || !deklariert(css, k))).toEqual([]);
  });
  it("la section 21 est posée après 18, avant 19 (F1) et 17, qui reste la dernière (banc ⑦)", () => {
    const a = TAGESBERICHT_CSS.indexOf("/* — 21 ·");
    expect(a).toBeGreaterThan(TAGESBERICHT_CSS.indexOf("/* — 18 ·"));
    expect(a).toBeLessThan(TAGESBERICHT_CSS.indexOf("/* — 19 ·"));
    expect(a).toBeLessThan(TAGESBERICHT_CSS.indexOf("/* — 17 ·"));
    expect(TAGESBERICHT_CSS.slice(0, a)).not.toMatch(/\.tb-lernen/);
  });
  for (const thema of THEMEN) {
    it(`[${thema}] le texte proposé, la preuve, l'en-tête et le titre de fonction se lisent (≥ 4,5:1)`, () => {
      const F = "var(--flaeche)";
      const paires = [
        ["lernen-text", wert(".tb-lernen-text", "color"), wert(".tb-lernen-vorschlag", "background")],
        ["lernen-meta (carte)", wert(".tb-lernen-meta", "color"), wert(".tb-lernen-vorschlag", "background")],
        ["lernen-meta (surface)", wert(".tb-lernen-meta", "color"), F],
        ["lernen-kopf h3", wert(".tb-lernen-kopf>h3", "color"), F],
        ["lernen-gruppe-titel", wert(".tb-lernen-gruppe-titel", "color"), F],
      ];
      for (const [n, e, f] of paires) { expect(e, n + " encre").toBeTruthy(); expect(f, n + " fond").toBeTruthy(); }
      const faux = paires.filter(([, e, f]) => kon(auswerten(e, {}, thema), auswerten(f, {}, thema)) < 4.5)
        .map(([n, e, f]) => `${n} = ${kon(auswerten(e, {}, thema), auswerten(f, {}, thema)).toFixed(2)}`);
      expect(faux).toEqual([]);
    });
  }
  it("les gestes font 44 px (375 et 1500 px, cascade de toute l'app)", () => {
    for (const breite of [375, 1500]) {
      for (const k of ["tb-knopf", "tb-knopf-prim"]) {
        const m = R.rechnen(PILE("hell", el("section", "tb-lernen"), el("ul", "tb-lernen-liste"), el("li", "tb-lernen-vorschlag"), el("div", "tb-lernen-aktion"), el("button", k)), { breite });
        expect(m.get("min-height").wert, k + " @" + breite).toBe("var(--tap)");
        expect(m.get("min-width").wert, k + " @" + breite).toBe("var(--tap)");
        const f = R.rechnen(PILE("hell", el("li", "tb-lernen-vorschlag"), el("div", "tb-lernen-form"), el("div", "tb-lernen-aktion"), el("button", k)), { breite });
        expect(f.get("min-height").wert, "form " + k + " @" + breite).toBe("var(--tap)");
      }
    }
  });
  it("rien ne déborde à 360 px : cadres à min-width 0, le texte passe à la ligne, aucune largeur fixe", () => {
    for (const k of [".tb-lernen", ".tb-lernen-kopf", ".tb-lernen-gruppe", ".tb-lernen-liste", ".tb-lernen-vorschlag", ".tb-lernen-form", ".tb-lernen-aktion"]) {
      expect(wert(k, "min-width"), k).toBe("0");
    }
    for (const k of [".tb-lernen-text", ".tb-lernen-meta", ".tb-lernen-gruppe-titel", ".tb-lernen-kopf>h3"]) expect(wert(k, "overflow-wrap"), k).toBe("break-word");
    expect(wert(".tb-lernen-aktion", "flex-wrap")).toBe("wrap");
    const sec = TAGESBERICHT_CSS.slice(TAGESBERICHT_CSS.indexOf("/* — 21 ·"), TAGESBERICHT_CSS.indexOf("/* — 19 ·"));
    expect(sec).not.toMatch(/(?<![\w-])(width|min-width):\s*\d{3,}px/);
    expect(sec).not.toMatch(/white-space:\s*nowrap/);
  });
});

// ------------------------------------------------------------------ D3 · la Vertretung (§20)
describe("⑪ D3 : la Vertretung (§20) — « Funktion zu vertreten » en --st-info, « ungedeckt » en alerte", () => {
  const VERTR = ["tb-vertr", "tb-vertr-titel", "tb-vertr-untertitel", "tb-vertr-teil", "tb-vertr-block", "tb-vertr-block-titel", "tb-vertr-text",
    "tb-vertr-themen", "tb-vertr-uebergabe", "tb-vertr-von", "tb-vertr-notiz", "tb-vertr-nichtdran", "tb-vertr-summary", "tb-vertr-liste",
    "tb-vertr-fenster", "tb-vertr-luecke", "tb-vertr-form", "tb-vertr-check", "tb-vertr-plan", "tb-vertr-alarm", "tb-vertr-hinweise",
    "tb-vertr-hinweis", "tb-vertr-hinweis--alarm", "tb-vertr-zelle--gehalten", "tb-vertr-zelle--vertreten", "tb-vertr-zelle--ungedeckt",
    "tb-vertr-last", "tb-vertr-last--hoch", "tb-vertr-meldung"];
  it("les classes tb-vertr-* sont au contrat §4 et déclarées, dans la feuille du module et dans celle de l'app", () => {
    expect(KLASSEN.filter((k) => k.startsWith("tb-vertr")).sort()).toEqual([...VERTR].sort());
    expect(VERTR.filter((k) => !deklariert(TAGESBERICHT_CSS, k) || !deklariert(css, k))).toEqual([]);
  });
  it("la section 20 est après 15, AVANT 18, 19 et 17, qui reste la dernière ; rien de D3 ailleurs", () => {
    const a = TAGESBERICHT_CSS.indexOf("/* — 20 ·"), b = TAGESBERICHT_CSS.indexOf("/* — 17 ·"), c = TAGESBERICHT_CSS.indexOf("/* — 18 ·");
    expect(a).toBeGreaterThan(TAGESBERICHT_CSS.indexOf("/* — 15 ·"));
    expect(a).toBeLessThan(c);
    expect(a).toBeLessThan(b);
    expect(TAGESBERICHT_CSS.indexOf("/* — 20 ·", a + 1)).toBe(-1);
    expect(TAGESBERICHT_CSS.slice(0, a)).not.toMatch(/tb-vertr/);
    expect(TAGESBERICHT_CSS.slice(c)).not.toMatch(/tb-vertr/);
  });
  it("le bloc « zu vertreten » est en couleur d'information (jamais une couleur de statut d'absence)", () => {
    const fond = DECLS.find((d) => d.sel === ".tb-vertr-block" && d.prop === "background");
    expect(fond.value).toBe("var(--st-info-fl)");
    expect(DECLS.find((d) => d.sel === ".tb-vertr-block-titel" && d.prop === "color").value).toBe("var(--st-info)");
    expect(DECLS.filter((d) => /tb-vertr/.test(d.sel)).some((d) => /tb-st\b|tb-status-/.test(d.value + d.sel))).toBe(false);
  });
  for (const thema of THEMEN) {
    it(`[${thema}] encres sur leurs fonds ≥ 4,5:1 (bloc, ungedeckt, charge haute, Übergabe, hinweis)`, () => {
      const paare = [["--st-info", "--st-info-fl"], ["--tinte", "--st-info-fl"], ["--st-gefahr", "--st-gefahr-fl"], ["--st-warn", "--st-warn-fl"],
        ["--tinte", "--st-warn-fl"], ["--akzent-tx", "--flaeche"], ["--tinte", "--flaeche-hoch"], ["--tx-body", "--flaeche"], ["--st-gefahr", "--flaeche"]];
      for (const [ink, grund] of paare) {
        const k = kon(auswerten(`var(${ink})`, {}, thema), auswerten(`var(${grund})`, {}, thema));
        expect(k, `${ink} sur ${grund}`).toBeGreaterThanOrEqual(4.5);
      }
    });
  }
  it("cibles 44 px : le résumé replié, la case « Ende offen », les boutons du bloc (375 et 1500 px)", () => {
    for (const breite of [375, 1500]) {
      const s = R.rechnen(PILE("hell", el("section", "tb-vertr"), el("details", "tb-vertr-nichtdran"), el("summary", "tb-vertr-summary")), { breite });
      expect(s.get("min-height").wert, "summary @" + breite).toBe("var(--tap)");
      const c = R.rechnen(PILE("hell", el("form", "tb-vertr-form"), el("label", "tb-vertr-check")), { breite });
      expect(c.get("min-height").wert, "check @" + breite).toBe("var(--tap)");
      const k = R.rechnen(PILE("hell", el("div", "tb-vertr-block"), el("div", "tb-werkzeug"), el("button", "tb-knopf")), { breite });
      expect(k.get("min-height").wert, "knopf @" + breite).toBe("var(--tap)");
    }
  });
  it("rien ne déborde : min-width:0 sur les cadres, la note passe à la ligne, le plan défile dans tb-matrix", () => {
    for (const k of [".tb-vertr-block", ".tb-vertr-liste", ".tb-vertr-fenster", ".tb-vertr-form", ".tb-vertr-uebergabe"]) {
      expect(DECLS.find((d) => d.sel === k && d.prop === "min-width").value, k).toBe("0");
    }
    expect(DECLS.find((d) => d.sel === ".tb-vertr-notiz" && d.prop === "white-space").value).toBe("pre-wrap");
    expect(DECLS.find((d) => d.sel === ".tb-vertr-notiz" && d.prop === "overflow-wrap").value).toBe("break-word");
  });
});

// ------------------------------------------------------------------ C1-c · Wochenvorrat (§27)
describe("⑫ C1-c : Wochenvorrat (§27) — la réserve de la KW", () => {
  const VR = ["tb-vorrat", "tb-vorrat-kopf", "tb-vorrat-unter", "tb-vorrat-funktion", "tb-vorrat-funktion--vertretung", "tb-vorrat-thema",
    "tb-vorrat-thema-titel", "tb-vorrat-liste", "tb-vorrat-fall", "tb-vorrat-fall--rot", "tb-vorrat-fall--orange", "tb-vorrat-fall--info",
    "tb-vorrat-text", "tb-vorrat-meta", "tb-vorrat-aufgabe", "tb-vorrat-aktion", "tb-vorrat-meldung", "tb-vorrat-quelle"];
  const regel = (sel) => DECLS.filter((d) => d.sel === sel || d.sel.split(",").includes(sel));
  const wert = (sel, prop) => (regel(sel).find((d) => d.prop === prop && !d.at) || {}).value;

  it("les classes sont au contrat §4 et déclarées, dans la feuille du module et dans celle de l'app", () => {
    expect(VR.filter((k) => !KLASSEN.includes(k))).toEqual([]);
    expect(KLASSEN.filter((k) => k.startsWith("tb-vorrat")).sort()).toEqual([...VR].sort());
    expect(VR.filter((k) => !deklariert(TAGESBERICHT_CSS, k) || !deklariert(css, k))).toEqual([]);
  });
  it("la section 27 est posée après 19 (F1) et 18, avant 17 (qui reste la dernière)", () => {
    const a = TAGESBERICHT_CSS.indexOf("/* — 27 ·");
    expect(a).toBeGreaterThan(TAGESBERICHT_CSS.indexOf("/* — 18 ·"));
    expect(a).toBeGreaterThan(TAGESBERICHT_CSS.indexOf("/* — 19 ·"));
    expect(a).toBeLessThan(TAGESBERICHT_CSS.indexOf("/* — 17 ·"));
    expect(TAGESBERICHT_CSS.slice(0, a)).not.toMatch(/tb-vorrat/);
  });
  for (const thema of THEMEN) {
    it(`[${thema}] texte, objets, « Aufgabe läuft », titres et messages se lisent (≥ 4,5:1)`, () => {
      const F = "var(--flaeche)", H = "var(--flaeche-hoch)";
      const paires = [
        ["kopf>h3", wert(".tb-vorrat-kopf>h3", "color"), F], ["unter", wert(".tb-vorrat-unter", "color"), F],
        ["funktion>h4", wert(".tb-vorrat-funktion>h4", "color"), F], ["vertretung>h4", wert(".tb-vorrat-funktion--vertretung>h4", "color"), F],
        ["thema-titel", wert(".tb-vorrat-thema-titel", "color"), H], ["text", wert(".tb-vorrat-text", "color"), H],
        ["meta", wert(".tb-vorrat-meta", "color"), H], ["aufgabe", wert(".tb-vorrat-aufgabe", "color"), H],
        ["meldung (surface)", wert(".tb-vorrat-meldung", "color"), F], ["meldung (tâche)", wert(".tb-vorrat-meldung", "color"), H],
        ["quelle", wert(".tb-vorrat-quelle", "color"), F],
      ];
      for (const [n, e, f] of paires) { expect(e, n + " encre").toBeTruthy(); expect(f, n + " fond").toBeTruthy(); }
      const faux = paires.filter(([, e, f]) => kon(auswerten(e, {}, thema), auswerten(f, {}, thema)) < 4.5)
        .map(([n, e, f]) => `${n} = ${kon(auswerten(e, {}, thema), auswerten(f, {}, thema)).toFixed(2)}`);
      expect(faux).toEqual([]);
    });
  }
  it("« In Geplant übernehmen », « Als Aufgabe » et le choix du jour font 44 px (375 et 1500 px, cascade de toute l'app)", () => {
    for (const breite of [375, 1500]) {
      for (const k of ["tb-knopf", "tb-knopf-prim"]) {
        const m = R.rechnen(PILE("hell", el("section", "tb-vorrat"), el("ul", "tb-vorrat-liste"), el("li", "tb-vorrat-fall"), el("div", "tb-vorrat-aktion"), el("button", k)), { breite });
        expect(m.get("min-height").wert, k + " @" + breite).toBe("var(--tap)");
        expect(m.get("min-width").wert, k + " @" + breite).toBe("var(--tap)");
      }
      const w = R.rechnen(PILE("hell", el("section", "tb-vorrat"), el("div", "tb-vorrat-aktion"), el("button", "tb-feld-text")), { breite });
      expect((w.get("min-height") || {}).wert, "JosanWahl @" + breite).toBe("var(--tap)");
    }
  });
  it("rien ne déborde à 360 px : cadres à min-width 0, le texte passe à la ligne, aucune largeur fixe, aucun nowrap", () => {
    for (const k of [".tb-vorrat", ".tb-vorrat-kopf", ".tb-vorrat-funktion", ".tb-vorrat-thema", ".tb-vorrat-liste", ".tb-vorrat-fall", ".tb-vorrat-aktion"]) {
      expect(wert(k, "min-width"), k).toBe("0");
    }
    for (const k of [".tb-vorrat", ".tb-vorrat-text", ".tb-vorrat-meta", ".tb-vorrat-thema-titel"]) expect(wert(k, "overflow-wrap"), k).toBe("break-word");
    for (const k of [".tb-vorrat-kopf", ".tb-vorrat-aktion"]) expect(wert(k, "flex-wrap"), k).toBe("wrap");
    const sec = TAGESBERICHT_CSS.slice(TAGESBERICHT_CSS.indexOf("/* — 27 ·"), TAGESBERICHT_CSS.indexOf("/* — 17 ·"));
    expect(sec).not.toMatch(/(?<![\w-])(width|min-width):\s*\d{3,}px/);
    expect(sec).not.toMatch(/white-space:\s*nowrap/);
    expect(ohneKommentare(sec), "ni pastille ni badge").not.toMatch(/badge|pastille|tb-vorrat-zahl/);
  });
});

// ------------------------------------------------------------------ G1 · Aufträge (§26)
describe("⑬ G1 : Aufträge (§26, posée entre 15 et 18, donc avant 19 et 17) — le bloc du jour, l'onglet de la leitung, la tuile par fonction", () => {
  const AU = ["tb-auftrag", "tb-auftrag-kopf", "tb-auftrag-liste", "tb-auftrag-karte", "tb-auftrag-karte--vertretung", "tb-auftrag-titel",
    "tb-auftrag-meta", "tb-auftrag-zustand", "tb-auftrag-zustand--ueberfaellig", "tb-auftrag-zustand--ohne-quittung",
    "tb-auftrag-zustand--uebernommen", "tb-auftrag-aktion", "tb-auftrag-form", "tb-auftrag-frist", "tb-auftrag-uebersicht"];
  const regel = (sel) => DECLS.filter((d) => d.sel === sel || d.sel.split(",").includes(sel));
  const wert = (sel, prop) => (regel(sel).find((d) => d.prop === prop && !d.at) || {}).value;

  it("les classes tb-auftrag* sont au contrat §4 et déclarées, dans la feuille du module et dans celle de l'app", () => {
    expect(AU.filter((k) => !KLASSEN.includes(k))).toEqual([]);
    expect(KLASSEN.filter((k) => k.startsWith("tb-auftrag")).sort()).toEqual([...AU].sort());
    expect(AU.filter((k) => !deklariert(TAGESBERICHT_CSS, k) || !deklariert(css, k))).toEqual([]);
  });
  it("la section 26 est posée après 15 et avant 18 (que ⑧ veut entre 15 et 17), donc avant 21, 19 et 17 ; 17 reste la dernière (banc ⑦)", () => {
    const a = TAGESBERICHT_CSS.indexOf("/* — 26 ·");
    expect(a).toBeGreaterThan(TAGESBERICHT_CSS.indexOf("/* — 15 ·"));
    expect(a).toBeLessThan(TAGESBERICHT_CSS.indexOf("/* — 18 ·"));
    expect(a).toBeLessThan(TAGESBERICHT_CSS.indexOf("/* — 19 ·"));
    expect(a).toBeLessThan(TAGESBERICHT_CSS.indexOf("/* — 17 ·"));
    expect(TAGESBERICHT_CSS.slice(0, a)).not.toMatch(/tb-auftrag/);
    expect(TAGESBERICHT_CSS.slice(TAGESBERICHT_CSS.indexOf("/* — 18 ·"))).not.toMatch(/tb-auftrag/);
  });
  for (const thema of THEMEN) {
    it(`[${thema}] titre, méta, pastilles d'état, en-tête et tuile se lisent (≥ 4,5:1)`, () => {
      const F = "var(--flaeche)", H = "var(--flaeche-hoch)";
      const paires = [
        ["kopf h3", wert(".tb-auftrag-kopf>h3", "color"), F],
        ["kopf span", wert(".tb-auftrag-kopf>span", "color"), F],
        ["titel sur la carte", wert(".tb-auftrag-titel", "color"), H],
        ["meta sur la carte", wert(".tb-auftrag-meta", "color"), H],
        ["meta sur la surface (formulaire)", wert(".tb-auftrag-meta", "color"), F],
        ["zustand", wert(".tb-auftrag-zustand", "color"), wert(".tb-auftrag-zustand", "background")],
        ["zustand überfällig", wert(".tb-auftrag-zustand", "color"), wert(".tb-auftrag-zustand--ueberfaellig", "background")],
        ["zustand ohne Quittung", wert(".tb-auftrag-zustand", "color"), wert(".tb-auftrag-zustand--ohne-quittung", "background")],
        ["zustand übernommen", wert(".tb-auftrag-zustand", "color"), wert(".tb-auftrag-zustand--uebernommen", "background")],
        ["tuile", wert(".tb-auftrag-uebersicht>li", "color"), H],
        ["tuile span", wert(".tb-auftrag-uebersicht>li>span", "color"), H],
      ];
      for (const [n, e, f] of paires) { expect(e, n + " encre").toBeTruthy(); expect(f, n + " fond").toBeTruthy(); }
      const faux = paires.filter(([, e, f]) => kon(auswerten(e, {}, thema), auswerten(f, {}, thema)) < 4.5)
        .map(([n, e, f]) => `${n} = ${kon(auswerten(e, {}, thema), auswerten(f, {}, thema)).toFixed(2)}`);
      expect(faux).toEqual([]);
    });
  }
  it("« Übernehmen », « Auftrag senden », « Abteilung speichern », « Erneut versuchen » font 44 px (375 et 1500 px, cascade de toute l'app)", () => {
    for (const breite of [375, 1500]) {
      for (const k of ["tb-knopf", "tb-knopf-prim"]) {
        for (const huelle of [[el("section", "tb-auftrag"), el("ul", "tb-auftrag-liste"), el("li", "tb-auftrag-karte")], [el("section", "tb-auftrag"), el("div", "tb-auftrag-form")]]) {
          const m = R.rechnen(PILE("hell", ...huelle, el("div", "tb-auftrag-aktion"), el("button", k)), { breite });
          expect(m.get("min-height").wert, k + " @" + breite).toBe("var(--tap)");
          expect(m.get("min-width").wert, k + " @" + breite).toBe("var(--tap)");
        }
      }
    }
  });
  it("rien ne déborde à 360 px : cadres à min-width 0, le texte passe à la ligne, la pastille ne coupe pas, aucune largeur fixe", () => {
    for (const k of [".tb-auftrag", ".tb-auftrag-kopf", ".tb-auftrag-liste", ".tb-auftrag-karte", ".tb-auftrag-meta", ".tb-auftrag-aktion",
      ".tb-auftrag-form", ".tb-auftrag-frist", ".tb-auftrag-uebersicht>li"]) expect(wert(k, "min-width"), k).toBe("0");
    for (const k of [".tb-auftrag", ".tb-auftrag-titel", ".tb-auftrag-meta", ".tb-auftrag-uebersicht>li"]) expect(wert(k, "overflow-wrap"), k).toBe("break-word");
    for (const k of [".tb-auftrag-kopf", ".tb-auftrag-meta", ".tb-auftrag-aktion", ".tb-auftrag-frist"]) expect(wert(k, "flex-wrap"), k).toBe("wrap");
    expect(wert(".tb-auftrag", "max-width")).toBe("100%");
    expect(wert(".tb-auftrag-zustand", "white-space")).toBe("nowrap");
    const sec = TAGESBERICHT_CSS.slice(TAGESBERICHT_CSS.indexOf("/* — 26 ·"), TAGESBERICHT_CSS.indexOf("/* — 18 ·"));
    expect(sec).not.toMatch(/(?<![\w-])(width|min-width):\s*\d{3,}px/);
  });
});

// ------------------------------------------------------------------ G2 · Abläufe (§25)
describe("⑭ G2 : Abläufe (§25) — modèles, dossiers, « Meine Ablauf-Schritte »", () => {
  const AB = ["tb-ablauf", "tb-ablauf-kopf", "tb-ablauf-schritte", "tb-ablauf-schritt", "tb-ablauf-schritt--erledigt", "tb-ablauf-schritt--offen",
    "tb-ablauf-schritt--wartet", "tb-ablauf-schritt--spaeter", "tb-ablauf-schritt--storniert", "tb-ablauf-name", "tb-ablauf-titel",
    "tb-ablauf-stand", "tb-ablauf-aktion"];
  const regel = (sel) => DECLS.filter((d) => d.sel === sel || d.sel.split(",").includes(sel));
  const wert = (sel, prop) => (regel(sel).find((d) => d.prop === prop && !d.at) || {}).value;

  it("les classes sont déclarées, dans la feuille du module et dans celle de l'app", () => {
    expect(AB.filter((k) => !deklariert(TAGESBERICHT_CSS, k) || !deklariert(css, k))).toEqual([]);
  });
  it("la section 25 est posée après 18, avant 21 (G3), 19 (F1) et 17, qui reste la dernière ; hors des tranches 21→19 et 19→17 ; 20, 22, 23, 24 non posées ici", () => {
    const a = TAGESBERICHT_CSS.indexOf("/* — 25 ·");
    expect(a).toBeGreaterThan(TAGESBERICHT_CSS.indexOf("/* — 18 ·"));
    expect(a).toBeLessThan(TAGESBERICHT_CSS.indexOf("/* — 21 ·"));
    expect(a).toBeLessThan(TAGESBERICHT_CSS.indexOf("/* — 19 ·"));
    expect(a).toBeLessThan(TAGESBERICHT_CSS.indexOf("/* — 17 ·"));
    expect(TAGESBERICHT_CSS.slice(0, a)).not.toMatch(/tb-ablauf/);
    expect(TAGESBERICHT_CSS.slice(TAGESBERICHT_CSS.indexOf("/* — 21 ·"))).not.toMatch(/tb-ablauf/);
    expect(TAGESBERICHT_CSS).not.toMatch(/\/\* — 23 · Abläufe/);
  });
  for (const thema of THEMEN) {
    it(`[${thema}] titres, noms, états et textes des étapes se lisent (≥ 4,5:1) sur la carte et sur l'étape`, () => {
      const F = "var(--flaeche)", H = "var(--flaeche-hoch)";
      const paires = [
        ["ablauf-kopf h3", wert(".tb-ablauf-kopf>h3", "color"), F],
        ["ablauf", wert(".tb-ablauf", "color"), F],
        ["ablauf-schritt", wert(".tb-ablauf-schritt", "color"), H],
        ["ablauf-name", wert(".tb-ablauf-name", "color"), H],
        ["ablauf-titel", wert(".tb-ablauf-titel", "color"), H],
        ["ablauf-stand", wert(".tb-ablauf-stand", "color"), H],
        ["ablauf-name sur la carte", wert(".tb-ablauf-name", "color"), F],
      ];
      for (const [n, e, f] of paires) { expect(e, n + " encre").toBeTruthy(); expect(f, n + " fond").toBeTruthy(); }
      const faux = paires.filter(([, e, f]) => kon(auswerten(e, {}, thema), auswerten(f, {}, thema)) < 4.5)
        .map(([n, e, f]) => `${n} = ${kon(auswerten(e, {}, thema), auswerten(f, {}, thema)).toFixed(2)}`);
      expect(faux).toEqual([]);
    });
  }
  it("« Erledigt melden », « … weitergeben », « Starten », « Abbrechen » font 44 px (375 et 1500 px, cascade de toute l'app)", () => {
    for (const breite of [375, 1500]) {
      const ziele = [
        ["Erledigt melden", [el("section", "tb-ablauf"), el("ul", "tb-ablauf-schritte"), el("li", "tb-ablauf-schritt"), el("div", "tb-ablauf-aktion"), el("button", "tb-knopf")]],
        ["weitergeben", [el("section", "tb-ablauf"), el("ul", "tb-ablauf-schritte"), el("li", "tb-ablauf-schritt"), el("div", "tb-ablauf-aktion"), el("button", "tb-knopf", "tb-knopf-prim")]],
        ["Neuer Ablauf", [el("section", "tb-ablauf"), el("div", "tb-ablauf-kopf"), el("button", "tb-knopf")]],
        ["An … weitergeben (GF)", [el("ol", "tb-ablauf-schritte"), el("li", "tb-ablauf-schritt"), el("button", "tb-knopf")]],
      ];
      for (const [n, els] of ziele) {
        const m = R.rechnen(PILE("hell", ...els), { breite });
        expect((m.get("min-height") || {}).wert, n + " @" + breite).toBe("var(--tap)");
      }
    }
  });
  it("rien ne déborde à 360 px : cadres à min-width 0, le texte passe à la ligne, aucune largeur fixe", () => {
    for (const k of [".tb-ablauf", ".tb-ablauf-kopf", ".tb-ablauf-schritte", ".tb-ablauf-schritt", ".tb-ablauf-aktion", ".tb-ablauf-name", ".tb-ablauf-titel"])
      expect(wert(k, "min-width"), k).toBe("0");
    for (const k of [".tb-ablauf", ".tb-ablauf-schritt", ".tb-ablauf-name", ".tb-ablauf-titel"]) expect(wert(k, "overflow-wrap"), k).toBe("break-word");
    for (const k of [".tb-ablauf-kopf", ".tb-ablauf-aktion"]) expect(wert(k, "flex-wrap"), k).toBe("wrap");
    const sec = TAGESBERICHT_CSS.slice(TAGESBERICHT_CSS.indexOf("/* — 25 ·"), TAGESBERICHT_CSS.indexOf("/* — 21 ·"));
    expect(sec).not.toMatch(/(?<![\w-])(width|min-width):\s*\d{3,}px/);
    expect(sec).not.toMatch(/white-space:\s*nowrap/);
  });
});

// ------------------------------------------------------------------ F2 · Vorschlag (§30)
describe("⑮ F2 : Vorschlag (§30, §27 de la r3 renuméroté à l'intégration TB.2) — le panneau « Aus dem Cockpit » et la pastille « aus Vorschlag »", () => {
  const VS = ["tb-vorschlag", "tb-vorschlag-kopf", "tb-vorschlag-marke", "tb-vorschlag-quelle", "tb-vorschlag-liste",
    "tb-vorschlag-zeile", "tb-vorschlag-text", "tb-vorschlag-ziel", "tb-vorschlag-aktion", "tb-herkunft"];
  const regel = (sel) => DECLS.filter((d) => d.sel === sel || d.sel.split(",").includes(sel));
  const wert = (sel, prop) => (regel(sel).find((d) => d.prop === prop && !d.at) || {}).value;

  it("les classes sont au contrat §4 et déclarées, dans la feuille du module et dans celle de l'app", () => {
    expect(VS.filter((k) => !KLASSEN.includes(k))).toEqual([]);
    expect(VS.filter((k) => !deklariert(TAGESBERICHT_CSS, k) || !deklariert(css, k))).toEqual([]);
  });
  it("la section 30 (27 de la r3) est posée après 18, avant 21 (G3), 19 (F1) et 17 (la dernière) : hors des tranches de F1 et G3", () => {
    const a = TAGESBERICHT_CSS.indexOf("/* — 30 ·");
    expect(a).toBeGreaterThan(TAGESBERICHT_CSS.indexOf("/* — 18 ·"));
    for (const n of ["21", "19", "17"]) expect(a, n).toBeLessThan(TAGESBERICHT_CSS.indexOf("/* — " + n + " ·"));
    const sec = TAGESBERICHT_CSS.slice(a, TAGESBERICHT_CSS.indexOf("/* — 21 ·"));
    expect(TAGESBERICHT_CSS.replace(sec, "")).not.toMatch(/tb-(vorschlag|herkunft)/);
    expect(TAGESBERICHT_CSS.slice(0, a)).not.toMatch(/tb-(vorschlag|herkunft)/);
  });
  for (const thema of THEMEN) {
    it(`[${thema}] le titre, l'étiquette « Vorschlag – nicht gespeichert », la ligne proposée et la pastille se lisent (≥ 4,5:1)`, () => {
      const F = "var(--flaeche)", H = "var(--flaeche-hoch)";
      const paires = [
        ["kopf>h3", wert(".tb-vorschlag-kopf>h3", "color"), wert(".tb-vorschlag", "background")],
        ["marke", wert(".tb-vorschlag-marke", "color"), wert(".tb-vorschlag-marke", "background")],
        ["quelle>h4", wert(".tb-vorschlag-quelle>h4", "color"), F],
        ["zeile", wert(".tb-vorschlag-zeile", "color"), wert(".tb-vorschlag-zeile", "background")],
        ["text", wert(".tb-vorschlag-text", "color"), H],
        ["hinweis dans la ligne", "var(--tx-muted)", H],
        ["herkunft", wert(".tb-herkunft", "color"), wert(".tb-herkunft", "background")],
        ["herkunft sur la carte de tâche", wert(".tb-herkunft", "color"), H],
      ];
      for (const [n, e, f] of paires) { expect(e, n + " encre").toBeTruthy(); expect(f, n + " fond").toBeTruthy(); }
      const faux = paires.filter(([, e, f]) => kon(auswerten(e, {}, thema), auswerten(f, {}, thema)) < 4.5)
        .map(([n, e, f]) => `${n} = ${kon(auswerten(e, {}, thema), auswerten(f, {}, thema)).toFixed(2)}`);
      expect(faux).toEqual([]);
    });
  }
  it("« Vorschlag ansehen », « Übernehmen », « Weg », « Wieder einschalten » font 44 px (375 et 1500 px, cascade de toute l'app)", () => {
    for (const breite of [375, 1500]) {
      const ziele = [
        ["ansehen", [el("section", "tb-vorschlag"), el("header", "tb-vorschlag-kopf"), el("button", "tb-knopf")]],
        ["Übernehmen", [el("section", "tb-vorschlag"), el("li", "tb-vorschlag-zeile"), el("span", "tb-vorschlag-aktion"), el("button", "tb-knopf")]],
        ["Wieder einschalten", [el("section", "tb-vorschlag"), el("p", "tb-hinweis"), el("button", "tb-knopf")]],
      ];
      for (const [n, els] of ziele) {
        const m = R.rechnen(PILE("hell", ...els), { breite });
        expect((m.get("min-height") || {}).wert, n + " @" + breite).toBe("var(--tap)");
      }
    }
    // TÉMOIN : la pastille est un texte, pas une cible
    expect(R.rechnen(PILE("hell", el("span", "tb-herkunft")), { breite: 375 }).get("min-height")).toBeUndefined();
  });
  it("rien ne déborde à 360 px : cadres à min-width 0, le texte passe à la ligne, aucun dégradé, aucune largeur fixe", () => {
    for (const k of [".tb-vorschlag", ".tb-vorschlag-kopf", ".tb-vorschlag-quelle", ".tb-vorschlag-liste", ".tb-vorschlag-zeile",
      ".tb-vorschlag-text", ".tb-vorschlag-ziel", ".tb-vorschlag-aktion"]) expect(wert(k, "min-width"), k).toBe("0");
    for (const k of [".tb-vorschlag", ".tb-vorschlag-text"]) expect(wert(k, "overflow-wrap"), k).toBe("break-word");
    for (const k of [".tb-vorschlag-kopf", ".tb-vorschlag-zeile", ".tb-vorschlag-aktion", ".tb-vorschlag-ziel"]) expect(wert(k, "flex-wrap"), k).toBe("wrap");
    const sec = TAGESBERICHT_CSS.slice(TAGESBERICHT_CSS.indexOf("/* — 30 ·"), TAGESBERICHT_CSS.indexOf("/* — 21 ·"));
    expect(sec).not.toMatch(/(?<![\w-])(width|min-width):\s*\d{3,}px/);
    expect(sec).not.toMatch(/white-space:\s*nowrap|gradient/);
  });
});

// ------------------------------------------------------------------ F3/F4 · Josan et dictée (§24)
describe("⑯ F3/F4 : Josan et la dictée (§24)", () => {
  const JD = ["tb-josan", "tb-josan-kopf", "tb-josan-meta", "tb-josan-text", "tb-josan-gruppe", "tb-josan-liste", "tb-josan-zeile",
    "tb-josan-zeile-text", "tb-josan-aktion", "tb-diktat", "tb-diktat-frage", "tb-diktat-text", "tb-diktat-knopf", "tb-diktat-vorlaeufig"];
  const regel = (sel) => DECLS.filter((d) => d.sel === sel || d.sel.split(",").includes(sel));
  const wert = (sel, prop) => (regel(sel).find((d) => d.prop === prop && !d.at) || {}).value;

  it("les classes sont au contrat §4 et déclarées, dans la feuille du module et dans celle de l'app", () => {
    expect(JD.filter((k) => !KLASSEN.includes(k))).toEqual([]);
    expect(KLASSEN.filter((k) => /^tb-(josan|diktat)/.test(k)).sort()).toEqual([...JD].sort());
    expect(JD.filter((k) => !deklariert(TAGESBERICHT_CSS, k) || !deklariert(css, k))).toEqual([]);
  });
  it("la section 24 est après 18, avant 21 (G3), 19 (F1) et 17, qui reste la dernière ; aucune classe josan/diktat ailleurs", () => {
    const a = TAGESBERICHT_CSS.indexOf("/* — 24 ·");
    expect(a).toBeGreaterThan(TAGESBERICHT_CSS.indexOf("/* — 18 ·"));
    expect(a).toBeLessThan(TAGESBERICHT_CSS.indexOf("/* — 21 ·"));
    expect(a).toBeLessThan(TAGESBERICHT_CSS.indexOf("/* — 19 ·"));
    expect(a).toBeLessThan(TAGESBERICHT_CSS.indexOf("/* — 17 ·"));
    expect(TAGESBERICHT_CSS.slice(TAGESBERICHT_CSS.indexOf("/* — 21 ·"))).not.toMatch(/tb-(josan|diktat)/);
    expect(TAGESBERICHT_CSS.slice(0, a)).not.toMatch(/tb-(josan|diktat)/);
  });
  for (const thema of THEMEN) {
    it(`[${thema}] le titre, le texte, la ligne proposée, la mention « Vorschlag » et le provisoire se lisent (≥ 4,5:1)`, () => {
      const F = "var(--flaeche)", H = "var(--flaeche-hoch)";
      const paires = [
        ["josan h3", wert(".tb-josan-kopf>h3", "color"), F],
        ["josan-text", wert(".tb-josan-text", "color"), F],
        ["josan-meta", wert(".tb-josan-meta", "color"), F],
        ["josan-gruppe h4", wert(".tb-josan-gruppe>h4", "color"), F],
        ["josan-zeile-text", wert(".tb-josan-zeile-text", "color"), wert(".tb-josan-zeile", "background")],
        ["josan-meta sur la ligne", wert(".tb-josan-meta", "color"), H],
        ["diktat-text", wert(".tb-diktat-text", "color"), F],
        ["diktat-text sur la carte de tâche", wert(".tb-diktat-text", "color"), H],
        ["diktat-vorlaeufig", wert(".tb-diktat-vorlaeufig", "color"), H],
        ["diktat-vorlaeufig sur la surface", wert(".tb-diktat-vorlaeufig", "color"), F],
      ];
      for (const [n, e, f] of paires) { expect(e, n + " encre").toBeTruthy(); expect(f, n + " fond").toBeTruthy(); }
      const faux = paires.filter(([, e, f]) => kon(auswerten(e, {}, thema), auswerten(f, {}, thema)) < 4.5)
        .map(([n, e, f]) => `${n} = ${kon(auswerten(e, {}, thema), auswerten(f, {}, thema)).toFixed(2)}`);
      expect(faux).toEqual([]);
    });
  }
  it("« In den Tagesbericht », « Vorschlag ansehen », « Diktieren », « Zustimmen » font 44 px (375 et 1500 px, cascade de toute l'app)", () => {
    for (const breite of [375, 1500]) {
      const ziele = [
        ["In den Tagesbericht", [el("section", "tb-josan"), el("ul", "tb-josan-liste"), el("li", "tb-josan-zeile"), el("span", "tb-josan-aktion"), el("button", "tb-knopf")]],
        ["Vorschlag ansehen", [el("section", "tb-josan"), el("div", "tb-werkzeug"), el("button", "tb-knopf")]],
        ["Diktieren", [el("article", "tb-thema"), el("div", "tb-feld"), el("div", "tb-diktat"), el("div", "tb-werkzeug"), el("button", "tb-knopf", "tb-diktat-knopf")]],
        ["Zustimmen", [el("div", "tb-diktat"), el("div", "tb-diktat-frage"), el("div", "tb-werkzeug"), el("button", "tb-knopf", "tb-knopf-prim")]],
      ];
      for (const [n, els] of ziele) {
        const m = R.rechnen(PILE("hell", ...els), { breite });
        expect((m.get("min-height") || {}).wert, n + " @" + breite).toBe("var(--tap)");
        expect((m.get("min-width") || {}).wert, n + " @" + breite).toBe("var(--tap)");
      }
    }
  });
  it("rien ne déborde à 360 px : cadres à min-width 0, le texte passe à la ligne, aucune largeur fixe, aucun nowrap", () => {
    for (const k of [".tb-josan", ".tb-josan-kopf", ".tb-josan-gruppe", ".tb-josan-liste", ".tb-josan-zeile", ".tb-josan-zeile-text",
      ".tb-josan-aktion", ".tb-diktat", ".tb-diktat-frage"]) expect(wert(k, "min-width"), k).toBe("0");
    for (const k of [".tb-josan", ".tb-josan-text", ".tb-josan-zeile-text", ".tb-diktat-text", ".tb-diktat-vorlaeufig"]) expect(wert(k, "overflow-wrap"), k).toBe("break-word");
    for (const k of [".tb-josan-kopf", ".tb-josan-zeile", ".tb-josan-aktion"]) expect(wert(k, "flex-wrap"), k).toBe("wrap");
    const sec = TAGESBERICHT_CSS.slice(TAGESBERICHT_CSS.indexOf("/* — 24 ·"), TAGESBERICHT_CSS.indexOf("/* — 21 ·"));
    // le point de rupture du téléphone est celui de F1 et G3 (639.98px) : à 640 px pile, les règles ne divergent pas
    expect(sec).toContain("@media(max-width:639.98px)");
    expect(sec).not.toMatch(/max-width:640px/);
    expect(sec).not.toMatch(/(?<![\w-])(width|min-width):\s*\d{3,}px/);
    expect(sec).not.toMatch(/white-space:\s*nowrap/);
    // TÉMOIN : le détecteur dit non
    expect(".x{width:400px}").toMatch(/(?<![\w-])(width|min-width):\s*\d{3,}px/);
  });
});

// ------------------------------------------------------------------ D4 · Übergabe (§28)
describe("⑰ D4 : Übergabe (§28) — la note de passation", () => {
  const UEB = ["tb-uebergabe", "tb-uebergabe-kopf", "tb-uebergabe-gruppe", "tb-uebergabe-gruppe-titel", "tb-uebergabe-notiz",
    "tb-uebergabe-titel", "tb-uebergabe-meta", "tb-uebergabe-hinweis", "tb-uebergabe-text", "tb-uebergabe-form", "tb-uebergabe-zaehler",
    "tb-uebergabe-aktion"];
  const regel = (sel) => DECLS.filter((d) => d.sel === sel || d.sel.split(",").includes(sel));
  const wert = (sel, prop) => (regel(sel).find((d) => d.prop === prop && !d.at) || {}).value;

  it("les classes sont au contrat §4 et déclarées, dans la feuille du module et dans celle de l'app", () => {
    expect(UEB.filter((k) => !KLASSEN.includes(k))).toEqual([]);
    expect(KLASSEN.filter((k) => k.startsWith("tb-uebergabe")).sort()).toEqual([...UEB].sort());
    expect(UEB.filter((k) => !deklariert(TAGESBERICHT_CSS, k) || !deklariert(css, k))).toEqual([]);
  });
  it("la section 28 (table TB.2 ; §22 = B) est posée après 21, avant 19 (F1) et 17, qui reste la dernière (banc ⑦)", () => {
    const a = TAGESBERICHT_CSS.indexOf("/* — 28 ·");
    expect(a).toBeGreaterThan(TAGESBERICHT_CSS.indexOf("/* — 21 ·"));
    expect(a).toBeLessThan(TAGESBERICHT_CSS.indexOf("/* — 19 ·"));
    expect(a).toBeLessThan(TAGESBERICHT_CSS.indexOf("/* — 17 ·"));
    expect(TAGESBERICHT_CSS.slice(0, a)).not.toMatch(/\.tb-uebergabe/);
  });
  for (const thema of THEMEN) {
    it(`[${thema}] la note, le rappel, les jours, le compteur et les titres se lisent (≥ 4,5:1)`, () => {
      const F = "var(--flaeche)";
      const paires = [
        ["uebergabe-text (carte)", wert(".tb-uebergabe-text", "color"), wert(".tb-uebergabe-notiz", "background")],
        ["uebergabe-meta (carte)", wert(".tb-uebergabe-meta", "color"), wert(".tb-uebergabe-notiz", "background")],
        ["uebergabe-meta (cadre)", wert(".tb-uebergabe-meta", "color"), wert(".tb-uebergabe", "background")],
        ["uebergabe-hinweis", wert(".tb-uebergabe-hinweis", "color"), wert(".tb-uebergabe", "background")],
        ["uebergabe-zaehler (carte)", wert(".tb-uebergabe-zaehler", "color"), wert(".tb-uebergabe-notiz", "background")],
        ["uebergabe-titel", wert(".tb-uebergabe-titel", "color"), wert(".tb-uebergabe-notiz", "background")],
        ["uebergabe-gruppe-titel", wert(".tb-uebergabe-gruppe-titel", "color"), F],
        ["uebergabe-kopf h3", wert(".tb-uebergabe-kopf>h3", "color"), F],
      ];
      for (const [n, e, f] of paires) { expect(e, n + " encre").toBeTruthy(); expect(f, n + " fond").toBeTruthy(); }
      const faux = paires.filter(([, e, f]) => kon(auswerten(e, {}, thema), auswerten(f, {}, thema)) < 4.5)
        .map(([n, e, f]) => `${n} = ${kon(auswerten(e, {}, thema), auswerten(f, {}, thema)).toFixed(2)}`);
      expect(faux).toEqual([]);
    });
  }
  it("les gestes font 44 px (375 et 1500 px, cascade de toute l'app), le champ aussi", () => {
    for (const breite of [375, 1500]) {
      for (const k of ["tb-knopf", "tb-knopf-prim"]) {
        const m = R.rechnen(PILE("hell", el("section", "tb-uebergabe"), el("article", "tb-uebergabe-notiz"), el("div", "tb-uebergabe-aktion"), el("button", k)), { breite });
        expect(m.get("min-height").wert, k + " @" + breite).toBe("var(--tap)");
        expect(m.get("min-width").wert, k + " @" + breite).toBe("var(--tap)");
        const f = R.rechnen(PILE("hell", el("article", "tb-uebergabe-notiz"), el("div", "tb-uebergabe-form"), el("div", "tb-uebergabe-aktion"), el("button", k)), { breite });
        expect(f.get("min-height").wert, "form " + k + " @" + breite).toBe("var(--tap)");
      }
    }
  });
  it("rien ne déborde à 360 px : cadres à min-width 0, le texte passe à la ligne et garde ses retours, aucune largeur fixe", () => {
    for (const k of [".tb-uebergabe", ".tb-uebergabe-kopf", ".tb-uebergabe-gruppe", ".tb-uebergabe-notiz", ".tb-uebergabe-form", ".tb-uebergabe-aktion"]) {
      expect(wert(k, "min-width"), k).toBe("0");
    }
    for (const k of [".tb-uebergabe", ".tb-uebergabe-text", ".tb-uebergabe-meta", ".tb-uebergabe-hinweis", ".tb-uebergabe-titel", ".tb-uebergabe-gruppe-titel", ".tb-uebergabe-kopf>h3"]) {
      expect(wert(k, "overflow-wrap"), k).toBe("break-word");
    }
    expect(wert(".tb-uebergabe-text", "white-space")).toBe("pre-wrap");
    expect(wert(".tb-uebergabe-aktion", "flex-wrap")).toBe("wrap");
    const sec = TAGESBERICHT_CSS.slice(TAGESBERICHT_CSS.indexOf("/* — 28 ·"), TAGESBERICHT_CSS.indexOf("/* — 19 ·"));
    expect(sec).not.toMatch(/(?<![\w-])(width|min-width):\s*\d{3,}px/);
    expect(sec).not.toMatch(/white-space:\s*nowrap/);
  });
});
