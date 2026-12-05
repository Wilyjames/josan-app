-- =============================================================================
-- 20261204201970_netz_geld_stufe_setzen.sql — M10-A16, INTÉGRATION 6, DÉCISION M10 28 (lot T0, clé netz:geld_stufe1_1204).
-- BROUILLON — POSÉ PAR M3 SEULEMENT (après son GO). Plage de l'intégrateur 201900–201990 (minute 19 : %15 = 4, permise).
-- netz_motor_stufe_setzen REFUSE (22023) dès la saisie un niveau > 1 pour un élément jugé « geld » (netz_motor_schutz_element),
-- sous netz:geld_stufe1_1204 AN seulement (netz_geld_stufe1_tx(), lue seulement quand le geste demande > 1 pour l'argent).
-- AUS : la ligne est sautée — le setter d'hier à l'octet (l'argent accepté puis plafonné au passage par 20261204200000).
-- « kunde » n'est pas touché ici (décision 25 : kunde libéré par T0-bis, qui vient avec T14).
-- Corps : 20261202000520 (dernier corps en vigueur) À L'OCTET + UNE ligne « -- lot T0 (décision M10 28) ». Mêmes signature et
-- droits. Aucune table, 0 DELETE. Ordre : après 20261204200000 (netz_geld_stufe1_tx).
-- Inverse : supabase/rollback/20261204201970_netz_geld_stufe_setzen_inverse.sql (55000 sous la clé ; corps d'avant à l'octet).
-- Banc : src/lib/zwilling/__tests__/a16-geld-stufe-setzen-1204-pglite.test.js
-- =============================================================================

-- netz_motor_stufe_setzen : corps EN VIGUEUR (20261202000520) À L'OCTET + UNE ligne « -- lot T0 (décision M10 28) »
create or replace function public.netz_motor_stufe_setzen(p_art text, p_element text, p_aktion text, p_stufe int, p_grund text)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_wer uuid := public.netz_motor_leitung();
  v_schutz text;
  s public.netz_motor_stufen;
begin
  if (case when public.netz_steuerung_an() then not public.netz_steuerung_freigabe_nehmen('stufe') else false end) then raise exception 'Nur über die Steuerung des Netzes (Simulation, Grund): netz_steuerung_anwenden / netz_steuerung_zurueck' using errcode = '55000'; end if;   -- M9 (01.12) netz-steuerung-4 (6) : un jeton à usage unique écrit par la Steuerung dans la même transaction, consommé ici (hier : current_setting('josan.netz_steuerung'), réglable par l'appelant en SQL brut)
  if p_art is null or p_art not in ('ablauf', 'schritt', 'signal')
     or coalesce(p_element, '') !~ '^[A-Za-z0-9_:#./-]{2,160}$'
     or coalesce(p_aktion, 'alle') not in ('alle', 'starten', 'schliessen', 'weitergeben', 'erinnern')
     or p_stufe is null or p_stufe not between 0 and 3
     or length(coalesce(p_grund, '')) > 300 then
    raise exception 'Stufe ungültig (art, element, aktion, stufe 0–3)' using errcode = '22023';
  end if;
  v_schutz := public.netz_motor_schutz_element(p_art, p_element);
  if v_schutz is not null and p_stufe > (case when v_schutz = 'paie' then (case when public.netz_echt_alles_tx() then 1 else 0 end) when v_schutz = 'neu' then 1 when public.netz_echt_alles_tx() then 3 else 1 end) then   -- relecture M3 n° 6 (A) : « neu » ≤ 1 (AUS : déjà 1)   -- M9 (02.12) netz-echt-alles : sous la décision, paie au-dessus de 1 refusée, les autres garde-fous libres (hier : paie > 0, garde-fou > 1)   -- M9 (01.12) R4 : paie au-dessus de 0 refusée (hier : > 1)
    raise exception 'Schutz (%): dieses Element bleibt höchstens auf Stufe %', v_schutz, case when v_schutz = 'paie' and not public.netz_echt_alles_tx() then '0 (Aus)' else '1 (Vorschlagen)' end using errcode = '22023';   -- M9 (01.12) R4 (hier : toujours « Stufe 1 »)
  end if;
  if v_schutz = 'geld' and p_stufe > 1 then if public.netz_geld_stufe1_tx() then raise exception 'Schutz (geld): dieses Element bleibt höchstens auf Stufe 1 (Vorschlagen)' using errcode = '22023'; end if; end if;   -- lot T0 (décision M10 28) : l'argent refusé au-dessus de 1 DÈS LA SAISIE sous netz:geld_stufe1_1204 AN (hier : accepté, plafonné au passage)
  insert into public.netz_motor_stufen (art, element, aktion, stufe, geaendert_am, geaendert_von, grund)
  values (p_art, p_element, coalesce(p_aktion, 'alle'), p_stufe, now(), v_wer, nullif(btrim(coalesce(p_grund, '')), ''))
  on conflict (art, element, aktion) do update
    set stufe = excluded.stufe, geaendert_am = excluded.geaendert_am, geaendert_von = excluded.geaendert_von, grund = excluded.grund
  returning * into s;
  return jsonb_build_object('art', s.art, 'element', s.element, 'aktion', s.aktion, 'stufe', s.stufe, 'schutz', s.schutz);
end;
$$;
