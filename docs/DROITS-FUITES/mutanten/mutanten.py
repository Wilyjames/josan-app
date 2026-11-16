import subprocess, shutil, sys, re
M='supabase/migrations/20261106120500_droits_fuites_b2_verwaltung_medizin.sql'
U='src/modules/verwaltung/medizinUrteil.js'
LG='src/modules/verwaltung/logic.js'
MUT={
 'M2-zurueckziehen': (M, "     and not (public.glocke_ist_stueck(n.typ, n.quelle_id) and public.glocke_med_verdeckt(n.quelle_id, n.an));", "     ;"),
 'M2-client': (LG, "if ((!d && !unbekanntBleibt) ||", "if ((!d) ||"),
 'M3a-schluessel': (M, "  select coalesce(public.app_state_fn_code(p, p_ktx), nullif(public.app_state_fn_gross(p), ''))", "  select nullif(public.app_state_fn_gross(p), '')"),
 'M3b-fenster': (M, "    if not (v_fenster @> v_tag) then", "    if false then"),
 'M3c-rollen': (M, "     and (public.authorize('plan.anlegen') or", "     and (public.authorize('mitarbeiter.select') or public.authorize('plan.anlegen') or"),
 'M4-frei': (M, "              where (e ->> 'typId') = any (public.app_state_verwaltung_frei_typen(p_aus))) then", "              where false) then"),
 'M5-kategorie': (M, "    select 1 from vorher v join nachher n on n.id = v.id where n.k is distinct from v.k) then", "    select 1 from vorher v join nachher n on n.id = v.id where false) then"),
 'M6a-meldungen': (M, "       and not (public.glocke_ist_stueck(n.typ, n.quelle_id) and public.glocke_med_verdeckt(n.quelle_id, n.an))\n", ""),
 'M6b-seite': (M, "  v_neu  text := E'where l.quelle_key = ''verlauf'' and not public.verlauf_med_verdeckt(l.aktion, l.ref_text, l.payload)\\n';", "  v_neu  text := E'where l.quelle_key = ''verlauf''\\n';"),
 'M6b-direkt': (M, "                || '((select public.authorize(''verlauf.select'')) and not public.verlauf_med_verdeckt(aktion, ref_text, payload, tabelle))', r.relname);", "                || '((select public.authorize(''verlauf.select'')))', r.relname);"),
 'M7-vorab': (U, "  fn();\n  await medizinAbwarten();\n  return fn();", "  return fn();"),
 'M8-deleted': (M, "                 and not public.app_state_js_wahr(x.e -> 'deletedAt') and x.e ->> 'mitarbeiterId' is not null", "                 and x.e ->> 'mitarbeiterId' is not null"),
}
nur = sys.argv[1:] or list(MUT)
for name in nur:
    f, a, b = MUT[name]
    src=open(f).read(); assert src.count(a)==1, (name, src.count(a))
    shutil.copy(f, f+'.bak'); open(f,'w').write(src.replace(a,b))
    try:
        r=subprocess.run("TZ=Europe/Berlin npx vitest run src/__tests__/droits-fuites/b2-verwaltung-medizin-pglite.test.js 2>&1", shell=True, capture_output=True, text=True, timeout=900)
        out=r.stdout
        m=re.search(r"Tests\s+(.*)", out)
        failed=[l.strip()[:110] for l in out.splitlines() if l.strip().startswith('×')]
        print(name, '→', m.group(1) if m else 'pas de ligne Tests', '|', ' ;; '.join(failed[:3]), flush=True)
    finally:
        shutil.move(f+'.bak', f)
