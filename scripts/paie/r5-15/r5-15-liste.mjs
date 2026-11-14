#!/usr/bin/env node
// ============================================================
//  P52 · R5-15 (train 42) — la LISTE des pointages Ist à revoir après un « Kasten duplizieren »
//  au milieu d'une semaine (octobre). LECTURE SEULE. Lancé par M4 SEUL.
//  Ce fichier NE SE CONNECTE À RIEN : ni adresse, ni compte, ni jeton.
//
//  Deux gestes, tous deux HORS du dépôt (refus sinon) :
//   1. node scripts/paie/r5-15/r5-15-liste.mjs bloecke <dossier>
//        écrit LISTE.sql et DETAIL.sql (chacune UN SELECT, à jouer dans une transaction READ ONLY).
//   2. node scripts/paie/r5-15/r5-15-liste.mjs liste <dossier-résultats> <dossier-sortie>
//        lit LISTE.json et DETAIL.json (le tableau des lignes) et écrit :
//          · R5-15-LISIBLE.md : une ligne par pointage — mois, semaine, clé, Kasten, jour (date), rang,
//            case vide au plan — aucun nom, aucune heure, aucune adresse ;
//          · R5-15-PRIVE.md   : le détail (adresse, fonction, nom inscrit, Ist von/bis) — reste chez M4.
//  La correction : le Lohn-Manager, DANS L'APP, pointage par pointage (CHEMIN.md). Jamais par SQL.
//  Banc : src/__tests__/t42-p50/r5-15-liste.test.js (PGlite, monde inventé).
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { ausserhalbDesRepos } from "../e4/e4-rapport.mjs";

const ICI = path.dirname(fileURLToPath(import.meta.url));
export const SQL_DATEI = path.join(ICI, "r5-15-bloecke.sql");

/** Les blocs « -- ===== <titre> » : { id, titel, sql } ; id = LISTE · DETAIL. */
export function bloeckeLesen(text) {
  return String(text).split(/\n(?=-- ===== )/).filter((b) => b.startsWith("-- ===== ")).map((b) => {
    const titel = b.split("\n")[0].slice(9).trim();
    const sql = b.split("\n").filter((l) => !l.trim().startsWith("--")).join("\n").trim().replace(/;\s*$/, "");
    return { id: titel.split(/\s/)[0], titel, sql };
  });
}

/** Lundi de l'étiquette « jj.mm-jj.mm.aa » + index du jour → « AAAA-MM-JJ » ; null sinon.
 *  Même lecture que montagVonWeekTag (src/lib/dates.js) : un lundi de décembre dans une semaine
 *  qui finit en janvier est de l'année d'avant (n°191). */
export function tagDatum(tag, tagIndex) {
  const m = /^(\d{1,2})\.(\d{1,2})-(\d{1,2})\.(\d{1,2})\.(\d{2})$/.exec(String(tag || "").trim());
  const i = Number(tagIndex);
  if (!m || !Number.isInteger(i) || i < 0 || i > 6) return null;
  const monMo = Number(m[2]), monSo = Number(m[4]), jahrSo = 2000 + Number(m[5]);
  const d = new Date(Date.UTC(monMo > monSo ? jahrSo - 1 : jahrSo, monMo - 1, Number(m[1])));
  if (isNaN(d) || d.getUTCMonth() !== monMo - 1) return null;
  d.setUTCDate(d.getUTCDate() + i);
  return d.toISOString().slice(0, 10);
}

const zelle = (v) => String(v == null ? "" : v).replace(/\|/g, "/").replace(/\s+/g, " ").trim();
const ganz = (v) => (/^\d+$/.test(String(v)) ? String(Number(v)) : "?");
/** Une clé n'est recopiée dans la partie lisible que si elle a la forme <semaine>_<n>_<n>_<n>. */
const sichereKlee = (k) => (/^[0-9A-Za-z.\-]+_\d+_\d+_\d+$/.test(String(k || "")) ? String(k) : "(clé illisible)");
const sichereWoche = (w) => (/^[0-9A-Za-z.\-]+$/.test(String(w || "")) ? String(w) : "(semaine illisible)");
const sichererMonat = (m) => (/^\d{4}-\d{2}$/.test(String(m || "")) ? String(m) : "?");

/** Met les résultats { LISTE, DETAIL } en liste. Rend { lisible, privat, anzahl }. */
export function liste(resultate) {
  const R = resultate || {};
  const rows = Array.isArray(R.LISTE) ? R.LISTE : [];
  const L = ["# R5-15 · pointages à revoir — liste LISIBLE (clés et positions seulement)", "",
    "Chaque ligne : un pointage Ist d'un Kasten ≥ la cible d'un « Kasten duplizieren » au milieu de la semaine.",
    "À revoir par le Lohn-Manager DANS L'APP (scripts/paie/r5-15/CHEMIN.md). Le détail est dans R5-15-PRIVE.md (chez M4).", "",
    "Kasten et rang comptent depuis 0 (0 = premier Kasten de la semaine, premier rang du Kasten).", ""];
  if (!rows.length) L.push("Aucun pointage à revoir.");
  else {
    L.push(`Pointages à revoir : ${rows.length}.`, "", "| mois | semaine | clé | Kasten | jour | rang | case vide au plan |", "|---|---|---|---|---|---|---|");
    for (const r of rows) {
      const tag = sichereWoche(r.woche);
      L.push(`| ${sichererMonat(r.monat)} | ${tag} | ${sichereKlee(r.ist_key)} | ${ganz(r.kasten)} | ${tagDatum(r.woche, r.tag_index) || "?"} | ${ganz(r.rang)} | ${r.leere_zelle === true ? "ja" : "nein"} |`);
    }
  }
  const P = ["# R5-15 · détail PRIVÉ — reste chez M4, jamais dans le dépôt ni sur le bus", ""];
  const det = Array.isArray(R.DETAIL) ? R.DETAIL : [];
  if (!det.length) P.push("(rien)");
  else {
    const cols = Object.keys(det[0]);
    P.push(`| ${cols.join(" | ")} |`, `|${cols.map(() => "---").join("|")}|`);
    for (const r of det) P.push(`| ${cols.map((c) => zelle(r[c])).join(" | ")} |`);
  }
  return { lisible: L.join("\n") + "\n", privat: P.join("\n") + "\n", anzahl: rows.length };
}

/** Écrit R5-15-LISIBLE.md et R5-15-PRIVE.md dans `dossier` (hors dépôt, sinon refus). Rend les chemins. */
export function schreiben(r, dossier) {
  if (!ausserhalbDesRepos(dossier)) throw new Error(`R5-15 : refus — ${dossier} est dans un dépôt ; la liste s'écrit HORS du dépôt.`);
  fs.mkdirSync(dossier, { recursive: true });
  const a = path.join(dossier, "R5-15-LISIBLE.md"), b = path.join(dossier, "R5-15-PRIVE.md");
  fs.writeFileSync(a, r.lisible);
  fs.writeFileSync(b, r.privat, { mode: 0o600 });
  return [a, b];
}

function cli(argv) {
  const [geste, x, y] = argv;
  if (geste === "bloecke" && x) {
    if (!ausserhalbDesRepos(x)) throw new Error(`R5-15 : refus — ${x} est dans un dépôt.`);
    fs.mkdirSync(x, { recursive: true });
    const bl = bloeckeLesen(fs.readFileSync(SQL_DATEI, "utf8"));
    for (const b of bl) fs.writeFileSync(path.join(x, `${b.id}.sql`), `-- ${b.titel}\n${b.sql};\n`);
    console.log(`R5-15 : ${bl.length} requêtes écrites dans ${x}. Résultats attendus : LISTE.json, DETAIL.json, hors dépôt.`);
    return 0;
  }
  if (geste === "liste" && x && y) {
    const res = {};
    for (const id of ["LISTE", "DETAIL"]) {
      const f = path.join(x, `${id}.json`);
      if (fs.existsSync(f)) res[id] = JSON.parse(fs.readFileSync(f, "utf8"));
      else console.warn(`R5-15 : résultat absent — ${id}.json`);
    }
    const r = liste(res);
    const fichiers = schreiben(r, y);
    console.log(`R5-15 : ${r.anzahl} pointage(s) à revoir ; écrit : ${fichiers.map((f) => path.basename(f)).join(", ")}.`);
    return 0;
  }
  console.log("usage : r5-15-liste.mjs bloecke <dossier hors dépôt> | liste <dossier résultats> <dossier sortie hors dépôt>");
  return 2;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) process.exit(cli(process.argv.slice(2)));
