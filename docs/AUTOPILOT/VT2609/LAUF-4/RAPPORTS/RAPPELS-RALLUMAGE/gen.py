import json, sys
NUL = r"regexp_replace(a.value, '(?<!\\)((?:\\\\)*)\\u0000', '\1', 'g')"
TRIM = r"regexp_replace(coalesce({x}, ''), '^[\t\n\v\f\r    -     　﻿]+|[\t\n\v\f\r    -     　﻿]+$', '', 'g')"
def trim(x): return TRIM.replace("{x}", x)
def norm(x): return r"public.namens_schluessel(regexp_replace(coalesce(" + x + r", ''), '[   -     　﻿]', ' ', 'g'))"
FALSY = "('null'::jsonb, 'false'::jsonb, '\"\"'::jsonb, '0'::jsonb)"
# :jetzt = le moment simulé du premier passage après le rallumage (par défaut : maintenant).
BASE = f"""with par as (select coalesce(nullif(current_setting('josan.simul_jetzt', true), '')::timestamptz, now()) as jetzt),
src as (
  select (select {NUL}::jsonb from public.app_state a where a.key = 'state:wa') as wa,
         (select {NUL}::jsonb from public.app_state a where a.key = 'state:conf2') as conf2,
         coalesce((select {NUL}::jsonb from public.app_state a where a.key = 'state:conf'), '{{}}'::jsonb) as conf,
         coalesce((select {NUL}::jsonb from public.app_state a where a.key = 'state:antraege'), '[]'::jsonb) as antr,
         (select case when jsonb_typeof(v) = 'object' and jsonb_typeof(v -> 'urlaubFreigaben') = 'object' then v -> 'urlaubFreigaben' else '{{}}'::jsonb end
            from (select {NUL}::jsonb as v from public.app_state a where a.key = 'state:verwaltung') q) as frei
), zellen as (
  select pw.tag, pb.block_index bi, s.wochentag d, z.zeilen_index pi,
         (coalesce(pw.monday, (public.kv_ts(pw.kopf ->> 'monday') at time zone 'Europe/Berlin')::date) + s.wochentag)
           + coalesce(make_time(least((m.t)[1]::int, 23), least((m.t)[2]::int, 59), 0), time '00:00') as beginn,
         nullif(btrim(coalesce(z.roh ->> 2, '')), '') ab, nullif(btrim(coalesce(z.roh ->> 1, '')), '') gm,
         nullif(btrim(coalesce(z.roh ->> 5, '')), '') ma_ab, nullif(btrim(coalesce(z.roh ->> 4, '')), '') ma_gm
    from public.plan_wochen pw
    join public.plan_bloecke pb on pb.woche_id = pw.id
    join public.schichten s on s.block_id = pb.id
    join public.schicht_zeilen z on z.schicht_id = s.id
    left join lateral (select regexp_match(coalesce(s.roh ->> 0, ''), '^\\s*(\\d{{1,2}})[:.](\\d{{2}})') t) m on true
   where pw.deleted_at is null and coalesce(s.belegt, true)
     and jsonb_typeof(s.roh) = 'array' and jsonb_typeof(z.roh) = 'array'
     and (btrim(coalesce(s.roh ->> 0, '')) <> '' or btrim(coalesce(s.roh ->> 1, '')) <> '' or btrim(coalesce(s.roh ->> 2, '')) <> '')
     and btrim(coalesce(s.roh ->> 6, '')) <> 'Storniert'
     and btrim(coalesce(s.roh ->> 6, '')) !~* '^Ausfallschicht'
), eff as (
  select zl.*, coalesce(zl.ab, zl.gm) as name,
         case when zl.ab is not null then zl.ma_ab else zl.ma_gm end as ma_zelle,
         zl.tag || '_' || public.namens_schluessel(coalesce(zl.ab, zl.gm)) as wk
    from zellen zl where coalesce(zl.ab, zl.gm) is not null and zl.beginn is not null
), pers as (
  select e.*, coalesce(e.ma_zelle,
           (select m.source_key from public.mitarbeiter m
             where m.deleted_at is null and coalesce(m.source_key, '') <> ''
               and public.namens_schluessel(m.name) = public.namens_schluessel(e.name) limit 1)) as ma_id
    from eff e
), offen as (
  select e.* from pers e, src, par
   where e.beginn > (par.jetzt at time zone 'Europe/Berlin')
     and public.kv_ts(src.wa ->> e.wk) is not null
     and coalesce(src.conf2 #>> array[e.wk, 'schichten', 'b' || e.bi || ':t' || e.d || ':p' || e.pi, 'st'], 'offen') not in ('bestaetigt', 'abgelehnt')
     and not coalesce(not (src.conf2 ? e.wk) and jsonb_typeof(src.conf -> e.wk) = 'string' and btrim(src.conf ->> e.wk) <> '', false)
), abw as materialized (
  select left({trim("a.v ->> 'von'")}, 10) as von,
         left({trim("case when a.v -> 'bis' is null or a.v -> 'bis' in " + FALSY + " then coalesce(a.v ->> 'von', '') else a.v ->> 'bis' end")}, 10) as bis,
         {trim("a.v ->> 'mitarbeiterId'")} as aid, {norm("a.v ->> 'name'")} as nk
    from src, jsonb_array_elements(case when jsonb_typeof(src.antr) = 'array' then src.antr else '[]'::jsonb end) a(v)
   where jsonb_typeof(a.v) = 'object' and a.v ->> 'typ' in ('urlaub', 'krank', 'abwesend') and a.v ->> 'status' = 'genehmigt'
     and (a.v -> 'deletedAt' is null or a.v -> 'deletedAt' in {FALSY})
     and left({trim("a.v ->> 'von'")}, 10) <> ''
     and (a.v ->> 'typ' <> 'urlaub' or not (
           (src.frei -> (case when a.v -> 'id' is null or a.v -> 'id' in {FALSY} then null else a.v ->> 'id' end)) is not null
           and (src.frei -> (a.v ->> 'id')) not in {FALSY}
           and coalesce(case when jsonb_typeof(src.frei -> (a.v ->> 'id')) = 'object' then src.frei -> (a.v ->> 'id') ->> 'status' end, '') <> 'freigegeben'))
), anwesend as (
  select o.* from offen o
   where not exists (select 1 from abw a where a.aid <> '' and a.aid = {trim("o.ma_zelle")}
                       and to_char(o.beginn, 'YYYY-MM-DD') collate "C" >= a.von collate "C" and to_char(o.beginn, 'YYYY-MM-DD') collate "C" <= a.bis collate "C")
     and not exists (select 1 from abw a where a.aid = '' and a.nk <> '' and a.nk = {norm("o.name")}
                       and to_char(o.beginn, 'YYYY-MM-DD') collate "C" >= a.von collate "C" and to_char(o.beginn, 'YYYY-MM-DD') collate "C" <= a.bis collate "C")
), gruppen as (
  select o.tag, o.ma_id, min(public.kv_ts(src.wa ->> o.wk)) as gesendet
    from anwesend o, src group by o.tag, o.ma_id, case when o.ma_id is null then o.wk end
), stufen as (
  select g.*, (par.jetzt at time zone 'Europe/Berlin')::date - (g.gesendet at time zone 'Europe/Berlin')::date as tage,
         case when (par.jetzt at time zone 'Europe/Berlin')::date - (g.gesendet at time zone 'Europe/Berlin')::date >= 3 then 2
              when (par.jetzt at time zone 'Europe/Berlin')::date - (g.gesendet at time zone 'Europe/Berlin')::date >= 1 then 1 else 0 end as stufe
    from gruppen g, par
)
"""
Q = {}
# (lisez-moi retiré : l’outil lancer-ro n’accepte que des requêtes de données)
_LISEZ_MOI = "select 'Comptages seulement, aucun nom ni id. Simule bestaetigung_erinnern (120600 + 150200) en SQL pur. Moment simulé : now(), ou SET josan.simul_jetzt = ''2026-11-08 07:23+01'' avant (le premier passage du cron ma-fristen-glocken, 23 6 * * * UTC). Le run réel ne part qu''entre 07:00 et 20:59 Berlin.' as note"
Q["01_interrupteur_et_cron"] = """select
  (select c.value ->> 'bestaetigung:erinnerung_server' from public.app_config c where c.key = 'read_from') as schalter_wert_brut,
  (select count(*) from cron.job j where j.jobname = 'ma-fristen-glocken') as cron_jobs,
  (select max(j.schedule) from cron.job j where j.jobname = 'ma-fristen-glocken') as cron_schedule,
  (select count(*) from cron.job j where j.command ilike '%bestaetigung_erinnern%' or j.command ilike '%erinnerungen_verarbeiten%') as autres_jobs_rappel"""
Q["02_sources_lisibles"] = f"""select
  (select count(*) from public.app_state a where a.key = 'state:wa') as wa_present,
  (select jsonb_typeof({NUL}::jsonb) from public.app_state a where a.key = 'state:wa') as wa_type,
  (select count(*) from jsonb_object_keys((select {NUL}::jsonb from public.app_state a where a.key = 'state:wa')) k where left(k, 5) <> 'ohne:') as wa_cles_envoi,
  (select count(*) from public.app_state a where a.key = 'state:conf2') as conf2_present,
  (select jsonb_typeof({NUL}::jsonb) from public.app_state a where a.key = 'state:conf2') as conf2_type,
  (select count(*) from public.app_state a where a.key = 'state:wa_ohne') as wa_ohne_present,
  (select count(*) from jsonb_object_keys(coalesce((select {NUL}::jsonb from public.app_state a where a.key = 'state:wa_ohne'), '{{}}'::jsonb)) k) as wa_ohne_semaines,
  (select count(*) from jsonb_object_keys((select {NUL}::jsonb from public.app_state a where a.key = 'state:wa')) k where left(k, 5) = 'ohne:') as wa_cles_ohne_inline"""
Q["03_cloches_existantes"] = """select count(*) as toutes,
  count(*) filter (where zurueckgezogen_am is null) as vivantes,
  count(*) filter (where quelle_id ~ ':1$') as stufe1, count(*) filter (where quelle_id ~ ':2$') as stufe2
  from public.notifications where quelle_id like 'bestaetigung-erinnerung:%'"""
Q["10_estimation_premier_passage"] = BASE + """select
  count(*) as groupes_semaine_personne,
  count(*) filter (where ma_id is null) as sans_ma_id_aucune_cloche,
  count(*) filter (where ma_id is not null and stufe = 1) as cloches_stufe1,
  count(*) filter (where ma_id is not null and stufe = 2) as cloches_stufe2_letzte,
  count(*) filter (where ma_id is not null and stufe = 0) as envoyes_aujourdhui_rien,
  count(distinct ma_id) filter (where ma_id is not null and stufe >= 1) as personnes_sonnees,
  (select count(*) from public.profiles p where p.aktiv and p.mitarbeiter_id in
     (select s.ma_id from stufen s where s.ma_id is not null and s.stufe >= 1)) as profils_destinataires,
  (select count(*) from (select s.ma_id from stufen s where s.ma_id is not null and s.stufe >= 1
     group by s.ma_id having count(*) >= 2) q) as personnes_plusieurs_semaines
  from stufen"""
Q["11_anciennete_envoi"] = BASE + """select
  count(*) filter (where tage = 0) as j0, count(*) filter (where tage = 1) as j1, count(*) filter (where tage = 2) as j2,
  count(*) filter (where tage between 3 and 6) as j3_6, count(*) filter (where tage between 7 and 13) as j7_13,
  count(*) filter (where tage between 14 and 30) as j14_30, count(*) filter (where tage > 30) as plus_30,
  count(*) filter (where tage < 0) as envoi_futur
  from stufen where ma_id is not null"""
Q["12_cellules"] = BASE + """select
  (select count(*) from eff) as cellules_plan,
  (select count(*) from pers p, par where p.beginn > (par.jetzt at time zone 'Europe/Berlin')) as cellules_futures,
  (select count(*) from offen) as cellules_ouvertes_envoyees,
  (select count(*) from anwesend) as ouvertes_hors_absence,
  (select count(*) from offen) - (select count(*) from anwesend) as couvertes_par_absence,
  (select count(*) from abw) as absences_accordees"""
Q["13_borne_sans_filtre_absence"] = BASE.replace("from anwesend o, src group by", "from offen o, src group by") + """select
  count(*) filter (where ma_id is not null and stufe = 1) as stufe1_max,
  count(*) filter (where ma_id is not null and stufe = 2) as stufe2_max
  from stufen"""
json.dump(Q, open(sys.argv[1], "w"), ensure_ascii=False, indent=2)
print(len(Q))
