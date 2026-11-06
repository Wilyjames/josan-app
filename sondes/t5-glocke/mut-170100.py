import subprocess,sys,pathlib
W=pathlib.Path(sys.argv[1]); F=W/"supabase/migrations/20261107170100_glocke_droits_zurueckziehen_lesers_kopie.sql"
CL="       and not (public.glocke_ist_stueck(n.typ, n.quelle_id) and public.glocke_med_verdeckt(n.quelle_id, n.an))\n"
M={"G1-clause-medicale-retiree":[(CL,"")],
   "G2-branche-sans-droits-fuites-forcee":[("if to_regprocedure('public.glocke_med_verdeckt(text,text)') is not null","if to_regprocedure('public.glocke_med_verdeckt(text,text)') is null")],
   "G3-clause-chat-retiree-branche-1":[(CL+"       -- glocke-droits A6",CL+"       and true -- glocke-droits A6"),("retire que la sienne\n       and (n.quelle_id not like 'chat:%' or n.absender_id = v_uid or n.empfaenger_id = v_uid);","retire que la sienne\n       ;")]}
T=["src/__tests__/droits-fuites/","src/__tests__/glocke-droits/"]
for k,subs in M.items():
    o=F.read_text(); s=o
    for a,b in subs:
        assert s.count(a)==1,(k,a[:60]); s=s.replace(a,b)
    F.write_text(s); r=subprocess.run(["npx","vitest","run",*T],cwd=W,capture_output=True,text=True); F.write_text(o)
    l=[x for x in (r.stdout+r.stderr).splitlines() if "Tests " in x]
    print(k,"TUÉ" if r.returncode else "SURVIVANT",l[-1].strip() if l else "?",flush=True)
