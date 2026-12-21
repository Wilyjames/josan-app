-- =============================================================================
-- 20261121120000 · n°143 (NUIT 21.11.2026, atju point 10) — GARDE SERVEUR des chats[] de state:fuelreq.
-- =============================================================================
-- CONSTAT : le fil d'un Tankbeleg (state:fuelreq.chats) n'est jugé qu'au client. La marque
--   `zurueckgenommen` {am, von, grund} (T50, chatZuruecknehmen, 30 minutes, l'auteur seul) et le camp
--   d'un message neuf (`von` : "ma" | "kraftstoff") se règlent dans repository.js ; une écriture du
--   bureau peut poser un message au nom du Mitarbeiter, marquer le sien, marquer après 30 minutes,
--   ou retirer un message du fil. Pour le Mitarbeiter, trg_15 (W4) garde déjà « chats : nur_neu,
--   kein_weg, von=ma » ; le bureau n'a aucune garde.
-- CE FICHIER : un déclencheur BEFORE INSERT OR UPDATE sur public.app_state, key = 'state:fuelreq',
--   sous read_from["eigen_eintrag.chats_autor"] (seul "an" l'allume ; absent, "", "aus", "ein", true,
--   "AN" → éteint : la maison d'aujourd'hui, à l'octet). Interrupteur allumé, session d'un compte :
--   (a) RETRAIT : un message (id) présent avant et absent après → refus ;
--   (b) AUTEUR : un message neuf dont `von` n'est pas le camp de la session → refus
--       (camp : app_state_ma_sitzung() → "ma", sinon "kraftstoff") ;
--   (c) MARQUE : un message existant ne change QUE par l'ajout de `zurueckgenommen` là où il n'y en
--       avait pas ; le message doit être du camp de la session (sinon AUTEUR) et son createdAt à
--       30 minutes au plus de l'HORLOGE SERVEUR now() (sinon FRIST ; createdAt illisible → FRIST).
--       Toute autre modification d'un message existant, marque changée ou ôtée → refus.
--   Refus : errcode 42501, hint 'chats_autor', detail 'chats/<id>/<retrait|auteur|frist|geaendert>'.
--   Session serveur (auth.uid() nul : service, SQL, migrations) : non jugée. Valeur illisible : non
--   jugée (les autres gardes s'en chargent).
-- HORS PÉRIMÈTRE (dit au RENDU) : le droit du Mitarbeiter de marquer SON message reste refusé par
--   trg_15 (nur_neu) — l'ouvrir serait un changement de droits ; un createdAt FUTUR posé à la
--   création n'est pas jugé ; l'auteur se juge par CAMP (deux comptes du bureau = un camp).
-- 0 DELETE / TRUNCATE, 0 table, 0 donnée, interrupteur AUS par défaut (aucune ligne app_config écrite).
-- Pas de paie. POSE : M6 seul, staging d'abord, CTRL. JAMAIS posé par le lot.
-- ROLLBACK : drop trigger if exists trg_18_fuelreq_chats_garde on public.app_state;
--            drop function if exists public.app_state_fuelreq_chats_garde();
--            drop function if exists public.fuelreq_chats_garde_an();
-- Banc : src/__tests__/m8-nuit-1121/fuelreq-chats-garde-pglite.test.js ; fiche docs/schalter/eigen-eintrag-chats-autor.md.
-- =============================================================================

create or replace function public.fuelreq_chats_garde_an()
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select coalesce((select c.value ->> 'eigen_eintrag.chats_autor'
                     from public.app_config c where c.key = 'read_from'), '') = 'an'
$$;

revoke all on function public.fuelreq_chats_garde_an() from public, anon, authenticated;

create or replace function public.app_state_fuelreq_chats_garde()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_uid   uuid := auth.uid();
  v_seite text;
  v_alt   jsonb;
  v_neu   jsonb;
  v_altm  jsonb := '{}'::jsonb;
  v_neum  jsonb := '{}'::jsonb;
  v_id    text;
  v_a     jsonb;
  v_n     jsonb;
  v_ts    timestamptz;
begin
  if v_uid is null then return new; end if;                       -- serveur : non jugé
  if not public.fuelreq_chats_garde_an() then return new; end if; -- AUS : aujourd'hui
  if tg_op = 'UPDATE' and new.value is not distinct from old.value then return new; end if;

  begin
    v_neu := coalesce(nullif(btrim(new.value), ''), '{}')::jsonb;
    if tg_op = 'UPDATE' then
      v_alt := coalesce(nullif(btrim(old.value), ''), '{}')::jsonb;
    else
      v_alt := '{}'::jsonb;
    end if;
  exception when others then
    return new;
  end;

  if jsonb_typeof(v_alt -> 'chats') = 'array' then
    select coalesce(jsonb_object_agg(x ->> 'id', x), '{}'::jsonb) into v_altm
      from jsonb_array_elements(v_alt -> 'chats') x
     where jsonb_typeof(x) = 'object' and x ? 'id';
  end if;
  if jsonb_typeof(v_neu -> 'chats') = 'array' then
    select coalesce(jsonb_object_agg(x ->> 'id', x), '{}'::jsonb) into v_neum
      from jsonb_array_elements(v_neu -> 'chats') x
     where jsonb_typeof(x) = 'object' and x ? 'id';
  end if;

  v_seite := case when public.app_state_ma_sitzung() then 'ma' else 'kraftstoff' end;

  -- (a) retrait
  for v_id in select k from jsonb_object_keys(v_altm) k loop
    if not (v_neum ? v_id) then
      raise exception 'Eine Nachricht im Verlauf kann nicht entfernt werden.'
        using errcode = '42501', hint = 'chats_autor', detail = 'chats/' || v_id || '/retrait';
    end if;
  end loop;

  for v_id, v_n in select key, value from jsonb_each(v_neum) loop
    v_a := v_altm -> v_id;
    if v_a is null then
      -- (b) message neuf : du camp de la session
      if coalesce(v_n ->> 'von', '') <> v_seite then
        raise exception 'Eine Nachricht kann nur im eigenen Namen geschrieben werden.'
          using errcode = '42501', hint = 'chats_autor', detail = 'chats/' || v_id || '/auteur';
      end if;
    elsif v_n is distinct from v_a then
      -- (c) seul l'ajout d'une marque, rien d'autre
      if (v_a ? 'zurueckgenommen') or not (v_n ? 'zurueckgenommen')
         or (v_n - 'zurueckgenommen') is distinct from v_a then
        raise exception 'Eine Nachricht im Verlauf kann nicht geändert werden.'
          using errcode = '42501', hint = 'chats_autor', detail = 'chats/' || v_id || '/geaendert';
      end if;
      if coalesce(v_a ->> 'von', '') <> v_seite then
        raise exception 'Nur wer die Nachricht geschrieben hat, kann sie zurücknehmen.'
          using errcode = '42501', hint = 'chats_autor', detail = 'chats/' || v_id || '/auteur';
      end if;
      begin
        v_ts := (v_a ->> 'createdAt')::timestamptz;
      exception when others then
        v_ts := null;
      end;
      if v_ts is null or now() - v_ts > interval '30 minutes' then
        raise exception 'Zurücknehmen geht nur in den ersten 30 Minuten.'
          using errcode = '42501', hint = 'chats_autor', detail = 'chats/' || v_id || '/frist';
      end if;
    end if;
  end loop;

  return new;
end;
$$;

revoke all on function public.app_state_fuelreq_chats_garde() from public, anon, authenticated;

drop trigger if exists trg_18_fuelreq_chats_garde on public.app_state;
create trigger trg_18_fuelreq_chats_garde
  before insert or update on public.app_state
  for each row
  when (new.key = 'state:fuelreq')
  execute function public.app_state_fuelreq_chats_garde();

do $probe$
begin
  if to_regprocedure('public.dokumente_probe_wachen_angleichen()') is not null then
    perform public.dokumente_probe_wachen_angleichen();
  end if;
end
$probe$;
