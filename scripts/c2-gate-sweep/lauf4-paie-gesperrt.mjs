// ============================================================
//  LA PART DE PAIE DU LAUF 4, FIGÉE (I154l, compte 2, 19.12.2026) — pour code-anker.mjs et kontrollen.mjs.
//
//  code-anker relève les ancres (data-anker…) dans tout `src`. Avec le patch I154l, il SAUTE la paie avant lecture,
//  et les ancres posées dans un fichier de paie disparaîtraient des gestes LAUF 4 (dont des portes hors paie :
//  verwaltungRepository.einsatzFreigabe* vit dans AbwesenheitenView.jsx). Leur lieu est donc FIGÉ ici, tiré des
//  drehbuch/*.kontrolle.json VERSIONNÉS (« ancre relevée dans le code : <fichier de paie>:<ligne> »), jamais
//  du fichier de paie. Le point est fixe : kontrollen régénéré avec l'instantané réécrit les mêmes phrases.
//  Deuxième instantané : les GESTES des portes dont le fichier est de paie (la porte → son fichier vient de
//  src/diagnose/gate-sweep.json), tels que versionnés. kontrollen ne lit plus ces fichiers (« still: [...] », basis,
//  ancres) : il reprend ces gestes à l'identique, et il s'arrête si un geste de paie n'a pas d'instantané.
//
//  USAGE : node scripts/c2-gate-sweep/lauf4-paie-gesperrt.mjs [--check]
// ============================================================
import { readFileSync, readdirSync, writeFileSync, existsSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { istPaie } from "../lib/paie-pfad.mjs";

const ICI = dirname(fileURLToPath(import.meta.url));
const RACINE = join(ICI, "..", "..");
const DREHBUCH = join(RACINE, "docs", "AUTOPILOT", "VT2609", "LAUF-4", "drehbuch");
export const ZIEL = join(ICI, "code-anker.paie-gesperrt.json");
export const ZIEL_GESTEN = join(ICI, "kontrollen.paie-gesperrt.json");
const SWEEP = join(RACINE, "src", "diagnose", "gate-sweep.json");
const PAR_VUE = join(RACINE, "docs", "AUTOPILOT", "VT2609", "LAUF-4", "ANCRES-PAR-VUE-LAUF-4.json");

export function erzeugen() {
  const anker = new Map();
  for (const f of readdirSync(DREHBUCH).filter((n) => n.endsWith(".kontrolle.json")).sort()) {
    for (const g of JSON.parse(readFileSync(join(DREHBUCH, f), "utf8")).gesten || []) {
      const r = g.rezept || {};
      const x = /ancre relevée dans le code : ([^ ;]+:\d+)/.exec(String(r.quelle || ""));
      if (!x || !istPaie(x[1].replace(/:\d+$/, ""))) continue;
      for (const a of r.anker || []) {
        if (anker.has(a) && anker.get(a) !== x[1]) throw new Error(`ancre ${a} : deux lieux (${anker.get(a)}, ${x[1]})`);
        anker.set(a, x[1]);
      }
    }
  }
  // Remplissage : les autres ancres des fichiers de paie, d'après ANCRES-PAR-VUE-LAUF-4.json (versionné). Elles ne
  // servent que si le code hors paie ne porte pas déjà le nom (code-anker : « fuellen »), premier lieu par ordre de chemin.
  const fuellen = new Map();
  for (const liste of Object.values(JSON.parse(readFileSync(PAR_VUE, "utf8")).parVue || {})) {
    for (const e of liste || []) {
      if (!e || !e.anker || !istPaie(e.datei || "") || anker.has(e.anker)) continue;
      const ort = `${e.datei}:${e.zeile}`;
      if (!fuellen.has(e.anker) || ort < fuellen.get(e.anker)) fuellen.set(e.anker, ort);
    }
  }
  const sortiert = (m) => Object.fromEntries([...m].sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0)));
  return JSON.stringify({ quelle: "scripts/c2-gate-sweep/lauf4-paie-gesperrt.mjs", aus: ["docs/AUTOPILOT/VT2609/LAUF-4/drehbuch/*.kontrolle.json", "docs/AUTOPILOT/VT2609/LAUF-4/ANCRES-PAR-VUE-LAUF-4.json"], anker: sortiert(anker), fuellen: sortiert(fuellen) }, null, 1) + "\n";
}

/** Les portes de paie (fichier de paie selon gate-sweep.json) : jamais un fichier ouvert, seulement son chemin. */
export function paiePorten() {
  return new Set(JSON.parse(readFileSync(SWEEP, "utf8")).tore.filter((t) => istPaie(t.datei || "")).map((t) => t.porte));
}
export const porteVon = (id) => String(id).split("|")[3]?.replace(/#.*$/, "") || "";

export function erzeugenGesten() {
  const P = paiePorten();
  const zeilen = [];
  for (const f of readdirSync(DREHBUCH).filter((n) => n.endsWith(".kontrolle.json")).sort()) {
    for (const g of JSON.parse(readFileSync(join(DREHBUCH, f), "utf8")).gesten || []) if (P.has(porteVon(g.id))) zeilen.push([g.id, g]);
  }
  zeilen.sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0));
  return "{\n \"quelle\": \"scripts/c2-gate-sweep/lauf4-paie-gesperrt.mjs\",\n \"gesten\": {\n"
    + zeilen.map(([id, g]) => `  ${JSON.stringify(id)}: ${JSON.stringify(g)}`).join(",\n") + "\n }\n}\n";
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  let alt = 0;
  for (const [ziel, text] of [[ZIEL, erzeugen()], [ZIEL_GESTEN, erzeugenGesten()]]) {
    if (process.argv.includes("--check")) {
      if (!existsSync(ziel) || readFileSync(ziel, "utf8") !== text) { console.error(`${ziel} : VERALTET`); alt++; }
      else console.log(`${ziel} : aktuell`);
    } else { writeFileSync(ziel, text, "utf8"); console.log(`écrit : ${ziel}`); }
  }
  if (alt) process.exit(1);
}
