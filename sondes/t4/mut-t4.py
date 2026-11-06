import subprocess, re, os, sys
W = sys.argv[1]; M = "supabase/migrations/"
A = M + "20261106120510_droits_fuites_ma2_ablauf_einsatzleiter.sql"; B = M + "20261106120500_droits_fuites_b2_verwaltung_medizin.sql"
T = ["src/__tests__/droits-fuites/b4-nach-t3-pglite.test.js", "src/__tests__/droits-fuites/b3-tour3-pglite.test.js"]
MUT = [
 ("N1 texte EL nomme toujours le type", A, "case when r.typ_frei then r.typ_name else 'Ein Nachweis' end", "r.typ_name"),
 ("N2 erinnerungen_select sans masque", A, "  using ((select public.authorize('erinnerungen.select')) and not public.erinnerung_med_verdeckt(ref_tabelle, ref_id));", "  using ((select public.authorize('erinnerungen.select')));"),
 ("N3 garde sans raise", A, "    raise exception 'waechter_uhr : dokumente_ablauf_pruefen", "    return new; raise exception 'waechter_uhr : dokumente_ablauf_pruefen"),
 ("N4 relance d'une pièce purgée visible", A, "  return public.audit_med_verdeckt(coalesce(v, '{}'::jsonb));", "  if v is null then return false; end if;\n  return public.audit_med_verdeckt(v);"),
 ("N5 mi-1 sans dokument-zurueck", B, " or coalesce(p_quelle_id, '') like 'dokument-zurueck-%'", ""),
]
out = open(os.path.join(os.path.dirname(W), "mut-t4.log"), "w")
for n, f, a, b in MUT:
  p = os.path.join(W, f); s = open(p).read()
  if s.count(a) != 1: out.write(f"{n} | NOT-APPLIED {s.count(a)}\n"); continue
  open(p, "w").write(s.replace(a, b))
  try:
    r = subprocess.run(["npx", "vitest", "run", *T], cwd=W, capture_output=True, text=True, timeout=1500)
    l = [x for x in (r.stdout + r.stderr).splitlines() if re.match(r"^\s+Tests ", x)]
    out.write(f"{n} | {l[-1].strip() if l else 'NO-RESULT'}\n"); out.flush()
  finally: open(p, "w").write(s)
out.write("FIN\n")
