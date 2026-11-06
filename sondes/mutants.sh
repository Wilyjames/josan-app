#!/bin/bash
# runs mutants sequentially in the rv-df2 worktree; restores files after each
W=/tmp/claude-0/-home-user-josan-app/1c5f12a4-4451-59cf-a6c7-6137ae9a0ca6/scratchpad/rv-df2
OUT=/tmp/claude-0/-home-user-josan-app/1c5f12a4-4451-59cf-a6c7-6137ae9a0ca6/scratchpad/mutants.log
cd $W || exit 1
M=supabase/migrations
B2=$M/20261106120500_droits_fuites_b2_verwaltung_medizin.sql
B1=$M/20261106120000_droits_fuites_b1_ma_eigene_zeilen.sql
TK=$M/20261106120400_droits_fuites_team_kontakte.sql
TB2=src/__tests__/droits-fuites/b2-verwaltung-medizin-pglite.test.js
TB1="src/__tests__/droits-fuites/b1-tour2-pglite.test.js src/__tests__/droits-fuites/b1-ma-eigene-zeilen-pglite.test.js"
TAJ=src/__tests__/droits-fuites/ajouts-3-6-pglite.test.js
run() { # name file perl-expr tests...
  local name=$1 f=$2 expr=$3; shift 3
  perl -0pi -e "$expr" "$f"
  if git diff --quiet -- "$f"; then echo "$name NOT-APPLIED" >> $OUT; return; fi
  local r; r=$(npx vitest run "$@" 2>&1 | grep -E "^ +Tests " | tail -1)
  echo "$name | $r" >> $OUT
  git checkout -- "$f"
}
: > $OUT
run MU01_fenster_plus63 $B2 's/t \+ 62/t + 63/' $TB2
run MU02_fenster_moins46 $B2 's/t - 45/t - 46/' $TB2
run MU03_berechtigt_mitarbeiter_select $B2 "s/or public.authorize\('dokumente.medizinisch.select'\)\)/or public.authorize('dokumente.medizinisch.select') or public.authorize('mitarbeiter.select'))/" $TB2
run MU04_deletedAt $B2 "s/and not public.app_state_js_wahr\(x.e -> 'deletedAt'\)//" $TB2
run MU05_zugriffe_gardes $B2 "s/return p_wert - 'medizinischZugriffe';/return p_wert;/" $TB2
run MU06_maske_V $B2 "s/if m = 'V' then return false; end if;/return false;/g" $TB2
run MU07_team_storniert $TK "s/ and s1.status is distinct from 'storniert'//" $TAJ
run MU08_homonyme_zellen $B1 "s/then p_id is not null and btrim\((z|c)\.maid\) = p_id/then (p_id is not null and btrim(\1.maid) = p_id) or (p_name is not null and public.app_state_ma_namensschluessel(\1.name) = p_name)/g" $TB1
run MU09_ist_failopen $B1 "s/(state:ist de type % — part MA vide', jsonb_typeof\(p_wert\);\n\s*)return '\{\}'::jsonb;/\1return p_wert;/" $TB1
run MU10_ungeprueft_planbar $B2 "s/case when b_gue then 'ungeprueft' else 'abgelaufen' end/case when b_gue then null else 'abgelaufen' end/" $TB2
run MU11_sans_categorie_frei $B2 "s/where jsonb_typeof\(t\) = 'object' and nullif\(t ->> 'kategorie', ''\) is not null and t ->> 'kategorie' <> 'medizinisch'/where jsonb_typeof(t) = 'object' and coalesce(t ->> 'kategorie','') <> 'medizinisch'/" $TB2
run MU12_journal_sans_typId $B2 "s/\n\s*or \(coalesce\(p_details ->> 'typId', ''\) <> '' and position\(',' \|\| \(p_details ->> 'typId'\) \|\| ',' in v_typen\) > 0\)//" $TB2
run MU13_garde_kategorie $B2 "s/select 1 from vorher v join nachher n on n.id = v.id where n.k is distinct from v.k\)/select 1 where false)/" $TB2
run MU14_glocke_meldungen_sans_masque $B2 "s/and not \(n.typ = 'dokument_ablauf' and public.glocke_med_verdeckt\(n.quelle_id, n.an\)\)//" $TB2
run MU15_schreibbar_saute $B2 "s/if not coalesce\(public.app_state_schreibbar\(p_key\), false\) then/if false then/" $TB2
run MU16_fenster_sans_mois_prec $B2 "s/least\(t - 45, \(date_trunc\('month', t\) - interval '1 month'\)::date\)/t - 45/" $TB2
echo FIN >> $OUT
