import subprocess, shutil, sys, re
B1='supabase/migrations/20261106120000_droits_fuites_b1_ma_eigene_zeilen.sql'
B2='supabase/migrations/20261106120500_droits_fuites_b2_verwaltung_medizin.sql'
T3='src/__tests__/droits-fuites/b3-tour3-pglite.test.js'
TB2='src/__tests__/droits-fuites/b2-verwaltung-medizin-pglite.test.js'
MUT={
 'audit-B1': (B2, "  select case when p_tabelle = 'ma_dokumente' then public.audit_med_verdeckt(p_payload)", "  select case when false then public.audit_med_verdeckt(p_payload)", T3),
 'ref-objet-B2': (B2, "    begin r := p_ref::jsonb; exception when others then r := null; end;", "    begin r := '{}'::jsonb; exception when others then r := null; end;", T3),
 'kategorie-B2': (B2, "  if coalesce(p_medizinisch, false) or v_kat = 'medizinisch' then return true; end if;", "  if coalesce(p_medizinisch, false) then return true; end if;", T3),
 'MU12-typId': (B2, "  if v_typ is not null and position(',' || v_typ || ',' in split_part(m, '|', 3)) > 0 then return true; end if;\n", "", T3),
 'M1-fail-open': (B2, "  return true;                                                                      -- inconnue : masquée", "  return false;", T3),
 'B3-seul-ablauf': (B2, "  select coalesce(p_typ, '') in ('dokument_ablauf', 'dokument_geloescht', 'dokument_unklar', 'dokument_ungueltig', 'dokument_angefordert', 'dokument_wiederhergestellt')\n      or coalesce(p_quelle_id, '') ~ '^(dok-ablauf-ma|dok-ablauf|dok-pruefung|dokument-geloescht|dokument-angefordert):' or coalesce(p_quelle_id, '') like 'dokument-zurueck-%'   -- T3 mi-1", "  select coalesce(p_typ, '') = 'dokument_ablauf'", T3),
 'B3-angefordert-typ': (B2, "  v_typ text := (regexp_match(coalesce(p_quelle_id, ''), '^dokument-angefordert:[^:]*:([^:]+)'))[1];", "  v_typ text := null;", T3),
 'M2-client': ("src/modules/notifications/repository.js", "dokument-geloescht):|^dokument-zurueck-/.test(String(neu.id || \"\"))) return neu; const alt", "dokument-geloescht):|^dokument-zurueck-/.test(String(neu.id || \"\"))) {} const alt", T3),
 'porteuse-cloche': (B2, "  return public.med_stueck_verdeckt(v_dok, v_typ, case when p_an like 'ma:%' then substr(p_an, 4) end, null, false);", "  return public.med_stueck_verdeckt(v_dok, v_typ, null, null, false);", T3),
 'M2-notifv2': (B2, "  for each row when (new.key = 'state:notifv2' or new.key like '%:state:notifv2')", "  for each row when (false)", T3),
 'M3-silence': (B2, "      raise exception 'B2 : % — motif « where l.quelle_key = verlauf » introuvable', v_fn using errcode = 'P0001';", "      raise notice 'B2 : % — motif introuvable', v_fn; continue;", T3),
 'a-nom-profil': (B1, "      on m.id = coalesce(p.mitarbeiter_uuid, public.ma_von_source(p.mitarbeiter_id),\n                         case when not public.app_state_ma_sitzung() then public.ma_von_name(p.name) end)\n    cross join", "      on m.id = coalesce(p.mitarbeiter_uuid, public.ma_von_source(p.mitarbeiter_id), public.ma_von_name(p.name))\n    cross join", T3),
 'b-maid-fenetre': (B1, "                                       and ((v_id_ok and strpos((b.blk -> 'p')::text, p_id) > 0)\n                                            or (f.im_fenster and v_name_ok", "                                       and ((f.im_fenster and v_id_ok and strpos((b.blk -> 'p')::text, p_id) > 0)\n                                            or (f.im_fenster and v_name_ok", T3),
 'b-nom-sans-fenetre': (B1, "                            or (c.im_fenster and p_name is not null and public.app_state_ma_namensschluessel(c.name) = p_name) end as eigen", "                            or (p_name is not null and public.app_state_ma_namensschluessel(c.name) = p_name) end as eigen", T3),
 'MU02-J46': (B2, "  select daterange(least(t - 45, (date_trunc('month', t) - interval '1 month')::date), t + 62, '[]')", "  select daterange(least(t - 46, (date_trunc('month', t) - interval '1 month')::date), t + 62, '[]')", T3),
 'MU16-sans-1er': (B2, "  select daterange(least(t - 45, (date_trunc('month', t) - interval '1 month')::date), t + 62, '[]')", "  select daterange(t - 45, t + 62, '[]')", T3),
 'd-regel-client': (B2, "    v_regel := v_regel0;   -- TOUR 3 (mineur d)", "    v_regel := case f ->> 'regel' when 'auch_fehlend' then 'auch_fehlend' when 'nur_abgelaufen' then 'nur_abgelaufen' else v_regel0 end;   --", TB2),
}
for name in (sys.argv[1:] or list(MUT)):
    f, a, b, t = MUT[name]
    src=open(f).read(); assert src.count(a)>=1, (name, src.count(a))
    shutil.copy(f, f+'.bak'); open(f,'w').write(src.replace(a,b))
    try:
        r=subprocess.run(f"TZ=Europe/Berlin npx vitest run {t} 2>&1", shell=True, capture_output=True, text=True, timeout=1500)
        out=r.stdout; m=re.search(r"Tests\s+(.*)", out)
        failed=[l.strip()[:90] for l in out.splitlines() if l.strip().startswith('×')]
        print(name, '→', m.group(1) if m else 'pas de ligne Tests', '|', ' ;; '.join(failed[:2]), flush=True)
    finally:
        shutil.move(f+'.bak', f)
