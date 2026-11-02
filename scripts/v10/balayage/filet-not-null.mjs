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
//  03.09.2026 — DEUX AVEUGLEMENTS DE L'INSTRUMENT, MESURES ET FERMES.
//  (1) UNE INSTRUCTION, PLUSIEURS COLONNES. Postgres pose plusieurs
//  colonnes en un seul `alter table` separe par des virgules, et le depot
//  s'en sert : 20260717360000_ln_rechnung_zeitraum.sql l.320-324 pose
//  quatre colonnes de `rechnungen` d'un coup. L'ancienne lecture prenait
//  la PREMIERE colonne puis avalait tout le reste de l'instruction comme
//  sa definition — `von_datum` heritait du `not null default false` de
//  `source_ausgang`, trois colonnes sur quatre disparaissaient. Un filet
//  pouvait ainsi etre annonce sur une colonne qui n'en portait pas : la
//  sonde aurait joue une table SANS filet, et une ligne serait nee.
//  Chaque instruction est desormais decoupee a la virgule de premier
//  niveau, action par action.
//  (2) L'ORDRE DANS LE FICHIER. Les actes etaient rejoues par CATEGORIE
//  (toutes les creations, puis tous les ajouts, puis les alter, puis les
//  suppressions) — un `drop` ecrit AVANT un `create` du meme nom dans le
//  meme fichier s'appliquait APRES lui. Le depot d'aujourd'hui n'a pas ce
//  cas, mais la doctrine du fichier est de rejouer les migrations DANS
//  L'ORDRE : les actes sont maintenant tries par leur position.
//
//  PORTEE (03.09.2026, matin — l'en-tete disait 53 ; il en est arrive
//  QUATRE depuis, un en-tete se met a jour, jamais ne s'efface) : le depot
//  porte 57 migrations, et les quatre dernieres ne changent AUCUN filet —
//  20260903031700 remplace un corps de fonction et remplit des
//  `profiles.rolle` nulles ; 20260903090000 (Q13) et 20260903091000 (Q15)
//  ne portent que des `insert` dans role_permissions ; 20260903092000
//  (renvoi #26) depose une signature de fonction et en cree une autre.
//  Aucun `create table`, aucun `add column`, aucun `alter column … not
//  null` : le filet du depot est mot pour mot celui d'hier. La garde des
//  migrations est a 57 (empreinte des droits e1334423811b…) ;
//  scripts/v10/balayage/migration-anwenden.mjs applique une migration
//  nommee.
//
//  CE QUE L'INSTRUMENT MESURE CE MATIN, refait et non recopie :
//  62 tables lues dans les 57 migrations ; DEUX seulement sont SANS filet —
//  `leistungsnachweise` (celle qui a paye la lecon du 27.08 : ses deux
//  `not null` de naissance ont ete relaches par des ALTER ulterieurs) et
//  `planungs_faelle`. Ces deux-la ne se jouent JAMAIS a l'INSERT anonyme :
//  une ligne y naitrait pour de bon.
//
//  Usage :
//    node scripts/v10/balayage/filet-not-null.mjs           (tableau)
//    node scripts/v10/balayage/filet-not-null.mjs --json    (pour une sonde)
// ============================================================
import { readdirSync, readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { istEinstieg } from "../moteur/einstieg.mjs";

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

/** 03.09.2026 — La fin d'une instruction : le premier `;` hors
 *  parentheses. Un `numeric(12,2)` ou un `references t (id)` n'en porte
 *  pas, mais on ne se laisse pas surprendre par une parenthese ouverte. */
function finInstruction(sql, depuis) {
  let profondeur = 0;
  for (let i = depuis; i < sql.length; i++) {
    if (sql[i] === "(") profondeur++;
    else if (sql[i] === ")") profondeur--;
    else if (sql[i] === ";" && profondeur <= 0) return i;
  }
  return sql.length;   // derniere instruction d'un fichier sans `;` final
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

    // 03.09.2026 : on RASSEMBLE d'abord les actes avec leur position, on
    // les rejoue ensuite dans l'ordre du fichier — jamais par categorie.
    const actes = [];
    let m;

    // ---- create table ----
    const creation = /create\s+table\s+(?:if\s+not\s+exists\s+)?public\.([a-z0-9_]+)/gi;
    while ((m = creation.exec(sql))) actes.push({ ou: m.index, genre: "creer", table: m[1], depuis: m.index });

    // ---- drop table ----
    const suppr = /drop\s+table\s+(?:if\s+exists\s+)?public\.([a-z0-9_]+)/gi;
    while ((m = suppr.exec(sql))) actes.push({ ou: m.index, genre: "supprimerTable", table: m[1] });

    // ---- alter table : UNE instruction, PLUSIEURS actions separees par
    //      des virgules (`add column a …, add column b …;`). On decoupe.
    const alter = /alter\s+table\s+(?:only\s+)?(?:if\s+exists\s+)?public\.([a-z0-9_]+)\s+/gi;
    while ((m = alter.exec(sql))) {
      const t = m[1];
      const fin = finInstruction(sql, m.index + m[0].length);
      for (const action of morceaux(sql.slice(m.index + m[0].length, fin))) {
        actes.push({ ou: m.index, genre: "action", table: t, action });
      }
    }

    actes.sort((a, b) => a.ou - b.ou);

    for (const acte of actes) {
      if (acte.genre === "creer") {
        // Une PARTITION n'a pas de colonnes propres : elle herite de sa
        // table mere, et le reseau ne la connait pas sous son nom.
        if (/partition\s+of/i.test(sql.slice(acte.depuis, acte.depuis + 200))) continue;
        const bloc = corpsApres(sql, acte.depuis);
        if (!bloc) continue;
        // `if not exists` : une seconde creation ne redefinit rien.
        if (tables[acte.table]) continue;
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
        tables[acte.table] = cols;
        continue;
      }

      if (acte.genre === "supprimerTable") { delete tables[acte.table]; continue; }

      const t = acte.table;
      const a = acte.action;

      // ---- add column ----
      let x = a.match(/^add\s+column\s+(?:if\s+not\s+exists\s+)?"?([a-z0-9_]+)"?([\s\S]*)$/i);
      if (x) {
        const [, col, reste] = x;
        if (!tables[t]) tables[t] = {};
        if (tables[t][col]) continue;                               // `if not exists`
        tables[t][col] = {
          notNull: /\bnot\s+null\b/i.test(reste) || /\bprimary\s+key\b/i.test(reste),
          aDefaut: /\bdefault\b/i.test(reste) || /\b(generated|serial|bigserial|identity)\b/i.test(reste),
        };
        continue;
      }

      // ---- alter column : le relachement et le durcissement ----
      x = a.match(/^alter\s+column\s+"?([a-z0-9_]+)"?\s+(drop\s+not\s+null|set\s+not\s+null|drop\s+default|set\s+default)/i);
      if (x) {
        const [, col, acteCol] = x;
        if (!tables[t] || !tables[t][col]) continue;
        const quoi = acteCol.toLowerCase().replace(/\s+/g, " ");
        if (quoi === "drop not null") tables[t][col].notNull = false;
        if (quoi === "set not null") tables[t][col].notNull = true;
        if (quoi === "drop default") tables[t][col].aDefaut = false;
        if (quoi === "set default") tables[t][col].aDefaut = true;
        continue;
      }

      // ---- drop column ----
      x = a.match(/^drop\s+column\s+(?:if\s+exists\s+)?"?([a-z0-9_]+)"?/i);
      if (x && tables[t]) delete tables[t][x[1]];
      // Tout le reste (add constraint, enable row level security, owner to…)
      // ne touche pas au filet : on le laisse passer SANS l'avaler en
      // silence — il n'y a rien a en apprendre pour un `not null`.
    }
  }

  const out = {};
  for (const [t, cols] of Object.entries(tables)) {
    out[t] = Object.entries(cols)
      .filter(([, c]) => c.notNull && !c.aDefaut)
      .map(([nom]) => nom);
  }
  return out;
}

// 03.09.2026 (Supervision, K-1799) : point d'entree par chemin resolu,
// jamais par suffixe de nom (une sonde nommee *filet-not-null.mjs
// declenchait ce runner au lieu de jouer sa mesure).
if (istEinstieg(import.meta.url, process.argv[1])) {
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
