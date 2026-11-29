// =============================================================================
// scripts/betrieb/m02-ecarts-zuordnen.mjs — LES ÉCARTS ANCIENS DU BANC M02, OBJET PAR OBJET (M3, bus t34p, 29.11).
// Lecture seule : aucune base réelle n'est lue ni écrite. Seulement le dépôt, dans PGlite.
//   1) les écarts du jour : la base rebâtie du dépôt, comparée à supabase/baseline/manifest-produktion.json
//      (même comparaison que le banc src/__tests__/w2/m02-manifest-rekonstruktion-pglite.test.js) ;
//   2) pour chaque écart, la ou les migrations qui le produisent : un rejeu pas à pas dans UNE base PGlite, avec
//      un instantané du manifeste après chaque migration à partir du 27.11 ;
//   3) la preuve « rien n'était différent au 25.11 » : chaque objet à l'état d'avant la première de ces migrations,
//      comparé à la référence ;
//   4) écrit docs/m02/ecarts-anciens.json (la preuve, objet par objet : sections, versions, md5, jamais un corps) et
//      scripts/betrieb/m02-manifest-releve.sql (le relevé READ ONLY que M3 joue en prod).
// Usage : node scripts/betrieb/m02-ecarts-zuordnen.mjs [--pruefen]   (--pruefen : n'écrit rien, sort 1 si les fichiers ont vieilli)
// 29.11 (M3 m02e) : la correction est faite (209 objets reportés, 16 de paie « akzeptiert »). Il ne reste plus d'écart :
//   la preuve docs/m02/ecarts-anciens.json et le relevé sont FIGÉS à l'état d'avant la correction ; sans écart, l'outil
//   le dit et n'écrit rien (il ne sert de nouveau que si le banc M02 rougit).
// =============================================================================
import { readFile, writeFile, mkdir } from "node:fs/promises";
import { createHash } from "node:crypto";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { MANIFEST_SQL, BASELINE, ABWEICHUNGEN, akzeptierteAbweichungen, vergleichen } from "../db-manifest.mjs";
import { SUPABASE_DEKOR, SUPABASE_STANDARDRECHTE, migrationsReihenfolge, ohneSupabaseExtension } from "../lib/migrations-bootstrap.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const MIG = path.join(ROOT, "supabase/migrations");
const JSON_AUS = path.join(ROOT, "docs/m02/ecarts-anciens.json");
const SQL_AUS = path.join(ROOT, "scripts/betrieb/m02-manifest-releve.sql");
const AB = "20261127000000";   // la première migration du 27.11 : avant elle, le banc M02 était vert (b4a13e9d56)
// Paie (règle de la maison) : ces objets sont listés À PART et rien n'y est changé.
const PAIE = /lohn|urlaub|abwesen|zeitbefund|stundenzettel|stammdaten|(^|[:._ ])ln_/i;
const PAIE_MIG = new Set(["20261128210000", "20261128250000", "20261128260000", "20261128412000", "20261128420000"]);

const md5 = (s) => createHash("md5").update(s, "utf8").digest("hex");
const q = (s) => `'${String(s).replace(/'/g, "''")}'`;
const teile = (id) => { const i = id.indexOf(":"); return [id.slice(0, i), id.slice(i + 1)]; };

async function rejeu() {
  const db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(SUPABASE_DEKOR); await db.exec(SUPABASE_STANDARDRECHTE);
  const snap = async () => { const m = {}; for (const r of (await db.query(MANIFEST_SQL)).rows) (m[r.s] ??= {})[r.k] = r.v; return m; };
  const schritte = []; let vor = null; let vorher = null;
  for (const f of await migrationsReihenfolge(MIG)) {
    if (vor === null && f.slice(0, 14) >= AB) { vor = await snap(); vorher = vor; }
    await db.exec(ohneSupabaseExtension(await readFile(path.join(MIG, f), "utf8")));
    if (vor !== null) { const n = await snap(); schritte.push({ f, vor, n }); vor = n; }
  }
  const ende = vor ?? await snap();
  await db.close();
  return { vorher, ende, schritte };
}

export async function zuordnen() {
  const soll = JSON.parse(await readFile(BASELINE, "utf8"));
  const abw = JSON.parse(await readFile(ABWEICHUNGEN, "utf8"));
  const { vorher, ende, schritte } = await rejeu();
  const ist = { quelle: "pglite", migrationen: [], schema: ende };
  const ref = { quelle: "produktion", migrationen: soll.migrationen, schema: soll.schema };
  const { diff } = vergleichen(ist, ref, akzeptierteAbweichungen(abw, soll));
  const objekte = diff.map((d) => {
    const [s, k] = teile(d.id);
    const migrationen = schritte.filter((x) => (x.vor[s] || {})[k] !== (x.n[s] || {})[k]).map((x) => x.f);
    const a = (ende[s] || {})[k] ?? null; const b = (soll.schema[s] || {})[k] ?? null; const v0 = (vorher[s] || {})[k] ?? null;
    const version = migrationen.length ? migrationen[migrationen.length - 1].slice(0, 14) : null;
    return {
      id: d.id, art: b === null ? "nur_depot" : a === null ? "nur_produktion" : "verschieden",
      migrationen, version, paie: PAIE.test(d.id) || migrationen.some((f) => PAIE_MIG.has(f.slice(0, 14))),
      depot_md5: a === null ? null : md5(a), produktion_md5: b === null ? null : md5(b),
      vor_27_11_gleich_produktion: v0 === b,
    };
  });
  return { objekte, soll };
}

function relevéSql(objekte) {
  const zeilen = objekte.filter((o) => o.depot_md5).map((o) => `    (${q(o.id)}, ${q(o.version)}, ${q(o.depot_md5)}, ${o.paie})`);
  const versionen = [...new Set(objekte.map((o) => o.version))].sort();
  const werte = `with erwartet(id, version, soll_md5, paie) as (\n  values\n${zeilen.join(",\n")}\n), ist as (\n  select x.s || ':' || x.k as id, md5(x.v) as ist_md5\n    from (${MANIFEST_SQL.trim()}\n    ) x\n)`;
  return `-- =============================================================================
-- scripts/betrieb/m02-manifest-releve.sql — LES ${objekte.length} ÉCARTS ANCIENS DU BANC M02 (M3, bus t34p, 29.11) : un relevé en NOMBRES.
-- À JOUER PAR M3 (psql), en PROD : la transaction est READ ONLY — Postgres refuse toute écriture.
--  Pour chacune des ${versionen.length} migrations du 27–28.11 qui produisent les écarts (attribution : rejeu PGlite pas à pas,
--  chaque objet à la DERNIÈRE migration qui l'a changé ; preuve objet par objet : docs/m02/ecarts-anciens.json) :
--   registriert — la version est-elle au registre supabase_migrations.schema_migrations ?
--   objekte / gleich / fehlt / verschieden — l'objet en base, comparé à la valeur du dépôt (md5 de la ligne du manifeste,
--   même requête de catalogue que scripts/db-manifest.mjs) ; paie — la migration ou l'objet touche la paie (à part, intacts).
--  Lecture : registriert et gleich = objekte → la migration est posée telle quelle, le manifeste est seulement périmé ;
--            registriert = false → pas posée : sa ligne « ausstehend » manque ;
--            registriert et verschieden > 0 → un objet réellement différent : à examiner, rien n'est corrigé d'office.
-- Ce qui ne sort JAMAIS : un corps, un texte, une donnée — des versions, des sections, des noms d'objets hors paie, des nombres.
-- GÉNÉRÉ par scripts/betrieb/m02-ecarts-zuordnen.mjs (ne pas éditer à la main). Banc : src/__tests__/w2/m02-manifest-releve-pglite.test.js.
-- =============================================================================
begin transaction read only;
set local statement_timeout = '60s';

${werte}
select e.version,
       exists (select 1 from supabase_migrations.schema_migrations r where r.version::text = e.version) as registriert,
       count(*)::int as objekte,
       count(*) filter (where i.ist_md5 = e.soll_md5)::int as gleich,
       count(*) filter (where i.ist_md5 is null)::int as fehlt,
       count(*) filter (where i.ist_md5 <> e.soll_md5)::int as verschieden,
       bool_or(e.paie) as paie
  from erwartet e left join ist i on i.id = e.id
 group by e.version
 order by e.version;

-- le détail des objets RÉELLEMENT différents d'une version posée : la section et l'objet (un objet de paie : « (paie) » seulement)
${werte}
select e.version, split_part(e.id, ':', 1) as sektion, case when e.paie then '(paie)' else substr(e.id, strpos(e.id, ':') + 1) end as objekt
  from erwartet e join ist i on i.id = e.id
 where i.ist_md5 <> e.soll_md5
   and e.version in (select r.version::text from supabase_migrations.schema_migrations r)
 order by 1, 2, 3;

rollback;
`;
}

async function main() {
  const pruefen = process.argv.includes("--pruefen");
  const { objekte, soll } = await zuordnen();
  if (!objekte.length) {
    console.log("écarts M02 : aucun écart non accepté — la preuve du 29.11 reste figée, rien n'est écrit");
    return;
  }
  const json = JSON.stringify({
    _zweck: "Banc M02 : les écarts anciens, objet par objet (M3, bus t34p). Généré par scripts/betrieb/m02-ecarts-zuordnen.mjs. md5 de la ligne du manifeste, jamais un corps.",
    referenz_gelesen_am: soll.gelesen_am, referenz_letzte_migration: soll.migrationen[soll.migrationen.length - 1],
    anzahl: objekte.length, objekte,
  }, null, 1) + "\n";
  const sql = relevéSql(objekte);
  if (pruefen) {
    const alt = await Promise.all([JSON_AUS, SQL_AUS].map((f) => readFile(f, "utf8").catch(() => "")));
    const ok = alt[0] === json && alt[1] === sql;
    console.log(ok ? "écarts M02 : fichiers à jour" : "écarts M02 : fichiers à régénérer");
    process.exitCode = ok ? 0 : 1; return;
  }
  await mkdir(path.dirname(JSON_AUS), { recursive: true });
  await writeFile(JSON_AUS, json); await writeFile(SQL_AUS, sql);
  console.log(`${objekte.length} écarts → ${path.relative(ROOT, JSON_AUS)}, ${path.relative(ROOT, SQL_AUS)}`);
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) await main();
