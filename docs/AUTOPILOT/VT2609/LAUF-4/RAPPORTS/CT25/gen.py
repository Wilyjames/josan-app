import re, os, sys, json, hashlib
D = sys.argv[1]
files = sorted(os.listdir(D))
def body(sc, start):
    m = re.compile(r"\bas\s+(\$\w*\$)", re.I).search(sc, start)
    tag = m.group(1); b0 = m.end(); b1 = sc.index(tag, b0)
    return sc[b0:b1], sc[b1 + len(tag): b1 + len(tag) + 300], m.start()
F = []   # (version, name, nargs, md5, secdef, sp)
EXTRA = {}
for f in files:
    v = f[:14]; s = open(os.path.join(D, f)).read()
    for m in re.finditer(r"create\s+(?:or\s+replace\s+)?function\s+(?:public\.)?(\w+)\s*\((.*?)\)\s*returns", s, re.I | re.S):
        name, args = m.group(1), m.group(2)
        nargs = 0 if not args.strip() else len([a for a in re.split(r",(?![^()]*\))", args) if a.strip()])
        # « out » ne compte pas dans pronargs
        nargs -= len([a for a in re.split(r",(?![^()]*\))", args) if re.match(r"\s*out\s", a, re.I)])
        b, after, hs = body(s, m.end())
        headtxt = (s[m.end(): hs] + " \n " + after.split(";")[0]).lower()
        headtxt = re.sub(r"--[^\n]*", "", headtxt)
        secdef = "security definer" in headtxt
        spm = re.search(r"set\s+search_path\s*(?:=|to)\s*([^\n]*?)(?:\s+as\b|$|\n|\s+language|\s+security|\s+immutable|\s+stable|\s+volatile)", headtxt)
        sp = None
        if spm:
            raw = spm.group(1).strip().rstrip(";")
            if raw in ("''", '""'): sp = 'search_path=""'
            else: sp = "search_path=" + ", ".join(x.strip().strip("'\"") for x in raw.split(","))
        F.append(dict(v=v, name=name, nargs=nargs, md5=hashlib.md5(b.encode()).hexdigest(), secdef=secdef, sp=sp))
# une fonction redéfinie deux fois dans le train : la dernière gagne
last = {}
for x in F: last[(x["name"], x["nargs"])] = x
def fcheck(x):
    sp = "p.proconfig is null" if x["sp"] is None else f"'{x['sp']}' = any(p.proconfig)"
    return (f"(select count(*) from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public' "
            f"and p.proname = '{x['name']}' and p.pronargs = {x['nargs']} and md5(p.prosrc) = '{x['md5']}' "
            f"and p.prosecdef = {str(x['secdef']).lower()} and {sp})")
def fpresent(x):
    return (f"(select count(*) from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public' "
            f"and p.proname = '{x['name']}' and p.pronargs = {x['nargs']})")
Q = {}
vers = [f[:14] for f in files]
Q["01_registre_17"] = ("select count(*) filter (where s.version is not null) as presentes, count(*) filter (where s.version is null) as manquantes, count(*) as attendues from (values "
  + ",".join(f"('{v}')" for v in vers) + ") w(v) left join supabase_migrations.schema_migrations s on s.version = w.v")
TRIG = {"20261107135200": [("trg_97_konto_geloescht", "profiles", "konto_geloescht_trg")],
        "20261107152600": [("trg_05_monatsabschluesse_ohne_personen", "monatsabschluesse", "monatsabschluesse_ohne_personen_trg")],
        "20261107152700": [("trg_17_lohndroits_kraftstoff_konto", "app_state", "lohndroits_kraftstoff_konto_garde")],
        "20261107152900": [("trg_17_lohndroits_lohnabzug_monat", "app_state", "lohndroits_lohnabzug_monat_garde")]}
def tcheck(t, tab, fn):
    return (f"(select count(*) from pg_trigger t join pg_class c on c.oid = t.tgrelid join pg_proc p on p.oid = t.tgfoid "
            f"where not t.tgisinternal and t.tgname = '{t}' and c.relname = '{tab}' and p.proname = '{fn}' and t.tgenabled <> 'D')")
DATA = {
 "20261107115200": [("eigen_spec_dokumentationen", "(select count(*) from public.app_state_eigen_spec where grundschluessel = 'state:dokumentationen' and spec::text like '%lohn.betraege_lesen%')"),
                    ("lesematrix_dokumentationen", "(select count(*) from public.app_state_lesematrix where grundschluessel = 'state:dokumentationen' and permission = 'lohn.betraege_lesen' and scharf)")],
 "20261107135200": [("table_konto_geloescht", "(select count(*) from pg_class c join pg_namespace n on n.oid = c.relnamespace where n.nspname = 'public' and c.relname = 'konto_geloescht' and c.relkind = 'r')"),
                    ("rls_konto_geloescht", "(select count(*) from pg_class c join pg_namespace n on n.oid = c.relnamespace where n.nspname = 'public' and c.relname = 'konto_geloescht' and c.relrowsecurity)"),
                    ("classe_konto_geloescht", "(select count(*) from public.tabellen_klassen where tabelle = 'konto_geloescht' and klasse = 'system')")],
 "20261107140000": [("classes_dispo_gruppe_3", "(select count(*) from public.tabellen_klassen where tabelle in ('dispo_gruppe_nachrichten', 'dispo_gruppe_vermerke', 'dispo_gruppe_reaktionen') and klasse = 'betrieb')")],
 "20261107152500": [("eigen_spec_monatsabschluss", "(select count(*) from public.app_state_eigen_spec where grundschluessel = 'state:monatsabschluss' and spec::text like '%azkEinbehalten%')")],
 "20261107153000": [("eigen_spec_bueroabschluss", "(select count(*) from public.app_state_eigen_spec where grundschluessel = 'state:bueroabschluss' and spec::text like '%ausgleich%' and spec::text like '%lohn.betraege_lesen%')")],
 "20261107155000": [("feldprojektion_vertragverlauf", "(select count(*) from public.app_state_feldprojektion where grundschluessel = 'app:stammdaten' and form::text like '%vertragVerlauf%')")],
}
for f in files:
    v = f[:14]; nom = f[:-4]
    cols = []
    fs = [x for x in last.values() if x["v"] == v]
    if fs:
        cols.append(f"{len(fs)} as fonctions_attendues")
        cols.append("(" + " + ".join(fpresent(x) for x in fs) + ") as fonctions_presentes")
        cols.append("(" + " + ".join(fcheck(x) for x in fs) + ") as fonctions_conformes_corps_secdef_config")
    for t, tab, fn in TRIG.get(v, []):
        cols.append(f"{tcheck(t, tab, fn)} as trigger_{t}")
    for k, q in DATA.get(v, []):
        cols.append(f"{q} as {k}")
    # fonctions redéfinies plus tard dans le train : dites
    shadow = [x for x in F if x["v"] == v and last[(x["name"], x["nargs"])]["v"] != v]
    if shadow: cols.append(f"'{','.join(sorted(set(x['name'] for x in shadow)))} redéfinie(s) plus loin dans le train' as note")
    if not cols: cols = ["'aucun objet' as note"]
    Q[f"m_{nom}"] = "select " + ",\n  ".join(cols)
allf = list(last.values())
cond = " or ".join(f"(p.proname = '{x['name']}' and p.pronargs = {x['nargs']})" for x in allf)
Q["90_anon_execute"] = (f"select count(*) as fonctions_touchees, count(*) filter (where has_function_privilege('anon', p.oid, 'EXECUTE')) as anon_execute_ouvert, "
  f"count(*) filter (where has_function_privilege('public', p.oid, 'EXECUTE')) as public_execute_ouvert "
  f"from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public' and ({cond})")
Q["91_detail_par_fonction"] = ("select count(*) filter (where not conforme) as non_conformes, count(*) as total from (select " + 
  " union all select ".join(f"{fcheck(x)} = 1 as conforme" for x in allf) + ") q")
json.dump(Q, open(sys.argv[2], "w"), ensure_ascii=False, indent=2)
json.dump(F, open(sys.argv[3], "w"), ensure_ascii=False, indent=1)
print(len(Q), "clés ;", len(allf), "fonctions")
for x in F: print(" ", x["v"], x["name"], x["nargs"], "DEF" if x["secdef"] else "inv", x["sp"])
