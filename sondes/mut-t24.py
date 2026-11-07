# Mutants relecteur (schreibmatrix-dispomsgs t24). Usage : python3 mut-t24.py <wt>
import subprocess,sys,pathlib
W=pathlib.Path(sys.argv[1]); M=W/"supabase/migrations"
T=W/"src/__tests__/srv-app-state-declencheurs/schreibmatrix-dispomsgs-pglite.test.js"
F150=M/"20261106150400_dispoteam_dispomsgs_garde.sql"; F100=M/"20261107100100_srv_schreibmatrix_dispomsgs_nachrichten.sql"
SEMIS="insert into public.app_state_schreibmatrix (grundschluessel, bereich) values\n  ('state:dispomsgs', 'nachrichten')\non conflict (grundschluessel, bereich) do nothing;"
MUT={
 "R1 150400 sans ④bis (paire) : ⑤ doit tomber": (F150,[(SEMIS,"select 1;")]),
 "R2 150400 ④bis standard sans qm : ⑤ doit tomber": (F150,[("'fahrgemeinschaft', 'material', 'qm']) d\n    on conflict do nothing;\n  end if;\nend\n$do$;\n\n-- ⑤","'fahrgemeinschaft', 'material']) d\n    on conflict do nothing;\n  end if;\nend\n$do$;\n\n-- ⑤")]),
 "R3 100100 ajoute une paire en trop (chat)": (F100,[("('state:dispomsgs', 'nachrichten')\non","('state:dispomsgs', 'nachrichten'), ('state:dispomsgs', 'chat')\non")]),
 "R4 banc : monde sans semis neutralisé (leer=false)": (T,[("async function mit(sql, { leer = true } = {})","async function mit(sql, { leer = false } = {})")]),
 "R5 banc : semis retiré sans le standard": (T,[("\n  delete from public.app_state_bereich_standard where bereich = 'nachrichten'\n    and not exists (select 1 from public.app_state_schreibmatrix m where m.bereich = 'nachrichten');`;","`;")]),
}
for k,(f,subs) in MUT.items():
    o=f.read_text(); s=o
    for a,b in subs:
        assert s.count(a)==1,(k,s.count(a)); s=s.replace(a,b)
    f.write_text(s)
    r=subprocess.run(["npx","vitest","run",str(T.relative_to(W))],cwd=W,capture_output=True,text=True)
    f.write_text(o)
    out=(r.stdout+r.stderr)
    l=[x for x in out.splitlines() if "Tests " in x]; x=[x.strip()[:70] for x in out.splitlines() if "×" in x]
    print(k,"→","TUÉ" if r.returncode else "SURVIVANT",l[-1].strip() if l else "?",x[:2],flush=True)
