# usage: python3 -I gen650.py <402180.sql> <432610.sql> <432650.sql> <md5 fichier> <tête> > sondes-432650.sql
import sys, re, hashlib
def corps(path, name):
    t = open(path, encoding='utf-8').read()
    m = re.search(r'create or replace function public\.' + name + r'\(.*?\$\$(.*?)\$\$;', t, re.S | re.I)
    return hashlib.md5(m.group(1).encode()).hexdigest()
f4 = "public.arbzg_ausnahme_setzen(uuid,date,text,text)"
fr = "public.arbzg_ausnahme_setzen_ref(text,date,text,text)"
ft = "public.arbzg_ausnahmen_tage(date,date)"
neu = {"public.arbzg_ausnahme_setzen_bs(uuid,date,text,text,text)": corps(sys.argv[3], 'arbzg_ausnahme_setzen_bs'),
       "public.arbzg_ausnahme_setzen_ref_bs(text,date,text,text,text)": corps(sys.argv[3], 'arbzg_ausnahme_setzen_ref_bs'),
       "public.arbzg_ausnahmen_tage_bs(date,date)": corps(sys.argv[3], 'arbzg_ausnahmen_tage_bs'),
       f4: corps(sys.argv[3], 'arbzg_ausnahme_setzen')}
v402 = corps(sys.argv[1], 'arbzg_ausnahme_setzen'); vref = corps(sys.argv[2], 'arbzg_ausnahme_setzen_ref'); vtage = corps(sys.argv[2], 'arbzg_ausnahmen_tage')
absent = " and ".join(f"to_regprocedure('{k}') is null" for k in list(neu)[:3])
lignes = ",\n  ".join(f"(select md5(prosrc) = '{v}' and prosecdef and proconfig @> array['search_path=public, pg_temp'] and not has_function_privilege('anon', p.oid, 'execute') and has_function_privilege('authenticated', p.oid, 'execute') and not exists (select 1 from aclexplode(p.proacl) a where a.grantee = 0) from pg_proc p where p.oid = '{k}'::regprocedure) as {re.sub(r'[^a-z_]', '', k.split('(')[0].split('.')[1])}"
                     for k, v in neu.items())
print(f"""-- =============================================================================
-- sondes-432650.sql — A.mig, 13.11.2026. HOTFIX ArbZG GF, règle « au plus 4 jours de suite par personne ET PAR BAUSTELLE »
-- (propriétaire 17:11Z), 20261113432650 (md5 fichier {sys.argv[4]}, @{sys.argv[5]}). 432640 RETIRÉE (jamais posée).
-- LECTURE SEULE. APRÈS 432610. Staging puis prod. Générée par gen650.py.
-- ATTENDU : GARDES toutes vraies (sinon ON NE POSE PAS). APRÈS : toutes vraies.
-- =============================================================================
select 'GARDES_432650' as sonde,
  (select count(*) from supabase_migrations.schema_migrations where version = '20261113432610') = 1 as h432610_posee,
  (select count(*) from supabase_migrations.schema_migrations where version in ('20261113432640', '20261113432650')) = 0 as h432640_432650_absentes,
  (select md5(prosrc) = '{v402}' from pg_proc where oid = '{f4}'::regprocedure) as setzen_est_402180,
  (select md5(prosrc) = '{vref}' from pg_proc where oid = '{fr}'::regprocedure) as ref_est_432610,
  (select md5(prosrc) = '{vtage}' from pg_proc where oid = '{ft}'::regprocedure) as tage_est_432610,
  {absent} as fonctions_bs_absentes,
  not exists (select 1 from information_schema.columns where table_schema = 'public' and table_name = 'arbzg_ausnahmen' and column_name = 'baustelle') as colonne_absente;

select 'DIAG_432650' as sonde, (select count(*) from public.arbzg_ausnahmen) as lignes_ausnahmen,
  (select coalesce(max(n), 0) from (select count(*) as n from (select mitarbeiter_id, datum, datum - (dense_rank() over (partition by mitarbeiter_id order by datum))::int as g
     from (select distinct mitarbeiter_id, datum from public.arbzg_ausnahmen) x) y group by mitarbeiter_id, g) z) as plus_longue_suite_sans_baustelle;

select 'APRES_432650' as sonde,
  (select count(*) from supabase_migrations.schema_migrations where version = '20261113432650') = 1 as registre,
  exists (select 1 from information_schema.columns where table_schema = 'public' and table_name = 'arbzg_ausnahmen' and column_name = 'baustelle' and data_type = 'text') as colonne_baustelle,
  {lignes},
  (select md5(prosrc) = '{vref}' from pg_proc where oid = '{fr}'::regprocedure) as ref_inchangee,
  (select md5(prosrc) = '{vtage}' from pg_proc where oid = '{ft}'::regprocedure) as tage_inchangee;
""")
