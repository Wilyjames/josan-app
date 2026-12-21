// ============================================================
//  GATE-SWEEP FIGÉ, SANS PAIE (I154l, compte 2, 19.12.2026).
//
//  Le compte 1 veut une liste FIGÉE et versionnée des portes (chaque garde de
//  repository qui coupe un chemin, avec ses onze verdicts du bloc BF), qui
//  n'inclut AUCUN chemin de paie. Ce script la produit à partir du moteur unique
//  (scripts/v10/gardes/gate-sweep.mjs, balayen) sans le modifier.
//
//  LA PAIE N'EST JAMAIS OUVERTE. Avant d'importer le moteur, le script pose une
//  barrière sur node:fs (puis syncBuiltinESMExports, pour que les imports nommés
//  du moteur la voient aussi) :
//    - readdirSync ne rend plus un chemin de paie : le moteur ne le découvre pas ;
//    - readFileSync / statSync / lstatSync / openSync sur un chemin de paie lèvent ENOENT (realpathSync reste libre :
//      il ne lit aucun contenu, et le chargeur ESM en a besoin pour un import de module),
//      existsSync rend false : un chemin écrit en dur dans le moteur n'est pas lu.
//  Le test se fait sur le CHEMIN (scripts/lib/paie-pfad.mjs, istPaie), AVANT toute
//  lecture. Chaque refus est compté ; la sortie dit combien (`paieRefusee`).
//  Ensuite, défense en profondeur : toute porte dont le texte correspond à PAIE_EINTRAG
//  est retirée de la liste.
//
//  DÉTERMINISTE : pas de date, ordre fixé (datei, zeile, porte), une porte par ligne.
//
//  USAGE :
//    node scripts/c2-gate-sweep/gate-sweep-gesperrt.mjs            → écrit le JSON
//    node scripts/c2-gate-sweep/gate-sweep-gesperrt.mjs --check    → code 1 si le JSON diffère
//    node scripts/c2-gate-sweep/gate-sweep-gesperrt.mjs --stdout   → sortie sur stdout
// ============================================================
import fs from "node:fs";
import { syncBuiltinESMExports } from "node:module";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { istPaie } from "../lib/paie-pfad.mjs";

const ICI = dirname(fileURLToPath(import.meta.url));
export const ZIEL = join(ICI, "gate-sweep.gesperrt.json");
const MOTEUR = join(ICI, "..", "v10", "gardes", "gate-sweep.mjs");

// La regex du banc (brief I154l) : aucune entrée ne doit lui correspondre.
export const PAIE_EINTRAG = /lohn|paie|lohnsaetze|maLohnSicht|woche\.js|vertretungQuelle|lohnPruefung|AbwesenheitenView/i;

const zaehler = { paieRefusee: 0 };
let barriereGesetzt = false;

/** Pose la barrière de paie sur node:fs. Idempotent. */
export function barriere() {
  if (barriereGesetzt) return zaehler;
  barriereGesetzt = true;
  const pfad = (p) => (p instanceof URL ? fileURLToPath(p) : typeof p === "string" ? resolve(p) : null);
  const paie = (p) => { const s = pfad(p); return s !== null && istPaie(s); };
  const enoent = (p) => { zaehler.paieRefusee++; const e = new Error(`ENOENT (paie, I154l) : ${p}`); e.code = "ENOENT"; return e; };
  const o = { ...fs };
  fs.readdirSync = function (p, opt) {
    const s = pfad(p);
    if (s !== null && istPaie(s)) throw enoent(p);
    const liste = o.readdirSync(p, opt);
    return liste.filter((e) => {
      const name = typeof e === "string" ? e : Buffer.isBuffer(e) ? e.toString() : e.name;
      if (s !== null && istPaie(join(s, name))) { zaehler.paieRefusee++; return false; }
      return true;
    });
  };
  for (const f of ["readFileSync", "statSync", "lstatSync", "openSync"]) {
    fs[f] = function (p, ...r) { if (paie(p)) throw enoent(p); return o[f](p, ...r); };
  }
  fs.existsSync = function (p) { if (paie(p)) { zaehler.paieRefusee++; return false; } return o.existsSync(p); };
  syncBuiltinESMExports();
  return zaehler;
}

/** Les portes d'une liste brute, sans paie, dans un ordre fixe. */
export function portenOhnePaie(tore) {
  return tore
    .map((t) => ({
      porte: t.porte, repository: t.repository, modul: t.modul, datei: t.datei, zeile: t.zeile,
      schreibend: t.schreibend,
      kontrollen: Object.fromEntries(Object.entries(t.kontrollen || {}).map(([k, v]) => [k, v && v.stand])),
    }))
    .filter((t) => !PAIE_EINTRAG.test(JSON.stringify(t)) && !istPaie(t.datei || ""))
    .sort((a, b) => (a.datei < b.datei ? -1 : a.datei > b.datei ? 1 : a.zeile - b.zeile || (a.porte < b.porte ? -1 : a.porte > b.porte ? 1 : 0)));
}

/** Le texte du JSON, octet pour octet. */
export function alsText({ tore, paieRefusee, roh }) {
  const kopf = {
    quelle: "scripts/c2-gate-sweep/gate-sweep-gesperrt.mjs",
    moteur: "scripts/v10/gardes/gate-sweep.mjs (balayen, refusAmZustand: false)",
    regel: "paie exclue par le chemin avant lecture (scripts/lib/paie-pfad.mjs), puis par PAIE_EINTRAG",
    paieRefusee, porten: tore.length, ausgefiltert: roh - tore.length,
  };
  const k = Object.entries(kopf).map(([a, b]) => ` ${JSON.stringify(a)}: ${JSON.stringify(b)}`);
  k.push(` "tore": [\n` + tore.map((t) => "  " + JSON.stringify(t)).join(",\n") + "\n ]");
  return "{\n" + k.join(",\n") + "\n}\n";
}

export async function erzeugen() {
  barriere();
  const { balayen, SRC } = await import(pathToFileURL(MOTEUR).href);
  const roh = balayen(SRC, { refusAmZustand: false });
  return alsText({ tore: portenOhnePaie(roh), paieRefusee: zaehler.paieRefusee, roh: roh.length });
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const text = await erzeugen();
  if (process.argv.includes("--stdout")) process.stdout.write(text);
  else if (process.argv.includes("--check")) {
    const ist = fs.existsSync(ZIEL) ? fs.readFileSync(ZIEL, "utf8") : null;
    if (ist !== text) { console.error("gate-sweep.gesperrt.json : VERALTET (relancer sans --check)"); process.exit(1); }
    console.log("gate-sweep.gesperrt.json : aktuell");
  } else { fs.writeFileSync(ZIEL, text, "utf8"); console.log(`écrit : ${ZIEL}`); }
}
