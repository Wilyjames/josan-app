// ============================================================
//  LE CONTROLE DES LOTS DU BLOC BE, AVANT DE JOUER QUOI QUE CE SOIT.
//
//  POURQUOI. Les 469 fonctions sont ecrites en 53 lots. Un lot qui ne
//  s importe pas — une virgule, un export qui n existe pas dans le module
//  commun — rend MUET le profil entier : le lanceur s ouvre, la recette
//  casse a l import, et quarante fonctions sortent BLOCKED avec un motif
//  qui parle de la recette au lieu de parler de l ecran. C est un quart
//  d heure de navigateur perdu pour une faute qui se voit en une seconde
//  sans navigateur.
//
//  ET UNE FAUTE PLUS SOURNOISE : une ancre MAL ORTHOGRAPHIEE. Le geste se
//  joue, l ecran repond, le verdict est PASS — et il ne se rattache a
//  aucune ligne du document. La fonction reste grise, le travail est fait,
//  et rien ne le dit. On compare donc les cles de chaque table au plan.
//
//  Ce controle n ouvre aucun navigateur et ne touche a rien.
//
//  Usage : node scripts/v10/kampagne/be-pruefen.mjs [--profil <nom>]
// ============================================================
import { readFileSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const ICI = dirname(fileURLToPath(import.meta.url));
const REPO = join(ICI, "..", "..", "..");
const LOSE = join(REPO, "docs", "AUTOPILOT", "VT2609", "BE-LOSE.json");
const PLAN = join(REPO, "docs", "AUTOPILOT", "VT2609", "BE-PLAN.json");

const arg = (n, d = null) => { const i = process.argv.indexOf(`--${n}`); return i > 0 && process.argv[i + 1] && !process.argv[i + 1].startsWith("--") ? process.argv[i + 1] : d; };

const lose = JSON.parse(readFileSync(LOSE, "utf8"));
const plan = JSON.parse(readFileSync(PLAN, "utf8"));
const ALLE_ANKER = new Set(plan.zeilen.map((z) => z.anker));
const NUR = arg("profil");

const befunde = [];
const parProfil = {};
let geschrieben = 0, leer = 0, kaputt = 0;

for (const lot of lose) {
  if (NUR && lot.profil !== NUR) continue;
  const p = (parProfil[lot.profil] = parProfil[lot.profil] || { soll: 0, ist: 0, lose: 0, kaputt: 0 });
  p.lose++;
  p.soll += lot.anker.length;
  const chemin = join(REPO, lot.datei);
  if (!existsSync(chemin)) { befunde.push(`${lot.datei} : le fichier n'existe pas`); kaputt++; p.kaputt++; continue; }

  let mod = null;
  try { mod = await import(pathToFileURL(chemin).href); } catch (e) {
    befunde.push(`${lot.datei} : ne s'importe pas — ${String((e && e.message) || e).slice(0, 220)}`);
    kaputt++; p.kaputt++; continue;
  }
  const t = mod && mod.GESTE;
  if (!t || typeof t !== "object") { befunde.push(`${lot.datei} : n'exporte pas de table GESTE`); kaputt++; p.kaputt++; continue; }

  const cles = Object.keys(t);
  if (!cles.length) { leer++; continue; }
  geschrieben++;

  const soll = new Set(lot.anker.map((a) => a.anker));
  const fehlend = [...soll].filter((a) => !cles.includes(a));
  const fremd = cles.filter((c) => !soll.has(c));
  const keineFunktion = cles.filter((c) => typeof t[c] !== "function");

  for (const c of keineFunktion) befunde.push(`${lot.datei} : la cle « ${c} » n'est pas une fonction`);
  for (const c of fremd) {
    befunde.push(ALLE_ANKER.has(c)
      ? `${lot.datei} : la cle « ${c} » appartient a un AUTRE lot — elle sera jouee deux fois ou pas du tout`
      : `${lot.datei} : la cle « ${c} » n'est une ancre d'AUCUNE fiche du document (faute de frappe : le vert ne se rattacherait a rien)`);
  }
  if (fehlend.length) befunde.push(`${lot.datei} : ${fehlend.length} ancre(s) du lot sans geste — ${fehlend.join(", ")}`);
  p.ist += cles.filter((c) => soll.has(c) && typeof t[c] === "function").length;
}

const soll = Object.values(parProfil).reduce((a, v) => a + v.soll, 0);
const ist = Object.values(parProfil).reduce((a, v) => a + v.ist, 0);
console.log(`CONTROLE DES LOTS · ${ist}/${soll} fonction(s) ecrites · ${geschrieben} lot(s) pleins, ${leer} vide(s), ${kaputt} casse(s)`);
console.log("profil".padEnd(18) + "lots".padStart(5) + "ecrites".padStart(9) + "attendues".padStart(11) + "casses".padStart(8));
for (const [prof, v] of Object.entries(parProfil).sort((a, b) => (b[1].soll - b[1].ist) - (a[1].soll - a[1].ist)))
  console.log(prof.padEnd(18) + String(v.lose).padStart(5) + String(v.ist).padStart(9) + String(v.soll).padStart(11) + String(v.kaputt).padStart(8));

if (befunde.length) {
  console.log(`\n${befunde.length} constat(s) :`);
  for (const b of befunde) console.log("  · " + b);
}
process.exit(kaputt || befunde.some((b) => /n'est une ancre d'AUCUNE|pas une fonction|ne s'importe pas|n'exporte pas/.test(b)) ? 1 : 0);
