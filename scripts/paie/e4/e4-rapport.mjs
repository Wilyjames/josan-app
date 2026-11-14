#!/usr/bin/env node
// ============================================================
//  P50 · E4 (train 42) — « paie prod contre documents (Lohnnachweise) », par personne.
//  LECTURE SEULE. Lancé par M4 SEUL ; personne d'autre ne lit la prod ni le staging.
//  Ce fichier NE SE CONNECTE À RIEN : il ne contient ni adresse, ni compte, ni jeton.
//
//  Deux gestes, tous deux HORS du dépôt (refus sinon) :
//   1. node scripts/paie/e4/e4-rapport.mjs bloecke <dossier>
//        écrit les 32 requêtes de e4-bloecke.sql, une par fichier (<n°>-<id>.sql), pour l'outil
//        de lecture de M4 (chaque requête : UN SELECT, à jouer dans une transaction READ ONLY).
//   2. node scripts/paie/e4/e4-rapport.mjs rapport <dossier-résultats> <dossier-sortie>
//        lit <id>.json (le tableau des lignes de chaque requête) et écrit :
//          · E4-LISIBLE.md : totaux, une ligne par CLÉ (maId ou clé anonyme) avec ses codes, puis
//            les PARAMÈTRES qui diffèrent et l'écran où les réaligner — aucun nom, aucun montant ;
//          · E4-PRIVE.md   : le détail et le tableau par personne (noms, taux) — reste chez M4.
//  Le réalignement se fait au train 43, PAR L'APP (les écrans de la légende), jamais par SQL.
//  Banc : src/__tests__/t42-p50/e4-rapport.test.js (PGlite, monde inventé).
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

/** code → paramètre et écran de réalignement (LOHN-PARAMETER-INVENTAIRE.md §E4). */
export const LEGENDE = Object.freeze({
  "E4-01": { parameter: "Grundlohn absent", schirm: "StundensatzMatrix / KonditionenGueltigAb" },
  "E4-02": { parameter: "Grundlohn app ≠ table", schirm: "StundensatzMatrix (réenregistrer le taux daté)" },
  "E4-03": { parameter: "Grundlohn d'un seul côté", schirm: "StundensatzMatrix (réenregistrer le taux daté)" },
  "E4-04": { parameter: "Vertragsart absente", schirm: "Stammdaten (vertragWechsel)" },
  "E4-05": { parameter: "Vertragsart inconnue", schirm: "Stammdaten" },
  "E4-06": { parameter: "Urlaubstage = défaut", schirm: "Stammdaten (urlaubTage)" },
  "E4-07": { parameter: "Krank non payé (défaut)", schirm: "Lohn › Konditionen (grille)" },
  "E4-08": { parameter: "Contrat ohne Zuschläge", schirm: "Stammdaten (contrat)" },
  "E4-09": { parameter: "Document sans Freigabe", schirm: "Lohn › Freigabe" },
  "E4-10": { parameter: "Freigabe sans document", schirm: "Lohn › Abrechnungen" },
  "E4-11": { parameter: "Abgerechnet sans Freigabe", schirm: "Lohn › Abschluss" },
  "E4-12": { parameter: "Funktionszusatz app ≠ table", schirm: "KonditionenGueltigAb" },
  "E4-13": { parameter: "Zuschlag-Regel app ≠ table", schirm: "ZuschlagSaetze" },
  "E4-14": { parameter: "Stichtag posé (sd.*Ab)", schirm: "— aucun écran (à décider, inventaire §3.2)" },
  "E4-15": { parameter: "minijobGrenze réglée", schirm: "— aucun écran (inventaire §3.3)" },
});

const ICI = path.dirname(fileURLToPath(import.meta.url));
export const SQL_DATEI = path.join(ICI, "e4-bloecke.sql");

/** Les blocs « -- ===== <titre> » : { id, titel, sql }. id = Q00 · E4-NN:COMPTE · E4-NN:DETAIL · TABLEAU. */
export function bloeckeLesen(text) {
  return String(text).split(/\n(?=-- ===== )/).filter((b) => b.startsWith("-- ===== ")).map((b) => {
    const titel = b.split("\n")[0].slice(9).trim();
    const sql = b.split("\n").filter((l) => !l.trim().startsWith("--")).join("\n").trim().replace(/;\s*$/, "");
    const code = (titel.match(/^E4-\d\d/) || [])[0];
    const id = code ? `${code}:${/· COMPTE ·/.test(titel) ? "COMPTE" : "DETAIL"}` : titel.split(" ")[0];
    return { id, titel, sql };
  });
}

/** Forme EXACTE d'un maId : uid() de lib/format.js:323 (7 caractères, minuscules et chiffres) (…38hi).
 *  Toute autre clé (un vieux mitarbeiter_ref qui serait un nom, même avec un chiffre) ne sort JAMAIS en
 *  clair dans le lisible : elle y devient « k-NNN », et le lien ne va qu'au PRIVÉ. */
export const maKleeSicher = (k) => /^[a-z0-9]{7}$/.test(String(k == null ? "" : k));

const zelle = (v) => String(v == null ? "" : v).replace(/\|/g, "/").replace(/\s+/g, " ").trim();

/** Garde v3 (…0tco) : une clé ne sort en clair que si (a) elle a la forme uid(), (b) elle est l'id d'une fiche
 *  de la liste des personnes (la ref de TABLEAU), et (c) elle n'est égale à aucun nom de ces fiches, en
 *  minuscules, ni à aucun de ses mots. Sans liste de fiches, rien ne sort en clair. */
export function klarErlaubt(tableau, { kleeSicher = maKleeSicher } = {}) {
  const ids = new Set(), namen = new Set();
  for (const r of Array.isArray(tableau) ? tableau : []) {
    if (!r) continue;
    ids.add(zelle(r.ref));
    const n = String(r.name == null ? "" : r.name).toLowerCase().trim();
    if (n) { namen.add(n); for (const w of n.split(/[^\p{L}\p{N}]+/u)) if (w) namen.add(w); }
  }
  return (k) => kleeSicher(k) && ids.has(k) && !namen.has(String(k).toLowerCase());
}

/** Met les résultats (id → lignes) en rapport. Rend { lisible, privat, zaehler, parameter, aktive }.
 *  `kleeSicher` ne sert qu'au banc (monde inventé m1…m4) ; la ligne de commande garde toujours maKleeSicher. */
export function rapport(resultate, { kleeSicher = maKleeSicher } = {}) {
  const R = resultate || {};
  const codes = Object.keys(LEGENDE).sort();
  const zaehler = {}, personen = {};
  for (const c of codes) {
    const z = (R[`${c}:COMPTE`] || [])[0];
    zaehler[c] = z ? Number(z.lignes) || 0 : 0;
    personen[c] = z ? Number(z.personnes_ou_cles) || 0 : 0;
  }
  const aktive = Number(((R.Q00 || [])[0] || {}).personnes_actives) || 0;
  const jeKlee = new Map();   // clé → Set(codes), depuis les DÉTAIL (on n'en garde que la clé et le code)
  for (const c of codes) for (const row of R[`${c}:DETAIL`] || []) {
    const k = zelle(row.ref) || "(sans clé)";
    if (!jeKlee.has(k)) jeKlee.set(k, new Set());
    jeKlee.get(k).add(c);
  }
  const klar = klarErlaubt(R.TABLEAU, { kleeSicher });
  const anonym = new Map();   // vraie clé → « k-NNN », dans l'ordre des vraies clés ; le lien ne va qu'au PRIVÉ
  for (const k of [...jeKlee.keys()].sort()) if (k !== "(sans clé)" && !klar(k)) anonym.set(k, `k-${String(anonym.size + 1).padStart(3, "0")}`);
  const zeigen = (k) => anonym.get(k) || k;
  const parameter = codes.filter((c) => zaehler[c] > 0).map((c) => ({ code: c, personen: personen[c], lignes: zaehler[c] }));
  const L = [];
  L.push("# E4 · paie contre documents — rapport LISIBLE (clés et codes seulement)", "");
  L.push(`Personnes actives : ${aktive}. Aucun nom, aucun montant ici ; le détail est dans E4-PRIVE.md (chez M4).`, "");
  L.push("## Totaux par contrôle", "", "| code | paramètre | personnes ou clés | lignes |", "|---|---|---|---|");
  for (const c of codes) L.push(`| ${c} | ${LEGENDE[c].parameter} | ${personen[c]} | ${zaehler[c]} |`);
  L.push("", "## Par clé (maId ou clé anonyme)", "", "| clé | codes |", "|---|---|");
  for (const [k, s] of [...jeKlee].map(([k, s]) => [zeigen(k), s]).sort(([a], [b]) => a.localeCompare(b))) L.push(`| ${k} | ${[...s].sort().join(" · ")} |`);
  L.push("", "## PARAMÈTRES qui diffèrent — à réaligner au 43, PAR L'APP", "");
  if (!parameter.length) L.push("Aucun paramètre ne diffère.");
  else { L.push("| code | paramètre | personnes ou clés | écran |", "|---|---|---|---|"); for (const p of parameter) L.push(`| ${p.code} | ${LEGENDE[p.code].parameter} | ${p.personen} | ${LEGENDE[p.code].schirm} |`); }
  const P = ["# E4 · rapport PRIVÉ — reste chez M4, jamais dans le dépôt ni sur le bus", ""];
  const tabelle = (titel, rows) => {
    P.push(`## ${titel}`, "");
    if (!rows || !rows.length) { P.push("(rien)", ""); return; }
    const cols = Object.keys(rows[0]);
    P.push(`| ${cols.join(" | ")} |`, `|${cols.map(() => "---").join("|")}|`);
    for (const r of rows) P.push(`| ${cols.map((c) => zelle(r[c])).join(" | ")} |`);
    P.push("");
  };
  if (anonym.size) { P.push("## Clés anonymes du lisible (forme non maId) → vraie clé", "", "| rang | clé |", "|---|---|"); for (const [k, a] of anonym) P.push(`| ${a} | ${zelle(k)} |`); P.push(""); }
  for (const c of codes) tabelle(`${c} · ${LEGENDE[c].parameter}`, R[`${c}:DETAIL`]);
  tabelle("TABLEAU · une ligne par personne active (à poser à côté des Lohnnachweise)", R.TABLEAU);
  return { lisible: L.join("\n") + "\n", privat: P.join("\n"), zaehler, parameter, aktive };
}

/** Vrai seulement si `dossier` n'est dans AUCUN dépôt git (ni celui-ci, ni un autre clone). */
export function ausserhalbDesRepos(dossier) {
  let d = path.resolve(String(dossier || "."));
  const repo = path.resolve(ICI, "..", "..", "..");
  if (d === repo || d.startsWith(repo + path.sep)) return false;
  for (;;) {
    if (fs.existsSync(path.join(d, ".git"))) return false;
    const up = path.dirname(d);
    if (up === d) return true;
    d = up;
  }
}

/** Écrit E4-LISIBLE.md et E4-PRIVE.md dans `dossier` (hors dépôt, sinon refus). Rend les chemins. */
export function schreiben(r, dossier) {
  if (!ausserhalbDesRepos(dossier)) throw new Error(`E4 : refus — ${dossier} est dans un dépôt ; le rapport s'écrit HORS du dépôt.`);
  fs.mkdirSync(dossier, { recursive: true });
  const a = path.join(dossier, "E4-LISIBLE.md"), b = path.join(dossier, "E4-PRIVE.md");
  fs.writeFileSync(a, r.lisible);
  fs.writeFileSync(b, r.privat, { mode: 0o600 });
  return [a, b];
}

function cli(argv) {
  const [geste, x, y] = argv;
  if (geste === "bloecke" && x) {
    if (!ausserhalbDesRepos(x)) throw new Error(`E4 : refus — ${x} est dans un dépôt.`);
    fs.mkdirSync(x, { recursive: true });
    const bl = bloeckeLesen(fs.readFileSync(SQL_DATEI, "utf8"));
    bl.forEach((b, i) => fs.writeFileSync(path.join(x, `${String(i + 1).padStart(2, "0")}-${b.id.replace(":", "-")}.sql`), `-- ${b.titel}\n${b.sql};\n`));
    console.log(`E4 : ${bl.length} requêtes écrites dans ${x}. Résultat de chacune : <id>.json (ex. E4-01-COMPTE.json), dans un dossier hors dépôt.`);
    return 0;
  }
  if (geste === "rapport" && x && y) {
    const res = {};
    for (const b of bloeckeLesen(fs.readFileSync(SQL_DATEI, "utf8"))) {
      const f = path.join(x, `${b.id.replace(":", "-")}.json`);
      if (fs.existsSync(f)) res[b.id] = JSON.parse(fs.readFileSync(f, "utf8"));
      else console.warn(`E4 : résultat absent — ${path.basename(f)}`);
    }
    const r = rapport(res);
    const fichiers = schreiben(r, y);
    console.log(`E4 : rapport écrit (${fichiers.map((f) => path.basename(f)).join(", ")}). Paramètres qui diffèrent : ${r.parameter.map((p) => p.code).join(", ") || "aucun"}.`);
    return 0;
  }
  console.log("usage : e4-rapport.mjs bloecke <dossier hors dépôt> | rapport <dossier résultats> <dossier sortie hors dépôt>");
  return 2;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) process.exit(cli(process.argv.slice(2)));
