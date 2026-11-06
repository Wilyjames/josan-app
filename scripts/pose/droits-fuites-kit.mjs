// ============================================================
//  KIT DE POSE DU LOT « DROITS-FUITES » (LAUF 4) — 06.11.2026.
//
//  CE QU'IL FAIT. Il ordonne les 7 migrations du lot (plus 140300 d'anrufen),
//  les pose UNE PAR UNE par l'outil officiel
//  (scripts/v10/balayage/migration-anwenden.mjs : application, PUIS registre,
//  PUIS relecture), et relit le monde en LECTURE SEULE : les contrôles de
//  docs/DROITS-FUITES/controles-pose-lecture-seule.sql et le md5 du corps
//  (prosrc) de chaque fonction que le lot écrit, contre
//  docs/DROITS-FUITES/kit-md5-attendu.json.
//
//  CE QU'IL NE FAIT PAS. Il ne décide pas de poser. Sans --anwenden, rien ne
//  part (défaut de migration-anwenden). La production ne part que sur le go
//  du propriétaire, donné au coordinateur ; ce script ne peut pas le savoir.
//  Il n'imprime jamais le jeton, ni une valeur de la base : des comptes, des
//  booléens et des md5 seulement.
//
//  Usage :
//    node scripts/pose/droits-fuites-kit.mjs plan
//    node scripts/pose/droits-fuites-kit.mjs poser <staging|production> [--anwenden] [--ohne-140300]
//    node scripts/pose/droits-fuites-kit.mjs kontrollen <staging|production>
//    node scripts/pose/droits-fuites-kit.mjs md5-attendu [--schreiben]     (PGlite, sans réseau)
//
//  Sortie : 0 = conforme ; 1 = écart (rien d'autre ne doit partir) ; 2 = usage ou monde illisible.
//  Notice : docs/DROITS-FUITES/kit-de-pose.md. Banc : src/__tests__/droits-fuites/kit-pose-pglite.test.js.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { spawnSync } from "node:child_process";
import { fileURLToPath, pathToFileURL } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
export const MIG = path.join(ROOT, "supabase", "migrations");
export const KONTROLL_DATEI = path.join(ROOT, "docs", "DROITS-FUITES", "controles-pose-lecture-seule.sql");
export const MD5_DATEI = path.join(ROOT, "docs", "DROITS-FUITES", "kit-md5-attendu.json");

/** L'ordre de pose. `version` seule : le fichier est trouvé par son préfixe. */
export const REIHE = [
  { version: "20261106120000", lot: "droits-fuites", was: "B1 : part « ma » des 7 clés" },
  { version: "20261106120100", lot: "droits-fuites", was: "glocke_zurueckziehen (MA : ses cloches) — AVANT 120500" },
  { version: "20261106120200", lot: "droits-fuites", was: "dokumente_vor_ganzer_geste gardée" },
  { version: "20261106120300", lot: "droits-fuites", was: "med_detail_erlaubt, vue ma_dokumente_meta — AVANT 120500" },
  { version: "20261106120400", lot: "droits-fuites", was: "team_kollege, vue team_kontakte" },
  { version: "20261106120500", lot: "droits-fuites", was: "B2 : verwaltung sans pièce médicale, planbar_medizinisch, journal, cloches" },
  { version: "20261106120510", lot: "droits-fuites", was: "Ma-2 / mi-2 : texte EL sans type médical, garde waechter_uhr, erinnerungen masquées — APRÈS 120500" },
  { version: "20261106140300", lot: "anrufen", was: "glocke_meldungen = ⑩ + m6 — JUSTE APRÈS 120500, même session" },
];
/** Pré-requis en prod AVANT la pose (train 22) : 120500 ⑩ le recouvre, 140300 le rétablit. */
export const VORAUS = "20261106140200";

/** Le fichier d'une version (null s'il manque). */
export function dateiVon(version, dir = MIG) {
  const f = fs.readdirSync(dir).filter((n) => n.startsWith(version + "_") && n.endsWith(".sql"));
  return f.length === 1 ? f[0] : null;
}

/** Le plan : fichiers, ordre, et le garde-fou 140300. */
export function planPruefen(dir = MIG) {
  const zeilen = REIHE.map((z) => ({ ...z, datei: dateiVon(z.version, dir) }));
  const fehler = [];
  for (const z of zeilen) if (!z.datei && z.lot === "droits-fuites") fehler.push(`fichier manquant : ${z.version}`);
  const pos = (v) => REIHE.findIndex((z) => z.version === v);
  if (!(pos("20261106120100") < pos("20261106120500"))) fehler.push("120100 doit précéder 120500");
  if (!(pos("20261106120300") < pos("20261106120500"))) fehler.push("120300 doit précéder 120500");
  if (!(pos("20261106120500") < pos("20261106120510"))) fehler.push("120510 doit suivre 120500");
  const sortiert = [...REIHE].map((z) => z.version).sort();
  if (sortiert.join() !== REIHE.map((z) => z.version).join()) fehler.push("ordre non numérique");
  const ohne140300 = !zeilen.find((z) => z.version === "20261106140300").datei;
  return { zeilen, fehler, ohne140300 };
}

/** Les fonctions que les fichiers du lot écrivent (create or replace function public.x(…)). */
export function lotFunktionen(dir = MIG) {
  const namen = new Set();
  for (const z of REIHE) {
    if (z.lot !== "droits-fuites") continue;
    const roh = fs.readFileSync(path.join(dir, dateiVon(z.version, dir)), "utf8")
      .split("\n").filter((l) => !l.trim().startsWith("--")).join("\n");
    for (const m of roh.matchAll(/create\s+or\s+replace\s+function\s+public\.([a-z0-9_]+)\s*\(/gi)) namen.add(m[1].toLowerCase());
  }
  return [...namen].sort();
}

/** md5 du corps de chaque surcharge (prosrc : identique d'une version de Postgres à l'autre). */
export function md5Sql(namen) {
  const liste = namen.map((n) => `'${n.replace(/[^a-z0-9_]/g, "")}'`).join(", ");
  return `select p.proname || '(' || pg_get_function_identity_arguments(p.oid) || ')' as sig,
       md5(p.prosrc) as md5, p.prosecdef as definer,
       coalesce(array_to_string(p.proconfig, ' '), '') as konfig
  from pg_proc p join pg_namespace n on n.oid = p.pronamespace
 where n.nspname = 'public' and p.proname in (${liste})
 order by 1`;
}

/** glocke_meldungen : 140300 d'anrufen la réécrit après le lot. Son md5 se juge à part. */
export const NACH_140300 = new Set(["glocke_meldungen(p_typen text[])"]);

/** Compare un relevé md5 au fichier attendu. */
export function md5Vergleich(ist, soll, { mit140300 = false } = {}) {
  const ab = [];
  const s = new Map(soll.map((z) => [z.sig, z]));
  const i = new Map(ist.map((z) => [z.sig, z]));
  for (const [sig, z] of s) {
    const y = i.get(sig);
    if (!y) { ab.push({ sig, grund: "absente" }); continue; }
    if (NACH_140300.has(sig) && mit140300) continue;   // remplacée par 140300 : jugée par le contrôle 5
    if (y.md5 !== z.md5 || y.definer !== z.definer || y.konfig !== z.konfig) ab.push({ sig, grund: "md5/definer/search_path différent" });
  }
  for (const sig of i.keys()) if (!s.has(sig)) ab.push({ sig, grund: "en trop (surcharge inattendue)" });
  return ab;
}

/** Les requêtes du fichier de contrôles, une par une (commentaires de tête retirés). */
export function kontrollAbfragen(text = fs.readFileSync(KONTROLL_DATEI, "utf8")) {
  return text.split(/;\s*\n/).map((s) => s.replace(/^(\s*--.*\n)+/g, "").trim()).filter((s) => s && !s.startsWith("--"));
}

/** Joue toutes les requêtes de contrôle par `run(q) → lignes`. Une requête qui lève (avant 120500, le
 *  contrôle 7 appelle une fonction du lot) devient une ligne en écart, jamais un arrêt muet. */
export async function kontrollenAusfuehren(run) {
  let zeilen = [];
  for (const [i, q] of kontrollAbfragen().entries()) {
    try { zeilen = zeilen.concat(await run(q)); }
    catch (e) { zeilen.push({ controle: `requête ${i + 1} en erreur`, attendu: "ok", obtenu: String(e.message || e).split("\n")[0].slice(0, 120) }); }
  }
  return zeilen;
}

/** Juge les lignes (controle, attendu, obtenu). `attendu` null = information. */
export function kontrollUrteil(zeilen, { mit140300 = true, registre = true } = {}) {
  return zeilen.filter((z) => z.attendu !== null && z.attendu !== undefined)
    .filter((z) => mit140300 || !String(z.controle).includes("m6 anrufen"))
    .filter((z) => registre || !String(z.controle).startsWith("1 "))
    .filter((z) => String(z.attendu) !== String(z.obtenu));
}

/** mi-K1 : la lecture seule IMPOSÉE, pas seulement écrite. L'API de gestion exécute le texte en une
 *  requête simple (plusieurs instructions = un bloc de transaction implicite) et peut ne rendre que le
 *  DERNIER résultat. « begin transaction read only; q; commit; » rendrait alors celui du commit (vide),
 *  et, si q lève, laisserait la transaction ouverte. « set transaction read only; q » : le bloc implicite
 *  passe en lecture seule AVANT q, q est la dernière instruction (son résultat revient), et une erreur
 *  annule le bloc entier. Prouvé sur PGlite par le banc du kit (une écriture y est refusée). */
export function lectureSeule(q) {
  return "set transaction read only;\n" + String(q).trim().replace(/;\s*$/, "");
}

/** Le résultat de q, que l'API rende la liste des résultats (une liste de listes) ou le dernier seul. */
export function letztesErgebnis(r) {
  return Array.isArray(r) && r.length > 0 && r.every(Array.isArray) ? r[r.length - 1] : r;
}

/** Relevé md5 d'un monde PGlite (le banc et md5-attendu). */
export async function md5Pglite(db, dir = MIG) {
  return (await db.query(md5Sql(lotFunktionen(dir)))).rows;
}

async function main() {
  const [modus, welt, ...rest] = process.argv.slice(2);
  const plan = planPruefen();
  if (modus === "plan" || !modus) {
    for (const z of plan.zeilen) console.log(`${z.version}  ${z.datei || "(ABSENT)"}  — ${z.was}`);
    console.log(`pré-requis en prod : ${VORAUS} (anrufen m6, train 22)`);
    for (const f of plan.fehler) console.log("ERREUR : " + f);
    if (plan.ohne140300) console.log("ATTENTION : 140300 absente — 120500 seule efface le m6 de 140200 (anrufen_ma relu par la MA). Ne poser 120500 qu'avec 140300, ou --ohne-140300 en le sachant.");
    process.exitCode = plan.fehler.length ? 1 : 0;
    return;
  }
  if (modus === "md5-attendu") {
    const { PGlite } = await import("@electric-sql/pglite");
    const { pgcrypto } = await import("@electric-sql/pglite/contrib/pgcrypto");
    const d = await import(pathToFileURL(path.join(ROOT, "src/__tests__/bugs947/l15/_pglite-dekor.js")).href);
    const db = new PGlite({ extensions: { pgcrypto } });
    await db.exec(d.DECOR);
    for (const f of d.migrationsListe()) await d.spielen(db, f);
    const rows = await md5Pglite(db);
    await db.close();
    const text = JSON.stringify(rows, null, 1) + "\n";
    if (rest.includes("--schreiben") || welt === "--schreiben") fs.writeFileSync(MD5_DATEI, text);
    else process.stdout.write(text);
    return;
  }
  if (!["staging", "production"].includes(welt) || !["poser", "kontrollen"].includes(modus)) {
    console.error("usage : node scripts/pose/droits-fuites-kit.mjs plan | poser <staging|production> [--anwenden] [--ohne-140300] | kontrollen <staging|production> | md5-attendu [--schreiben]");
    process.exitCode = 2;
    return;
  }
  if (plan.fehler.length) { for (const f of plan.fehler) console.error("ERREUR : " + f); process.exitCode = 1; return; }
  if (modus === "poser") {
    const anwenden = rest.includes("--anwenden");
    if (plan.ohne140300 && !rest.includes("--ohne-140300")) {
      console.error("REFUS : 20261106140300 (anrufen) absente. 120500 recouvre le m6 de 140200. Rien n'a été envoyé.");
      process.exitCode = 1;
      return;
    }
    for (const z of plan.zeilen) {
      if (!z.datei) { console.log(`— ${z.version} absente, sautée (--ohne-140300)`); continue; }
      console.log(`\n=== ${z.version} (${z.lot}) ===`);
      const r = spawnSync(process.execPath, [path.join(ROOT, "scripts/v10/balayage/migration-anwenden.mjs"), welt,
        path.join("supabase", "migrations", z.datei), ...(anwenden ? ["--anwenden"] : [])], { cwd: ROOT, stdio: "inherit" });
      if (r.status !== 0) { console.error(`ARRÊT : ${z.version} a rendu ${r.status}. Les suivantes ne partent pas.`); process.exitCode = 1; return; }
    }
    console.log(anwenden ? "\nposé. Lancer maintenant : kontrollen " + welt : "\nRIEN N'A ÉTÉ ÉCRIT (sans --anwenden).");
    return;
  }
  // kontrollen : lecture seule
  const { sql } = await import(pathToFileURL(path.join(ROOT, "scripts/v10/balayage/sql-mondes.mjs")).href);
  const lesen = async (q) => letztesErgebnis(await sql(welt, lectureSeule(q)));
  const zeilen = await kontrollenAusfuehren(lesen);
  for (const z of zeilen) console.log(`${z.controle} : attendu ${z.attendu} · obtenu ${z.obtenu}`);
  const mit140300 = !plan.ohne140300;
  const ab = kontrollUrteil(zeilen, { mit140300 });
  const soll = JSON.parse(fs.readFileSync(MD5_DATEI, "utf8"));
  const ist = await lesen(md5Sql(lotFunktionen()));
  const md5ab = md5Vergleich(ist, soll, { mit140300 });
  for (const a of md5ab) console.log(`md5 ${a.sig} : ${a.grund}`);
  console.log(`\n${ab.length} contrôle(s) en écart, ${md5ab.length} md5 en écart (${soll.length} fonctions).`);
  process.exitCode = ab.length || md5ab.length ? 1 : 0;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) await main();
