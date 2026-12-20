#!/usr/bin/env node
// ============================================================
//  C2 · I148c — générateur de src/modules/v2/ansicht/__tests__/_montagesFremd.js (banc montages-c2-1219 ④).
//  Pour chacun des 6 hôtes, la même base que le banc (9f927aafe1 hors intégration ; sinon 4b0bf31525 / a6f77b358c / d25b2dccd9),
//  puis `git diff -U0 <base> -- <hôte>` (arbre de travail). Chaque bloc changé par un AUTRE lot devient une paire EXACTE
//  [texte d'aujourd'hui, texte de la base] dans FREMD_STUECKE, ancrée par la ligne inchangée qui précède (plus si besoin pour
//  qu'elle soit unique). Les lignes de C2-MONTAGES (v2SichtbarFuerIch, stammDazu, maxAlterFuer) ne sont JAMAIS retirées :
//  le banc les compte (≤ 4 par hôte). Une ligne ajoutée ou changée hors de ces paires fait rougir le banc.
//  Déterministe : même arbre → même octet. Usage : node scripts/c2-montages-fremd.mjs [--pruefen]
//  Ne lit aucun fichier de paie (les 6 hôtes seulement).
// ============================================================
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";

const WURZEL = process.cwd();
const ZIEL = "src/modules/v2/ansicht/__tests__/_montagesFremd.js";
const HOTES = ["src/modules/v2/ansicht/V2LageKopf.jsx", "src/modules/v2/ansicht/V2Dossier.jsx", "src/modules/v2/ansicht/V2Vergleich.jsx",
  "src/modules/v2/ansicht/V2Krise.jsx", "src/modules/v2/ansicht/lage/V2LageVoll.jsx", "src/modules/v2/anschluss/QuellenBand.jsx"];
const MONTAGES = /v2SichtbarFuerIch|stammDazu|maxAlterFuer/;
const git = (args) => execFileSync("git", args, { cwd: WURZEL, encoding: "utf8", maxBuffer: 1 << 26 });
const lies = (p) => fs.readFileSync(path.join(WURZEL, p), "utf8");
const imInt = (() => { try { execFileSync("git", ["merge-base", "--is-ancestor", "4b0bf31525", "HEAD"], { cwd: WURZEL, stdio: "ignore" }); return true; } catch { return false; } })();
// même choix de base que le banc montages-c2-1219 ④
export const basisVon = (p) => (!imInt ? "9f927aafe1" : p.endsWith("V2Krise.jsx") && lies(p).includes("fristenDazu") ? "a6f77b358c"
  : p.endsWith("QuellenBand.jsx") && lies(p).includes("echtLesenVorabSchritte") ? "d25b2dccd9" : "4b0bf31525");

const zaehle = (t, x) => { let n = 0, i = t.indexOf(x); while (i !== -1) { n++; i = t.indexOf(x, i + 1); } return n; };

export function paareFuer(p) {
  const heute = lies(p).split("\n");
  const diff = git(["diff", "--no-color", "--no-ext-diff", "--diff-algorithm=myers", "-U0", basisVon(p), "--", p]).split("\n");
  const bloecke = [];
  let b = null;
  for (const z of diff) {
    const m = /^@@ -(\d+)(?:,(\d+))? \+(\d+)(?:,(\d+))? @@/.exec(z);
    if (m) { b = { neuAb: Number(m[3]) - 1 + (m[4] === "0" ? 1 : 0), alt: [], neu: [] }; bloecke.push(b); continue; }
    if (!b || z.startsWith("+++") || z.startsWith("---")) continue;
    if (z.startsWith("-")) b.alt.push(z.slice(1)); else if (z.startsWith("+")) b.neu.push(z.slice(1));
  }
  const paare = [];
  let text = heute.join("\n");
  for (const k of bloecke) {
    let ziel;
    if (!k.neu.some((l) => MONTAGES.test(l))) ziel = k.alt;
    else if (k.neu.length === k.alt.length) ziel = k.neu.map((l, i) => (MONTAGES.test(l) ? l : k.alt[i]));
    else throw new Error(`${p} : bloc mêlé (C2-MONTAGES + autre lot) de longueurs différentes à la ligne ${k.neuAb + 1}`);
    if (ziel.join("\n") === k.neu.join("\n")) continue;   // rien d'autre que C2-MONTAGES
    // ancre : lignes inchangées juste avant le bloc (dans le texte d'aujourd'hui), autant qu'il faut pour être unique
    for (let n = 1; ; n++) {
      const vor = heute.slice(Math.max(0, k.neuAb - n), k.neuAb);
      const x = [...vor, ...k.neu].join("\n"), y = [...vor, ...ziel].join("\n");
      if (zaehle(text, x) === 1) { paare.push([x, y]); text = text.replace(x, y); break; }
      if (n > k.neuAb) throw new Error(`${p} : pas d'ancre unique à la ligne ${k.neuAb + 1}`);
    }
  }
  return paare;
}

export function erzeugen() {
  const stuecke = {};
  for (const p of HOTES) { const pa = paareFuer(p); if (pa.length) stuecke[p] = pa; }
  const kopf = `// GÉNÉRÉ par scripts/c2-montages-fremd.mjs (I148c) — ne pas modifier à la main ; --pruefen vérifie qu'il est à jour.
// Banc montages-c2-1219 ④, méthode 1058-c : les blocs des hôtes que D'AUTRES lots complètent après la base, en paires EXACTES
// [texte d'aujourd'hui, texte de la base], ancrées par la ligne inchangée qui précède. Un bloc qui change encore ne correspond
// plus à sa paire → le banc rougit. Les lignes de C2-MONTAGES (v2SichtbarFuerIch, stammDazu, maxAlterFuer) n'y sont jamais.
`;
  const corps = Object.entries(stuecke).map(([p, pa]) => `  ${JSON.stringify(p)}: [\n${pa.map(([x, y]) => `    [${JSON.stringify(x)},\n     ${JSON.stringify(y)}],`).join("\n")}\n  ],`).join("\n");
  return `${kopf}export const FREMD_ZEILEN = Object.freeze({});\nexport const FREMD_STUECKE = Object.freeze({\n${corps}\n});\n`;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const neu = erzeugen();
  if (process.argv.includes("--pruefen")) {
    const ok = fs.readFileSync(path.join(WURZEL, ZIEL), "utf8") === neu;
    console.log(ok ? "_montagesFremd.js aktuell" : "_montagesFremd.js NICHT aktuell");
    process.exit(ok ? 0 : 1);
  }
  fs.writeFileSync(path.join(WURZEL, ZIEL), neu);
  console.log(`${ZIEL} geschrieben`);
}
