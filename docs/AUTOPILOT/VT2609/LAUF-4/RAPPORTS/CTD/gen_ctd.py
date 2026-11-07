# ctd.json — contrôles lecture seule des hotfix design (ma-checkin-ns, team_reaktionen, team_gruppen).
# Deux sources, une clé = un SELECT, comptes seulement :
#  (a) INTENT : ce qui est annoncé (bus v1lu, tests PGlite de B, demande de A) — sans les fichiers ;
#  (b) AUTO   : dès que les fichiers existent (dossier passé en argument), dérivé des .sql eux-mêmes :
#      corps (md5 prosrc), prosecdef, proconfig, tables + RLS, policies, triggers, EXECUTE final par rôle.
# usage : python3 gen_ctd.py ctd.json [dossier_sql ...]
import re, os, sys, json, hashlib
OUT = sys.argv[1]; DIRS = sys.argv[2:]
Q = {}
def lit(xs): return ",".join(f"'{x}'" for x in xs)
def fn_q(names, extra="true"):
    return (f"from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public' "
            f"and p.proname in ({lit(names)}) and {extra}")
def tab_oid(t): return f"to_regclass('public.{t}')"
def table_cols(prefix, t):
    return [f"(select count(*) from pg_class c join pg_namespace n on n.oid = c.relnamespace where n.nspname = 'public' and c.relname = '{t}' and c.relkind = 'r') as {prefix}_table",
            f"(select count(*) from pg_class c join pg_namespace n on n.oid = c.relnamespace where n.nspname = 'public' and c.relname = '{t}' and c.relrowsecurity) as {prefix}_rls",
            f"(select count(*) from pg_policies where schemaname = 'public' and tablename = '{t}') as {prefix}_policies",
            f"(select count(*) from pg_policies where schemaname = 'public' and tablename = '{t}' and (roles @> array['anon']::name[] or roles @> array['public']::name[])) as {prefix}_policies_anon_ou_public",
            f"(select count(*) from (values ('SELECT'),('INSERT'),('UPDATE'),('DELETE')) v(pr) where {tab_oid(t)} is not null and has_table_privilege('anon', {tab_oid(t)}, v.pr)) as {prefix}_anon_droits_table",
            f"(select count(*) from (values ('SELECT'),('INSERT'),('UPDATE'),('DELETE')) v(pr) where {tab_oid(t)} is not null and has_table_privilege('authenticated', {tab_oid(t)}, v.pr)) as {prefix}_authenticated_droits_table"]

# ---------------- (a) INTENT ----------------
INTENT = [
 dict(cle="g_20261108208000_ma_nicht_stoeren", version="20261108208000", tables=["ma_nicht_stoeren"],
      fonctions={"nicht_stoeren_lesen": "authenticated", "nicht_stoeren_setzen": "authenticated", "push_nicht_stoeren_lage": "service_role"}),
 dict(cle="c_20261108208100_ma_checkin_status", version="20261108208100", tables=["ma_checkin_status"],
      fonctions={"ma_status_melden": "authenticated", "ma_status_lesen": "authenticated"}),
 dict(cle="r_20261108203100_team_reaktionen", version="20261108203100", tables=["team_reaktionen"],
      fonctions={"team_reaktion_setzen": "authenticated", "team_reaktionen_lesen": "authenticated", "team_reaktion_nachricht_da": "service_role"}),
 dict(cle="t_20261108203200_team_gruppen", version="20261108203200",
      tables=["team_gruppen", "team_gruppen_mitglieder", "team_gruppen_nachrichten", "team_gruppen_bestaetigungen"],
      fonctions={**{k: "authenticated" for k in ["team_gruppe_anlegen", "team_gruppe_umbenennen", "team_gruppe_bild_setzen",
                  "team_gruppe_mitglieder_setzen", "team_gruppen_meine", "team_gruppe_lesen", "team_gruppe_kandidaten",
                  "team_gruppe_senden", "team_gruppe_zurueckziehen", "team_gruppe_bestaetigen", "team_gruppen_meine_nachweise"]},
                 **{k: "service_role" for k in ["team_gruppe_konto", "team_gruppe_mitglied", "team_gruppe_darf_verwalten", "team_gruppe_ich"]}},
      donnees=[("recht_schreiben_chat_gruppen", "(select count(*) from public.rechte_katalog where recht = 'schreiben.chat_gruppen' and art = 'schreiben' and unentziehbar = array['master']::text[])"),
               ("saat_role_permissions_4", "(select count(*) from public.role_permissions where permission = 'schreiben.chat_gruppen' and rolle in ('administrator','geschaeftsfuehrung','teamleiter','einsatzleiter'))")]),
 dict(cle="w_20261108209950_wache_sonden", version="20261108209950", tables=[], fonctions={},
      sondes=["trg_17_lohndroits_kraftstoff_konto", "trg_17_lohndroits_lohnabzug_monat"]),
]
Q["01_registre"] = ("select count(*) filter (where s.version is not null) as posees, count(*) filter (where s.version is null) as pas_encore, count(*) as annoncees from (values "
  + ",".join(f"('{i['version']}')" for i in INTENT) + ") w(v) left join supabase_migrations.schema_migrations s on s.version = w.v")
for i in INTENT:
    cols = [f"(select count(*) from supabase_migrations.schema_migrations where version = '{i['version']}') as posee"]
    for t in i["tables"]: cols += table_cols(t, t)
    for t in i.get("sondes", []):
        # la sonde probe_<t> sur dokumente_wache_probe, active, branchée sur la même fonction que <t> sur app_state
        cols.append(f"(select count(*) from pg_trigger s join pg_trigger a on a.tgfoid = s.tgfoid and a.tgname = '{t}' and a.tgrelid = to_regclass('public.app_state') "
                    f"where s.tgname = 'probe_{t}' and s.tgrelid = to_regclass('public.dokumente_wache_probe') and not s.tgisinternal and s.tgenabled <> 'D') as sonde_{t}")
    for k, q in i.get("donnees", []): cols.append(f"{q} as {k}")
    F = i["fonctions"]
    if F:
        names = list(F)
        auth = [k for k, v in F.items() if v == "authenticated"]; svc = [k for k, v in F.items() if v == "service_role"]
        cols.append(f"{len(names)} as rpc_annoncees")
        cols.append(f"(select count(distinct p.proname) {fn_q(names)}) as rpc_presentes")
        cols.append(f"(select count(*) {fn_q(names, 'p.prosecdef and not exists (select 1 from unnest(coalesce(p.proconfig, array[]::text[])) c where c like ' + chr(39) + 'search_path=%' + chr(39) + ')')}) as rpc_secdef_sans_search_path")
        cols.append(f"(select count(*) {fn_q(names, 'has_function_privilege(' + chr(39) + 'anon' + chr(39) + ', p.oid, ' + chr(39) + 'EXECUTE' + chr(39) + ')')}) as rpc_anon_execute")
        cols.append(f"(select count(*) {fn_q(names, 'has_function_privilege(' + chr(39) + 'public' + chr(39) + ', p.oid, ' + chr(39) + 'EXECUTE' + chr(39) + ')')}) as rpc_public_execute")
        if auth:
            cols.append(f"{len(auth)} as rpc_pour_authenticated_attendues")
            cols.append(f"(select count(*) {fn_q(auth, 'has_function_privilege(' + chr(39) + 'authenticated' + chr(39) + ', p.oid, ' + chr(39) + 'EXECUTE' + chr(39) + ')')}) as rpc_authenticated_execute")
        if svc:
            cols.append(f"(select count(*) {fn_q(svc, 'has_function_privilege(' + chr(39) + 'service_role' + chr(39) + ', p.oid, ' + chr(39) + 'EXECUTE' + chr(39) + ')')}) as service_seul_service_role_execute")
            cols.append(f"(select count(*) {fn_q(svc, 'has_function_privilege(' + chr(39) + 'authenticated' + chr(39) + ', p.oid, ' + chr(39) + 'EXECUTE' + chr(39) + ')')}) as service_seul_authenticated_execute")
    Q[f"{i['cle']}"] = "select " + ",\n  ".join(cols)

# ---------------- (b) AUTO, depuis les fichiers ----------------
def body(sc, start):
    m = re.compile(r"\bas\s+(\$\w*\$)", re.I).search(sc, start)
    tag = m.group(1); b0 = m.end(); b1 = sc.index(tag, b0)
    return sc[b0:b1], sc[b1 + len(tag): b1 + len(tag) + 300], m.start()
def strip_comments(s): return re.sub(r"--[^\n]*", "", s)
files = []
for d in DIRS: files += [os.path.join(d, f) for f in sorted(os.listdir(d)) if f.endswith(".sql")]
FN = {}; ROLES = ("anon", "authenticated", "service_role", "public")
for path in sorted(files, key=os.path.basename):
    f = os.path.basename(path); v = f[:14]; s = open(path).read()
    for m in re.finditer(r"create\s+(?:or\s+replace\s+)?function\s+(?:public\.)?(\w+)\s*\((.*?)\)\s*returns", s, re.I | re.S):
        name, args = m.group(1), m.group(2)
        parts = [a for a in re.split(r",(?![^()]*\))", args) if a.strip()]
        nargs = len([a for a in parts if not re.match(r"\s*out\s", a, re.I)])
        b, after, hs = body(s, m.end())
        head = strip_comments(s[m.end():hs] + " \n " + after.split(";")[0]).lower()
        spm = re.search(r"set\s+search_path\s*(?:=|to)\s*([^\n]*?)(?:\s+as\b|$|\n|\s+language|\s+security|\s+immutable|\s+stable|\s+volatile)", head)
        sp = None
        if spm:
            raw = spm.group(1).strip().rstrip(";")
            sp = 'search_path=""' if raw in ("''", '""') else "search_path=" + ", ".join(x.strip().strip("'\"") for x in raw.split(","))
        FN[(name, nargs)] = dict(v=v, f=f, name=name, nargs=nargs, md5=hashlib.md5(b.encode()).hexdigest(),
                                 secdef="security definer" in head, sp=sp, priv=FN.get((name, nargs), {}).get("priv", {}))
    sc = strip_comments(s)
    for m in re.finditer(r"\b(grant|revoke)\s+(?:execute|all)(?:\s+privileges)?\s+on\s+function\s+(?:public\.)?(\w+)\s*\(([^)]*)\)\s+(?:to|from)\s+([^;]+);", sc, re.I):
        op, name, args, roles = m.group(1).lower(), m.group(2), m.group(3), m.group(4)
        nargs = len([a for a in args.split(",") if a.strip()])
        if (name, nargs) not in FN: continue
        for r in [x.strip().lower() for x in roles.split(",")]:
            if r in ROLES: FN[(name, nargs)]["priv"][r] = (op == "grant")
by_v = {}
for x in FN.values(): by_v.setdefault((x["v"], x["f"][:-4]), []).append(x)
TB = {}
for path in sorted(files, key=os.path.basename):
    f = os.path.basename(path); sc = strip_comments(open(path).read())
    tl = TB.setdefault(f[:-4], dict(tables=[], rls=[], pol=[], trg=[], tgrant={}, frevoke=[], klassen=[]))
    for privs, tb, roles in re.findall(r"\bgrant\s+([a-z, ]+?)\s+on\s+(?:table\s+)?(?:public\.)?(\w+)\s+to\s+([^;]+);", sc, re.I):
        if "authenticated" in roles.lower():
            p = [x.strip().upper() for x in privs.split(",")]
            tl["tgrant"][tb] = 4 if p == ["ALL"] else len([x for x in p if x in ("SELECT", "INSERT", "UPDATE", "DELETE")])
    created = {(n.lower()) for n in re.findall(r"create\s+(?:or\s+replace\s+)?function\s+(?:public\.)?(\w+)", sc, re.I)}
    for name, args, roles in re.findall(r"\brevoke\s+(?:execute|all)(?:\s+privileges)?\s+on\s+function\s+(?:public\.)?(\w+)\s*\(([^)]*)\)\s+from\s+([^;]+);", sc, re.I):
        if name.lower() not in created and "anon" in roles.lower():
            tl["frevoke"].append((name, len([a for a in args.split(",") if a.strip()])))
    for blk in re.findall(r"insert\s+into\s+public\.tabellen_klassen\s*\([^)]*\)\s*values(.*?)(?:on\s+conflict|;)", sc, re.I | re.S):
        tl["klassen"] += re.findall(r"\(\s*'(\w+)'\s*,\s*'(\w+)'", blk)
    tl["tables"] += re.findall(r"create\s+table\s+(?:if\s+not\s+exists\s+)?(?:public\.)?(\w+)", sc, re.I)
    tl["rls"] += re.findall(r"alter\s+table\s+(?:only\s+)?(?:public\.)?(\w+)\s+enable\s+row\s+level\s+security", sc, re.I)
    tl["pol"] += [(a.strip('"'), b) for a, b in re.findall(r"create\s+policy\s+(\"[^\"]+\"|\w+)\s+on\s+(?:public\.)?(\w+)", sc, re.I)]
    tl["trg"] += re.findall(r"create\s+(?:or\s+replace\s+)?(?:constraint\s+)?trigger\s+(\w+).*?\bon\s+(?:public\.)?(\w+).*?execute\s+(?:function|procedure)\s+(?:public\.)?(\w+)", sc, re.I | re.S)
def fcheck(x):
    sp = "p.proconfig is null" if x["sp"] is None else f"'{x['sp']}' = any(p.proconfig)"
    return (f"(select count(*) from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public' and p.proname = '{x['name']}' "
            f"and p.pronargs = {x['nargs']} and md5(p.prosrc) = '{x['md5']}' and p.prosecdef = {str(x['secdef']).lower()} and {sp})")
def pcheck(x):
    # écarts de droits EXECUTE : rôles nommés dans le fichier, plus anon/public attendus fermés s'ils ne sont pas nommés
    exp = dict(anon=False, public=False); exp.update(x["priv"])
    conds = " + ".join(f"(has_function_privilege('{r}', p.oid, 'EXECUTE') <> {str(e).lower()})::int" for r, e in sorted(exp.items()))
    return (f"coalesce((select sum({conds}) from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public' "
            f"and p.proname = '{x['name']}' and p.pronargs = {x['nargs']}), 0)")
for nom in sorted(TB):
    v = nom[:14]; fs = by_v.get((v, nom), []); t = TB[nom]; cols = []
    if fs:
        cols.append(f"{len(fs)} as fonctions_attendues")
        cols.append("(" + " + ".join(fcheck(x) for x in fs) + ") as fonctions_conformes_corps_secdef_config")
        cols.append("(" + " + ".join(pcheck(x) for x in fs) + ") as ecarts_execute_par_role")
    for tb in sorted(set(t["tables"])):
        cols += table_cols(tb, tb)
        cols.append(f"{int(tb in t['rls'])} as {tb}_rls_attendu")
        cols.append(f"{t['tgrant'].get(tb, 0)} as {tb}_authenticated_droits_attendus")
    for pn, pt in t["pol"]:
        cols.append(f"(select count(*) from pg_policies where schemaname = 'public' and tablename = '{pt}' and policyname = '{pn}') as policy_{re.sub(r'[^a-z0-9_]', '_', pn.lower())[:40]}")
    for tg, tt, tf in t["trg"]:
        cols.append(f"(select count(*) from pg_trigger g join pg_class c on c.oid = g.tgrelid join pg_proc p on p.oid = g.tgfoid where not g.tgisinternal and g.tgname = '{tg}' and c.relname = '{tt}' and p.proname = '{tf}' and g.tgenabled <> 'D') as trigger_{tg}")
    if t["frevoke"]:
        cond = " or ".join(f"(p.proname = '{n}' and p.pronargs = {a})" for n, a in t["frevoke"])
        cols.append(f"{len(t['frevoke'])} as fonctions_existantes_fermees_a_anon_attendues")
        cols.append(f"(select count(*) from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public' and ({cond})) as fonctions_existantes_presentes")
        cols.append(f"(select count(*) from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public' and ({cond}) and (has_function_privilege('anon', p.oid, 'EXECUTE') or has_function_privilege('public', p.oid, 'EXECUTE'))) as fonctions_existantes_anon_ou_public_execute")
    for tb, kl in t["klassen"]:
        cols.append(f"(select count(*) from public.tabellen_klassen where tabelle = '{tb}' and klasse = '{kl}') as classe_{tb}")
    if cols: Q[f"f_{nom}"] = "select " + ",\n  ".join(cols)
json.dump(Q, open(OUT, "w"), ensure_ascii=False, indent=2)
print(len(Q), "clés ;", len(FN), "fonctions lues dans", len(files), "fichiers")
for x in FN.values(): print(" ", x["v"], x["name"], x["nargs"], "DEF" if x["secdef"] else "inv", x["sp"], x["priv"])
