import subprocess, shutil, sys, re
B1='supabase/migrations/20261106120000_droits_fuites_b1_ma_eigene_zeilen.sql'
B2='supabase/migrations/20261106120500_droits_fuites_b2_verwaltung_medizin.sql'
TK='supabase/migrations/20261106120400_droits_fuites_team_kontakte.sql'
T1='src/__tests__/droits-fuites/b1-tour2-pglite.test.js'
T3='src/__tests__/droits-fuites/ajouts-3-6-pglite.test.js'
MUT={
 'MH-homonyme': (B1, "         case when nullif(btrim(coalesce(z.maid, '')), '') is not null\n              then p_id is not null and btrim(z.maid) = p_id\n              -- sans maId : l'expression d'avant, à l'identique (même null à trois valeurs que 20261031144500)\n              else (p_id is not null and z.maid = p_id) or (p_name is not null and public.app_state_ma_namensschluessel(z.name) = p_name) end",
                 "         ((p_id is not null and z.maid = p_id) or (p_name is not null and public.app_state_ma_namensschluessel(z.name) = p_name))", T1),
 'MH2-homonyme-kurz': (B1, "                  case when nullif(btrim(coalesce(c.maid, '')), '') is not null\n                       then p_id is not null and btrim(c.maid) = p_id\n                       else (p_id is not null and c.maid = p_id)", "                  case when false then false\n                       else (p_id is not null and c.maid = p_id)", T1),
 'MP-prefiltre-faux': (B1, "                                  then jsonb_build_object('p', b.blk -> 'p') else '{}'::jsonb end order by b.nr), '[]'::jsonb)",
                 "                                  then '{}'::jsonb else jsonb_build_object('p', b.blk -> 'p') end order by b.nr), '[]'::jsonb)", T1),
 'MH3-schichten-sicht': (B1, "  v_neu text := 'case when z.maid is not null then p_id is not null and z.maid = p_id'\n             || ' else (p_id is not null and z.maid = p_id) or (p_name is not null and n.nk = p_name) end as eigen  /* DROITS-FUITES B1 tour 2 ① */';",
                 "  v_neu text := v_alt;", T1),
 'M2-tous-les-jours': (B1, "         s as (select sk.tag, jsonb_object_agg(sk.bi || '_' || sk.d, true) j from sk group by sk.tag),",
                 "         s as (select sk.tag, jsonb_object_agg(sk.bi || '_' || g.d, true) j from sk, generate_series(0, 6) g(d) group by sk.tag),", T1),
 'M3-toutes-schichten': (B1, "                                        where left(s.k, length(p.pf)) = p.pf))", "                                        where true))", T1),
 'M4-branche-maid': (B1, "     where (p_id is not null and nullif(btrim(x.v ->> 'maId'), '') = p_id)                         -- à sa maId\n        or ",
                 "     where ", T1),
 'M5-maid-autre': (B1, "        or (v_eigen ? x.k and coalesce(nullif(btrim(x.v ->> 'maId'), ''), p_id, '') = coalesce(p_id, ''))",
                 "        or (v_eigen ? x.k)", T1),
 'M7-nur-teil': (B2, "  select (public.app_state_grundschluessel(p_key) in ('state:ist', 'state:conf', 'state:conf2', 'state:verf',",
                 "  select false and (public.app_state_grundschluessel(p_key) in ('state:ist', 'state:conf', 'state:conf2', 'state:verf',", T1),
 'MF-fail-closed': (B1, "    raise warning 'DROITS-FUITES B1 : state:ist de type % — part MA vide', jsonb_typeof(p_wert);\n    return '{}'::jsonb;",
                 "    return p_wert;", T1),
 'M8-aktiv': (B2, "  select role into v_rolle from public.profiles where id = v_uid and aktiv;", "  select role into v_rolle from public.profiles where id = v_uid;", T3),
 'MG-critere': (B2, "     and (not public.app_state_ma_sitzung() or n.absender_id = v_uid or n.empfaenger_id = v_uid)",
                 "     and (v_rolle <> 'mitarbeiter' or n.absender_id = v_uid or n.empfaenger_id = v_uid)", T3),
 'M11-fenetre': (TK, "(date_trunc('week', h.d) + interval '13 days')::date as bis", "(date_trunc('week', h.d) + interval '27 days')::date as bis", T3),
 'M12-kasten': (TK, " and date_trunc('week', s1.datum) = date_trunc('week', s2.datum)", "", T3),
 'MT-storniert': (TK, " and s2.status is distinct from 'storniert'", "", T3),
 'MT-storniert-s1': (TK, " and s1.status is distinct from 'storniert'", "", T3),
 'MT-abgelehnt': (TK, " and z2.status is distinct from 'abgelehnt'", "", T3),
}
for name in (sys.argv[1:] or list(MUT)):
    f, a, b, t = MUT[name]
    src=open(f).read(); assert src.count(a)==1, (name, src.count(a))
    shutil.copy(f, f+'.bak'); open(f,'w').write(src.replace(a,b))
    try:
        r=subprocess.run(f"TZ=Europe/Berlin npx vitest run {t} -t '{'' if t==T3 else ''}' 2>&1", shell=True, capture_output=True, text=True, timeout=900)
        out=r.stdout; m=re.search(r"Tests\s+(.*)", out)
        failed=[l.strip()[:100] for l in out.splitlines() if l.strip().startswith('×')]
        print(name, '→', m.group(1) if m else 'pas de ligne Tests', '|', ' ;; '.join(failed[:3]), flush=True)
    finally:
        shutil.move(f+'.bak', f)
