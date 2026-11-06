// =============================================================================
// HYGIÈNE BASE — LE KIT DE POSE DES CINQ MIGRATIONS (06.11.2026, 2e version
// après la relecture 33fc49d93).
// =============================================================================
// Usage (le coordinateur seulement, jamais un lot) :
//   node scripts/v10/hygiene-base/pose/pose-hygiene.mjs staging --trocken      (manifeste et sha256, aucun appel)
//   SUPABASE_ACCESS_TOKEN=… node scripts/v10/hygiene-base/pose/pose-hygiene.mjs staging --zweimal
//   SUPABASE_ACCESS_TOKEN=… node scripts/v10/hygiene-base/pose/pose-hygiene.mjs produktion
//
// PAR MONDE, DANS CET ORDRE :
//  ① les fichiers sont ceux du MANIFESTE (sha256), sinon rien n'est posé ;
//  ② VORHER (lecture) : empreinte STRICTE de ce que la vie ne touche plus et que
//     les migrations ne doivent pas toucher (la famille state:eventlog_archiv_tag_*,
//     figée depuis le 02.11 ; le md5 de CHAQUE clé file:/foto: présente), plus
//     des comptes pour INFORMATION (toutes les clés, objets de storage) ;
//  ③ chaque fichier absent du registre part avec son inscription dans UNE requête ;
//  ④ NACHHER : objets, droits, déclencheurs, cron, deux appels À BLANC. L'empreinte
//     stricte doit être identique. Une clé créée par un usager pendant la pose
//     n'est pas un écart : les comptes sont seulement journalisés ;
//  ⑤ --zweimal (staging seulement) : les fichiers rejoués, ④ refait, état identique ;
//     après succès, la marque ZWEIMAL est posée en commentaire du schéma archiv
//     (staging seulement ; c'est une métadonnée, pas une donnée) ;
//  ⑥ le registre est relu DANS TOUS LES CAS, même après un écart ou une exception
//     en ③, ④ ou ⑤. Toute erreur arrête la chaîne avec « VERSIONS POSÉES : … » en tête.
//  Chaque requête de fichier commence par `set local lock_timeout = '5s'` (150330
//  prend un AccessExclusiveLock sur app_state : on n'attend pas derrière le trafic).
//  Production : refusée sans les cinq versions au registre du staging ET sans la
//  marque ZWEIMAL de CE manifeste sur le staging. --zweimal y est refusé.
//
// JAMAIS : eventlog_kv_tage_archivieren(true), speicher_befund_markieren(true),
//  aufbewahrung_inventar() (décisions à part) ; `supabase db push --include-all`
//  (il pousserait 20261105030100, tenue hors prod) ; afficher le jeton.
// =============================================================================
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import path from "node:path";
import { fileURLToPath } from "node:url";

export const MANIFEST = [
  ["20260912155000_t10_tankbeleg_zuordnungen_vor_ihrem_nachbarn.sql", "0fcfe2eb4c0cbf92b33ddd9877afb340d976f43a4d153bed27b0172e0178b87e"],
  ["20261106150300_hygiene_h6_aufbewahrung_register.sql", "a7195e2e35e5e8b8a9bf695a39f76ccac937ec0677770102216b4c76ed87e006"],
  ["20261106150310_hygiene_h6_eventlog_kv_tage_archivieren.sql", "8c0f029f5dc941c67e4fed29f3f3b195bf0a4aed989315115ce002c82244f278"],
  ["20261106150320_hygiene_h9_speicher_befunde_markieren.sql", "bdd71c8452027913721034a98e5ee4f493063ef991626d3e481337276154a0ae"],
  ["20261106150330_hygiene_c_eventlog_stand_ohne_transition.sql", "b8366160037083a27a6db4b6be13a59eca0ccbb6e7cbbff3c55eb04fdae88ef4"],
];
export const NIE = ["20261105030100"];   // jamais par ce kit
export const manifestHash = (m = MANIFEST) => createHash("sha256").update(m.map(([f, h]) => `${f}:${h}`).join("\n")).digest("hex").slice(0, 16);
export const ZWEIMAL_PRAEFIX = "hygiene-pose zweimal ok ";
// 3e passe (06.11) : les drop/create trigger de 150330 prennent un AccessExclusiveLock
// sur app_state. Chaque requête de fichier (pose et ×2) attend 5 s au plus, puis échoue
// sans rien poser (la requête est une seule transaction implicite).
export const LOCK_PRAEFIX = "set local lock_timeout = '5s';\n";
const REFS = { staging: "sbiwnyrmfroabvnbjslj", produktion: "uvtruhrykxkvjutbzkup" };
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../../..");

export function dateienLesen(dir = path.join(ROOT, "supabase", "migrations"), manifest = MANIFEST) {
  return manifest.map(([f, soll]) => {
    if (NIE.some((v) => f.startsWith(v))) throw new Error(`${f} : interdit par ce kit`);
    const text = readFileSync(path.join(dir, f), "utf8");
    const ist = createHash("sha256").update(text).digest("hex");
    if (ist !== soll) throw new Error(`${f} : sha256 ${ist.slice(0, 12)} ≠ manifeste ${soll.slice(0, 12)} — rien n'est posé`);
    if (/^\s*create\s+index\s+concurrently/im.test(text)) throw new Error(`${f} : CONCURRENTLY ne passe pas par cette porte`);
    return { datei: f, version: f.slice(0, 14), name: f.slice(15).replace(/\.sql$/, ""), text };
  });
}

// Empreinte STRICTE : la famille du journal (figée) et le md5 de chaque clé file:/foto:.
export const STRENG_SQL = `select
  (select md5(coalesce(string_agg(key || ':' || md5(coalesce(value, '')), '|' order by key), '')) from public.app_state where key like 'state:eventlog\\_archiv\\_tag\\_%') as journal_h,
  (select count(*) from public.app_state where key like 'state:eventlog\\_archiv\\_tag\\_%') as journal_n`;
export const DATEIEN_SQL = `select key as k, md5(coalesce(value, '')) as h from public.app_state where key like 'file:%' or key like 'foto:%'`;
// Pour INFORMATION seulement (la vie les fait bouger).
export const INFO_SQL = `select (select count(*) from public.app_state) as kv_n,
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
  (select count(*) from pg_trigger where tgrelid = 'public.app_state'::regclass and not tgisinternal and (tgnewtable is not null or tgoldtable is not null)) as app_state_transitionen,
  (select count(*) from pg_trigger where tgrelid = 'public.app_state'::regclass and not tgisinternal and tgname = 'trg_39z_eventlog_stand_nach') as c_nach,
  (select count(*) from pg_trigger where tgrelid = 'public.app_state'::regclass and not tgisinternal) as app_state_ausloeser,
  (select count(*) from archiv.eventlog_kv_tage) as archiv_journal_n,
  (select count(*) from archiv.speicher_befunde) as archiv_speicher_n`;
export const NACHHER_SOLL = {
  schema_archiv: true, t_register: true, t_journal: true, t_speicher: true, t_tankbeleg: true,
  cron_inventar: 1, cron_inventar_befehl: 1,
  auth_schema: false, auth_inventar: false, auth_journal: false, auth_speicher: false, anon_inventar: false, auth_lit_journal: false,
  app_state_transitionen: 0, c_nach: 1,
};
// Exigés à 0 seulement quand CE passage vient de poser la migration qui crée la
// table (150310 : la copie du journal ; 150320 : le marquage). Après les gestes 2 et 3
// de la notice, un passage de contrôle les lit sans les exiger.
export const ERSTPOSE_SOLL = { "20261106150310": { archiv_journal_n: 0 }, "20261106150320": { archiv_speicher_n: 0 } };
export const TROCKEN_SQL = `select public.eventlog_kv_tage_archivieren(false) as journal, public.speicher_befund_markieren(false) as speicher`;

const zahl = (v) => (typeof v === "bigint" ? Number(v) : (typeof v === "string" && /^-?\d+$/.test(v) ? Number(v) : v));
const norm = (o) => Object.fromEntries(Object.entries(o || {}).map(([k, v]) => [k, k.endsWith("_h") ? v : zahl(v)]));
const ab = (soll, ist) => Object.entries(soll).filter(([k, v]) => ist[k] !== v).map(([k, v]) => `${k}=${JSON.stringify(ist[k])} (attendu ${JSON.stringify(v)})`);
const sqlText = (s) => s.replace(/'/g, "''");

/** Le cœur, sans réseau : `sql(text)` rend les lignes de la dernière instruction. */
export async function poser({ sql, monde, dateien, zweimal = false, staging = null, log = () => {} }) {
  const mh = manifestHash(dateien.map((d) => [d.datei, createHash("sha256").update(d.text).digest("hex")]));
  if (monde === "produktion" && zweimal) throw new Error("--zweimal : staging seulement");
  if (monde === "produktion") {
    if (!staging || !staging.register) throw new Error("production : registre du staging non lu — rien n'est posé");
    const fehlt = dateien.filter((d) => !staging.register.has(d.version)).map((d) => d.version);
    if (fehlt.length) throw new Error(`production : le staging ne porte pas ${fehlt.join(", ")} — rien n'est posé`);
    if (!String(staging.marke || "").startsWith(ZWEIMAL_PRAEFIX + mh)) throw new Error(`production : la marque --zweimal de ce manifeste (${mh}) manque au staging — rien n'est posé`);
  }
  const eins = async (q) => norm((await sql(q))[0] || {});
  const streng = await eins(STRENG_SQL);
  const dateienVorher = new Map((await sql(DATEIEN_SQL)).map((r) => [r.k, r.h]));
  const info = await eins(INFO_SQL);
  log(`VORHER journal ${streng.journal_n} clés ; ${dateienVorher.size} file:/foto: ; info ${JSON.stringify(info)}`);

  const registerLesen = async () => new Set((await sql("select version from supabase_migrations.schema_migrations")).map((r) => String(r.version)));
  const deja = await registerLesen();
  const bericht = { gesetzt: [], uebersprungen: [], hinweise: [] };
  const gesetztText = () => bericht.gesetzt.join(", ") || "aucune (déjà au registre)";
  for (const d of dateien) {
    if (deja.has(d.version)) { log(`${d.version} déjà au registre : sautée`); bericht.uebersprungen.push(d.version); continue; }
    try {
      await sql(`${LOCK_PRAEFIX}${d.text}\n;\ninsert into supabase_migrations.schema_migrations (version, name) values ('${d.version}', '${sqlText(d.name)}') on conflict do nothing;`);
    } catch (e) {
      // 3e passe (06.11) : comme les contrôles, l'erreur sort avec la liste de ce qui est déjà posé.
      let relu;
      try {
        const r = await registerLesen();
        relu = `registre relu : ${dateien.filter((x) => r.has(x.version)).map((x) => x.version).join(", ") || "aucune du manifeste"}`;
      } catch (e2) { relu = `registre NON relu (${e2.message})`; }
      throw new Error(`VERSIONS POSÉES : ${bericht.gesetzt.join(", ") || "aucune"} — ${relu} — ÉCHEC pendant la pose de ${d.version} : ${e.message}`);
    }
    log(`${d.version} POSÉE et inscrite, en une requête (${d.name})`);
    bericht.gesetzt.push(d.version);
  }

  const fehler = [];
  const pruefen = async (etikett) => {
    const n = await eins(NACHHER_SQL);
    const soll = Object.assign({}, NACHHER_SOLL, ...bericht.gesetzt.map((v) => ERSTPOSE_SOLL[v] || {}));
    const f1 = ab(soll, n);
    if (f1.length) { fehler.push(`${etikett} : ${f1.join(" ; ")}`); return { nachher: n }; }
    const t = await eins(TROCKEN_SQL);
    if (!t.journal || t.journal.angewendet !== false || !t.speicher || t.speicher.angewendet !== false) fehler.push(`${etikett} : les fonctions ne répondent pas à blanc`);
    const s2 = await eins(STRENG_SQL);
    const f2 = ab(streng, s2);
    if (f2.length) fehler.push(`${etikett} : la famille du journal a BOUGÉ : ${f2.join(" ; ")}`);
    const jetzt = new Map((await sql(DATEIEN_SQL)).map((r) => [r.k, r.h]));
    const geaendert = [...dateienVorher].filter(([k, h]) => jetzt.get(k) !== h).length;
    if (geaendert) fehler.push(`${etikett} : ${geaendert} clé(s) file:/foto: présentes AVANT ont disparu ou changé`);
    const n2 = await eins(NACHHER_SQL);
    if (n2.archiv_journal_n !== n.archiv_journal_n || n2.archiv_speicher_n !== n.archiv_speicher_n) fehler.push(`${etikett} : l'appel à blanc a écrit dans archiv`);
    const info2 = await eins(INFO_SQL);
    log(`${etikett} · info : clés ${info.kv_n} → ${info2.kv_n}, objets ${info.storage_n} → ${info2.storage_n}, file:/foto: neuves ${[...jetzt.keys()].filter((k) => !dateienVorher.has(k)).length} (la vie, pas un écart)`);
    log(`${etikett} · à blanc : journal ${JSON.stringify({ kv_schluessel: t.journal && t.journal.kv_schluessel })} · speicher ${JSON.stringify(t.speicher && t.speicher.motive)}`);
    return { nachher: n, trocken: t };
  };
  try {   // 3e passe (06.11) : une exception ici (contrôle ou ×2) va aussi au registre relu
    bericht.erste = await pruefen("NACHHER");
    if (zweimal && !fehler.length) {
      for (const d of dateien) await sql(LOCK_PRAEFIX + d.text);
      bericht.zweimalGespielt = dateien.length;
      log(`les ${dateien.length} fichiers rejoués une seconde fois`);
      bericht.zweite = await pruefen("NACHHER ×2");
      if (!fehler.length && JSON.stringify(bericht.zweite.nachher) !== JSON.stringify(bericht.erste.nachher)) {
        fehler.push(`×2 : l'état diffère après le second passage : ${JSON.stringify(bericht.erste.nachher)} → ${JSON.stringify(bericht.zweite.nachher)}`);
      }
    }
  } catch (e) { fehler.push(`exception après la pose : ${e.message}`); }
  // ⑥ toujours
  const reg = await registerLesen();
  const nicht = dateien.filter((d) => !reg.has(d.version)).map((d) => d.version);
  if (nicht.length) fehler.push(`registre : ${nicht.join(", ")} absentes après la pose`);
  if (NIE.some((v) => reg.has(v) && !deja.has(v))) fehler.push("registre : une version interdite (20261105030100) est apparue");
  if (fehler.length) {
    throw new Error(`VERSIONS POSÉES : ${gesetztText()} — registre relu — ÉCARTS : ${fehler.join(" | ")}`);
  }
  if (zweimal && monde === "staging") {
    await sql(`comment on schema archiv is '${sqlText(ZWEIMAL_PRAEFIX + mh + " " + new Date().toISOString())}'`);
    bericht.marke = ZWEIMAL_PRAEFIX + mh;
    log(`marque ZWEIMAL posée sur le staging (${mh})`);
  }
  return bericht;
}

export const STAGING_ZEUGE_SQL = `select obj_description('archiv'::regnamespace, 'pg_namespace') as marke`;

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
    log(`${monde} : ${dateien.length} fichiers conformes au manifeste ${manifestHash()}`);
    if (trocken) { for (const d of dateien) log(`  ${d.version} ${d.name}`); process.exit(0); }
    const token = process.env.SUPABASE_ACCESS_TOKEN || "";
    if (!token) throw new Error("SUPABASE_ACCESS_TOKEN absent");
    const sql = (q) => apiSql(REFS[monde], token, q);
    let staging = null;
    if (monde === "produktion") {
      const register = new Set((await apiSql(REFS.staging, token, "select version from supabase_migrations.schema_migrations")).map((r) => String(r.version)));
      const z = await apiSql(REFS.staging, token, `select case when to_regnamespace('archiv') is null then null else obj_description('archiv'::regnamespace, 'pg_namespace') end as marke`);
      staging = { register, marke: z[0] && z[0].marke };
    }
    const b = await poser({ sql, monde, dateien, zweimal, staging, log });
    log(`FIN : posées ${b.gesetzt.join(", ") || "aucune"} ; sautées ${b.uebersprungen.join(", ") || "aucune"}`);
  } catch (e) {
    console.error(`CHAÎNE ARRÊTÉE : ${e.message}`);
    process.exit(1);
  }
}
