-- =============================================================================
-- 20261204202210_netz_signal_regler_waechter_tage.sql — M40-T6AB pour M10, lot T6a-bis « une seule vérité pour les seuils de
-- rappel » (décision M10 63 ; décision 99). Clé : `zwilling:signal_regler_1204` (celle de T6a, lue par
-- netz_signal_regler_an(), 20261204200700). BROUILLON — POSÉ PAR M3 SEULEMENT, après son GO. Plage 202200–202290 (minute 22 :
-- %15 = 7, permise).
-- Le gardien du NAVIGATEUR (FuhrparkWaechter → tuevGlocke.js, FuehrerscheinWaechter → fuehrerscheinWaechter.js) lit ici les
-- MÊMES seuils et la MÊME priorité que les quatre gardiens serveur de 20261204201960 (_fz_tuev_soll, _fz_tuev60_soll,
-- _fz_fs_soll, _fz_fs60_soll) : la même lecture (netz_signal_regler_tage / _prio), la même règle de repli (3 seuils
-- exactement, sinon la règle d'hier, priorité comprise).
-- AUS (clé absente ou toute valeur autre que « an ») : null — le navigateur garde ses standards d'hier (et sous AUS il
-- n'appelle même pas : il lit la même clé dans read_from avant).
-- Rend des nombres et des mots de priorité, rien d'autre : ni personne, ni plaque, ni date. Aucune table, 0 DELETE, aucune
-- fonction existante redéfinie, aucune paie lue.
-- Inverse : supabase/rollback/20261204202210_netz_signal_regler_waechter_tage_inverse.sql (55000 sous la clé).
-- Banc : src/__tests__/m10-t6abis/t6abis-seuils-pglite.test.js
-- =============================================================================

do $$
begin
  if to_regprocedure('public.netz_signal_regler_tage(text)') is null or to_regprocedure('public.netz_signal_regler_prio(text,integer)') is null
     or to_regprocedure('public.netz_signal_regler_an()') is null then
    raise exception '20261204202210 : 20261204200700 (T6a) doit être posée avant';
  end if;
end;
$$;

create or replace function public.netz_signal_regler_waechter_tage()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_out jsonb := '{}'::jsonb;
  v_sig text;
  v_rt  int[];
begin
  if auth.uid() is null then   -- un compte connecté seulement (le gardien tourne dans la session de l'utilisateur)
    raise exception 'Keine Berechtigung' using errcode = '42501';
  end if;
  if not public.netz_signal_regler_an() then
    return null;
  end if;
  foreach v_sig in array array['fahrzeug_tuev_laeuft_ab', 'fuehrerschein_laeuft_ab'] loop
    v_rt := public.netz_signal_regler_tage(v_sig);
    -- la règle des gardiens serveur (201960) : 3 seuils exactement, sinon la règle d'hier (seuils ET priorité)
    if cardinality(v_rt) is distinct from 3 then
      v_out := v_out || jsonb_build_object(v_sig, null);
    else
      v_out := v_out || jsonb_build_object(v_sig, jsonb_build_object(
        'tage', to_jsonb(v_rt),
        'prio', jsonb_build_array(public.netz_signal_regler_prio(v_sig, 1), public.netz_signal_regler_prio(v_sig, 2),
                                  public.netz_signal_regler_prio(v_sig, 3))));
    end if;
  end loop;
  return v_out;
end;
$$;
revoke all on function public.netz_signal_regler_waechter_tage() from public, anon;
grant execute on function public.netz_signal_regler_waechter_tage() to authenticated;
