// ============================================================
//  APPLIQUER UNE MIGRATION À UN MONDE — EN UNE LIGNE, ET JAMAIS PAR ERREUR.
//
//  POURQUOI CE FICHIER. Une migration se posait jusqu'ici en collant le corps
//  du fichier `.sql` dans la ligne de commande de `sql-mondes.mjs`. Cent
//  quinze lignes de SQL dans un argument de shell, avec des apostrophes, des
//  `$$` et des accents : c'est la façon la plus sûre de poser une migration
//  À MOITIÉ. Ici, on nomme le FICHIER.
//
//  ET LE DÉFAUT DU 16.09 NE SE REJOUE PAS. Ce jour-là, `--dry` avait été
//  mangé par le lanceur PowerShell et un import d'essai est parti pour de
//  vrai en production. La leçon est prise à l'envers : ICI, NE RIEN FAIRE EST
//  LE DÉFAUT. Sans `--anwenden`, ce script LIT le fichier, dit ce qu'il
//  ferait, et s'arrête. Il faut écrire le mot pour que quelque chose parte.
//
//  Usage :
//    node scripts/v10/balayage/migration-anwenden.mjs staging  <fichier.sql>
//        → montre ce qui serait fait, n'écrit RIEN (défaut)
//    node scripts/v10/balayage/migration-anwenden.mjs staging  <fichier.sql> --anwenden
//    node scripts/v10/balayage/migration-anwenden.mjs production <fichier.sql> --anwenden
//
//  Il redit ensuite ce que le monde porte : la fonction existe-t-elle, qui a
//  le droit de l'exécuter. Un « appliqué » qui ne se relit pas ne prouve rien.
// ============================================================
import { readFileSync, existsSync } from "node:fs";
import { resolve } from "node:path";
import { sql } from "./sql-mondes.mjs";

const [welt, datei, ...rest] = process.argv.slice(2);
const ANWENDEN = rest.includes("--anwenden");

if (!welt || !datei || !["staging", "production"].includes(welt)) {
  console.error("usage : node scripts/v10/balayage/migration-anwenden.mjs <staging|production> <fichier.sql> [--anwenden]");
  process.exit(2);
}
const pfad = resolve(process.cwd(), datei);
if (!existsSync(pfad)) { console.error("Datei fehlt: " + pfad); process.exit(2); }

const roh = readFileSync(pfad, "utf8");
// Les noms que la migration pose : on les relit après coup, dans le monde.
const funktionen = [...roh.matchAll(/create\s+or\s+replace\s+function\s+public\.([a-z0-9_]+)\s*\(/gi)]
  .map((m) => m[1]);
const zeilen = roh.split("\n").length;
const wirkung = roh.split("\n").filter((l) => l.trim() && !l.trim().startsWith("--")).length;

console.log(`Monde    : ${welt}`);
console.log(`Fichier  : ${datei}`);
console.log(`Contenu  : ${zeilen} lignes, dont ${wirkung} qui agissent`);
console.log(`Fonctions: ${funktionen.length ? funktionen.join(", ") : "(aucune create or replace function)"}`);

/** Ce que le monde porte AUJOURD'HUI pour ces fonctions : existence et droits. */
async function stand() {
  if (!funktionen.length) return;
  const liste = funktionen.map((f) => `'${f}'`).join(", ");
  const da = await sql(welt, `select p.proname,
      p.prosecdef as security_definer,
      coalesce(array_to_string(p.proconfig, ' '), '') as konfig,
      coalesce(array_to_string(array(
        select g.grantee from information_schema.routine_privileges g
         where g.routine_name = p.proname and g.privilege_type = 'EXECUTE'), ', '), '') as ausfuehren
    from pg_proc p join pg_namespace n on n.oid = p.pronamespace
   where n.nspname = 'public' and p.proname in (${liste})`);
  if (!da || !da.length) { console.log("État     : la ou les fonctions n'existent PAS encore dans ce monde"); return; }
  for (const r of da) {
    console.log(`État     : ${r.proname} existe · security definer ${r.security_definer ? "oui" : "NON"}`
      + ` · ${r.konfig || "sans search_path"} · execute: ${r.ausfuehren || "(personne)"}`);
  }
}

await stand();

// On ne sort pas par `process.exit` : ce noeud-ci fait tomber une assertion de
// libuv en fermant ses minuteries, et un script qui a bien travaille rendrait
// alors 127. On laisse la fin arriver toute seule.
if (ANWENDEN) {
  console.log("\n… application …");
  await sql(welt, roh);
  console.log("appliqué. Relecture :");
  await stand();
} else {
  console.log("\nRIEN N'A ÉTÉ ÉCRIT. Pour poser la migration, réécrire la même ligne");
  console.log("en ajoutant  --anwenden  à la fin.");
}
