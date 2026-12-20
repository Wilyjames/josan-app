-- =============================================================================
-- INVERSE de 20261204201970_netz_geld_stufe_setzen.sql — JAMAIS JOUÉ D'OFFICE (acte de M3, à la main).
-- REFUSE (55000) tant que read_from["netz:geld_stufe1_1204"] = "an". Rend netz_motor_stufe_setzen au corps de 20261202000520 À L'OCTET.
-- À jouer AVANT l'inverse de 20261204200000. 0 DELETE.
-- =============================================================================
do $inv$
begin
  if coalesce((select c.value ->> 'netz:geld_stufe1_1204' = 'an' from public.app_config c where c.key = 'read_from'), false) then
    raise exception 'Inverse 20261204201970 refusé : netz:geld_stufe1_1204 est an' using errcode = '55000';
  end if;
end
$inv$;

-- netz_motor_stufe_setzen : rendu au corps de 20261202000520 À L'OCTET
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
  insert into public.netz_motor_stufen (art, element, aktion, stufe, geaendert_am, geaendert_von, grund)
  values (p_art, p_element, coalesce(p_aktion, 'alle'), p_stufe, now(), v_wer, nullif(btrim(coalesce(p_grund, '')), ''))
  on conflict (art, element, aktion) do update
    set stufe = excluded.stufe, geaendert_am = excluded.geaendert_am, geaendert_von = excluded.geaendert_von, grund = excluded.grund
  returning * into s;
  return jsonb_build_object('art', s.art, 'element', s.element, 'aktion', s.aktion, 'stufe', s.stufe, 'schutz', s.schutz);
end;
$$;
