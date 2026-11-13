import sys,os,hashlib
S=sys.argv[1]
def load(p):
    d={}
    for l in open(p):
        f=l.rstrip('\n').split('\t')
        if 'postgres_fdw' in f[1]: continue
        d[(f[0],f[1])]=(f[2],f[3])
    return d
a=load('/tmp/pgm1/o_a36'); b=load('/tmp/pgm1/o_t37s')
keys=sorted(set(a)|set(b))
delta=[k for k in keys if a.get(k,(None,None))[0]!=b.get(k,(None,None))[0] or (k not in a and k in b) or (k in a and k not in b)]
files=sorted(os.listdir(S+'/f37'))
md5={f:hashlib.md5(open(S+'/f37/'+f,'rb').read()).hexdigest() for f in files}
def q(s): return 'null' if s is None else "'"+s.replace("'","''")+"'"
IST='''), ist as (
  select 'F'::text k, p.oid::regprocedure::text o, md5(p.prosrc) m,
         coalesce((select string_agg(regexp_replace(x, '=([a-zA-Z*]*)m([a-zA-Z*]*)/', '=\\1\\2/'), ',' order by x collate "C") from unnest(p.proacl::text[]) x), '') acl
    from pg_proc p where p.pronamespace = 'public'::regnamespace
  union all
  select 'T', c.relname || '.' || t.tgname, md5(pg_get_triggerdef(t.oid)), ''
    from pg_trigger t join pg_class c on c.oid = t.tgrelid where c.relnamespace = 'public'::regnamespace and not t.tgisinternal
  union all
  select 'R', c.relname, c.relrowsecurity::text,
         coalesce((select string_agg(regexp_replace(x, '=([a-zA-Z*]*)m([a-zA-Z*]*)/', '=\\1\\2/'), ',' order by x collate "C") from unnest(c.relacl::text[]) x), '')
    from pg_class c where c.relnamespace = 'public'::regnamespace and c.relkind in ('r', 'p')
  union all
  select 'V', c.relname, md5(pg_get_viewdef(c.oid)), ''
    from pg_class c where c.relnamespace = 'public'::regnamespace and c.relkind in ('v', 'm')
  union all
  select 'P', pl.tablename || '.' || pl.policyname, md5(coalesce(pl.qual, '') || '|' || coalesce(pl.with_check, '') || '|' || pl.cmd || '|' || array_to_string(pl.roles, ',')), ''
    from pg_policies pl where pl.schemaname = 'public'
)
select %s as sonde,
       count(*) filter (where s.m is not distinct from i.m and (s.acl is null or s.acl is not distinct from i.acl)) as ok,
       count(*) filter (where not (s.m is not distinct from i.m and (s.acl is null or s.acl is not distinct from i.acl))) as ecarts,
       string_agg(case when not (s.m is not distinct from i.m and (s.acl is null or s.acl is not distinct from i.acl)) then s.k || ':' || s.o end, ' ; ' order by s.k || ':' || s.o collate "C") as liste
  from soll s left join ist i on i.k = s.k and i.o = s.o;
'''
def block(name, src, aclnew):
    rows=[]
    for k in delta:
        v=src.get(k)
        m=v[0] if v else None
        acl=None
        if aclnew and v and k not in a and k[0] in ('F','R'): acl=v[1]   # ACL vérifiée seulement pour les objets NEUFS
        rows.append("  (%s, %s, %s, %s)"%(q(k[0]),q(k[1]),q(m),q(acl)))
    return "with soll(k, o, m, acl) as (values\n"+",\n".join(rows)+"\n"+IST%q(name)
vers=[f[:14] for f in files]
out=[]
out.append("""-- =============================================================================
-- sondes-37-v7.sql — A.mig, 13.11.2026. LECTURE SEULE (aucune écriture). Générée : ne pas l'éditer à la main.
-- FILE-37 v7 : %d migrations (docs/a-mig-34/FILE-37-v7.txt), ordre = ordre des numéros.
-- Base = prod après le 36 (@ee18deeb2c), corps CRLF de la prod (5 ln_* + event_log_partition_anlegen),
--  app_state 94 déclencheurs. Attendus calculés sur PG16 local (transaction annulée, 0 erreur), avec les
--  privilèges par défaut de Supabase simulés (anon, authenticated, service_role sur tout objet neuf).
-- %d objets changent ou naissent : F fonction (md5(prosrc) + proacl triée), T déclencheur, R table, V vue, P politique.
--  m = null : l'objet n'existe pas (AVANT) / n'existe plus (APRÈS). acl vérifiée seulement pour les objets NEUFS
--  (triée, « m » MAINTAIN de PG17 retiré). Pour un objet déjà là, seul le corps est comparé.
-- ATTENDU : GARDES = toutes vraies (sinon ON NE POSE PAS). AVANT : ecarts = 0. APRÈS : ecarts = 0, registre %d/%d,
--  app_state 94 → 99, 109000 : 0 → 8 droits + 2 catalogue, teilrecht : 47 parts, seule kontrolle_vorbereiten neuve (69968f80), anon_neuves = 0.
-- =============================================================================
"""%(len(files),len(delta),len(files),len(files)))
out.append("""-- GARDES (à lire AVANT la pose ; une seule fausse = on ne pose pas, prévenir A.mig)
select 'GARDES' as sonde,
  (select md5(prosrc) = '72ecdaf9685a11c83615622047a6b7c2' and strpos(prosrc, chr(13)) = 0 from pg_proc where oid = 'public.app_state_lesbar(text)'::regprocedure) as lesbar_431440,
  (select md5(prosrc) from pg_proc where oid = 'public.buero_monat_offen()'::regprocedure) = 'c3e2bf1eedd2b4a195837cd9b43286c8' and (select strpos(prosrc, chr(13)) = 0 from pg_proc where oid = 'public.buero_monat_offen()'::regprocedure) as buero_monat_offen_432280,
  (select md5(prosrc) from pg_proc where oid = 'public.buero_freigabe_frei()'::regprocedure) = 'ea2722670967f4a4eef98d56b5b76455' and (select strpos(prosrc, chr(13)) = 0 from pg_proc where oid = 'public.buero_freigabe_frei()'::regprocedure) as buero_freigabe_frei_432280,
  (select md5(prosrc) from pg_proc where oid = 'public.smart_relais_beantworten(text,text)'::regprocedure) = 'c6fde8a9463981b31a9afca1c330aed6' and (select strpos(prosrc, chr(13)) = 0 from pg_proc where oid = 'public.smart_relais_beantworten(text,text)'::regprocedure) as relais_beantworten_432290,
  (select md5(prosrc) from pg_proc where oid = 'public.smart_relais_lage()'::regprocedure) = '3378059bb4b8dfd8da6ce10d1323d441' and (select strpos(prosrc, chr(13)) = 0 from pg_proc where oid = 'public.smart_relais_lage()'::regprocedure) as relais_lage_432290,
  (select (length(prosrc) - length(replace(prosrc, '    else null end;', ''))) / length('    else null end;') = 1 from pg_proc where oid = 'public.app_state_ma_projektion(text,text,jsonb)'::regprocedure) as projektion_432200,
  (select (length(prosrc) - length(replace(prosrc, 'v_gk in (''state:chatindex'',', ''))) / length('v_gk in (''state:chatindex'',') = 1 from pg_proc where oid = 'public.app_state_ma_verborgen(text)'::regprocedure) as verborgen_432200,
  (select md5(prosrc) = '234ebc4ef1fb2564e4edf79bbb0a1c1b' and strpos(prosrc, chr(13)) = 0 from pg_proc where oid = 'public.app_state_pfad_ohne(jsonb,jsonb,text[],text[],jsonb)'::regprocedure) as pfad_ohne_420400,
  (select count(*) = 2 from pg_policies where schemaname = 'public' and tablename = 'dokumentationen') and to_regprocedure('public.chantier_spiegel_lesen_wie_kv_an()') is null as dokumentationen_421500,
  (select count(*) from public.role_permissions where permission in ('material.miete_geld', 'antraege.vorschuss_betrag_sehen')) = 0 as droits_109000_absents,
  (select md5(prosrc) from pg_proc where oid = 'public.verlauf_details_maske(text,jsonb,boolean)'::regprocedure) = 'a32cabf11aebdd68d4b96e1b486c3a17' as details_maske_432360,
  (select md5(prosrc) from pg_proc where oid = 'public.verlauf_direkt_verdeckt(text,jsonb)'::regprocedure) = '6629e5510c558cb515c75a0ee24fbd0a' as direkt_verdeckt_432360,
  to_regclass('public.josan_gedaechtnis') is null as josan_431320_absente,
  to_regclass('public.audit_kette') is null and to_regclass('public.pruefer_zugang') is null as t38_tables_absentes,
  (select md5(prosrc) = 'd504d020b93e6c1c0ab477b207641469' and strpos(prosrc, chr(13)) = 0 from pg_proc where oid = 'public.app_state_ma_projektion(text,text,jsonb)'::regprocedure) as projektion_432200_432210_432350,
  (select md5(prosrc) = 'cb63e3edfa9c0938c82d2dd916db3295' and strpos(prosrc, chr(13)) = 0 from pg_proc where oid = 'public.app_state_eigen_schreiben(text,text,bigint)'::regprocedure) as eigen_schreiben_432210,
  (select array_to_string(relacl, ',') = 'postgres=arwdDxt/postgres,authenticated=arwd/postgres,service_role=arwdDxt/postgres' from pg_class where oid = 'public.fahrzeuge'::regclass) and not exists (select 1 from pg_attribute where attrelid = 'public.fahrzeuge'::regclass and attnum > 0 and attacl is not null) as fahrzeuge_acl_432410,
  (select md5(prosrc) = '9a52db591c514506758f7bd5206b7254' from pg_proc where oid = 'public.wiederherstellung_tabellen(uuid,boolean)'::regprocedure) as wiederherstellung_432340,
  not exists (select 1 from public.app_state_schreibmatrix where grundschluessel = 'state:lohnabzug_fuhrpark') as lohnabzug_432370_absent,
  (select count(*) from pg_trigger where tgrelid = 'public.app_state'::regclass and not tgisinternal) = 94 as app_state_94,
  (select count(*) from supabase_migrations.schema_migrations where version in (%s)) = 0 as aucune_deja_posee;

-- DIAG 432280 / 432290 (M1 05:51Z, inventaire M2-A-FAIRE n°19) : les 4 corps que ces deux migrations remplacent.
-- Attendu : 4 lignes, ok = true partout (md5 attendu ET aucun CR). Un seul écart = la pose S'ARRÊTE.
select 'DIAG_432280_432290' as sonde, p.oid::regprocedure::text as fonction, md5(p.prosrc) as md5,
       strpos(p.prosrc, chr(13)) > 0 as crlf, a.attendu,
       md5(p.prosrc) = a.attendu and strpos(p.prosrc, chr(13)) = 0 as ok
  from (values ('public.buero_monat_offen()', 'c3e2bf1eedd2b4a195837cd9b43286c8'),
               ('public.buero_freigabe_frei()', 'ea2722670967f4a4eef98d56b5b76455'),
               ('public.smart_relais_beantworten(text,text)', 'c6fde8a9463981b31a9afca1c330aed6'),
               ('public.smart_relais_lage()', '3378059bb4b8dfd8da6ce10d1323d441')) a(f, attendu)
  left join pg_proc p on p.oid = to_regprocedure(a.f)
 order by a.f collate "C";

-- AVANT (prod après le 36)
"""%", ".join(q(v) for v in vers))
out.append(block('AVANT', a, False))
out.append("\n\n-- APRES (après le 37)\n")
out.append(block('APRES', b, True))
newF=[k[1] for k in delta if k[0]=='F' and k not in a]
out.append("""

-- anon : aucune fonction NEUVE du 37 n'est exécutable par anon (attendu 0)
select 'ANON' as sonde, count(*) filter (where has_function_privilege('anon', p.oid, 'execute')) as anon_neuves,
       string_agg(p.oid::regprocedure::text, ' ; ') filter (where has_function_privilege('anon', p.oid, 'execute')) as liste
  from pg_proc p where p.pronamespace = 'public'::regnamespace and p.oid::regprocedure::text in (%s);

-- app_state : 94 avant, 98 après (431120 trg_00_pruefer_schreibsperre, 431400 trg_19z, 431440 trg_97, 432270 trg_14, 432330 trg_15f)
select 'APP_STATE' as sonde, count(*) as declencheurs, 99 as attendu_apres from pg_trigger where tgrelid = 'public.app_state'::regclass and not tgisinternal;

-- teilrecht state:dokumente (432300) : avant 8 parts, après 9 ; seule kontrolle_vorbereiten est neuve
select 'TEILRECHT' as sonde, count(*) as parts,
       string_agg(bereich || '=' || left(md5(regel::text), 8), ' ' order by bereich collate "C") as empreinte
  from public.app_state_teilrecht where grundschluessel = 'state:dokumente';
-- attendu AVANT : 8 parts : dateien=6b2163b4 dateien_umlauf=1d81f696 dokument-senden=46117065 dokument_archivieren=6d0a9df1 empfang=f2759b21 ln=f61be88c qm_freigabe=ac7598e4 sicherung=1e75a136
-- attendu APRÈS : 9 parts : les mêmes 8 + kontrolle_vorbereiten=69968f80

-- 109000 (décision M1 D-1113-0527) : 0 avant ; 8 droits + 2 lignes de catalogue après
select 'DROITS_109000' as sonde,
       (select count(*) from public.role_permissions where permission in ('material.miete_geld', 'antraege.vorschuss_betrag_sehen')) as droits, 8 as attendus_apres,
       (select count(*) from public.rechte_katalog where recht in ('material.miete_geld', 'antraege.vorschuss_betrag_sehen')) as katalog, 2 as attendus_katalog,
       (select string_agg(rolle::text, ',' order by rolle::text collate "C") from public.role_permissions where permission = 'antraege.vorschuss_betrag_sehen') as vorschuss,
       (select string_agg(rolle::text, ',' order by rolle::text collate "C") from public.role_permissions where permission = 'lohn.betraege_lesen') as doit_egaler_lohn_betraege_lesen;

-- tables sans classe (règle du propriétaire : classe dans la MÊME migration que la table) : attendu 0 avant ET après
select 'SANS_CLASSE' as sonde, count(*) as tables, 0 as attendu, string_agg(c.relname, ' ; ') as liste
  from pg_class c where c.relnamespace = 'public'::regnamespace and c.relkind in ('r', 'p') and not c.relispartition
   and c.relname not in (select tabelle from public.tabellen_klassen);

-- registre : les versions du 37 (0 avant ; %d après)
select 'REGISTRE' as sonde, count(*) as inscrites, %d as attendues
  from supabase_migrations.schema_migrations where version in (%s);
"""%(", ".join(q(x) for x in newF), len(files), len(files), ", ".join(q(v) for v in vers)))
open(S+'/out/sondes-37-v7.sql','w').write("".join(out))
fl=["FILE-37 v7 — ordre de pose (A.mig, 13.11.2026). PROVISOIRE : la liste des wagons n'est pas encore fixée par M2.chef-37 (travail/chef-37/WAGONS.md).",
    "Base = prod après le 36 @ee18deeb2c. Ordre = ordre des numéros (432240 avant 432250 : tenu). Pose et rejeu en ordre numérique : 0 écart d'objets (commutation prouvée).",
    "Essai : %d/%d posées sans erreur, aucune greffe sautée, rejeu ×2 = 0 écart (6557 lignes d'empreinte). v7 = v6 + 432210 (permis v4), 432350 (fileindex Dispo), 432380 (T38 R2), 432390/432400 (koepfe, CONDITIONNELLE), 432410 (a3 notiz). v6 = v5 avec 432360 v2 (cf3f9976, clé neuve verlauf:austritt_satz_maske, décision M1) à la place de v1 (a239b9dc). v5 = v4 + T38 (431100, 431110, 431120, 432340) + T07 432370 ; G20 432270 corrigé."%(len(files),len(files))]
for i,f in enumerate(files,1): fl.append("%d. %s %s"%(i,f,md5[f]))
open(S+'/out/FILE-37-v7.txt','w').write("\n".join(fl)+"\n")
print(len(files),len(delta),len(newF))
