# usage: python3 -I gen640.py <402180.sql> <432610.sql> <432640.sql> <md5 fichier 432640> <tête> > sondes-432640.sql
import sys, re, hashlib
def corps(path, name):
    t = open(path, encoding='utf-8').read()
    m = re.search(r'create or replace function public\.' + name + r'\(.*?\$\$(.*?)\$\$;', t, re.S | re.I)
    return hashlib.md5(m.group(1).encode()).hexdigest()
avant = corps(sys.argv[1], 'arbzg_ausnahme_setzen')
ref = corps(sys.argv[2], 'arbzg_ausnahme_setzen_ref')
apres = corps(sys.argv[3], 'arbzg_ausnahme_setzen')
F = "public.arbzg_ausnahme_setzen(uuid,date,text,text)"
R = "public.arbzg_ausnahme_setzen_ref(text,date,text,text)"
print(f"""-- =============================================================================
-- sondes-432640.sql — A.mig, 13.11.2026. HOTFIX ArbZG GF, règle « au plus 4 jours de suite », 20261113432640
-- (md5 fichier {sys.argv[4]}, @{sys.argv[5]}). LECTURE SEULE. APRÈS 432610. Staging puis prod. Générée par gen640.py.
-- ATTENDU : GARDES toutes vraies (sinon ON NE POSE PAS). APRÈS : toutes vraies.
-- DIAG (information, pas une garde) : plus longue suite de jours d'exception par personne AVANT la pose ;
--  une suite > 4 déjà en base n'empêche pas la pose (la règle ne joue qu'à l'ajout) : la signaler à M4.
-- =============================================================================
select 'GARDES_432640' as sonde,
  (select count(*) from supabase_migrations.schema_migrations where version = '20261113432610') = 1 as h432610_posee,
  (select count(*) from supabase_migrations.schema_migrations where version = '20261113432640') = 0 as pas_encore_posee,
  (select md5(prosrc) = '{avant}' and prosecdef from pg_proc where oid = '{F}'::regprocedure) as setzen_est_402180,
  (select md5(prosrc) = '{ref}' from pg_proc where oid = '{R}'::regprocedure) as ref_est_432610,
  not has_function_privilege('anon', '{F}', 'execute') and has_function_privilege('authenticated', '{F}', 'execute') as acl_setzen;

select 'DIAG_432640' as sonde, coalesce(max(n), 0) as plus_longue_suite
  from (select count(*) as n from (select mitarbeiter_id, datum, datum - (dense_rank() over (partition by mitarbeiter_id order by datum))::int as g
          from (select distinct mitarbeiter_id, datum from public.arbzg_ausnahmen) x) y group by mitarbeiter_id, g) z;

select 'APRES_432640' as sonde,
  (select count(*) from supabase_migrations.schema_migrations where version = '20261113432640') = 1 as registre,
  (select md5(prosrc) = '{apres}' and prosecdef and proconfig @> array['search_path=public, pg_temp'] from pg_proc where oid = '{F}'::regprocedure) as setzen_corps_definer,
  (select md5(prosrc) = '{ref}' from pg_proc where oid = '{R}'::regprocedure) as ref_inchangee,
  not has_function_privilege('anon', '{F}', 'execute') and has_function_privilege('authenticated', '{F}', 'execute') as acl_setzen,
  (select bool_and(not coalesce(a.grantee = 0, false)) from pg_proc p cross join lateral aclexplode(p.proacl) a where p.oid = '{F}'::regprocedure) as public_refuse;
""")
