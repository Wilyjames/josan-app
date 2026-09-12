// ============================================================
//  LES TABLES PORTENT-ELLES VRAIMENT CE QUE L'APP ÉCRIT ? — LECTURE SEULE.
//
//  12.09.2026, ordre de Wilfrid : « il faut que chaque processus ait sa propre
//  table, il ne doit plus y avoir de problème de collision », puis « commence
//  la vérification dans l'app et sur la console des tables ».
//
//  LA QUESTION QUE CET OUTIL TRANCHE, ET LUI SEUL : une table peut exister au
//  schéma sans porter une seule ligne. Le schéma dit ce qui EST POSSIBLE, il ne
//  dit pas ce qui est VÉCU. Un domaine « prêt à basculer » dont la table est
//  vide pendant que sa clef KV grossit n'est pas prêt : il est décoré.
//
//  CE QU'IL MESURE, pour chaque domaine :
//    · la clef KV qu'il écrit, et le nombre d'unités qu'elle contient (une
//      valeur JSON qui porte un tableau de n éléments = n unités dans UNE
//      ligne, donc n gestes qui se disputent la même version) ;
//    · les tables du domaine, et leur nombre de lignes ;
//    · le verdict : PORTÉ (la table a autant ou plus que le KV), DÉCOR (la
//      table existe et reste vide alors que le KV porte des unités), VIDE DES
//      DEUX CÔTÉS (rien à dire), ou SANS TABLE.
//
//  CE QU'IL NE PROUVE PAS : que les lignes sont JUSTES. Il compte, il ne
//  compare pas les contenus. Une table pleine de lignes fausses passerait pour
//  portée ; c'est l'épreuve à l'écran qui tranche cela, jamais un compte.
//
//  USAGE : node scripts/v10/balayage/tische-decken-das-kv.mjs [staging|production]
// ============================================================
import { readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const REPO = join(dirname(fileURLToPath(import.meta.url)), "..", "..", "..");
const MONDE = process.argv[2] === "production" ? "production" : "staging";
// 12.09.2026 — LA PORTE SQL NE SE CHARGE QUE SI L'ON MESURE. Elle vit dans
// `.codex_staging_sync`, que `.gitignore` ecarte : ce dossier n'existe PAS dans
// l'arbre propre ou la suite est rejouee avant chaque deploiement. Un import au
// chargement du module aurait fait rougir le banc la-bas, et le deploiement
// avec lui — un rouge d'environnement, le plus trompeur de tous.

// Le rattachement d'une table à un domaine se fait À LA MAIN, jamais par
// ressemblance de nom : « fahrzeug_* » sert le Fuhrpark, pas la
// Fahrgemeinschaft, et une lettre commune aurait suffi à le faire croire.
export const DOMAENEN = [
  { nom: "kraftstoff", kv: ["state:fuelreq"], tabellen: ["kraftstoff_anfragen", "kraftstoff_transaktionen", "tankbelege"] },
  { nom: "chat", kv: ["state:chatindex"], tabellen: ["konversationen", "nachrichten", "konversation_teilnehmer"] },
  { nom: "fuhrpark", kv: ["state:fuhrpark"], tabellen: ["fahrzeuge", "fahrzeug_zuordnungen", "fahrzeug_ereignisse"] },
  { nom: "ln", kv: ["state:ln"], tabellen: ["leistungsnachweise", "ln_schichten", "ln_baustellen"] },
  { nom: "bestaetigung", kv: ["state:planungsfaelle", "state:warueck"], tabellen: ["planungs_faelle", "zuweisungen", "schichten"] },
  { nom: "notifications", kv: ["state:notifstatus"], tabellen: ["notifications", "push_subscriptions"] },
  { nom: "material", kv: ["state:material"], tabellen: ["material_katalog", "material_bestand", "material_bewegungen"] },
  { nom: "verwaltung", kv: ["state:verwaltung", "state:qualis"], tabellen: ["schulungen", "ma_dokumente", "dokument_typen"] },
  { nom: "koordination", kv: ["state:koordination"], tabellen: ["todos"] },
  { nom: "notation", kv: ["state:notation"], tabellen: ["stellungnahmen", "ma_bewertung_ereignisse", "ma_noten_vorschlaege"] },
  { nom: "antraege", kv: ["state:sonstige_antraege"], tabellen: ["sonstige_antraege", "urlaub_konto"] },
  { nom: "statistik", kv: ["state:statistik"], tabellen: ["kosten_positionen", "kosten_zuordnungen"] },
  { nom: "unterkunft", kv: ["state:unterkunft", "state:unterkunft_zuordnungen"], tabellen: [] },
  { nom: "fahrgemeinschaft", kv: ["state:fahrgemeinschaften"], tabellen: [] },
  { nom: "anschlaege", kv: ["state:anschlaege"], tabellen: [] },
  { nom: "abschluss", kv: ["state:monatsabschluss"], tabellen: [] },
];

/** Combien d'unités de métier une valeur KV porte-t-elle dans UNE ligne ? */
export function einheitenIn(valeur) {
  if (valeur === null || valeur === undefined) return { n: 0, form: "absente" };
  let o; try { o = JSON.parse(valeur); } catch { return { n: 1, form: "texte" }; }
  if (Array.isArray(o)) return { n: o.length, form: "liste" };
  if (o && typeof o === "object") {
    const listes = Object.values(o).filter(Array.isArray);
    if (listes.length) return { n: listes.reduce((s, l) => s + l.length, 0), form: "objet de listes" };
    return { n: Object.keys(o).length, form: "objet" };
  }
  return { n: o === null ? 0 : 1, form: typeof o };
}

/** Le verdict d'un domaine, à partir de ses comptes. */
export function verdikt({ kvEinheiten, tabellenVorhanden, zeilen }) {
  if (!tabellenVorhanden) return kvEinheiten > 0 ? "SANS TABLE" : "SANS TABLE (KV vide aussi)";
  if (zeilen === 0 && kvEinheiten === 0) return "VIDE DES DEUX COTES";
  if (zeilen === 0 && kvEinheiten > 0) return "DECOR — la table existe et reste vide";
  if (zeilen > 0 && kvEinheiten === 0) return "PORTE (le KV ne porte plus rien)";
  return zeilen >= kvEinheiten ? "PORTE" : "PARTIEL — la table en porte moins que le KV";
}

if (process.argv[1] && process.argv[1].replace(/\\/g, "/").endsWith("tische-decken-das-kv.mjs")) {
  const { sql } = await import(new URL("../../../.codex_staging_sync/_verif/sql.mjs", import.meta.url).href);
  const clefs = [...new Set(DOMAENEN.flatMap((d) => d.kv))];
  const liste = clefs.map((k) => `'${k}'`).join(",");
  const kv = await sql(MONDE, `select key, value from public.app_state where key in (${liste})`);
  const parClef = new Map(kv.map((r) => [r.key, r.value]));

  const toutes = [...new Set(DOMAENEN.flatMap((d) => d.tabellen))];
  const existe = new Set((await sql(MONDE,
    `select c.relname from pg_class c join pg_namespace n on n.oid=c.relnamespace where n.nspname='public' and c.relkind='r' and c.relname in (${toutes.map((t) => `'${t}'`).join(",")})`))
    .map((r) => r.relname));
  const compte = {};
  for (const t of toutes) {
    if (!existe.has(t)) { compte[t] = null; continue; }
    try { compte[t] = (await sql(MONDE, `select count(*)::int n from public.${t}`))[0].n; }
    catch { compte[t] = null; }
  }

  console.log(`MONDE : ${MONDE}\n`);
  console.log("domaine              unités KV   lignes en tables   verdict");
  console.log("-".repeat(86));
  for (const d of DOMAENEN) {
    const kvEinheiten = d.kv.reduce((s, k) => s + einheitenIn(parClef.get(k)).n, 0);
    const presentes = d.tabellen.filter((t) => existe.has(t));
    const zeilen = presentes.reduce((s, t) => s + (compte[t] || 0), 0);
    const v = verdikt({ kvEinheiten, tabellenVorhanden: presentes.length > 0, zeilen });
    console.log(`${d.nom.padEnd(20)} ${String(kvEinheiten).padStart(9)}   ${String(zeilen).padStart(16)}   ${v}`);
    if (presentes.length) console.log(`${" ".repeat(20)} ${presentes.map((t) => `${t}=${compte[t]}`).join("  ")}`);
  }
  console.log("\nRappel : ce tableau COMPTE, il ne compare pas les contenus. Une table pleine de");
  console.log("lignes fausses y passerait pour portée — seule l'épreuve à l'écran tranche cela.");
}
