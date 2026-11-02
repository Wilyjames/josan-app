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
//
//  24.09.2026. DEUX AJOUTS POUR LA PHOTO A DES TABLES DU BLOC BE.
//   · Un fichier de `supabase/nur-staging/` ne part JAMAIS en production, pas
//     même pour être montré : le refus vient avant toute lecture du monde. Le
//     fichier porte sa propre garde (il refuse tout cluster qui n'est pas le
//     staging) ; celle-ci est la seconde.
//   · La relecture lit aussi les fonctions posées hors de `public` (le schéma
//     privé `be_schluss_photo`) : sans elle, « appliqué » se relisait « aucune
//     fonction ».
//
// ============================================================
//  01.10.2026 — LA CAUSE DE LA DETTE DE REGISTRE, RÉPARÉE ICI (mission B2 ③).
//
//  CE QUI SE PASSAIT. Cet outil pose le SQL par la porte d'API et n'inscrivait
//  RIEN dans `supabase_migrations.schema_migrations`. Toute migration posée par
//  lui y restait invisible, et la garde des migrations la retrouvait le
//  lendemain sous le nom de DETTE DE REGISTRE. Mesuré le 01.10 : trente-six
//  lignes de dette en production, dix au staging — et elles grossissaient à
//  chaque pose, y compris celles du matin même. Ce n'était pas la garde qui
//  était malade, c'était cet outil-ci.
//
//  CE QU'IL FAIT MAINTENANT, ET DANS CET ORDRE EXACT :
//   ① il applique le fichier ; si l'application lève, ON S'ARRÊTE LÀ et RIEN
//      n'est inscrit. Une ligne de registre écrite devant l'application serait
//      pire que pas de ligne du tout : elle dirait « posée » d'une migration
//      qui a échoué, et la garde la croirait.
//   ② il insère la version, `on conflict (version) do nothing` — poser deux
//      fois la même migration n'écrit jamais deux lignes ;
//   ③ il RELIT la ligne. Un « inscrit » qui ne se relit pas ne prouve rien,
//      exactement comme l'« appliqué » du paragraphe du dessus.
//
//  CE QU'IL N'INSCRIT PAS, ET C'EST UNE DÉCISION PRISE (décision 7 du 01.10).
//  Les trente-six et les dix d'hier ne sont PAS rattrapées à la main. Une ligne
//  de ce registre se lit « la chaîne officielle a posé ceci » : l'écrire après
//  coup effacerait la seule chose qui distingue encore une migration posée par
//  la chaîne d'une migration posée à la main, et fabriquerait une histoire pour
//  faire taire un contrôle. La dette d'hier reste visible, datée et bornée ;
//  ce qui est réparé ici, c'est qu'elle ne grossisse plus.
//
//  ET SI L'INSCRIPTION ÉCHOUE ALORS QUE L'APPLICATION A RÉUSSI : code 1, et la
//  PREMIÈRE ligne du message dit « LA MIGRATION EST APPLIQUÉE — NE LA REJOUE
//  PAS ». Le rouge est là pour qu'un humain regarde, pas pour qu'une chaîne
//  recommence ; et s'arrêter pour regarder est toujours moins cher que
//  continuer sans savoir.
// ============================================================
import { readFileSync, existsSync } from "node:fs";
import { basename, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import process from "node:process";
import { sql } from "./sql-mondes.mjs";

// ---- décisions pures, testables à froid, sans monde et sans réseau ----

/** La version (14 chiffres) et le nom que porte un fichier de migration.
 *  Rend `null` quand le nom ne suit pas la convention : un fichier hors
 *  convention ne s'inscrit PAS sous un numéro deviné. `null` n'est pas `[]`,
 *  et « je ne sais pas » n'est pas « rien à inscrire ». */
export function versionUndName(pfad) {
  const m = basename(String(pfad)).match(/^(\d{14})_(.+)\.sql$/i);
  return m ? { version: m[1], name: m[2].toLowerCase() } : null;
}

/** La ligne du registre, et le refus quand elle ne peut pas être sûre.
 *
 *  Il n'y a pas de paramètre lié par cette porte d'API : le SQL part en texte.
 *  On n'échappe donc pas, on REFUSE — la version doit être quatorze chiffres et
 *  le nom ne porter que des lettres sans accent, des chiffres et des traits
 *  bas. Tout le reste lève, et rien ne part. Un refus nommé vaut mieux qu'une
 *  chaîne recousue à la main. */
export function registerEintragSql(version, name) {
  if (!/^\d{14}$/.test(String(version || "")))
    throw new Error(`version « ${version} » hors convention (quatorze chiffres attendus) : rien ne sera inscrit au registre`);
  if (!/^[a-z0-9_]+$/.test(String(name || "")))
    throw new Error(`nom « ${name} » hors convention (lettres sans accent, chiffres et traits bas) : rien ne sera inscrit au registre`);
  return "insert into supabase_migrations.schema_migrations (version, name)"
    + ` values ('${version}', '${name}') on conflict (version) do nothing`;
}

/** La requête qui RELIT la ligne. Un « inscrit » qui ne se relit pas ne prouve
 *  rien. Elle ne se bâtit qu'après `registerEintragSql`, qui a déjà refusé
 *  toute version qui ne soit pas quatorze chiffres. */
export function registerLesenSql(version) {
  if (!/^\d{14}$/.test(String(version || ""))) throw new Error(`version « ${version} » hors convention`);
  return `select version from supabase_migrations.schema_migrations where version = '${version}'`;
}

/** APPLIQUER, PUIS INSCRIRE — jamais l'inverse, jamais l'un sans l'autre.
 *
 *  `ausfuehren(query)` est la porte du monde, passée en argument pour que cet
 *  ordre se mesure à froid : un banc lui donne une porte qui lève à la
 *  première requête, et vérifie qu'AUCUNE requête parlant du registre n'est
 *  jamais partie. Une garde qui ne tombe pas quand on casse ce qu'elle
 *  surveille ne prouve rien.
 *
 *  Si l'application lève, l'exception REMONTE : l'appelant doit savoir que la
 *  migration n'est pas passée, et surtout pas lire un objet qui dirait à demi
 *  que tout va bien. */
export async function anwendenUndRegistrieren({ ausfuehren, roh, version, name }) {
  if (typeof ausfuehren !== "function") throw new Error("anwendenUndRegistrieren : il manque la porte du monde (ausfuehren)");
  // ① L'APPLICATION. Elle passe en premier, et si elle lève, rien de ce qui
  //    suit ne s'exécute : le registre ne ment pas sur une pose qui a échoué.
  await ausfuehren(roh);
  const bericht = { angewendet: true, registriert: false, grund: null };
  let eintrag;
  try { eintrag = registerEintragSql(version, name); }
  catch (e) { bericht.grund = e.message; return bericht; }
  try {
    // ② L'INSCRIPTION, idempotente.
    await ausfuehren(eintrag);
    // ③ LA RELECTURE.
    const da = await ausfuehren(registerLesenSql(version));
    if (Array.isArray(da) && da.length) bericht.registriert = true;
    else bericht.grund = "l'insert n'a pas leve, et la relecture ne trouve PAS la ligne au registre";
  } catch (e) { bericht.grund = String((e && e.message) || e).slice(0, 300); }
  return bericht;
}

// ---- le main ----
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [welt, datei, ...rest] = process.argv.slice(2);
  const ANWENDEN = rest.includes("--anwenden");

  if (!welt || !datei || !["staging", "production"].includes(welt)) {
    console.error("usage : node scripts/v10/balayage/migration-anwenden.mjs <staging|production> <fichier.sql> [--anwenden]");
    process.exit(2);
  }
  const pfad = resolve(process.cwd(), datei);
  if (!existsSync(pfad)) { console.error("Datei fehlt: " + pfad); process.exit(2); }
  if (welt === "production" && /[\\/]nur-staging[\\/]/.test(pfad)) {
    console.error("REFUS : " + datei + " vit dans supabase/nur-staging/ : il ne se pose QUE sur le staging, jamais en production. Rien n'a été envoyé à aucun monde.");
    process.exit(2);
  }

  const roh = readFileSync(pfad, "utf8");
  // Les noms que la migration pose : on les relit après coup, dans le monde.
  // Le schéma est lu avec le nom (public, ou un schéma privé).
  const funktionen = [...roh.matchAll(/create\s+or\s+replace\s+function\s+([a-z_][a-z0-9_]*)\.([a-z0-9_]+)\s*\(/gi)]
    .map((m) => ({ schema: m[1].toLowerCase(), name: m[2].toLowerCase() }));
  const nenne = (f) => (f.schema === "public" ? f.name : `${f.schema}.${f.name}`);
  const zeilen = roh.split("\n").length;
  const wirkung = roh.split("\n").filter((l) => l.trim() && !l.trim().startsWith("--")).length;
  const vn = versionUndName(pfad);

  console.log(`Monde    : ${welt}`);
  console.log(`Fichier  : ${datei}`);
  console.log(`Contenu  : ${zeilen} lignes, dont ${wirkung} qui agissent`);
  console.log(`Fonctions: ${funktionen.length ? funktionen.map(nenne).join(", ") : "(aucune create or replace function)"}`);
  console.log(`Registre : ${vn ? `${vn.version} · ${vn.name} (inscrit APRES une application reussie)` : "nom hors convention <14 chiffres>_<nom>.sql — RIEN ne sera inscrit au registre"}`);

  /** Ce que le monde porte AUJOURD'HUI pour ces fonctions : existence et droits. */
  async function stand() {
    if (!funktionen.length) return;
    // Les noms viennent du fichier, bornes a [a-z0-9_] par le motif.
    const liste = [...new Set(funktionen.map((f) => `('${f.schema}', '${f.name}')`))].join(", ");
    const da = await sql(welt, `select n.nspname, p.proname,
        p.prosecdef as security_definer,
        coalesce(array_to_string(p.proconfig, ' '), '') as konfig,
        coalesce(array_to_string(array(
          select g.grantee from information_schema.routine_privileges g
           where g.routine_schema = n.nspname and g.routine_name = p.proname and g.privilege_type = 'EXECUTE'), ', '), '') as ausfuehren
      from pg_proc p join pg_namespace n on n.oid = p.pronamespace
     where (n.nspname::text, p.proname::text) in (${liste})`);
    if (!da || !da.length) { console.log("État     : la ou les fonctions n'existent PAS encore dans ce monde"); return; }
    for (const r of da) {
      console.log(`État     : ${nenne({ schema: r.nspname, name: r.proname })} existe · security definer ${r.security_definer ? "oui" : "NON"}`
        + ` · ${r.konfig || "sans search_path"} · execute: ${r.ausfuehren || "(personne)"}`);
    }
  }

  await stand();

  // On ne sort pas par `process.exit` : ce noeud-ci fait tomber une assertion de
  // libuv en fermant ses minuteries, et un script qui a bien travaille rendrait
  // alors 127. On laisse la fin arriver toute seule.
  if (ANWENDEN) {
    console.log("\n… application …");
    const r = await anwendenUndRegistrieren({
      ausfuehren: (q) => sql(welt, q),
      roh, version: vn ? vn.version : null, name: vn ? vn.name : null,
    });
    console.log("appliqué. Relecture :");
    await stand();
    if (r.registriert) {
      console.log(`Registre : ${vn.version} inscrit dans supabase_migrations.schema_migrations, et relu.`);
    } else {
      console.log("\nLA MIGRATION EST APPLIQUÉE — NE LA REJOUE PAS.");
      console.log(`C'est son INSCRIPTION au registre qui a échoué : ${r.grund}`);
      console.log("  Elle apparaitra demain comme DETTE DE REGISTRE a la garde des migrations");
      console.log("  (scripts/v10/balayage/migrations-wache.mjs), qui ne la comptera pas comme un manque.");
      console.log("  Sortie 1 pour qu'un humain regarde, pas pour qu'une chaine recommence.");
      process.exitCode = 1;
    }
  } else {
    console.log("\nRIEN N'A ÉTÉ ÉCRIT. Pour poser la migration, réécrire la même ligne");
    console.log("en ajoutant  --anwenden  à la fin.");
  }
}
