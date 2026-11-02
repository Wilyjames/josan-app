// ============================================================
//  WORTLAUT 495 · L EMPREINTE DE CASCADE, AVANT ET APRES, A LA MEME LARGEUR.
//
//    node scripts/handbuch/ma-495-abdruck.mjs <vorher|nachher>
//    node scripts/handbuch/ma-495-abdruck.mjs diff
//
//  Le resolveur hors ligne de la maison (src/__tests__/_kaskade.js) rend,
//  pour une pile d elements, la valeur gagnante de chaque propriete. On la
//  releve pour les cibles des blocs 489 (le cockpit) et 474 (le portrait),
//  qui ne doivent pas bouger d une valeur, et pour les cibles du Mitarbeiter
//  au telephone, qui doivent bouger la ou le bloc 495 le dit. Quatre
//  largeurs, deux themes. « diff » compare les deux releves et refuse si
//  une cible de 489 ou 474 a change.
// ============================================================
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import process from "node:process";

const ICI = dirname(fileURLToPath(import.meta.url));
const OUT = resolve(ICI, "../../docs/AUTOPILOT/MA-495");
mkdirSync(OUT, { recursive: true });
const PHASE = process.argv[2] || "vorher";

const el = (tag, classes = [], attrs = {}) => ({ tag, classes, attrs });
const HTML = el("html"), HTML_D = el("html", [], { "data-theme": "dark" });
const APP = el("div", ["app-bg"]);
const MA = el("div", ["maapp"]);
const INHALT = el("div", ["macontent"]);

/** Les cibles figees : le cockpit (489) et le portrait (474). */
const FIGE = {
  "489 app-bg::after": [APP, el("::after")],
  "489 side::after": [el("aside", ["side"]), el("::after")],
  "489 side": [el("aside", ["side"])],
  "474 dispo-falten": [el("div", ["content"]), el("div", ["dispo-falten"])],
  "474 dispo-falte-kopf": [el("div", ["content"]), el("div", ["dispo-falten"]), el("details", ["dispo-falte"]), el("summary", ["dispo-falte-kopf"])],
  "474 dispo-falte-titel": [el("div", ["content"]), el("div", ["dispo-falten"]), el("details", ["dispo-falte"]), el("summary", ["dispo-falte-kopf"]), el("span", ["dispo-falte-titel"])],
  "474 dispo-falte-koerper": [el("div", ["content"]), el("div", ["dispo-falten"]), el("details", ["dispo-falte"]), el("div", ["dispo-falte-koerper"])],
  "474 pa2-zeile": [el("div", ["content"]), el("div", ["dispo-falten"]), el("section", ["pa2", "pa2-zeile"])],
  "dispo jd-band": [el("div", ["content"]), el("section", ["jd-band"])],
  "dispo jd-g": [el("div", ["content"]), el("section", ["jd-band"]), el("div", ["jd-gesten"]), el("button", ["jd-g"])],
  "dispo tabbar": [el("nav", ["tabbar"])],
  "dispo card": [el("div", ["content"]), el("section", ["card"])],
};
/** Les cibles du Mitarbeiter : elles bougent sous 621 px, pas au-dessus. */
const MITARBEITER = {
  "ma mahead": [MA, el("header", ["mahead"])],
  "ma mahead iconbtn": [MA, el("header", ["mahead"]), el("div", ["mahead-r"]), el("button", ["iconbtn"])],
  "ma mahead nbell": [MA, el("header", ["mahead"]), el("div", ["mahead-r"]), el("button", ["nbell", "has"])],
  "ma ma-gruss": [MA, el("header", ["mahead"]), el("div", ["mahead-l"]), el("div"), el("div", ["ma-gruss"])],
  "ma ma-name": [MA, el("header", ["mahead"]), el("div", ["mahead-l"]), el("div"), el("div", ["ma-name"])],
  "ma tabbar": [MA, el("nav", ["tabbar"], { "data-anker": "ma-tabbar" })],
  "ma tabbar button": [MA, el("nav", ["tabbar"], { "data-anker": "ma-tabbar" }), el("button")],
  "ma tabbar button.on": [MA, el("nav", ["tabbar"], { "data-anker": "ma-tabbar" }), el("button", ["on"])],
  "ma tabbar button.on::before": [MA, el("nav", ["tabbar"], { "data-anker": "ma-tabbar" }), el("button", ["on"]), el("::before")],
  "ma tabbar span": [MA, el("nav", ["tabbar"], { "data-anker": "ma-tabbar" }), el("button"), el("span")],
  "ma tabbar svg": [MA, el("nav", ["tabbar"], { "data-anker": "ma-tabbar" }), el("button"), el("svg")],
  "ma tab-badge": [MA, el("nav", ["tabbar"], { "data-anker": "ma-tabbar" }), el("button"), el("i", ["tab-badge"])],
  "ma macontent": [MA, INHALT],
  "ma jd-band": [MA, INHALT, el("section", ["jd-band"])],
  "ma jd-kopf": [MA, INHALT, el("section", ["jd-band"]), el("div", ["jd-kopf"])],
  "ma jd-satz": [MA, INHALT, el("section", ["jd-band"]), el("ul", ["jd-liste"]), el("li", ["jd-satz", "jd-info"])],
  "ma jd-text": [MA, INHALT, el("section", ["jd-band"]), el("ul", ["jd-liste"]), el("li", ["jd-satz"]), el("div", ["jd-zeile"]), el("b", ["jd-text"])],
  "ma jd-g": [MA, INHALT, el("section", ["jd-band"]), el("ul", ["jd-liste"]), el("li", ["jd-satz"]), el("div", ["jd-gesten"]), el("button", ["jd-g"])],
  "ma jd-g-tun": [MA, INHALT, el("section", ["jd-band"]), el("ul", ["jd-liste"]), el("li", ["jd-satz"]), el("div", ["jd-gesten"]), el("button", ["jd-g", "jd-g-tun"])],
  "ma card": [MA, INHALT, el("section", ["card"])],
  "ma lma": [MA, INHALT, el("section", ["lma", "card"])],
  "ma lma-t": [MA, INHALT, el("section", ["lma", "card"]), el("h2", ["lma-t"])],
  "ma mcard": [MA, INHALT, el("div", ["mcard"])],
  "ma ma-warn": [MA, INHALT, el("div", ["mcard"]), el("div", ["ma-warn"])],
  "ma ln-warn": [MA, INHALT, el("div", ["ln-warn"])],
  "ma sec": [MA, INHALT, el("section", ["sec"])],
  "ma sec-t": [MA, INHALT, el("section", ["sec"]), el("div", ["sec-h"]), el("span", ["sec-t"])],
  "ma sec-b": [MA, INHALT, el("section", ["sec"]), el("div", ["sec-b"])],
  "ma prof-row": [MA, INHALT, el("section", ["sec"]), el("div", ["sec-b"]), el("div", ["prof-row"])],
  "ma antr-item": [MA, INHALT, el("div", ["antr-list"]), el("div", ["antr-item"])],
  "ma ma-an-item": [MA, INHALT, el("div", ["ma-an-item", "ungelesen"])],
  "ma seg2 button": [MA, INHALT, el("div", ["seg2"]), el("button", ["on"])],
  "ma jd-knopf": [MA, el("button", ["jd-knopf"])],
};
const BREITEN = [375, 412, 1280, 2560];
const THEMEN = ["hell", "dunkel"];

async function abdruck() {
  const { css } = await import(pathToFileURL(resolve(ICI, "../../src/styles.js")).href + "?t=" + Date.now());
  const { resolveur } = await import(pathToFileURL(resolve(ICI, "../../src/__tests__/_kaskade.js")).href);
  const R = resolveur(css);
  const out = { laenge: css.length, zeilen: {} };
  for (const [gruppe, ziele] of [["fige", FIGE], ["mitarbeiter", MITARBEITER]]) {
    for (const [name, pile] of Object.entries(ziele)) {
      for (const b of BREITEN) for (const th of THEMEN) {
        const m = R.rechnen([th === "dunkel" ? HTML_D : HTML, ...pile], { thema: th, breite: b });
        const werte = {};
        for (const [prop, g] of [...m.entries()].sort((x, y) => x[0].localeCompare(y[0]))) werte[prop] = g.wert;
        out.zeilen[`${gruppe} | ${name} | ${b} | ${th}`] = werte;
      }
    }
  }
  return out;
}

if (PHASE === "diff") {
  const a = JSON.parse(readFileSync(resolve(OUT, "abdruck-vorher.json"), "utf8"));
  const z = JSON.parse(readFileSync(resolve(OUT, "abdruck-nachher.json"), "utf8"));
  const bericht = { figeGeaendert: [], mitarbeiterGeaendert: [], mitarbeiterBueroGeaendert: [] };
  for (const k of Object.keys(a.zeilen)) {
    const va = a.zeilen[k], vz = z.zeilen[k] || {};
    const props = new Set([...Object.keys(va), ...Object.keys(vz)]);
    const diff = [];
    for (const p of props) if ((va[p] || null) !== (vz[p] || null)) diff.push(`${p}: ${va[p] || "(rien)"} -> ${vz[p] || "(rien)"}`);
    if (!diff.length) continue;
    const [gruppe, , breite] = k.split(" | ");
    if (gruppe === "fige") bericht.figeGeaendert.push({ k, diff });
    else if (Number(breite) > 620) bericht.mitarbeiterBueroGeaendert.push({ k, diff });
    else bericht.mitarbeiterGeaendert.push({ k, diff });
  }
  writeFileSync(resolve(OUT, "abdruck-diff.json"), JSON.stringify(bericht, null, 1) + "\n");
  console.log("figees changees :", bericht.figeGeaendert.length, "| Mitarbeiter bureau changees :", bericht.mitarbeiterBueroGeaendert.length, "| Mitarbeiter telephone changees :", bericht.mitarbeiterGeaendert.length);
  for (const x of bericht.figeGeaendert) console.log("  FIGEE", x.k, x.diff.join(" ; "));
  for (const x of bericht.mitarbeiterBueroGeaendert) console.log("  BUREAU", x.k, x.diff.join(" ; "));
  process.exit(bericht.figeGeaendert.length || bericht.mitarbeiterBueroGeaendert.length ? 1 : 0);
} else {
  const out = await abdruck();
  writeFileSync(resolve(OUT, `abdruck-${PHASE}.json`), JSON.stringify(out, null, 1) + "\n");
  console.log("ecrit", `abdruck-${PHASE}.json`, "longueur css", out.laenge, "lignes", Object.keys(out.zeilen).length);
}
