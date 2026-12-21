-- =============================================================================
-- 20261204200010 · NETZ — LE VERLAUF DU JUMEAU, LOTS G2 ET T0 ENSEMBLE (M10-A1, 04.12, intégration 4 ; AUCUNE clé neuve).
-- BROUILLON M10 — POSÉ PAR M3 SEULEMENT (staging puis prod), après sa revue. Plage 20261204200000–20261204200010 (M10, lot T0).
-- Prérequis, DANS CET ORDRE : 20261204100050 (lot G2, netz_eskalation) puis 20261204200000 (lot T0, netz_geld_stufe1).
--
-- POURQUOI. Les deux lots reposent public.netz_zwilling_verlauf(int) à partir du MÊME corps (20261204100000, lot S-2) :
--   · 20261204100050 (G2) y ajoute sept lignes « -- lot G2 » (clé zwilling:eskalation_1204 AN : la clé `eskalation`) ;
--   · 20261204200000 (T0) y ajoute une ligne « -- lot T0 » (clé netz:geld_stufe1_1204 AN : la clé `geld_stufe1`).
--   Posée en dernier, 200000 efface les lignes de G2 (le jumeau ne recevrait plus les chaînes d'escalade que le moteur lit :
--   le banc gleichlauf divergerait sous la clé G2 AN). Ce fichier repose LE CORPS DE G2 (20261204100050) À L'OCTET, plus la
--   ligne « -- lot T0 » de 20261204200000 à l'octet dans le retour final, plus la même expression dans la branche « clé G2
--   AN » (ligne marquée « -- lot T0 · -- lot G2 » : sans elle, la branche G2 rendrait le verlauf sans `geld_stufe1`).
--
-- CE QUI EST PROUVÉ (banc src/lib/zwilling/__tests__/netz-zwilling-verlauf-g2-t0-1204-pglite.test.js) :
--   · le corps posé sans les lignes « -- lot T0 » = le corps de 20261204100050 à l'octet (md5) ;
--   · le corps posé sans les lignes « -- lot G2 » = le corps de 20261204200000 à l'octet (md5) ;
--   · sans les deux = le corps de 20261204100000 (lot S-2) à l'octet ;
--   · les deux clés AUS : la réponse = celle du corps de 20261204100000 (md5, sel neutralisé) ; G2 AN seule = la réponse
--     du corps G2 ; T0 AN seule = la réponse du corps T0 ; les deux AN : `eskalation` ET `geld_stufe1` ;
--   · mêmes droits (authenticated + service_role, jamais anon), SECURITY DEFINER, search_path '', volatile ; rien n'est écrit.
-- Aucune table, aucune donnée, aucun droit sur un objet existant, 0 DELETE. Inverse : supabase/rollback/
-- 20261204200010_netz_zwilling_verlauf_g2_t0_inverse.sql (jamais joué d'office ; refuse 55000 tant que
-- zwilling:eskalation_1204 est « an » ; rend le corps de 20261204200000 à l'octet).
-- =============================================================================
do $vor$
begin
  if to_regprocedure('public.netz_eskalation_an()') is null or to_regprocedure('public.netz_eskalation_ketten()') is null then
    raise exception '20261204200010 : 20261204100050 (netz_eskalation, lot G2) doit être posée avant' using errcode = '55000';
  end if;
  if to_regprocedure('public.netz_geld_stufe1_verlauf(text)') is null then
    raise exception '20261204200010 : 20261204200000 (netz_geld_stufe1, lot T0) doit être posée avant' using errcode = '55000';
  end if;
end
$vor$;

-- netz_zwilling_verlauf : le corps de 20261204100050 (lot G2) À L'OCTET + les lignes « -- lot T0 » -------------------------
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
  if public.netz_eskalation_an() then   -- lot G2 : clé AN — la réponse ci-dessous À L'IDENTIQUE, plus la clé `eskalation` (hier : —)
    return public.netz_perf_salzen(v_roh, v_salz) || jsonb_build_object('stand', md5(v_roh::text))   -- lot G2
      || public.netz_geld_stufe1_verlauf(v_salz)   -- lot T0 · -- lot G2 : la MÊME clé geld_stufe1 dans la branche « clé G2 AN » (M10-A1, 20261204200010 ; sans elle, le jumeau perdrait le plafond de l'argent dès que zwilling:eskalation_1204 est AN) (hier : —)
      || case when public.netz_signal_schwelle_an() then jsonb_build_object('schwellen', coalesce((select jsonb_object_agg(   -- lot G2 (la clé schwellen du lot S-2, telle quelle)
           case when s.signal ~ '[0-9A-Fa-f]{8}' then public.netz_zwilling_pseudo(s.signal, v_salz) else s.signal end, s.stunden)   -- lot G2
           from public.netz_signal_schwellen s where s.stunden > 0), '{}'::jsonb)) else '{}'::jsonb end   -- lot G2
      || jsonb_build_object('eskalation', public.netz_eskalation_ketten());   -- lot G2 : les chaînes en vigueur, comme le moteur les lit
  end if;   -- lot G2
  return public.netz_perf_salzen(v_roh, v_salz) || jsonb_build_object('stand', md5(v_roh::text))
    || public.netz_geld_stufe1_verlauf(v_salz)   -- lot T0 (04.12) : clé netz:geld_stufe1_1204 AN seulement — { geld_stufe1: { an, geld } } pour le jumeau ; AUS : '{}' (la réponse d'hier) (hier : —)
    || case when public.netz_signal_schwelle_an() then jsonb_build_object('schwellen', coalesce((select jsonb_object_agg(   -- M10 (04.12) lot S-2 : clé AN seulement (hier : —)
         case when s.signal ~ '[0-9A-Fa-f]{8}' then public.netz_zwilling_pseudo(s.signal, v_salz) else s.signal end, s.stunden)   -- la règle de vorschlaege.quelle (netz_perf_salzen)
         from public.netz_signal_schwellen s where s.stunden > 0), '{}'::jsonb)) else '{}'::jsonb end;   -- M10 (04.12) lot S-2 (fin)
end;
$$;
revoke all on function public.netz_zwilling_verlauf(int) from public, anon;
grant execute on function public.netz_zwilling_verlauf(int) to authenticated, service_role;
