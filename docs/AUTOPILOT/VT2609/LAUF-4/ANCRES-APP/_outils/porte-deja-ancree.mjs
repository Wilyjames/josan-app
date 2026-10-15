#!/usr/bin/env node
// LAUF 4 · ANC1 — « CETTE PORTE EST-ELLE DEJA ANCREE, SOUS UN AUTRE NOM ? »
//
// 15.10.2026. La consigne de la coordinatrice : « ANCRE A POSER veut dire PAS
// D'ANCRE A CE NOM : LIS LA SOURCE AVANT DE CONCLURE, jamais INJOUABLE ». Cet
// outil fait cette lecture a la machine, et il la fait EN DEUX PAS parce que le
// premier crible que j'avais ecrit se trompait :
//
//   LE CRIBLE FAUX remontait de l'appel `.methode(` a la balise JSX la plus
//   proche. Dans cette maison l'appel vit presque toujours dans un HANDLER
//   LOCAL (`const journalLoeschen = async () => { ... mat.bewegungLoeschen() }`)
//   et le bouton ne nomme que le handler. Le crible rendait « aucune balise » et
//   se lisait « nu » : ONZE portes ancrees declarees nues sur dix-huit.
//
//   LE CRIBLE JUSTE : (1) de l'appel, remonter a la declaration `const X =` qui
//   l'enferme ; (2) chercher les balises dont `onClick`/`onChange` nomme `X` ;
//   (3) et au passage, le cas direct — l'appel ecrit DANS la balise.
//
// Un crible qui confond « je n'ai pas trouve » avec « il n'y a rien » fabrique
// les fausses accusations que ce lot passe ses journees a demonter.
//
// CE QU'IL NE SAIT PAS, ET IL LE DIT AU LIEU DE LE COMBLER : la balise se lit en
// TEXTE, en accumulant les lignes jusqu'au premier `>`. Or une fleche de fonction
// PORTE un `>` : `onClick={async()=>{` ferme la lecture de la balise avant le
// corps. Donc une porte dont l'appel vit dans un `onClick` MULTILIGNE EN LIGNE
// rend « AUCUNE BALISE » et non « NU » — mesure : materialRepository.ausgabeStornieren
// (MaterialVerfolgung.jsx, balise l.1421, appel l.1471). C'EST VOULU : « aucune
// balise » veut dire VA LIRE, jamais « rien a poser » ni « a poser ». Le jour ou
// ce cas se compte, il faudra un vrai analyseur JSX, pas un balayage de texte.
//
// USAGE : node porte-deja-ancree.mjs <xRepository.methode> [autre...]
//         node porte-deja-ancree.mjs --fichier <chemin.jsx> <methode>
// N'ECRIT RIEN. Lit `src/` et rend son propre verdict.

import fs from "node:fs";
import { execSync } from "node:child_process";
import path from "node:path";

const RACINE = path.resolve(import.meta.dirname, "..", "..", "..", "..", "..", "..");
const OUVRE = /<(button|input|label|a|select|textarea)\b/;

const tagDe = (L, i) => {
  let t = "";
  for (let k = i; k < Math.min(i + 40, L.length); k++) { t += L[k]; if (L[k].includes(">")) break; }
  return t;
};
const ankerDe = (tag) => {
  const m = /data-anker=\{?["`]([^"`$]+)["`]/.exec(tag);
  return m ? m[1] : null;
};

/** Les fichiers .jsx qui appellent `.methode(`. */
function sitesDe(methode) {
  try {
    return execSync(`grep -rln "\\.${methode}(" src --include=*.jsx 2>/dev/null | grep -v __tests__`,
      { cwd: RACINE, encoding: "utf8" }).trim().split("\n").filter(Boolean);
  } catch { return []; }
}

/** Les prises trouvees pour une methode dans un fichier. */
export function prisesDe(fichier, methode) {
  const L = fs.readFileSync(path.join(RACINE, fichier), "utf8").split("\n");
  const handlers = new Set();
  const trouve = new Map();

  for (let i = 0; i < L.length; i++) {
    if (!L[i].includes("." + methode + "(")) continue;
    // PAS 1 — le handler local qui enferme l'appel.
    for (let k = 0; k < 80 && i - k >= 0; k++) {
      const m = /^\s*const\s+([A-Za-z0-9_]+)\s*=\s*(async\s*)?\(/.exec(L[i - k]);
      if (m) { handlers.add(m[1]); break; }
    }
    // PAS 3 — le cas direct : l'appel est DANS la balise.
    for (let k = 0; k < 60 && i - k >= 0; k++) {
      if (!OUVRE.test(L[i - k])) continue;
      const tag = tagDe(L, i - k);
      if (tag.includes("." + methode + "(")) trouve.set(i - k + 1, { ligne: i - k + 1, anker: ankerDe(tag), via: "en ligne" });
      break;
    }
  }
  // PAS 2 — les balises qui nomment un de ces handlers.
  for (const h of handlers) {
    const re = new RegExp("on(Click|Change|Submit)=\\{[^}]*\\b" + h + "\\b");
    for (let i = 0; i < L.length; i++) {
      if (!OUVRE.test(L[i])) continue;
      const tag = tagDe(L, i);
      if (re.test(tag)) trouve.set(i + 1, { ligne: i + 1, anker: ankerDe(tag), via: h });
    }
  }
  return [...trouve.values()].sort((a, b) => a.ligne - b.ligne);
}

function juger(porte, fichiers = null) {
  const methode = porte.includes(".") ? porte.split(".").pop() : porte;
  const sites = fichiers || sitesDe(methode);
  if (!sites.length) return { porte, verdict: "AUCUN SITE", prises: [], sites: [] };
  const prises = [];
  for (const s of sites) for (const p of prisesDe(s, methode)) prises.push({ ...p, fichier: s });
  if (!prises.length) return { porte, verdict: "AUCUNE BALISE", prises, sites };
  const nus = prises.filter((p) => !p.anker);
  return { porte, verdict: nus.length ? "A POSER" : "DEJA ANCREE", prises, sites };
}

const args = process.argv.slice(2);
if (!args.length) {
  console.log("usage : node porte-deja-ancree.mjs <xRepository.methode> [...]");
  console.log("        node porte-deja-ancree.mjs --fichier <chemin.jsx> <methode>");
  process.exit(0);
}
let fichiers = null;
if (args[0] === "--fichier") { fichiers = [args[1]]; args.splice(0, 2); }

for (const porte of args) {
  const r = juger(porte, fichiers);
  console.log(`\n### ${r.porte} → ${r.verdict}`);
  if (r.verdict === "AUCUN SITE") { console.log("    aucun .jsx n'appelle cette methode — a lire a la main"); continue; }
  if (r.verdict === "AUCUNE BALISE") { console.log("    sites : " + r.sites.join(", ") + "\n    l'appel n'est ni dans une balise ni dans un handler nomme par une balise"); continue; }
  for (const p of r.prises) {
    console.log(`    ${p.anker ? "DEJA  « " + p.anker + " »" : "NU"}  @ ${p.fichier}:${p.ligne}  [via ${p.via}]`);
  }
  if (r.verdict === "DEJA ANCREE") {
    console.log("    → NE RIEN POSER. Si la carte nomme un autre nom, c'est le champ");
    console.log("      `anker` de la carte qui est faux, pas l'app qui manque d'une prise.");
  }
}
