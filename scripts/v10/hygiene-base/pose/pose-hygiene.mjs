// =============================================================================
// HYGIÈNE BASE — LE KIT DE POSE DES QUATRE MIGRATIONS (06.11.2026).
// =============================================================================
// Usage (le coordinateur seulement, jamais un lot) :
//   SUPABASE_ACCESS_TOKEN=… node scripts/v10/hygiene-base/pose/pose-hygiene.mjs staging   [--zweimal]
//   SUPABASE_ACCESS_TOKEN=… node scripts/v10/hygiene-base/pose/pose-hygiene.mjs produktion
//   (sans jeton : `--trocken` lit le manifeste et les fichiers, n'appelle rien)
//
// CE QU'IL FAIT, DANS CET ORDRE, PAR MONDE :
//  ① les quatre fichiers sont ceux du RENDU (sha256 du MANIFESTE), sinon rien n'est posé ;
//  ② VORHER, en lecture : le registre, les objets, les tâches cron, et les empreintes
//     d'app_state (famille eventlog_archiv_tag_ et file:) et de storage.objects ;
//  ③ chaque fichier absent du registre est joué TEL QUEL, puis inscrit
//     (version, name). Un fichier déjà inscrit est sauté et nommé ;
//  ④ NACHHER : les objets, les droits (anon et authenticated : rien), la tâche cron,
//     les deux fonctions À BLANC (aucune écriture) ; les empreintes d'app_state et
//     de storage sont INCHANGÉES ;
//  ⑤ --zweimal (staging seulement) : rejoue les quatre fichiers une seconde fois,
//     puis refait ④. Le résultat doit être identique (idempotence en vrai).
//  Production : refusée tant que le registre du STAGING ne porte pas les quatre versions.
//
// CE QU'IL NE FAIT JAMAIS :
//  · appeler eventlog_kv_tage_archivieren(true) ou speicher_befund_markieren(true),
//    ni aufbewahrung_inventar() (elle écrit le registre) : ces gestes sont des
//    décisions à part, en une ligne SQL, après la pose ;
//  · `supabase db push --include-all` : il pousserait aussi toute migration du dépôt
//    absente du registre, dont 20261105030100 (tenue HORS prod exprès). La version
//    20260912155000 est dans le passé : elle passe ici par le SQL direct et le registre,
//    sans --include-all ;
//  · afficher le jeton.
// =============================================================================
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import path from "node:path";
import { fileURLToPath } from "node:url";

export const MANIFEST = [
  ["20260912155000_t10_tankbeleg_zuordnungen_vor_ihrem_nachbarn.sql", "0fcfe2eb4c0cbf92b33ddd9877afb340d976f43a4d153bed27b0172e0178b87e"],
  ["20261106150300_hygiene_h6_aufbewahrung_register.sql", "877928348ee74afd3701a2afc7b2470ff18fd7e39fc4cc6742232181e6c18e13"],
  ["20261106150310_hygiene_h6_eventlog_kv_tage_archivieren.sql", "8c0f029f5dc941c67e4fed29f3f3b195bf0a4aed989315115ce002c82244f278"],
  ["20261106150320_hygiene_h9_speicher_befunde_markieren.sql", "1a823a1c6167f1c89669913e26f96020d4470a00e7c4c675ae8a329114aede34"],
];
export const NIE = ["20261105030100"];   // jamais par ce kit
const REFS = { staging: "sbiwnyrmfroabvnbjslj", produktion: "uvtruhrykxkvjutbzkup" };
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../../..");

export function dateienLesen(dir = path.join(ROOT, "supabase", "migrations")) {
  return MANIFEST.map(([f, soll]) => {
    const text = readFileSync(path.join(dir, f), "utf8");
    const ist = createHash("sha256").update(text).digest("hex");
    if (ist !== soll) throw new Error(`${f} : sha256 ${ist.slice(0, 12)} ≠ manifeste ${soll.slice(0, 12)} — rien n'est posé`);
    if (NIE.some((v) => f.startsWith(v))) throw new Error(`${f} : interdit par ce kit`);
    if (/^\s*create\s+index\s+concurrently/im.test(text)) throw new Error(`${f} : CONCURRENTLY ne passe pas par cette porte`);
    return { datei: f, version: f.slice(0, 14), name: f.slice(15).replace(/\.sql$/, ""), text };
  });
}

// Lecture seule : rend un objet stable (comptes, empreintes), comparable avant/après.
export const ABDRUCK_SQL = `select
  (select count(*) from public.app_state where key like 'state:eventlog\\_archiv\\_tag\\_%') as kv_journal_n,
  (select md5(coalesce(string_agg(key || ':' || md5(coalesce(value, '')), '|' order by key), '')) from public.app_state where key like 'state:eventlog\\_archiv\\_tag\\_%') as kv_journal_h,
  (select count(*) from public.app_state where key like 'file:%' or key like 'foto:%') as kv_file_n,
  (select md5(coalesce(string_agg(key || ':' || md5(coalesce(value, '')), '|' order by key), '')) from public.app_state where key like 'file:%' or key like 'foto:%') as kv_file_h,
  (select count(*) from public.app_state) as kv_n,
  (case when to_regclass('storage.objects') is null then null else (select count(*) from storage.objects) end) as storage_n`;

export const NACHHER_SQL = `select
  to_regnamespace('archiv') is not null as schema_archiv,
  to_regclass('archiv.aufbewahrung_register') is not null as t_register,
  to_regclass('archiv.eventlog_kv_tage') is not null as t_journal,
  to_regclass('archiv.speicher_befunde') is not null as t_speicher,
  to_regclass('public.tankbeleg_zuordnungen') is not null as t_tankbeleg,
  (select count(*) from cron.job where jobname = 'aufbewahrung-inventar') as cron_inventar,
  (select count(*) from cron.job where jobname = 'aufbewahrung-inventar' and command = 'select public.aufbewahrung_inventar()') as cron_inventar_befehl,
  has_schema_privilege('authenticated', 'archiv', 'usage') as auth_schema,
  has_function_privilege('authenticated', 'public.aufbewahrung_inventar()', 'execute') as auth_inventar,
  has_function_privilege('authenticated', 'public.eventlog_kv_tage_archivieren(boolean)', 'execute') as auth_journal,
  has_function_privilege('authenticated', 'public.speicher_befund_markieren(boolean)', 'execute') as auth_speicher,
  has_function_privilege('anon', 'public.aufbewahrung_inventar()', 'execute') as anon_inventar,
  has_table_privilege('authenticated', 'archiv.eventlog_kv_tage', 'select') as auth_lit_journal,
  (select count(*) from archiv.eventlog_kv_tage) as archiv_journal_n,
  (select count(*) from archiv.speicher_befunde) as archiv_speicher_n`;
export const NACHHER_SOLL = {
  schema_archiv: true, t_register: true, t_journal: true, t_speicher: true, t_tankbeleg: true,
  cron_inventar: 1, cron_inventar_befehl: 1,
  auth_schema: false, auth_inventar: false, auth_journal: false, auth_speicher: false, anon_inventar: false, auth_lit_journal: false,
  archiv_journal_n: 0, archiv_speicher_n: 0,
};
// À blanc : ces deux appels n'écrivent rien (p_anwenden = false par défaut).
export const TROCKEN_SQL = `select public.eventlog_kv_tage_archivieren(false) as journal, public.speicher_befund_markieren(false) as speicher`;

const norm = (o) => JSON.parse(JSON.stringify(o, (k, v) => (typeof v === "bigint" ? Number(v) : v)), (k, v) => (typeof v === "string" && /^-?\d+$/.test(v) && k !== "kv_journal_h" && k !== "kv_file_h" ? Number(v) : v));
const ab = (soll, ist) => Object.entries(soll).filter(([k, v]) => ist[k] !== v).map(([k, v]) => `${k}=${JSON.stringify(ist[k])} (attendu ${JSON.stringify(v)})`);

/** Le cœur, sans réseau : `sql(text)` rend les lignes. Rend le journal ; lève à la première anomalie. */
export async function poser({ sql, monde, dateien, zweimal = false, stagingRegister = null, log = () => {} }) {
  if (monde === "produktion" && zweimal) throw new Error("--zweimal : staging seulement");
  if (monde === "produktion") {
    if (!stagingRegister) throw new Error("production : registre du staging non lu — rien n'est posé");
    const fehlt = dateien.filter((d) => !stagingRegister.has(d.version)).map((d) => d.version);
    if (fehlt.length) throw new Error(`production : le staging ne porte pas ${fehlt.join(", ")} — rien n'est posé`);
  }
  const eins = async (q) => norm((await sql(q))[0] || {});
  const vorher = await eins(ABDRUCK_SQL);
  log(`VORHER ${JSON.stringify(vorher)}`);
  const deja = new Set((await sql("select version from supabase_migrations.schema_migrations")).map((r) => String(r.version)));
  const bericht = { gesetzt: [], uebersprungen: [] };
  for (const d of dateien) {
    if (deja.has(d.version)) { log(`${d.version} déjà au registre : sautée`); bericht.uebersprungen.push(d.version); continue; }
    await sql(d.text);
    await sql(`insert into supabase_migrations.schema_migrations (version, name) values ('${d.version}', '${d.name.replace(/'/g, "''")}') on conflict do nothing`);
    log(`${d.version} POSÉE et inscrite (${d.name})`);
    bericht.gesetzt.push(d.version);
  }
  const pruefen = async (etikett) => {
    const n = await eins(NACHHER_SQL);
    const fehler = ab(NACHHER_SOLL, n);
    if (fehler.length) throw new Error(`${etikett} : ${fehler.join(" ; ")}`);
    const t = await eins(TROCKEN_SQL);
    if (!t.journal || t.journal.angewendet !== false || !t.speicher || t.speicher.angewendet !== false) throw new Error(`${etikett} : les fonctions ne répondent pas à blanc`);
    const nachher = await eins(ABDRUCK_SQL);
    const diff = ab(vorher, nachher);
    if (diff.length) throw new Error(`${etikett} : app_state ou storage a BOUGÉ : ${diff.join(" ; ")}`);
    const n2 = await eins(NACHHER_SQL);
    if (ab(NACHHER_SOLL, n2).length) throw new Error(`${etikett} : l'appel à blanc a écrit dans archiv`);
    log(`${etikett} OK · à blanc : journal ${JSON.stringify({ kv_schluessel: t.journal.kv_schluessel, kv_octets: t.journal.kv_octets })} · speicher ${JSON.stringify(t.speicher.motive)}`);
    return { nachher: n, trocken: t };
  };
  bericht.erste = await pruefen("NACHHER");
  if (zweimal) {
    for (const d of dateien) await sql(d.text);
    log("les quatre fichiers rejoués une seconde fois");
    const zweite = await pruefen("NACHHER ×2");
    if (JSON.stringify(zweite.nachher) !== JSON.stringify(bericht.erste.nachher)) throw new Error("×2 : l'état diffère après le second passage");
    bericht.zweite = zweite;
  }
  const reg = new Set((await sql("select version from supabase_migrations.schema_migrations")).map((r) => String(r.version)));
  const nicht = dateien.filter((d) => !reg.has(d.version)).map((d) => d.version);
  if (nicht.length) throw new Error(`registre : ${nicht.join(", ")} absentes après la pose`);
  if (NIE.some((v) => reg.has(v) && !deja.has(v))) throw new Error("registre : une version interdite est apparue");
  return bericht;
}

// ── la porte réseau (Management API), seulement en ligne de commande ──────────
async function apiSql(ref, token, query) {
  let fehler;
  for (let i = 1; i <= 4; i++) {
    try {
      const r = await fetch(`https://api.supabase.com/v1/projects/${ref}/database/query`, {
        method: "POST", headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
        body: JSON.stringify({ query }), signal: AbortSignal.timeout(180000) });
      const b = await r.text();
      if (!r.ok) throw new Error(`SQL ${r.status}: ${b.slice(0, 400)}`);
      return b ? JSON.parse(b) : [];
    } catch (e) {
      fehler = e;
      if (String(e.message).startsWith("SQL 4")) throw e;
      await new Promise((res) => setTimeout(res, 2000 * 2 ** (i - 1)));
    }
  }
  throw fehler;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const monde = process.argv[2];
  const zweimal = process.argv.includes("--zweimal");
  const trocken = process.argv.includes("--trocken");
  const zeit = () => new Date().toLocaleTimeString("de-DE", { timeZone: "Europe/Berlin" });
  const log = (m) => console.log(`${zeit()} ${m}`);
  try {
    if (!REFS[monde]) throw new Error("monde attendu : staging | produktion");
    const dateien = dateienLesen();
    log(`${monde} : ${dateien.length} fichiers conformes au manifeste`);
    if (trocken) { for (const d of dateien) log(`  ${d.version} ${d.name}`); process.exit(0); }
    const token = process.env.SUPABASE_ACCESS_TOKEN || "";
    if (!token) throw new Error("SUPABASE_ACCESS_TOKEN absent");
    const sql = (q) => apiSql(REFS[monde], token, q);
    const stagingRegister = monde === "produktion"
      ? new Set((await apiSql(REFS.staging, token, "select version from supabase_migrations.schema_migrations")).map((r) => String(r.version)))
      : null;
    const b = await poser({ sql, monde, dateien, zweimal, stagingRegister, log });
    log(`FIN : posées ${b.gesetzt.join(", ") || "aucune"} ; sautées ${b.uebersprungen.join(", ") || "aucune"}`);
  } catch (e) {
    console.error(`CHAÎNE ARRÊTÉE : ${e.message}`);
    process.exit(1);
  }
}
