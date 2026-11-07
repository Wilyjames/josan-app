# ct26.json — contrôle lecture seule du train 26 (k3/deploy-t26 02f2fe1e2), au format de ct25 :
# une clé = un SELECT, comptes seulement. Les clés f_ viennent de gen_ctd.py (dérivées des fichiers) ;
# s'y ajoutent registre 5/5, sondes, greffes de 100300, données, anon et détail par fonction.
import json, subprocess, sys, re
subprocess.run([sys.executable, "gen_ctd.py", "_auto.json", "sql"], check=True, stdout=subprocess.DEVNULL)
A = json.load(open("_auto.json")); Q = {}
V = ["20261107120200", "20261108100300", "20261108209800", "20261108209810", "20261108209950"]
Q["01_registre_5"] = ("select count(*) filter (where s.version is not null) as presentes, count(*) filter (where s.version is null) as manquantes, count(*) as attendues, "
  "(select count(*) from supabase_migrations.schema_migrations where version = '20261105030100') as hors_prod_20261105030100 from (values "
  + ",".join(f"('{v}')" for v in V) + ") w(v) left join supabase_migrations.schema_migrations s on s.version = w.v")
for k, q in A.items():
    if k.startswith("f_"): Q[k] = q
# triggers des fichiers (gen_ctd les met déjà dans f_) ; sondes : copie active sur dokumente_wache_probe, même fonction
S = ["trg_17_lohndroits_kraftstoff_konto", "trg_17_lohndroits_lohnabzug_monat", "trg_18_gf03_koordination_zuweisen", "trg_18_pj02_nachtrag_schreiben"]
def sonde(t):
    return (f"(select count(*) from pg_trigger s join pg_trigger a on a.tgfoid = s.tgfoid and a.tgname = '{t}' and a.tgrelid = to_regclass('public.app_state') "
            f"where s.tgname = 'probe_{t}' and s.tgrelid = to_regclass('public.dokumente_wache_probe') and not s.tgisinternal and s.tgenabled <> 'D') as sonde_{t}")
ELIG = ("t.tgrelid = to_regclass('public.app_state') and not t.tgisinternal and t.tgenabled <> 'D' and (t.tgtype & 1) = 1 and (t.tgtype & 2) = 2 "
        "and (t.tgtype & 16) = 16 and t.tgname <> 'trg_99_dokumente_blob_nachzug'")
Q["w_sondes_wache"] = ("select " + ",\n  ".join(sonde(t) for t in S) + ",\n  "
  f"(select count(*) from pg_trigger t where {ELIG} and not exists (select 1 from pg_trigger s where s.tgrelid = to_regclass('public.dokumente_wache_probe') and s.tgname = 'probe_' || t.tgname)) as declencheurs_sans_sonde,\n  "
  f"(select count(*) from pg_trigger s where s.tgrelid = to_regclass('public.dokumente_wache_probe') and not s.tgisinternal and not exists (select 1 from pg_trigger t where {ELIG} and 'probe_' || t.tgname = s.tgname)) as sondes_sans_declencheur")
def src(fn, sig, cond, nom):
    return f"(select count(*) from pg_proc p where p.oid = to_regprocedure('public.{fn}({sig})') and {cond}) as {nom}"
Q["g_20261108100300_greffes"] = "select " + ",\n  ".join([
  src("app_state_ma_projektion", "text, text, jsonb", "p.prosrc like '%app_state_ma_kvd_index_sicht%' and p.prosrc like '%app_state_ma_kvd_notif_sicht%' and p.prosrc like '%app_state_ma_kvd_nk_sicht%' and p.prosrc like '%app_state_ma_kvd_dok_sicht%'", "greffe_projektion"),
  src("app_state_ma_einblenden", "jsonb, jsonb, jsonb", "p.prosrc like '%KV-DROITS A10%'", "greffe_einblenden"),
  src("app_state_ma_verborgen", "text", "p.prosrc like '%''state:chatindex''%' and p.prosrc like '%''state:dokumentregister_zeiger''%'", "greffe_verborgen"),
  "(select count(*) from public.app_state_eigen_spec where notiz like 'KV-DROITS A10%' and spec ? 'ma' and grundschluessel in ('state:chatindex','state:fileindex','state:notifstatus','state:nichtkonformitaeten','state:dokumentregister','state:dokumentregister_zeiger')) as eigen_spec_ma_6"])
Q["d_20261108209810_matrice"] = ("select (select count(*) from public.app_state_schreibmatrix where grundschluessel = 'state:nachtraege' and bereich = 'nachtrag') as schreibmatrix_nachtraege, "
  "(select count(*) from public.app_state_schreibmatrix where bereich = 'nachtrag') as schreibmatrix_nachtrag_total, "
  "(select count(*) from public.app_state_bereich_standard where bereich = 'nachtrag' and drole in ('master','chefin','projektmanager')) as bereich_standard_nachtrag_3")
F = json.load(open("_fn.json"))
G = [("app_state_ma_projektion", 3), ("app_state_ma_einblenden", 3), ("app_state_ma_verborgen", 1)]
cond = " or ".join(f"(p.proname = '{x['name']}' and p.pronargs = {x['nargs']})" for x in F)
gcond = " or ".join(f"(p.proname = '{n}' and p.pronargs = {a})" for n, a in G)
Q["90_anon_execute"] = (f"select count(*) filter (where {cond}) as fonctions_creees, count(*) filter (where ({cond}) and has_function_privilege('anon', p.oid, 'EXECUTE')) as anon_execute_ouvert, "
  f"count(*) filter (where ({cond}) and has_function_privilege('public', p.oid, 'EXECUTE')) as public_execute_ouvert, "
  f"count(*) filter (where {gcond}) as fonctions_greffees, count(*) filter (where ({gcond}) and (has_function_privilege('anon', p.oid, 'EXECUTE') or has_function_privilege('public', p.oid, 'EXECUTE'))) as greffees_anon_ou_public "
  f"from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public' and (({cond}) or ({gcond}))")
def fcheck(x):
    sp = "p.proconfig is null" if x["sp"] is None else f"'{x['sp']}' = any(p.proconfig)"
    return (f"(select count(*) from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public' and p.proname = '{x['name']}' "
            f"and p.pronargs = {x['nargs']} and md5(p.prosrc) = '{x['md5']}' and p.prosecdef = {str(x['secdef']).lower()} and {sp})")
Q["91_detail_par_fonction"] = ("select count(*) filter (where not conforme) as non_conformes, count(*) as total from (select "
  + " union all select ".join(f"{fcheck(x)} = 1 as conforme" for x in F) + ") q")
json.dump(Q, open("ct26.json", "w"), ensure_ascii=False, indent=2)
print(len(Q), "clés :", list(Q))
