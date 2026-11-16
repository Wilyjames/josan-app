-- =============================================================================
-- R3.2 « RLS-Felder » (28.10.2026) — LA SONDE D'ÉCRITURE : app_state_probe
-- =============================================================================
-- DEMANDE DE LA COORDINATION (27.10.2026) : la cascade de Baustelle
-- (lib/baustelleCascade.js) écrit une quarantaine de clés ; depuis la
-- précision du Inhaber (le plan ne retire plus de LN, il ne déplace qu'en
-- dupliquant), une partie peut être refusée au plan. « Il ne doit naître AUCUN
-- état à moitié (Baustelle partie, cascade refusée en partie). »
--
-- LE GESTE : avant la première écriture, la cascade demande au serveur, pour
-- les clés gardées par contenu (state:ln, state:rechnungzuordnung,
-- state:tankbelegzuordnung, state:fuelreq), si la valeur qu'elle VA écrire
-- passerait telle quelle. app_state_probe JOUE l'écriture avec les droits de
-- la session (SECURITY INVOKER : RLS, trg_15, trg_16, trg_17, toutes les
-- gardes), lit le résultat, puis l'ANNULE (sous-transaction levée) : rien
-- n'est écrit, aucun signal ne part (un NOTIFY d'une sous-transaction annulée
-- est jeté). Rendu :
--   'ok'                  la valeur passerait telle quelle
--   'projiziert'          elle passerait, mais réduite à la part de la session
--   'keine_zeile'         la clé n'est pas écrivable (RLS) ou absente
--   'abgelehnt: <motif>'  une garde la refuse
-- Si une clé ne rend pas 'ok', la cascade s'arrête AVANT tout geste et le dit.
--
-- ROLLBACK : drop function if exists public.app_state_probe(text, text);
-- =============================================================================

create or replace function public.app_state_probe(p_key text, p_wert text)
returns text
language plpgsql
volatile
security invoker
set search_path to 'public', 'pg_temp'
as $function$
declare
  v_nach text;
  v_msg  text;
begin
  begin
    update public.app_state set value = p_wert, version = version + 1, updated_at = now()
     where key = p_key
     returning value into v_nach;
    if not found then
      raise exception '__probe:keine_zeile' using errcode = 'P0001';
    end if;
    raise exception '__probe:%', case when v_nach::jsonb = p_wert::jsonb then 'ok' else 'projiziert' end
      using errcode = 'P0001';
  exception when others then
    v_msg := sqlerrm;
    if left(v_msg, 8) = '__probe:' then return substr(v_msg, 9); end if;
    return 'abgelehnt: ' || v_msg;
  end;
end $function$;

revoke all on function public.app_state_probe(text, text) from public, anon;
grant execute on function public.app_state_probe(text, text) to authenticated, service_role;
comment on function public.app_state_probe(text, text) is
  'R3.2 (28.10.2026) : joue une ecriture de app_state avec les droits de la session puis l annule ; ok | projiziert | keine_zeile | abgelehnt: <motif>.';
