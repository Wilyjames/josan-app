// ============================================================
//  V10 · BALAYAGE — LE FILET D'UNE TABLE, PROUVE AU DEPOT.
//
//  POURQUOI CE FICHIER EXISTE. Le tick du 27.08 a appris sa lecon en la
//  payant : `leistungsnachweise` portait DEUX colonnes `not null` dans
//  son `create table`, et deux migrations ulterieures les ont relachees.
//  Le `create table` raconte le premier jour, pas le dernier — le filet
//  d'une table se PROUVE en rejouant TOUTES les migrations dans l'ordre,
//  ALTER compris.
//
//  CE QU'ON APPELLE LE FILET. Une colonne `not null` SANS `default` :
//  une ligne demandee au corps VIDE (`{}`) meurt alors sur la contrainte
//  — et la contrainte est verifiee APRES le privilege et APRES la RLS.
//  C'est le seul instrument connu qui eprouve l'INSERT anonyme jusqu'au
//  bout sans qu'un octet ne se depose. Une table SANS filet ne se joue
//  jamais : l'INSERT y ferait naitre une ligne pour de bon.
//
//  Usage :
//    node scripts/v10/balayage/filet-not-null.mjs           (tableau)
//    node scripts/v10/balayage/filet-not-null.mjs --json    (pour une sonde)
// ============================================================
import { readdirSync, readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const ici = dirname(fileURLToPath(import.meta.url));
const dossier = join(ici, "..", "..", "..", "supabase", "migrations");

// Les mots qui ouvrent une CONTRAINTE de table, jamais une colonne.
const CONTRAINTE = /^(primary\s+key|unique|foreign\s+key|check|constraint|exclude|like)\b/i;

/** Decoupe le corps d'un `create table` a la virgule de PREMIER niveau :
 *  les parentheses d'un type (`numeric(12,2)`) ou d'un `check (...)` ne
 *  separent rien. */
function morceaux(corps) {
  const out = []; let profondeur = 0, courant = "";
  for (const c of corps) {
    if (c === "(") profondeur++;
    if (c === ")") profondeur--;
    if (c === "," && profondeur === 0) { out.push(courant); courant = ""; continue; }
    courant += c;
  }
  if (courant.trim()) out.push(courant);
  return out.map((s) => s.trim()).filter(Boolean);
}

/** Le corps parenthese qui suit une position donnee, lu par equilibrage. */
function corpsApres(sql, depuis) {
  const debut = sql.indexOf("(", depuis);
  if (debut < 0) return null;
  let profondeur = 0;
  for (let i = debut; i < sql.length; i++) {
    if (sql[i] === "(") profondeur++;
    else if (sql[i] === ")") { profondeur--; if (profondeur === 0) return { corps: sql.slice(debut + 1, i), fin: i }; }
  }
  return null;
}

export function filetsDuDepot() {
  const tables = {};   // nom -> { colonne -> { notNull, aDefaut } }
  const fichiers = readdirSync(dossier).filter((f) => f.endsWith(".sql")).sort();

  for (const f of fichiers) {
    // Les commentaires ne portent pas de DDL, et ils portent beaucoup de
    // mots qui y ressemblent.
    const sql = readFileSync(join(dossier, f), "utf8")
      .replace(/--[^\n]*/g, "")
      .replace(/\/\*[\s\S]*?\*\//g, "");

    // ---- create table ----
    const creation = /create\s+table\s+(?:if\s+not\s+exists\s+)?public\.([a-z0-9_]+)/gi;
    let m;
    while ((m = creation.exec(sql))) {
      const nom = m[1];
      // Une PARTITION n'a pas de colonnes propres : elle herite de sa
      // table mere, et le reseau ne la connait pas sous son nom.
      if (/partition\s+of/i.test(sql.slice(m.index, m.index + 200))) continue;
      const bloc = corpsApres(sql, m.index);
      if (!bloc) continue;
      // `if not exists` : une seconde creation ne redefinit rien.
      if (tables[nom]) continue;
      const cols = {};
      for (const piece of morceaux(bloc.corps)) {
        if (CONTRAINTE.test(piece)) continue;
        const col = (piece.match(/^"?([a-z0-9_]+)"?/i) || [])[1];
        if (!col) continue;
        const estCle = /\bprimary\s+key\b/i.test(piece);          // primary key => not null
        const aDefaut = /\bdefault\b/i.test(piece)
          || /\b(generated|serial|bigserial|identity)\b/i.test(piece);
        cols[col] = { notNull: /\bnot\s+null\b/i.test(piece) || estCle, aDefaut };
      }
      tables[nom] = cols;
    }

    // ---- alter table ... add column ----
    const ajout = /alter\s+table\s+(?:if\s+exists\s+)?public\.([a-z0-9_]+)\s+add\s+column\s+(?:if\s+not\s+exists\s+)?"?([a-z0-9_]+)"?([^;]*);/gi;
    while ((m = ajout.exec(sql))) {
      const [, t, col, reste] = m;
      if (!tables[t]) tables[t] = {};
      if (tables[t][col]) continue;
      tables[t][col] = {
        notNull: /\bnot\s+null\b/i.test(reste),
        aDefaut: /\bdefault\b/i.test(reste) || /\bgenerated\b/i.test(reste),
      };
    }

    // ---- alter column : le relachement et le durcissement ----
    const alterCol = /alter\s+table\s+(?:if\s+exists\s+)?public\.([a-z0-9_]+)\s+alter\s+column\s+"?([a-z0-9_]+)"?\s+(drop\s+not\s+null|set\s+not\s+null|drop\s+default|set\s+default)/gi;
    while ((m = alterCol.exec(sql))) {
      const [, t, col, acte] = m;
      if (!tables[t] || !tables[t][col]) continue;
      const a = acte.toLowerCase().replace(/\s+/g, " ");
      if (a === "drop not null") tables[t][col].notNull = false;
      if (a === "set not null") tables[t][col].notNull = true;
      if (a === "drop default") tables[t][col].aDefaut = false;
      if (a === "set default") tables[t][col].aDefaut = true;
    }

    // ---- drop table / drop column ----
    const suppr = /drop\s+table\s+(?:if\s+exists\s+)?public\.([a-z0-9_]+)/gi;
    while ((m = suppr.exec(sql))) delete tables[m[1]];
    const supprCol = /alter\s+table\s+(?:if\s+exists\s+)?public\.([a-z0-9_]+)\s+drop\s+column\s+(?:if\s+exists\s+)?"?([a-z0-9_]+)"?/gi;
    while ((m = supprCol.exec(sql))) { if (tables[m[1]]) delete tables[m[1]][m[2]]; }
  }

  const out = {};
  for (const [t, cols] of Object.entries(tables)) {
    out[t] = Object.entries(cols)
      .filter(([, c]) => c.notNull && !c.aDefaut)
      .map(([nom]) => nom);
  }
  return out;
}

if (process.argv[1] && process.argv[1].endsWith("filet-not-null.mjs")) {
  const f = filetsDuDepot();
  if (process.argv.includes("--json")) {
    console.log(JSON.stringify(f, null, 1));
  } else {
    const noms = Object.keys(f).sort();
    const sans = noms.filter((t) => f[t].length === 0);
    for (const t of noms) console.log(`${f[t].length ? "filet " : "SANS  "} ${t.padEnd(32)} ${f[t].join(", ")}`);
    console.log(`\n${noms.length} tables ; ${sans.length} SANS filet : ${sans.join(", ")}`);
  }
}
