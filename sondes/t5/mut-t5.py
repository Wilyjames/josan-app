# Mutants T5 (relecteur). Usage : python3 mut-t5.py <wt> ; rejoue b3/b4/b5 par mutant.
import subprocess, sys, pathlib
W = pathlib.Path(sys.argv[1]); B2 = W/"supabase/migrations/20261106120500_droits_fuites_b2_verwaltung_medizin.sql"
MA2 = W/"supabase/migrations/20261106120510_droits_fuites_ma2_ablauf_einsatzleiter.sql"
L1 = "nullif(btrim(coalesce(t.source_key, '')), '') is not null and (position(',' || t.source_key || ',' in split_part(m, '|', 6)) > 0"
M = {
 "R1-enum-reintroduit": (B2, [("t.daten ->> 'kategorie', '')), '') is not null and t.daten ->> 'kategorie' <> 'medizinisch'", "t.kategorie::text, '')), '') is not null and t.kategorie::text <> 'medizinisch'")]),
 "R2-sans-source_key-visible": (B2, [("nullif(btrim(coalesce(t.source_key, '')), '') is not null and (position", "(coalesce(t.source_key,'') = '' or position")]),
 "R3-champ-5-au-lieu-de-6": (B2, [(L1, L1.replace("split_part(m, '|', 6)", "split_part(m, '|', 5)"))]),
 "R4-champ-3-ignore": (B2, [("(position(',' || t.source_key || ',' in split_part(m, '|', 3)) = 0 and nullif", "(nullif")]),
 "R5-medizinisch-accepte": (B2, [("is not null and t.daten ->> 'kategorie' <> 'medizinisch'))));", "is not null))));")]),
 "R6-texte-EL-nomme": (MA2, [("'Ein Nachweis läuft in ' || w", "r.typ_name || ' läuft in ' || w")]),
}
T = ["src/__tests__/droits-fuites/zz-rv-t5-r24.test.js", "src/__tests__/droits-fuites/b5-t4-pglite.test.js", "src/__tests__/droits-fuites/b3-tour3-pglite.test.js", "src/__tests__/droits-fuites/b4-nach-t3-pglite.test.js"]
SEL=sys.argv[2:] or list(M)
for k, (f, subs) in [(k,M[k]) for k in SEL]:
    orig = f.read_text(); s = orig
    for a, b in subs:
        assert s.count(a) == 1, (k, a); s = s.replace(a, b)
    f.write_text(s)
    r = subprocess.run(["npx", "vitest", "run", *T], cwd=W, capture_output=True, text=True)
    f.write_text(orig)
    lig = [l for l in (r.stdout + r.stderr).splitlines() if "Tests " in l]
    print(k, "TUÉ" if r.returncode else "SURVIVANT", lig[-1].strip() if lig else "?", flush=True)
