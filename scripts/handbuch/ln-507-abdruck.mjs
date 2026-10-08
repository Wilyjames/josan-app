// ============================================================
//  WORTLAUT 507 · L EMPREINTE DE CASCADE, AVANT ET APRES, A LA MEME LARGEUR.
//
//    node scripts/handbuch/ln-507-abdruck.mjs vorher --css <styles.js d avant>
//    node scripts/handbuch/ln-507-abdruck.mjs nachher
//    node scripts/handbuch/ln-507-abdruck.mjs diff
//
//  Le resolveur hors ligne de la maison (src/__tests__/_kaskade.js) rend la
//  valeur gagnante de chaque propriete pour une pile d elements. On releve
//  les cibles FIGEES des blocs 489 (le cockpit), 474 (le portrait) et 495
//  (le Mitarbeiter au telephone), qui ne doivent pas bouger d une valeur,
//  et les cibles du lot 507 : le lecteur 475 (dle-*) et les corps de liste
//  de 442 qui doivent bouger la ou le lot le dit (overscroll-behavior,
//  touch-action, overflow). Quatre largeurs, deux themes.
// ============================================================
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import process from "node:process";
const ICI = dirname(fileURLToPath(import.meta.url));
const OUT = resolve(ICI, "../../docs/AUTOPILOT/LN-507");
mkdirSync(OUT, { recursive: true });
const PHASE = process.argv[2] || "vorher";
const arg = (n, d) => { const i = process.argv.indexOf(n); return i > 0 ? process.argv[i + 1] : d; };
const CSS_PFAD = arg("--css", resolve(ICI, "../../src/styles.js"));
const el = (tag, classes = [], attrs = {}) => ({ tag, classes, attrs });
const HTML = el("html"), HTML_D = el("html", [], { "data-theme": "dark" });
const APP = el("div", ["app-bg"]);
const MA = el("div", ["maapp"]);
const INHALT = el("div", ["macontent"]);
const FIGE = {
  "489 app-bg::after": [APP, el("::after")],
  "489 side::after": [el("aside", ["side"]), el("::after")],
  "489 side": [el("aside", ["side"])],
  "474 dispo-falten": [el("div", ["content"]), el("div", ["dispo-falten"])],
  "474 dispo-falte-kopf": [el("div", ["content"]), el("div", ["dispo-falten"]), el("details", ["dispo-falte"]), el("summary", ["dispo-falte-kopf"])],
  "474 pa2-zeile": [el("div", ["content"]), el("div", ["dispo-falten"]), el("section", ["pa2", "pa2-zeile"])],
  "dispo jd-band": [el("div", ["content"]), el("section", ["jd-band"])],
  "dispo tabbar": [el("nav", ["tabbar"])],
  "495 mahead": [MA, el("header", ["mahead"])],
  "495 tabbar": [MA, el("nav", ["tabbar"], { "data-anker": "ma-tabbar" })],
  "495 tabbar button": [MA, el("nav", ["tabbar"], { "data-anker": "ma-tabbar" }), el("button")],
  "495 macontent": [MA, INHALT],
  "495 jd-band": [MA, INHALT, el("section", ["jd-band"])],
  "495 jd-g-tun": [MA, INHALT, el("section", ["jd-band"]), el("ul", ["jd-liste"]), el("li", ["jd-satz"]), el("div", ["jd-gesten"]), el("button", ["jd-g", "jd-g-tun"])],
  "495 card": [MA, INHALT, el("section", ["card"])],
  "495 lma": [MA, INHALT, el("section", ["lma", "card"])],
  "495 sec-b": [MA, INHALT, el("section", ["sec"]), el("div", ["sec-b"])],
};
const DLE = (...rest) => [el("div", ["dle-voile"]), el("div", ["dle-rahmen"]), ...rest];
const LOT = {
  "475 dle-voile": [el("div", ["dle-voile"])],
  "475 dle-rahmen": DLE(),
  "475 dle-kopf": DLE(el("header", ["dle-kopf"])),
  "475 dle-flaeche": DLE(el("div", ["dle-flaeche"])),
  "475 dle-blatt": DLE(el("div", ["dle-flaeche"]), el("div", ["dle-blatt"])),
  "475 dle-fuss": DLE(el("footer", ["dle-fuss"])),
  "475 dle-unterschreiben": DLE(el("footer", ["dle-fuss"]), el("button", ["btn-prim", "dle-unterschreiben"])),
  "442 dka-liste": [MA, INHALT, el("div", ["dka"]), el("section", ["dka-block"]), el("ul", ["dka-liste"])],
  "442 dka-versionen": [MA, INHALT, el("div", ["dka"]), el("section", ["dka-block"]), el("ul", ["dka-versionen"])],
  "442 lage-liste": [el("div", ["content"]), el("div", ["lage-liste"])],
  "442 ef-liste": [el("div", ["content"]), el("div", ["ef-liste"])],
  "442 bubbles": [MA, INHALT, el("div", ["bubbles"])],
  "474 dispo-falte-koerper": [el("div", ["content"]), el("div", ["dispo-falten"]), el("details", ["dispo-falte"]), el("div", ["dispo-falte-koerper"])],
};
const BREITEN = [375, 412, 1280, 2560];
const THEMEN = ["hell", "dunkel"];

async function abdruck() {
  const { css } = await import(pathToFileURL(CSS_PFAD).href + "?t=" + Date.now());
  const { resolveur } = await import(pathToFileURL(resolve(ICI, "../../src/__tests__/_kaskade.js")).href);
  const R = resolveur(css);
  const out = { laenge: css.length, zeilen: {} };
  for (const [gruppe, ziele] of [["fige", FIGE], ["lot", LOT]]) {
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
  const bericht = { figeGeaendert: [], lotGeaendert: [] };
  for (const k of Object.keys(a.zeilen)) {
    const va = a.zeilen[k], vz = z.zeilen[k] || {};
    const props = new Set([...Object.keys(va), ...Object.keys(vz)]);
    const diff = [];
    for (const p of props) if ((va[p] || null) !== (vz[p] || null)) diff.push(`${p}: ${va[p] || "(rien)"} -> ${vz[p] || "(rien)"}`);
    if (!diff.length) continue;
    const [gruppe] = k.split(" | ");
    if (gruppe === "fige") bericht.figeGeaendert.push({ k, diff });
    else bericht.lotGeaendert.push({ k, diff });
  }
  writeFileSync(resolve(OUT, "abdruck-diff.json"), JSON.stringify(bericht, null, 1) + "\n");
  console.log("figees changees :", bericht.figeGeaendert.length, "| cibles du lot changees :", bericht.lotGeaendert.length);
  for (const x of bericht.figeGeaendert) console.log("  FIGEE", x.k, x.diff.join(" ; "));
  for (const x of bericht.lotGeaendert) console.log("  LOT", x.k, x.diff.join(" ; "));
  process.exit(bericht.figeGeaendert.length ? 1 : 0);
} else {
  const out = await abdruck();
  writeFileSync(resolve(OUT, `abdruck-${PHASE}.json`), JSON.stringify(out, null, 1) + "\n");
  console.log("ecrit", `abdruck-${PHASE}.json`, "longueur css", out.laenge, "lignes", Object.keys(out.zeilen).length);
}
