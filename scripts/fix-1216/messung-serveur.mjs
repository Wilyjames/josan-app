// =============================================================================
// scripts/fix-1216/messung-serveur.mjs — FIX-SERVEUR 16.12 : mesure AVANT / APRÈS (charge du serveur).
//   node scripts/fix-1216/messung-serveur.mjs --ref <staging|prod> [--nur a,b] [--json]
// · NUR LESEND : chaque requête passe par `nurLesend` (scripts/domaenen/verlauf-messung.mjs) puis
//   « begin transaction read only; … ; rollback; » avec read_only:true (Management-API).
// · Sortie : AGRÉGATS seulement (comptes, tailles, durées, noms de fonctions / tables / index). Aucun id,
//   aucun nom de personne, aucune valeur, aucun nom de clé KV. Le jeton ne s'imprime jamais.
// · Paie : toute table / requête / fonction dont le nom contient « lohn » est EXCLUE (filtre dans le SQL).
// =============================================================================
import process from "node:process";
import { nurLesend, refErlaubt, PRODUKTION, STAGING } from "../domaenen/verlauf-messung.mjs";

const ETIKETT = `coalesce(
    substring(s.query from '(?:"?public"?[.]|rpc[.])"?([a-z_][a-z_0-9]*)"?[[:space:]]*[(]'),
    'tab:' || substring(s.query from '(?i)(?:from|into|update)[[:space:]]+"?(?:public"?[.]"?)?([a-z_][a-z_0-9]*)'),
    lower(substring(s.query from '^[[:space:]]*([A-Za-z]+)')))`;

export const ABFRAGEN = {
  stats_seit: `select to_char(stats_reset, 'YYYY-MM-DD HH24:MI') seit, round(extract(epoch from now() - stats_reset) / 3600)::int stunden
    from extensions.pg_stat_statements_info`,
  jetzt: `select to_char(now() at time zone 'Europe/Berlin', 'YYYY-MM-DD HH24:MI') berlin, pg_database_size(current_database())::bigint db_bytes`,
  schalter: `select k, coalesce((select value ->> k from public.app_config where key = 'read_from'), '(absent)') wert
    from unnest(array['zwilling:ein_zustand_1213', 'zwilling:echo_still_1216', 'zwilling:q2_konzept_1213']) k`,
  // ① la boucle du jumeau
  realtime_tage: `select to_char(inserted_at at time zone 'Europe/Berlin', 'MM-DD') tag, count(*)::bigint n,
      count(*) filter (where topic = 'zwilling')::bigint zwilling
    from realtime.messages group by 1 order by 1`,
  realtime_stunde: `select count(*)::bigint n_letzte_stunde, count(*) filter (where topic = 'zwilling')::bigint zwilling_letzte_stunde,
      count(*) filter (where inserted_at > now() - interval '10 minutes' and topic = 'zwilling')::bigint zwilling_10_min
    from realtime.messages where inserted_at > now() - interval '1 hour'`,
  realtime_groesse: `select count(*)::int partitionen, coalesce(sum(pg_total_relation_size(c.oid)), 0)::bigint bytes
    from pg_inherits i join pg_class c on c.oid = i.inhrelid where i.inhparent = 'realtime.messages'::regclass`,
  zwilling_tabellen: `select c.relname tabelle, t.n_live_tup::bigint live, (t.n_tup_upd)::bigint upd, t.n_tup_hot_upd::bigint hot_upd,
      t.n_tup_ins::bigint ins, t.n_dead_tup::bigint tot, pg_total_relation_size(c.oid)::bigint bytes
    from pg_class c join pg_stat_user_tables t on t.relid = c.oid
   where c.relname in ('zwilling_fakten', 'zwilling_fakt_klingel', 'zwilling_katalog', 'zwilling_soll', 'zwilling_regler_soll') order by 1`,
  zwilling_fakten_alter: `select quelle, count(*)::int n, count(*) filter (where offen)::int offen,
      count(*) filter (where letzte_am > now() - interval '1 hour')::int beruehrt_1h,
      count(*) filter (where letzte_am > now() - interval '10 minutes')::int beruehrt_10min
    from public.zwilling_fakten group by 1 order by 1`,
  // ①②③ les fonctions en cause
  funktionen: `select ${ETIKETT} etikett, sum(s.calls)::bigint aufrufe, round((sum(s.total_exec_time) / greatest(sum(s.calls), 1))::numeric, 1) ms_mittel,
      round(max(s.max_exec_time))::bigint ms_max, round(sum(s.total_exec_time) / 1000)::bigint s_gesamt
    from extensions.pg_stat_statements s where s.query !~* 'lohn' and s.query !~* 'pg_stat_statements'
      and s.query ~* '(zwilling_fakten_lesen|zwilling_regler_lesen|zwilling_autonomie_lesen|zwilling_autonomie_einheitlich|zwilling_mein_zwilling_spiegeln|realtime[.]send|list_changes)'
    group by 1 order by 5 desc limit 20`,
  // ③ notifications
  notif_tabelle: `select t.n_live_tup::bigint live, t.seq_scan::bigint seq_scan, t.seq_tup_read::bigint seq_zeilen, coalesce(t.idx_scan, 0)::bigint idx_scan,
      t.n_tup_ins::bigint ins, t.n_tup_del::bigint del, pg_total_relation_size('public.notifications'::regclass)::bigint bytes
    from pg_stat_user_tables t where t.relid = 'public.notifications'::regclass`,
  notif_indexe: `select i.indexrelname index, i.idx_scan::bigint scans, pg_relation_size(i.indexrelid)::bigint bytes
    from pg_stat_user_indexes i where i.relid = 'public.notifications'::regclass order by 2 desc`,
  notif_alter: `select case when created_at > now() - interval '30 days' then 'a_0-30' when created_at > now() - interval '90 days' then 'b_30-90'
                   when created_at > now() - interval '180 days' then 'c_90-180' else 'd_180+' end klasse,
      count(*)::int n, count(*) filter (where gelesen_am is not null)::int gelesen,
      count(*) filter (where gelesen_am is null)::int ungelesen
    from public.notifications group by 1 order by 1`,
  notif_typen: `select coalesce(typ, '(null)') typ, count(*)::int n from public.notifications where coalesce(typ, '') !~* 'lohn' group by 1 order by 2 desc limit 25`,
  notif_abfragen: `select ${ETIKETT} etikett, sum(s.calls)::bigint aufrufe, round((sum(s.total_exec_time) / greatest(sum(s.calls), 1))::numeric, 1) ms_mittel,
      round(sum(s.total_exec_time) / 1000)::bigint s_gesamt, sum(s.rows)::bigint zeilen
    from extensions.pg_stat_statements s where s.query ~* 'notifications' and s.query !~* 'lohn' and s.query !~* 'pg_stat'
    group by 1 order by 4 desc limit 25`,
  notif_cron: `select j.jobname, j.schedule, j.active from cron.job j where j.command ~* 'notification' and j.jobname !~* 'lohn' order by 1`,
  // ⑤ fichiers dans le KV (aucun nom de clé : des comptes et des tailles)
  kv_dateien: `with f as (select octet_length(value)::bigint b, md5(value) h from public.app_state where key like 'file:%')
    select count(*)::int dateien, coalesce(sum(b), 0)::bigint bytes, count(distinct h)::int inhalte,
      coalesce(sum(b) - (select sum(b1) from (select distinct on (h) h, b b1 from f) d), 0)::bigint doppelt_bytes,
      (select count(*) from (select h from f group by h having count(*) > 1) x)::int inhalte_mehrfach,
      coalesce(max(b), 0)::bigint max_bytes from f`,
  kv_dateien_groesse: `select case when octet_length(value) < 102400 then 'a_<100K' when octet_length(value) < 1048576 then 'b_100K-1M'
                   when octet_length(value) < 3145728 then 'c_1-3M' else 'd_3M+' end klasse, count(*)::int n, sum(octet_length(value))::bigint bytes
    from public.app_state where key like 'file:%' group by 1 order by 1`,
};

async function lesen(ref, sql) {
  const r = await fetch(`https://api.supabase.com/v1/projects/${ref}/database/query`, {
    method: "POST",
    headers: { Authorization: `Bearer ${process.env.SUPABASE_ACCESS_TOKEN}`, "Content-Type": "application/json" },
    body: JSON.stringify({ query: `begin transaction read only; ${nurLesend(sql)}; rollback;`, read_only: true }),
    signal: AbortSignal.timeout(300_000),
  });
  const t = await r.text();
  if (!r.ok) throw new Error(`${r.status} ${t.slice(0, 200)}`);
  return JSON.parse(t);
}

async function main() {
  const argv = process.argv.slice(2);
  const i = argv.indexOf("--ref");
  const ref = i >= 0 ? ({ prod: PRODUKTION, staging: STAGING }[argv[i + 1]] || argv[i + 1]) : null;
  if (!refErlaubt(ref)) { console.error("--ref <staging|prod>"); process.exit(2); }
  if (!process.env.SUPABASE_ACCESS_TOKEN) { console.error("SUPABASE_ACCESS_TOKEN fehlt"); process.exit(2); }
  const n = argv.indexOf("--nur");
  const nur = n >= 0 ? argv[n + 1].split(",") : Object.keys(ABFRAGEN);
  const aus = {};
  for (const k of nur) {
    try { aus[k] = await lesen(ref, ABFRAGEN[k]); } catch (e) { aus[k] = { fehler: String(e.message || e).slice(0, 200) }; }
  }
  if (argv.includes("--json")) { console.log(JSON.stringify(aus, null, 1)); return; }
  for (const [k, v] of Object.entries(aus)) {
    console.log(`## ${k}`);
    if (!Array.isArray(v)) { console.log("FEHLER " + v.fehler); continue; }
    if (v.length) console.log(Object.keys(v[0]).join(" | "));
    for (const r of v) console.log(Object.values(r).join(" | "));
  }
}
main();
