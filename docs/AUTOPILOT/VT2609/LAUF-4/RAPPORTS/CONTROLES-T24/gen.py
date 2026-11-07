import json, sys, re
D = sys.argv[1]
NUL = r"regexp_replace(a.value, '(?<!\\)((?:\\\\)*)\\u0000', '\1', 'g')"
def st(key): return f"(select {NUL}::jsonb from public.app_state a where a.key = '{key}')"
TSRE = r"'^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])[T ]([01]\d|2[0-3]):[0-5]\d'"
def ts(x): return f"(case when {x} ~ {TSRE} then ({x})::timestamptz end)"
NS = lambda x: f"lower(btrim(regexp_replace(coalesce({x}, ''), '\\s+', ' ', 'g')))"   # = namens_schluessel, en ligne
HEUTE = "(now() at time zone 'Europe/Berlin')::date"
versions = [v for v in open(f"{D}/versions.txt").read().strip(",\n").split(",") if v]
Q = {}
# (lisez-moi retiré : l’outil lancer-ro n’accepte que des requêtes de données)
_LISEZ_MOI = ("select 'Comptages seulement (aucun nom, aucun id). Aucune fonction de l''app appelée : kv_ts et namens_schluessel recopiés en ligne. "
  "Partie A6 = audit-droits ; parties PS-xx = bancs C.aud-plan traduits en contrôles prod ; 70 = droits-fuites relecture B1 ⑦. "
  "Les requêtes « pose » (x0) disent si l''objet du correctif est en place ; les « données » (x1+) mesurent le symptôme.' as note")
vl = ",".join(f"('{v}')" for v in versions)
Q["01_pose_train24_migrations"] = f"""with v(version) as (values {vl})
select count(*) as attendues,
       count(*) filter (where exists (select 1 from supabase_migrations.schema_migrations s where s.version = v.version)) as posees,
       count(*) filter (where not exists (select 1 from supabase_migrations.schema_migrations s where s.version = v.version)) as manquantes
  from v"""
# ---------------- A6
JOIN = """from public.profiles p
  join public.mitarbeiter m
    on (p.mitarbeiter_uuid = m.id
        or (p.mitarbeiter_uuid is null
            and nullif(btrim(coalesce(p.mitarbeiter_id, '')), '') is not null
            and (btrim(p.mitarbeiter_id) = m.source_key
                 or 'ma:' || btrim(p.mitarbeiter_id) = m.source_key
                 or btrim(p.mitarbeiter_id) = m.id::text)))"""
RANG = "(p.drole in ('master', 'chefin') or coalesce(p.droles, '{}') && array['master', 'chefin']::text[])"
Q["10_a6_pose"] = """select
  (select count(*) from pg_proc where proname = 's2_profile_austritt_abgleichen'
     and prosrc like '%p.role::text = ''mitarbeiter''%') as austritt_nur_mitarbeiter_posee,
  (select count(*) from pg_trigger where not tgisinternal and tgname = 'trg_62_profil_folgt_austritt') as trigger_present"""
Q["11_a6_profils_dispo_relies"] = f"""select
  (select count(*) from public.profiles p where p.role::text = 'disposition'
     and (nullif(btrim(coalesce(p.mitarbeiter_id, '')), '') is not null or p.mitarbeiter_uuid is not null)) as dispo_avec_lien_ma,
  (select count(*) from public.profiles p where p.role::text = 'disposition' and {RANG}
     and (nullif(btrim(coalesce(p.mitarbeiter_id, '')), '') is not null or p.mitarbeiter_uuid is not null)) as gf_ou_admin_avec_lien_ma,
  (select count(distinct p.id) {JOIN} where p.role::text = 'disposition' and m.deleted_at is null) as dispo_relies_a_une_fiche,
  (select count(distinct p.id) {JOIN} where p.role::text = 'disposition' and {RANG} and m.deleted_at is null) as gf_ou_admin_relies_a_une_fiche,
  (select count(distinct p.id) {JOIN} where p.role::text = 'disposition' and {RANG} and m.deleted_at is null and p.aktiv is distinct from false) as gf_ou_admin_relies_actifs,
  (select count(distinct p.id) {JOIN} where p.role::text = 'disposition' and {RANG} and m.deleted_at is null
     and (m.aktiv is false or (m.austritt is not null and m.austritt < {HEUTE}))) as gf_ou_admin_fiche_sortie,
  (select count(distinct p.id) {JOIN} where p.role::text = 'disposition' and {RANG} and m.deleted_at is null
     and p.aktiv is false) as gf_ou_admin_relies_desactives"""
# ---------------- PS-01
CONF2 = f"""with c as (select {st('state:conf2')} as v),
e as (
  select w.key as wk, s.key as sk, s.value as x
    from c, jsonb_each(case when jsonb_typeof(c.v) = 'object' then c.v else '{{}}'::jsonb end) w,
         jsonb_each(case when jsonb_typeof(w.value -> 'schichten') = 'object' then w.value -> 'schichten' else '{{}}'::jsonb end) s
   where jsonb_typeof(s.value) = 'object'
),
plan as (
  select pw.tag, pb.block_index bi, s.wochentag d, pw.monday + s.wochentag as tag_datum
    from public.plan_wochen pw join public.plan_bloecke pb on pb.woche_id = pw.id join public.schichten s on s.block_id = pb.id
   where pw.deleted_at is null and pw.monday is not null
),
ed as (
  select e.*, split_part(e.wk, '_', 1) as tag,
         (regexp_match(e.sk, '^b(\\d+):t(\\d+):p(\\d+)$')) as pos,
         {ts("e.x ->> 'ts'")} as t
    from e
),
edp as (
  select ed.*, (select min(p.tag_datum) from plan p where p.tag = ed.tag and p.bi = (ed.pos)[1]::int and p.d = (ed.pos)[2]::int) as datum
    from ed
)
"""
Q["20_ps01_pose"] = """select
  (select count(*) from pg_proc where proname = 'conf2_schicht_ende_plan') as conf2_schicht_ende_plan,
  (select count(*) from pg_proc where proname = 'conf2_vorbei_garde' and prosrc like '%conf2_schicht_ende_plan%') as vorbei_garde_lit_le_plan,
  (select count(*) from pg_proc where proname = 'conf_v1_ma_garde') as conf_v1_ma_garde,
  (select count(*) from pg_trigger where not tgisinternal and tgname = 'trg_15y_conf_v1') as trg_15y_conf_v1"""
Q["21_ps01_donnees_conf2"] = CONF2 + f"""select
  count(*) as entrees,
  count(*) filter (where x ->> 'st' = 'bestaetigt') as bestaetigt,
  count(*) filter (where x ->> 'st' = 'abgelehnt') as abgelehnt,
  count(*) filter (where x ->> 'st' = 'pendeln') as pendeln,
  count(*) filter (where coalesce(x ->> 'stellvertretend', '') = 'true') as stellvertretend,
  count(*) filter (where x ->> 'st' = 'abgelehnt' and btrim(coalesce(x ->> 'grund', '')) = '') as abgelehnt_sans_motif,
  count(*) filter (where x ->> 'st' = 'bestaetigt' and coalesce(x ->> 'stellvertretend', '') <> 'true'
                   and datum is not null and t is not null and (t at time zone 'Europe/Berlin')::date > datum) as bestaetigt_apres_coup_par_le_ma,
  count(*) filter (where x ->> 'st' = 'bestaetigt' and coalesce(x ->> 'stellvertretend', '') <> 'true'
                   and datum is not null and t is not null and (t at time zone 'Europe/Berlin')::date > datum
                   and t >= now() - interval '1 day') as dont_dernieres_24h,
  count(*) filter (where datum is null) as sans_cellule_plan
  from edp"""
# ---------------- PS-02
Q["30_ps02_refus_versionnes"] = CONF2 + """select
  count(*) filter (where x ->> 'st' = 'abgelehnt') as refus,
  count(*) filter (where x ->> 'st' = 'abgelehnt' and x ? 'snap' and x ? 'v') as refus_versionnes,
  count(*) filter (where x ->> 'st' = 'abgelehnt' and not (x ? 'snap' and x ? 'v')) as refus_anciens_sans_snap_m1,
  count(*) filter (where x ->> 'st' = 'abgelehnt' and not (x ? 'snap' and x ? 'v') and datum >= (now() at time zone 'Europe/Berlin')::date) as dont_schicht_a_venir
  from edp"""
# ---------------- PS-03
Q["40_ps03_pose"] = """select
  (select count(*) from pg_proc where proname = 'bestaetigung_einsatzplanung_erinnern') as fonction_ep,
  (select count(*) from cron.job where jobname = 'bestaetigung-ep-erinnern') as cron_ep,
  (select max(schedule) from cron.job where jobname = 'bestaetigung-ep-erinnern') as cron_ep_horaire,
  (select count(*) from pg_proc where proname = 'bestaetigung_erinnern') as fonction_ma,
  (select c.value ->> 'bestaetigung:erinnerung_ep_server' from public.app_config c where c.key = 'read_from') as schalter_ep,
  (select c.value ->> 'bestaetigung:erinnerung_server' from public.app_config c where c.key = 'read_from') as schalter_ma"""
Q["41_ps03_cloches"] = """select
  count(*) filter (where typ = 'bestaetigung_offen') as ep_toutes,
  count(*) filter (where typ = 'bestaetigung_offen' and zurueckgezogen_am is null) as ep_vivantes,
  count(*) filter (where typ = 'bestaetigung_offen' and created_at >= now() - interval '1 day') as ep_24h,
  count(*) filter (where typ = 'bestaetigung_erinnerung') as ma_toutes,
  count(*) filter (where typ = 'bestaetigung_erinnerung' and zurueckgezogen_am is null) as ma_vivantes,
  count(*) filter (where typ = 'bestaetigung_erinnerung' and created_at >= now() - interval '1 day') as ma_24h
  from public.notifications where typ in ('bestaetigung_offen', 'bestaetigung_erinnerung')"""
# ---------------- PS-05
Q["50_ps05_pendeln_absence_mois_clos"] = CONF2.replace("),\nplan as", "),\nab as (select " + st('state:monatsabschluss') + " as v),\nplan as") + """select
  count(*) filter (where x ->> 'st' = 'pendeln' and coalesce(x ->> 'grund', '') like 'Abwesenheit (%') as pendeln_par_abgleich,
  count(*) filter (where x ->> 'st' = 'pendeln' and coalesce(x ->> 'grund', '') like 'Abwesenheit (%'
                   and datum < (now() at time zone 'Europe/Berlin')::date) as dont_schicht_passee,
  count(*) filter (where x ->> 'st' = 'pendeln' and coalesce(x ->> 'grund', '') like 'Abwesenheit (%'
                   and (select ab.v -> to_char(datum, 'YYYY-MM') ->> 'status' from ab) = 'geschlossen') as dont_mois_clos,
  count(*) filter (where x ->> 'st' = 'pendeln' and coalesce(x ->> 'grund', '') like 'Abwesenheit (%'
                   and (select ab.v -> to_char(datum, 'YYYY-MM') ->> 'status' from ab) = 'geschlossen'
                   and t >= now() - interval '1 day') as dont_mois_clos_24h
  from edp"""
# ---------------- PS-06
Q["60_ps06_pose"] = """select
  (select count(*) from pg_proc where proname = 'app_state_ist_gleiche_person') as ist_gleiche_person,
  (select count(*) from pg_proc where proname = 'app_state_ist_reine_verschiebung' and prosrc like '%app_state_ist_gleiche_person%') as verschiebung_v3,
  (select count(*) from pg_proc where proname = 'app_state_ist_pruefung_garde' and prosrc like '%app_state_ist_reine_verschiebung%') as garde_appelle_verschiebung,
  (select count(*) from pg_trigger t join pg_proc f on f.oid = t.tgfoid where not t.tgisinternal and f.proname = 'app_state_ist_pruefung_garde') as triggers_garde"""
Q["61_ps06_ist_orphelines"] = f"""with i as (select {st('state:ist')} as v),
k as (
  select e.key, (regexp_match(e.key, '^(.*)_(\\d+)_(\\d+)_(\\d+)$')) as p, e.value
    from i, jsonb_each(case when jsonb_typeof(i.v) = 'object' then i.v else '{{}}'::jsonb end) e
),
zelle as (
  select pw.tag, pb.block_index bi, s.wochentag d, z.zeilen_index pi,
         nullif(btrim(coalesce(coalesce(nullif(btrim(z.roh ->> 2), ''), z.roh ->> 1), '')), '') as name
    from public.plan_wochen pw join public.plan_bloecke pb on pb.woche_id = pw.id
    join public.schichten s on s.block_id = pb.id join public.schicht_zeilen z on z.schicht_id = s.id
   where pw.deleted_at is null and jsonb_typeof(z.roh) = 'array'
)
select count(*) as ist_entrees,
       count(*) filter (where p is null) as cle_non_positionnelle,
       count(*) filter (where p is not null and not exists (select 1 from zelle z where z.tag = p[1] and z.bi = p[2]::int and z.d = p[3]::int and z.pi = p[4]::int)) as sans_rangee_plan,
       count(*) filter (where p is not null and exists (select 1 from zelle z where z.tag = p[1] and z.bi = p[2]::int and z.d = p[3]::int and z.pi = p[4]::int and z.name is null)) as rangee_sans_personne,
       count(*) filter (where p is not null and jsonb_typeof(value) = 'object' and coalesce(value ->> 'name', value ->> 'ma', '') <> ''
                        and exists (select 1 from zelle z where z.tag = p[1] and z.bi = p[2]::int and z.d = p[3]::int and z.pi = p[4]::int and z.name is not null
                                     and {NS("z.name")} <> {NS("coalesce(value ->> 'name', value ->> 'ma')")})) as nom_ist_different_de_la_rangee
  from k"""
inv = open(f"{D}/inv7.sql").read()
inv = "\n".join(l for l in inv.splitlines() if not l.startswith("--")).strip().rstrip(";")
inv = inv.replace("a.value::jsonb as v", NUL.replace("a.value", "a.value") + "::jsonb as v")
Q["70_droits_fuites_b1_7_inventaire"] = inv
json.dump(Q, open(f"{D}/controles-t24.json", "w"), ensure_ascii=False, indent=2)
print(len(Q))
