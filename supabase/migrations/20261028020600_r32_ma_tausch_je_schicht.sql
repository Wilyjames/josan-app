-- =============================================================================
-- R3.2 (27.10.2026) — UN SEUL ÉCHANGE OUVERT PAR SCHICHT, JUGÉ PAR LA BASE
-- =============================================================================
-- DÉCISION (Koordinator, via RLS-Lesen) : depuis 040770 (fix/r31-stammdaten-pin)
-- le Mitarbeiter ne lit plus de state:sonstige_antraege que ses demandes, les
-- échanges qui le visent et ses check-ins. La règle du client « une Schicht ne
-- porte qu'UN échange en cours » (antraege/repository.js, SCHICHT_HAT_SCHON_
-- ANTRAG, décision du 03.09) ne voit donc plus l'échange d'un collègue : la
-- base la tient pour lui.
--
-- LE GESTE : trg_15_app_state_ma_tausch, à côté de trg_15_app_state_ma_eigene
-- (même famille, même session : app_state_ma_sitzung). Une demande NEUVE
-- (id absent de l'ancienne valeur) de typ 'tausch', non supprimée, dont la
-- schichtRef rend une clé, est refusée (42501) quand l'ancienne valeur porte
-- déjà un échange OUVERT sur la même clé : typ 'tausch', pas `geloescht`,
-- statut hors ANTRAG_ERLEDIGT (antraege/logic.js : abgelehnt, abgezogen,
-- umgesetzt, entfallen). La clé est celle de schichtOrt (data/schichtTor.js) :
-- weekTag|block|tag, depuis l'objet, ou la chaîne « <weekTag>:<block>:<tag>:<x> »
-- (séparateur ':' ou '_'). Une référence illisible rend null : le doute ne
-- refuse jamais (n°245), comme au client.
-- Le chemin RPC (app_state_eigen_schreiben) écrit la valeur ENTIÈRE sous la
-- même session : l'ancienne valeur vue ici est complète.
--
-- ROLLBACK : drop trigger if exists trg_15_app_state_ma_tausch on public.app_state;
-- =============================================================================

create or replace function public.app_state_schicht_schluessel(p_ref jsonb)
returns text
language plpgsql
immutable
set search_path to 'public', 'pg_temp'
as $function$
declare
  v_week  text;
  v_block text;
  v_tag   text;
  v_s     text;
  v_sep   text;
  v_teile text[];
  v_n     int;
begin
  if p_ref is null or jsonb_typeof(p_ref) in ('null', 'boolean') then return null; end if;
  if jsonb_typeof(p_ref) = 'object' then
    v_week  := coalesce(nullif(p_ref ->> 'weekTag', ''), nullif(p_ref ->> 'tagLabel', ''));
    v_block := p_ref ->> 'block';
    v_tag   := p_ref ->> 'tag';
    if v_week is not null and v_block ~ '^\d+$' and v_tag ~ '^\d+$' then
      return v_week || '|' || v_block::bigint || '|' || v_tag::bigint;
    end if;
    -- JS : ref.schichtId || ref.zuweisungRef || ref.ref — le premier « vrai ».
    return public.app_state_schicht_schluessel(coalesce(
      case when coalesce(p_ref ->> 'schichtId', '') not in ('', 'false', '0') then p_ref -> 'schichtId' end,
      case when coalesce(p_ref ->> 'zuweisungRef', '') not in ('', 'false', '0') then p_ref -> 'zuweisungRef' end,
      case when coalesce(p_ref ->> 'ref', '') not in ('', 'false', '0') then p_ref -> 'ref' end));
  end if;
  if jsonb_typeof(p_ref) <> 'string' then return null; end if;
  v_s := p_ref #>> '{}';
  v_sep := case when strpos(v_s, ':') > 0 then ':' else '_' end;
  v_teile := string_to_array(v_s, v_sep);
  v_n := coalesce(array_length(v_teile, 1), 0);
  if v_n < 4 then return null; end if;
  v_tag := v_teile[v_n - 1];
  v_block := v_teile[v_n - 2];
  v_week := array_to_string(v_teile[1:v_n - 3], v_sep);
  if coalesce(v_week, '') = '' or v_block !~ '^\d+$' or v_tag !~ '^\d+$' then return null; end if;
  return v_week || '|' || v_block::bigint || '|' || v_tag::bigint;
end $function$;

create or replace function public.app_state_ma_tausch_garde()
returns trigger
language plpgsql
security definer
set search_path to 'public', 'pg_temp'
as $function$
declare
  v_alt  jsonb;
  v_neu  jsonb;
  v_text text;
  v_b    jsonb;
  v_k    text;
begin
  if public.app_state_grundschluessel(new.key) <> 'state:sonstige_antraege' then return new; end if;
  if not public.app_state_ma_sitzung() then return new; end if;
  v_text := case when tg_op = 'UPDATE' then old.value
                 else (select s.value from public.app_state s where s.key = new.key) end;
  begin
    v_alt := v_text::jsonb;
    v_neu := new.value::jsonb;
  exception when others then
    return new;   -- un JSON illisible est l'affaire de trg_15_app_state_ma_eigene
  end;
  if jsonb_typeof(v_neu -> 'antraege') is distinct from 'array' then return new; end if;
  if jsonb_typeof(v_alt -> 'antraege') is distinct from 'array' then return new; end if;
  for v_b in
    select b from jsonb_array_elements(v_neu -> 'antraege') b
     where jsonb_typeof(b) = 'object'
       and b ->> 'typ' = 'tausch'
       and coalesce((b ->> 'geloescht')::text, 'false') <> 'true'
       and not exists (select 1 from jsonb_array_elements(v_alt -> 'antraege') a
                        where jsonb_typeof(a) = 'object' and a ->> 'id' = b ->> 'id')
  loop
    v_k := public.app_state_schicht_schluessel(v_b -> 'schichtRef');
    if v_k is null then continue; end if;
    if exists (select 1 from jsonb_array_elements(v_alt -> 'antraege') a
                where jsonb_typeof(a) = 'object'
                  and a ->> 'typ' = 'tausch'
                  and coalesce((a ->> 'geloescht')::text, 'false') <> 'true'
                  and coalesce(a ->> 'status', '') not in ('abgelehnt', 'abgezogen', 'umgesetzt', 'entfallen')
                  and public.app_state_schicht_schluessel(a -> 'schichtRef') = v_k) then
      raise exception 'Keine Berechtigung — Für diese Schicht läuft schon ein Antrag'
        using errcode = '42501';
    end if;
  end loop;
  return new;
end $function$;

revoke all on function public.app_state_ma_tausch_garde() from public, anon, authenticated;
grant execute on function public.app_state_schicht_schluessel(jsonb) to authenticated, service_role;
revoke all on function public.app_state_schicht_schluessel(jsonb) from public, anon;

drop trigger if exists trg_15_app_state_ma_tausch on public.app_state;
create trigger trg_15_app_state_ma_tausch
  before insert or update on public.app_state
  for each row execute function public.app_state_ma_tausch_garde();
