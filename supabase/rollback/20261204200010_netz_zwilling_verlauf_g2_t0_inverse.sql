-- =============================================================================
-- INVERSE de 20261204200010_netz_zwilling_verlauf_g2_t0.sql (M10-A1, 04.12, intégration 4) — JAMAIS JOUÉ D'OFFICE (acte de
-- M3, à la main). REFUSE (55000) tant que read_from["zwilling:eskalation_1204"] = "an" : le corps rendu ici est celui de
-- 20261204200000 (lot T0), qui n'a PAS les lignes « -- lot G2 » — sous la clé G2 AN, le jumeau ne recevrait plus les chaînes
-- d'escalade que le moteur lit.
-- Rend public.netz_zwilling_verlauf(int) tel que 20261204200000 le pose (copie exacte, à l'octet). Mêmes droits. Aucune
-- table, aucune donnée. 0 DELETE.
-- ORDRE DU RETOUR : cet inverse AVANT ceux de 20261204200000 et de 20261204100050. Attention : l'inverse de 20261204200000
-- rend le corps de 20261204100000 (sans les lignes G2) et celui de 20261204100050 le même corps (sans la ligne T0) — si
-- l'un des deux lots reste posé après le retour de l'autre, rejouer SA section netz_zwilling_verlauf (100050 ⑧ ou 200000 ⑥).
-- =============================================================================
do $inv$
begin
  if coalesce((select value->>'zwilling:eskalation_1204' from public.app_config where key='read_from'),'') = 'an' then
    raise exception 'Inverse 20261204200010 refusé : zwilling:eskalation_1204 est an' using errcode = '55000';
  end if;
end
$inv$;

-- netz_zwilling_verlauf, tel que 20261204200000 le pose (copie exacte)
create or replace function public.netz_zwilling_verlauf(p_tage int default 28)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_wer uuid := public.netz_motor_leitung();
  v_roh jsonb;   -- M9 (02.12) netz-perf
  v_salz text;   -- M10 (04.12) lot S-2 (hier : —)
begin
  if not coalesce((select c.value ->> 'netz:zwilling_verlauf_1201' = 'an' from public.app_config c where c.key = 'read_from'), false) then
    raise exception 'Der Verlauf für den Zwilling ist ausgeschaltet' using errcode = '55000';
  end if;
  if p_tage is null or p_tage not between 1 and 56 then
    raise exception 'Zeitraum ungültig (1–56 Tage)' using errcode = '22023';
  end if;
  -- M9 (01.12) netz-steuerung-4 (1)/(2) : pseudonymes (un sel par lecture) et empreinte de l'état d'entrée (hier : le corps de lecture ici, uuid tels quels, sans empreinte)
  -- M9 (02.12) netz-perf : roh lu UNE fois (sans sel) ; la réponse pseudonymisée en est tirée par netz_perf_salzen (les mêmes champs, le même
  -- jeton) ; l'empreinte est celle du même document (hier : roh(p_tage, sel) || { stand: md5(roh(p_tage, null)) } — deux lectures)
  v_roh := public.netz_zwilling_verlauf_roh(p_tage, null);
  v_salz := gen_random_uuid()::text;   -- M10 (04.12) lot S-2 : le sel, tiré UNE fois comme hier, nommé pour les clés de schwellen (hier : en ligne)
  return public.netz_perf_salzen(v_roh, v_salz) || jsonb_build_object('stand', md5(v_roh::text))
    || public.netz_geld_stufe1_verlauf(v_salz)   -- lot T0 (04.12) : clé netz:geld_stufe1_1204 AN seulement — { geld_stufe1: { an, geld } } pour le jumeau ; AUS : '{}' (la réponse d'hier) (hier : —)
    || case when public.netz_signal_schwelle_an() then jsonb_build_object('schwellen', coalesce((select jsonb_object_agg(   -- M10 (04.12) lot S-2 : clé AN seulement (hier : —)
         case when s.signal ~ '[0-9A-Fa-f]{8}' then public.netz_zwilling_pseudo(s.signal, v_salz) else s.signal end, s.stunden)   -- la règle de vorschlaege.quelle (netz_perf_salzen)
         from public.netz_signal_schwellen s where s.stunden > 0), '{}'::jsonb)) else '{}'::jsonb end;   -- M10 (04.12) lot S-2 (fin)
end;
$$;
revoke all on function public.netz_zwilling_verlauf(int) from public, anon;
grant execute on function public.netz_zwilling_verlauf(int) to authenticated, service_role;
