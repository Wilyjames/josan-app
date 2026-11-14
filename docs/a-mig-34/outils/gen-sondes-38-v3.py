import sys,os,hashlib
P='/home/postgres/pg610'; FD=P+'/f38'; OUT=sys.argv[1]
def load(p):
    d={}
    for l in open(p):
        f=l.rstrip('\n').split('\t'); d[(f[0],f[1])]=(f[2],f[3] if len(f)>3 else '')
    return d
a=load(P+'/o_c38a_avant'); b=load(P+'/o_c38a_apres')
PRODONLY={('R','audit_g6_nz_sicherung_20261104')}   # posée en prod hors migration : absente de la copie, présente en prod
delta=[k for k in sorted(set(a)|set(b)) if a.get(k)!=b.get(k)]
files=sorted(os.listdir(FD)); md5={f:hashlib.md5(open(FD+'/'+f,'rb').read()).hexdigest() for f in files}
vers=[f[:14] for f in files]
def q(s): return 'null' if s is None else "'"+s.replace("'","''")+"'"
IST='''), ist as (
  select 'F'::text k, p.oid::regprocedure::text o, md5(replace(p.prosrc, chr(13), '')) m,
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
def block(name, src, aclnew, skip):
    rows=[]
    for k in delta:
        if k in skip: continue
        v=src.get(k); m=v[0] if v else None; acl=None
        if aclnew and v and k not in a and k[0] in ('F','R'): acl=v[1]
        rows.append("  (%s, %s, %s, %s)"%(q(k[0]),q(k[1]),q(m),q(acl)))
    return "with soll(k, o, m, acl) as (values\n"+",\n".join(rows)+"\n"+IST%q(name)
newF=[k[1] for k in delta if k[0]=='F' and k not in a]
o=[]
o.append("""-- =============================================================================
-- sondes-38.sql — A.mig, 13.11.2026. FILE-38 v2 (sondes v3, 14.11 : corps comparés SANS les \\r) = a/train38-1113 @4f6290473c (+ 432530), %d migrations. LECTURE SEULE. Générée (gen-sondes-38.py) : ne pas l'éditer à la main.
-- Base = copie locale de la PROD @46b5f01613 (arbre coord/train-ecrans-5 rejoué, sans 20261105030100 jamais posée ; 6 corps CRLF de la prod),
--  PG16 local ; UNE adaptation locale de la référence seulement (20261105090100 : « set expression » PG17 → drop/add de la colonne générée,
--  même résultat ; aucun objet de la FILE-38 n'y touche). Privilèges par défaut RÉELS de Supabase : postgres + service_role (pas anon, pas authenticated).
-- Pose locale : %d/%d sans erreur, une transaction par fichier, ordre des numéros ; deux constructions = empreinte identique.
-- v3 : la prod porte rechnung_zuordnen / rechnung_zeitraum_zuordnen en CRLF (même texte que la référence, md5 dc354b7b / e93a4843) : 432860 les RECRÉE, donc sans effet ;
--  les md5 F sont pris sur replace(prosrc, chr(13), '') pour que AVANT ne crie plus sur ces fins de ligne. Rejoué : prod simulée CRLF → AVANT 0, APRÈS 0.
-- AUSSI rejouée APRÈS 432670 (hotfix tank, n°4) : mêmes 78 objets, même état APRÈS. 432670 avant ou après la FILE-38 : indifférent.
-- %d objets changent ou naissent (F fonction md5(prosrc) + proacl, T déclencheur, R table rls + acl, P politique). acl vérifiée pour les objets NEUFS.
-- ATTENDU : GARDES toutes vraies (sinon ON NE POSE PAS) ; AVANT ecarts = 0 ; APRÈS ecarts = 0 ; ANON 0 ; APP_STATE AVANT + 4 (97 → 101, ou 98 → 102 si 432670 déjà posée) ;
--  SANS_CLASSE prod : 1 avant (audit_g6_nz_sicherung_20261104), 0 après ; AUDIT_G6 : table là avant ET après, inchangée ; REGISTRE 0 → %d.
-- =============================================================================
"""%(len(files),len(files),len(files),len(delta),len(files)))
o.append("""-- GARDES (avant la pose ; une seule fausse = on ne pose pas, prévenir A.mig)
select 'GARDES_38' as sonde,
  (select count(*) from supabase_migrations.schema_migrations where version in (%s)) = 0 as aucune_deja_posee,
  (select count(*) from supabase_migrations.schema_migrations where version in ('20261113432610','20261113432650','20261113432660')) = 3 as hotfixes_poses,
  not exists (select 1 from supabase_migrations.schema_migrations where version in ('20261113432640','20261112418450','20261112401800','20261112401810','20261112401820','20261113431440','20261113432350','20261113432410')) as anciens_numeros_absents,
  (select count(*) from pg_trigger where tgrelid = 'public.app_state'::regclass and not tgisinternal)
    = 97 + (select count(*) from supabase_migrations.schema_migrations where version = '20261113432670') as app_state_97_ou_98,
  (select md5(prosrc) from pg_proc where oid = to_regprocedure('public.app_state_schreibbar(text)')) = '3bd9779b3e974f9655ffb16e113e8f09' as schreibbar_prod_3bd9779b,
  to_regclass('public.audit_g6_nz_sicherung_20261104') is not null as audit_g6_la;

-- AVANT (prod @46b5f01613 attendue ; audit_g6 vérifiée à part)
"""%", ".join(q(v) for v in vers))
o.append(block('AVANT_38', a, False, PRODONLY))
o.append("\n\n-- APRES (après la FILE-38)\n")
o.append(block('APRES_38', b, True, PRODONLY))
o.append("""

-- AUDIT_G6 (432630 v3 : en prod le bloc ne fait rien) : avant ET après = rls true, 4 colonnes, droits postgres + service_role seulement
select 'AUDIT_G6' as sonde, c.relrowsecurity as rls, c.relforcerowsecurity as force,
       (select string_agg(attname || ':' || format_type(atttypid, atttypmod), ',' order by attnum) from pg_attribute where attrelid = c.oid and attnum > 0 and not attisdropped) as colonnes,
       has_table_privilege('anon', c.oid, 'select') as anon_lit, has_table_privilege('authenticated', c.oid, 'select') as auth_lit,
       (select klasse from public.tabellen_klassen where tabelle = c.relname) as klasse
  from pg_class c where c.oid = to_regclass('public.audit_g6_nz_sicherung_20261104');
-- attendu : t | f | id:uuid,gemeldet_mitarbeiter_id:uuid,abgerechnet_mitarbeiter_id:uuid,gesichert_am:timestamp with time zone | f | f | (null avant ; system après)

-- ANON : aucune fonction NEUVE du 38 exécutable par anon (attendu 0)
select 'ANON_38' as sonde, count(*) filter (where has_function_privilege('anon', p.oid, 'execute')) as anon_neuves,
       string_agg(p.oid::regprocedure::text, ' ; ') filter (where has_function_privilege('anon', p.oid, 'execute')) as liste
  from pg_proc p where p.pronamespace = 'public'::regnamespace and p.oid::regprocedure::text in (%s);

-- APP_STATE : AVANT + 4 (432330 trg_15f, 432750 trg_97, 432580 trg_98 ×2) : 97 → 101, ou 98 → 102 si 432670 posée avant
select 'APP_STATE_38' as sonde, count(*) as declencheurs, 101 + (select count(*) from supabase_migrations.schema_migrations where version = '20261113432670') as attendu_apres from pg_trigger where tgrelid = 'public.app_state'::regclass and not tgisinternal;

-- SANS_CLASSE : prod avant = 1 (audit_g6_nz_sicherung_20261104), après = 0
select 'SANS_CLASSE_38' as sonde, count(*) as tables, string_agg(c.relname, ' ; ') as liste
  from pg_class c where c.relnamespace = 'public'::regnamespace and c.relkind in ('r', 'p') and not c.relispartition
   and c.relname not in (select tabelle from public.tabellen_klassen);

-- INTERRUPTEURS : la FILE-38 n'allume rien. Valeurs de read_from à comparer AVANT / APRÈS (doivent être identiques).
select 'READ_FROM_38' as sonde, md5(coalesce((select value::text from public.app_config where key = 'read_from'), '')) as empreinte_read_from;

-- REGISTRE : 0 avant ; %d après
select 'REGISTRE_38' as sonde, count(*) as inscrites, %d as attendues
  from supabase_migrations.schema_migrations where version in (%s);
"""%(", ".join(q(x) for x in newF), len(files), len(files), ", ".join(q(v) for v in vers)))
open(OUT+'/sondes-38.sql','w').write("".join(o))
fl=["FILE-38 v2 — ordre de pose (A.mig, 14.11.2026). a/train38-1113 @4f6290473c (v1 @4d2b6100ca + 432530, regel 38 3/3). Staging puis prod. Ordre = ordre des numéros, 1 → %d."%len(files),
    "Pose HORS ORDRE déclarée (règle NUMEROS) : 432320, 432330, 432370, 432530, 432540, 432580, 432600, 432630 ont un numéro plus bas que 432650/432660 (et pour certaines 432390/432400/432560/432610) déjà posées : 0 objet partagé (vérifié par grep des objets).",
    "Essai sur copie locale de la prod @46b5f01613 (PG16, privilèges par défaut réels) : %d/%d posées sans erreur ; deux constructions = empreinte identique. Sondes : docs/a-mig-34/sondes-38.sql."%(len(files),len(files)),
    "432530 (md5 592c14a6, OUI A.mig 09:48Z) : objets communs avec 432670 = lecture seule (app_config, app_state_grundschluessel, ligne de app_state_ma_schreibregel) ; aucune définition commune. Greffe sur app_state_schreibbar : GARDE schreibbar_prod_3bd9779b (sinon la greffe ne fait qu'un NOTICE).",
    "Rejouée aussi APRÈS 432670 : même état. 432670 n'est PAS dans a/train38 : le train doit fusionner la prod @dcbc08928a (dérive git ↔ prod sinon).",
    "Chaque md5 = celui de mon OUI (NUMEROS). 432630 = v3 (8d4d999f), sans effet en prod. Aucune n'allume un interrupteur."]
for i,f in enumerate(files,1): fl.append("%d. %s %s"%(i,f,md5[f]))
open(OUT+'/FILE-38-ignore.txt','w').write("\n".join(fl)+"\n")
print(len(files),len(delta),len(newF))
