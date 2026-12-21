// =============================================================================
// scripts/ablaeufe-1216/messung.mjs — ABL-AUDIT 16.12 : quels Abläufe et quels signaux tournent VRAIMENT.
//   node scripts/ablaeufe-1216/messung.mjs --ref <staging|prod> [--json]
// · NUR LESEND : chaque requête passe par `nurLesend` (scripts/domaenen/verlauf-messung.mjs) et
//   « begin transaction read only; … ; rollback; » avec read_only:true (Management-API).
// · Sortie : COMPTES AGRÉGÉS seulement (par ablauf_id, par type, par profil). Aucun id, aucun nom,
//   aucune adresse, aucun texte libre. Le jeton (SUPABASE_ACCESS_TOKEN) ne s'imprime jamais.
// · Lohn : les comptes des pas Lohn sont seulement comptés (titre), jamais lus au-delà.
// =============================================================================
import process from "node:process";
import { nurLesend, PRODUKTION, STAGING } from "../domaenen/verlauf-messung.mjs";

export const ABFRAGEN = {
  vorgaenge: `select ablauf_id, herkunft, count(*)::int n,
      count(*) filter (where stand = 'offen')::int offen,
      count(*) filter (where traeger_art = 'ungedeckt')::int ungedeckt,
      count(*) filter (where signal is null)::int ohne_signal,
      count(*) filter (where stand = 'geschlossen' and frist is not null and geschlossen_am::date > frist)::int nach_frist,
      count(*) filter (where stand = 'offen' and frist is not null and frist < current_date)::int offen_ueberfaellig,
      round(avg(extract(epoch from (geschlossen_am - eroeffnet_am)) / 3600) filter (where stand = 'geschlossen'))::int mittel_std,
      to_char(min(eroeffnet_am), 'YYYY-MM') erster_monat, to_char(max(eroeffnet_am), 'YYYY-MM') letzter_monat
    from public.netz_motor_vorgaenge group by 1, 2 order by 1, 2`,
  vorgaenge_nr: `select ablauf_id, nr, count(*)::int n, count(*) filter (where traeger_art = 'ungedeckt')::int ungedeckt
    from public.netz_motor_vorgaenge group by 1, 2 order by 1, 2`,
  aktionen: `select ablauf_id, aktion, zustand, count(*)::int n,
      count(*) filter (where empfaenger is null or cardinality(empfaenger) = 0)::int ohne_empfaenger
    from public.netz_motor_aktionen group by 1, 2, 3 order by 1, 2, 3`,
  aktionen_signal: `select split_part(coalesce(signal, '∅'), ':', 1) || ':' || split_part(coalesce(signal, ''), ':', 2) signal_familie,
      count(*)::int n from public.netz_motor_aktionen group by 1 order by 2 desc`,
  notifications_typ: `select regexp_replace(typ, '[0-9a-f]{8}-[0-9a-f-]{27}', '<id>', 'g') typ, count(*)::int n,
      count(*) filter (where gelesen_am is not null)::int gelesen,
      count(*) filter (where created_at > now() - interval '30 days')::int letzte_30_tage,
      to_char(max(created_at), 'YYYY-MM') letzter_monat
    from public.notifications group by 1 order by 2 desc limit 120`,
  notifications_profil: `select coalesce(p.role, '∅') profil, count(*)::int n,
      count(*) filter (where n.created_at > now() - interval '30 days')::int letzte_30_tage,
      count(*) filter (where n.gelesen_am is not null)::int gelesen
    from public.notifications n left join public.profiles p on p.id = n.empfaenger_id group by 1 order by 2 desc`,
  profile: `select coalesce(role, '∅') || '/' || coalesce(drole, '∅') profil, count(*)::int personen from public.profiles group by 1 order by 1`,
  notifications_drole: `select coalesce(p.drole, p.role, '∅') profil, count(*)::int n,
      count(*) filter (where n.created_at > now() - interval '30 days')::int letzte_30_tage,
      count(*) filter (where n.gelesen_am is not null)::int gelesen
    from public.notifications n left join public.profiles p on p.id = n.empfaenger_id group by 1 order by 2 desc`,
  typ_drole: `select regexp_replace(n.typ, '[0-9a-f]{8}-[0-9a-f-]{27}', '<id>', 'g') typ, coalesce(p.drole, p.role, '∅') profil, count(*)::int n
    from public.notifications n left join public.profiles p on p.id = n.empfaenger_id
   where n.created_at > now() - interval '30 days' group by 1, 2 having count(*) >= 3 order by 1, 3 desc`,
  signale_typen: `select funktion_id, count(*)::int typen, count(*) filter (where aktiv)::int aktiv
    from public.tagesbericht_signale group by 1 order by 1`,
  zustellung: `select kanal, entfallen, count(*)::int n, count(*) filter (where zugestellt_am is null)::int offen
    from public.netz_signal_kanal_zustellung group by 1, 2 order by 1, 2`,
  // CHARGE (complément REPRISE 16.12) : tâches planifiées, leurs passages sur 24 Std., et les appels des fonctions de signaux
  cron_jobs: `select jobname, schedule, active from cron.job order by jobname`,
  cron_24h: `select j.jobname, count(*)::int laeufe_24h, count(*) filter (where d.status <> 'succeeded')::int fehler_24h,
      round(avg(extract(epoch from (d.end_time - d.start_time)) * 1000))::int mittel_ms
    from cron.job_run_details d join cron.job j on j.jobid = d.jobid
   where d.start_time > now() - interval '24 hours' group by 1 order by 2 desc`,
  rpc_last: `select coalesce(substring(query from '(?:public[.])?([a-z_]*(?:signal|frist|erinner|eskal|netz_|zwilling_|tagesbericht_|notification|motor|autopilot)[a-z_0-9]*)[[:space:]]*[(]'), '?') funktion,
      sum(calls)::bigint aufrufe, round(sum(total_exec_time))::bigint ms_gesamt, round((sum(total_exec_time) / greatest(sum(calls), 1))::numeric, 1) ms_mittel
    from extensions.pg_stat_statements
   where query ~* '(signal|frist|erinner|eskal|netz_|zwilling_|tagesbericht_|notification|motor|autopilot)[a-z_0-9]*[[:space:]]*[(]'
   group by 1 order by 2 desc limit 60`,
  rpc_stats_seit: `select stats_reset from extensions.pg_stat_statements_info`,
  read_from: `select k schluessel, coalesce(rf.value ->> k, '∅') stand
    from unnest(array['autopilot:geld_1214', 'zwilling:autopilot_1214', 'kraftstoff:lexoffice_1201', 'netz:signal_einmal_1204',
      'concept:planspiel_1215', 'concept:ablaeufe_v2_1216', 'netz:profil_verteilung_1207', 'netz:profil_empfang_1206',
      'netz:profil_teile_1206', 'zwilling:katalog_verteilung_1213', 'fix:nur_hauptprofil_1213']) k
    left join public.app_config rf on rf.key = 'read_from' order by 1`,
  motor_cron: `select command ~* 'netz_motor_ticken' ruft_motor, count(*)::int jobs from cron.job where jobname = 'netz-motor' group by 1`,
  // RESPONSABLES (REPRISE 16.12, 2e message) : comptes actifs par profil, Träger choisis, Vertretung réglée — comptes et profils, aucun id ni nom
  konten_profil: `select p.drole profil, count(*)::int konten_aktiv from public.profiles p
    where p.role = 'disposition' and coalesce(p.aktiv, true) and p.drole is not null group by 1 order by 1`,
  traeger_gewaehlt: `select g.profil, count(*)::int konten from public.zwilling_profil_traeger g where g.entfernt_am is null group by 1 order by 1`,
  vertretung: `select v.profil, coalesce(v.vertretung, '∅') vertretung from public.zwilling_vertretung v order by 1`,
  schalter: `select key, case when value::text ~* '"?(an|true|on)"?' then 'an' else 'aus/anders' end stand
    from public.app_config where key like 'concept:ablaeufe%' or key like 'autopilot:%' or key like 'netz:profil_%'
       or key like 'concept:planspiel%' order by 1`,
};

async function lesen(ref, sql) {
  const r = await fetch(`https://api.supabase.com/v1/projects/${ref}/database/query`, {
    method: "POST",
    headers: { Authorization: `Bearer ${process.env.SUPABASE_ACCESS_TOKEN}`, "Content-Type": "application/json" },
    body: JSON.stringify({ query: `begin transaction read only; ${nurLesend(sql)}; rollback;`, read_only: true }),
    signal: AbortSignal.timeout(120_000),
  });
  const t = await r.text();
  if (!r.ok) throw new Error(`${r.status} ${t.slice(0, 200)}`);
  return JSON.parse(t);
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const i = process.argv.indexOf("--ref");
  const wahl = i > 0 ? process.argv[i + 1] : "";
  const ref = wahl === "prod" ? PRODUKTION : wahl === "staging" ? STAGING : null;
  if (!ref) { console.error("--ref staging|prod"); process.exit(2); }
  const aus = {};
  for (const [name, sql] of Object.entries(ABFRAGEN)) {
    try { aus[name] = await lesen(ref, sql); } catch (e) { aus[name] = { fehler: String(e.message || e).slice(0, 200) }; }
  }
  console.log(JSON.stringify(aus, null, process.argv.includes("--json") ? 0 : 1));
}
