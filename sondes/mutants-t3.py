#!/usr/bin/env python3
# Mutants propres du relecteur T3 : remplacement littéral (une occurrence exigée), banc ciblé, fichier remis après chaque essai.
import subprocess, sys, re, os
W = sys.argv[1]; OUT = sys.argv[2]
M = "supabase/migrations/"
B2 = M + "20261106120500_droits_fuites_b2_verwaltung_medizin.sql"
B1 = M + "20261106120000_droits_fuites_b1_ma_eigene_zeilen.sql"
ME = M + "20261106120300_droits_fuites_ma_dokumente_meta.sql"
T = "src/__tests__/droits-fuites/"
TB = [T + "b3-tour3-pglite.test.js", T + "b2-verwaltung-medizin-pglite.test.js"]
TB1 = [T + "b3-tour3-pglite.test.js", T + "b1-tour2-pglite.test.js", T + "b1-ma-eigene-zeilen-pglite.test.js"]
MUT = [
 ("MV01 med_stueck fail-open (inconnue → visible)", B2, "  return true;                                                                      -- inconnue : masquée", "  return false;", TB),
 ("MV02 glocke_ist_stueck sans dokument_unklar/dok-pruefung", B2, "'dokument_ablauf', 'dokument_geloescht', 'dokument_unklar'", "'dokument_ablauf', 'dokument_geloescht', 'x_unklar'", TB),
 ("MV03 journal : ref objet ignoré", B2, "coalesce(nullif(r ->> 'dokumentId', ''), ", "coalesce(", TB),
 ("MV04 journal : details.kategorie ignorée (préfiltre)", B2, "or coalesce(p_payload -> 'details' ->> 'kategorie', '') = 'medizinisch'", "", TB),
 ("MV05 audit_med_verdeckt → toujours visible", B2, "if public.med_maske() = 'V' then return false; end if;\n  v_zeilen", "return false;\n  v_zeilen", TB),
 ("MV06 policy event_log sans tabelle (3 args)", B2, "|| '((select public.authorize(''verlauf.select'')) and not public.verlauf_med_verdeckt(aktion, ref_text, payload, tabelle))'", "|| '((select public.authorize(''verlauf.select'')) and not public.verlauf_med_verdeckt(aktion, ref_text, payload))'", TB),
 ("MV07 notifv2 : trigger non posé", B2, "  execute function public.notifv2_ohne_stueck();\n", "  execute function public.notifv2_ohne_stueck();\ndrop trigger trg_13_notifv2_ohne_stueck on public.app_state;\n", TB),
 ("MV19 journal : pruefen → jamais masqué", B2, "  if public.med_maske() = 'V' then return false; end if;\n  if left(btrim(coalesce(p_ref", "  return false;\n  if left(btrim(coalesce(p_ref", TB),
 ("MV20 pièces/types connus non médicaux ignorés (sur-masque)", B2, "  if v_typ is not null and position(',' || v_typ || ',' in split_part(m, '|', 6)) > 0 then return false; end if;\n  if v_dok is not null and position(',' || v_dok || ',' in split_part(m, '|', 5)) > 0 then return false; end if;\n", "", TB),
 ("MV08 régime du client rétabli", B2, "v_regel := v_regel0;", "v_regel := case f ->> 'regel' when 'auch_fehlend' then 'auch_fehlend' when 'nur_abgelaufen' then 'nur_abgelaufen' else v_regel0 end;", TB),
 ("MV09 fenêtre J-46 (MU02)", B2, "least(t - 45,", "least(t - 46,", TB),
 ("MV10 fenêtre sans 1er du mois préc. (MU16)", B2, "least(t - 45, (date_trunc('month', t) - interval '1 month')::date)", "t - 45", TB),
 ("MV11 audit porteuse ALL→ANY", B2, "v_ich::text = all (v_ma)", "v_ich::text = any (v_ma)", TB),
 ("MV12 MA sans maId : repli nom rétabli", B1, "case when not public.app_state_ma_sitzung() then public.ma_von_name(p.name) end", "public.ma_von_name(p.name)", TB1),
 ("MV13 repli nom non borné (cellule)", B1, "c.im_fenster and p_name is not null", "p_name is not null", TB1),
 ("MV14 repli nom non borné (Block)", B1, "(f.im_fenster and v_name_ok", "(v_name_ok", TB1),
 ("MV15 med_detail_erlaubt sans garde MA", ME, "select not public.app_state_ma_sitzung() and coalesce", "select coalesce", TB),
 ("MV16 meta : la porteuse perd ses pièces", ME, "or d.mitarbeiter_id = public.eigene_mitarbeiter_id()", "", TB + [T + "ajouts-3-6-pglite.test.js", T + "matrix-16-pglite.test.js"]),
 ("MV17 med_stueck : porteuse ignorée", B2, "  if v_wer is not null and position(',' || v_wer || ',' in split_part(m, '|', 4)) > 0 then return false; end if;   -- la porteuse", "", TB),
 ("MV18 M-3 greffe verlauf silencieuse", B2, "      raise exception 'B2 : % — motif « where l.quelle_key = verlauf » introuvable', v_fn using errcode = 'P0001';", "      raise notice 'x %', v_fn; continue;", TB),
]
sel = sys.argv[3:] or None
with open(OUT, "a") as o:
  for name, f, a, b, tests in MUT:
    if sel and name.split()[0] not in sel: continue
    p = os.path.join(W, f); s = open(p).read()
    if s.count(a) < 1 or (s.count(a) > 1 and not name.startswith("MV12")): o.write(f"{name} | NOT-APPLIED ({s.count(a)})\n"); o.flush(); continue
    open(p, "w").write(s.replace(a, b))
    try:
      r = subprocess.run(["npx", "vitest", "run", *tests], cwd=W, capture_output=True, text=True, timeout=1500)
      line = [l for l in (r.stdout + r.stderr).splitlines() if re.match(r"^\s+Tests ", l)]
      o.write(f"{name} | {line[-1].strip() if line else 'NO-RESULT'}\n"); o.flush()
    finally:
      open(p, "w").write(s)
  o.write("FIN\n")
