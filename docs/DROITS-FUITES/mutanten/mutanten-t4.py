# DROITS-FUITES après T3 (06.11.2026) : mutants de Ma-2, mi-1, mi-2, garde waechter, MV16 (relecture T3).
# Depuis la racine du dépôt : python3 <ce fichier> [nom…]. Chaque mutant remplace un texte EXACT, lance le banc, restaure.
import subprocess, shutil, sys, re
MA2='supabase/migrations/20261106120510_droits_fuites_ma2_ablauf_einsatzleiter.sql'
B2='supabase/migrations/20261106120500_droits_fuites_b2_verwaltung_medizin.sql'
ME='supabase/migrations/20261106120300_droits_fuites_ma_dokumente_meta.sql'
T4='src/__tests__/droits-fuites/b4-nach-t3-pglite.test.js src/__tests__/droits-fuites/b5-t4-pglite.test.js'
# MV14 (relecture T3 : « (f.im_fenster and v_name_ok » → « (v_name_ok », 120000 app_state_ma_wochen_kurz) : ÉQUIVALENT
#   en sortie. Ce test ne choisit que les Blocks DÉCOUPÉS (coût). Hors fenêtre, un Block gardé par le seul nom n'a
#   aucune cellule « eigen » : eigen = maId de la cellule, sinon (maid = p_id) ou (c.im_fenster et nom) — c.im_fenster
#   est faux (MV13, tué, garde ce niveau). Sans cellule eigen : ni e, ni sk (Sakra), donc ni tm. Un Block qui porte
#   sa maId est gardé par la première branche de toute façon. Seul le coût change (plus de Blocks découpés).
MUT={
 'Ma2-texte': (MA2, "'Ein Nachweis läuft in ' || w", "r.typ_name || ' läuft in ' || w"),
# T4 (Ma-6) : le texte EL est unique, typ_frei a disparu de 120510 ① (Ma2-frei-toujours et Ma2-sans-categorie n'ont plus d'objet).
# T4 (Ma-4) : audit_med_verdeckt juge par le KV (champ 6 de med_maske), sinon par daten, jamais par l'enum.
 'Ma4-enum': (B2, """where t.id::text = ty and nullif(btrim(coalesce(t.source_key, '')), '') is not null and (position(',' || t.source_key || ',' in split_part(m, '|', 6)) > 0
                                       or (position(',' || t.source_key || ',' in split_part(m, '|', 3)) = 0 and nullif(btrim(coalesce(t.daten ->> 'kategorie', '')), '') is not null and t.daten ->> 'kategorie' <> 'medizinisch'))));""", """where t.id::text = ty and nullif(btrim(coalesce(t.kategorie::text, '')), '') is not null
                                       and t.kategorie::text <> 'medizinisch'));"""),
 'Ma4-sans-kv': (B2, "and (position(',' || t.source_key || ',' in split_part(m, '|', 6)) > 0\n", "and (false\n"),
 'Ma4-daten-sans-categorie': (B2, " and nullif(btrim(coalesce(t.daten ->> 'kategorie', '')), '') is not null and t.daten", " and t.daten"),
 'garde-muette': (MA2, "     and position('DROITS-FUITES Ma-2' in", "     and 1 + position('DROITS-FUITES Ma-2' in"),
 'mi2-policy': (MA2, "  using ((select public.authorize('erinnerungen.select')) and not public.erinnerung_med_verdeckt(ref_tabelle, ref_id));", "  using ((select public.authorize('erinnerungen.select')));"),
 'mi2-purge-ouverte': (MA2, "  return public.audit_med_verdeckt(coalesce(v, '{}'::jsonb));", "  return v is not null and public.audit_med_verdeckt(v);"),
# mi2-medical-aveugle (sans le raccourci 'V') : ÉQUIVALENT — audit_med_verdeckt commence par le même
#   « if med_maske() = 'V' then return false » ; le raccourci ne fait qu'éviter la lecture de ma_dokumente.
 'mi2-medical-aveugle': (MA2, "  if public.med_maske() = 'V' then return false; end if;\n  select jsonb_build_object", "  select jsonb_build_object"),
 'mi1-ist-stueck': (B2, ", 'dokument_angefordert', 'dokument_wiederhergestellt')\n      or coalesce(p_quelle_id, '') ~ '^(dok-ablauf-ma|dok-ablauf|dok-pruefung|dokument-geloescht|dokument-angefordert):' or coalesce(p_quelle_id, '') like 'dokument-zurueck-%'   -- T3 mi-1", ", 'dokument_angefordert')\n      or coalesce(p_quelle_id, '') ~ '^(dok-ablauf-ma|dok-ablauf|dok-pruefung|dokument-geloescht|dokument-angefordert):'"),
 'mi1-extraction': (B2, ", (regexp_match(coalesce(p_quelle_id, ''), '^dokument-zurueck-(.+)$'))[1]);", ", null);"),
 'MV16': (ME, "or d.mitarbeiter_id = public.eigene_mitarbeiter_id()", ""),
}
nur = sys.argv[1:] or list(MUT)
for name in nur:
    f, a, b = MUT[name]
    src=open(f).read(); assert src.count(a)==1, (name, src.count(a))
    shutil.copy(f, f+'.bak'); open(f,'w').write(src.replace(a,b))
    try:
        r=subprocess.run(f"TZ=Europe/Berlin npx vitest run {T4} 2>&1", shell=True, capture_output=True, text=True, timeout=1500)
        out=r.stdout; m=re.search(r"Tests\s+(.*)", out)
        failed=[l.strip()[:100] for l in out.splitlines() if l.strip().startswith('×')]
        print(name, '→', 'TUÉ' if r.returncode else 'SURVIT', '|', m.group(1) if m else '?', '|', ' ;; '.join(failed[:2]), flush=True)
    finally:
        shutil.move(f+'.bak', f)
