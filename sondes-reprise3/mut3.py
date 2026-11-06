import subprocess, sys, os
W = sys.argv[1]
M = "supabase/migrations/20261106150400_dispoteam_dispomsgs_garde.sql"
GA = "src/__tests__/dispoteam-dispomsgs-garde-pglite.test.js"
D9 = "src/__tests__/umzug/d9-pglite.test.js"
BC = "src/lib/__tests__/baustelleCascade.test.js"
V1 = "src/__tests__/bugs947/l15/josan-v2-001-app-state-rechte-serverseitig.test.js"
P4 = "src/modules/dispoteam/__tests__/dispoteam-p4-korrektur.test.jsx"
MUT = [
 ("N1 master_weg admet compte test", M, "and coalesce(btrim(p.email), '') <> '' and not public.ist_testkonto(p.email));\n$$;\nrevoke execute on function public._dispo_dispomsgs_master_weg()", "and coalesce(btrim(p.email), '') <> '');\n$$;\nrevoke execute on function public._dispo_dispomsgs_master_weg()", [GA]),
 ("N2 master_weg tout Dispo", M, "and (p.drole = 'master' or 'master' = any (coalesce(p.droles, '{}')))", "", [GA]),
 ("N3 master_weg désactivé", M, "where p.id = auth.uid() and p.role = 'disposition' and coalesce(p.aktiv, false)\n       and (p.drole", "where p.id = auth.uid() and p.role = 'disposition'\n       and (p.drole", [GA]),
 ("N4 master_weg droles ignoré", M, " or 'master' = any (coalesce(p.droles, '{}'))", "", [GA, D9]),
 ("N5 voie master supprimée", M, "if v_rolle = 'authenticated' and public._dispo_dispomsgs_master_weg() then", "if false then", [GA, D9]),
 ("N6 m-d fromName brut", M, "when strpos(ich.o_name, '@') > 0 then", "when false then", [GA]),
 ("N7 m-c audio gardé", M, "m := (m - 'audio' - 'zitat'", "m := (m - 'zitat'", [GA]),
 ("N8 m-c art audio gardé", M, "|| case when m ->> 'art' = 'audio' then '{\"art\": \"nachricht\"}'::jsonb else '{}'::jsonb end", "", [GA]),
 ("N9 MJ-D paire non semée", M, "  ('state:dispomsgs', 'nachrichten')\non conflict", "  ('state:dispomsgs', 'dispoteam')\non conflict", [V1]),
 ("N10 cascade écrit dispomsgs pour tous", "src/lib/baustelleCascade.js", "...(!drole || drole === \"master\" ? [\"state:dispomsgs\"] : [])", "\"state:dispomsgs\"", [BC]),
 ("N11 cascade jamais dispomsgs", "src/lib/baustelleCascade.js", "...(!drole || drole === \"master\" ? [\"state:dispomsgs\"] : [])", "...[]", [BC]),
 ("N12 A9 cloche relance", "src/modules/dispoteam/nachrichtenRepository.js", "catch (e) { console.warn(\"[dispoteam] Glocke an\", konto, e); }", "catch (e) { throw e; }", ["src/modules/dispoteam/__tests__", "src/modules/notifications/__tests__"]),
 ("N13 m-c client audio gardé", "src/modules/dispoteam/nachrichtenRepository.js", "audio: null, zitat: null,", "zitat: null,", ["src/modules/dispoteam/__tests__"]),
]
os.chdir(W)
only = sys.argv[2:]
for name, f, old, new, tests in MUT:
    if only and name.split()[0] not in only: continue
    src = open(f, encoding="utf8").read(); n = src.count(old)
    if n != 1: print(f"{name} | INAPPLICABLE ({n}×)", flush=True); continue
    open(f, "w", encoding="utf8").write(src.replace(old, new))
    try:
        r = subprocess.run(["npx", "vitest", "run", *tests], capture_output=True, text=True, timeout=1500)
        t = [l.strip() for l in (r.stdout + r.stderr).splitlines() if l.strip().startswith("Tests ")]
        print(f"{name} | {'TUÉ' if r.returncode != 0 else 'SURVIT'} | {t[-1] if t else '?'}", flush=True)
    finally:
        open(f, "w", encoding="utf8").write(src)
