-- =============================================================================
-- ENTSCHEID DES INHABERS (27.10.2026, Kraftstoff 3) — `freigegebenFuer` EST TENU,
-- AUSSI CÔTÉ SERVEUR.
-- =============================================================================
-- Une demande qui sert plusieurs chantiers se libère pour les Schichten que le
-- Kraftstoff-Manager coche (`state:fuelreq.anfragen[].freigegebenFuer`, des
-- `schichtId` « <weekTag>_<bi>_<tag> »). La liste était écrite et lue par
-- personne. Le client la tient désormais (kraftstoff/logic.js
-- `freigabeZielFehler`, dans les deux files de `state:tankbelegzuordnung`) ;
-- ce déclencheur la tient pour toute écriture qui contournerait le client.
--
-- LE SEUL CHEMIN D'ÉCRITURE : le rattachement d'un Tankbeleg à un chantier vit
-- dans app_state, clé 'state:tankbelegzuordnung' (<beleg> → { baustelleKey } ou
-- { ziele[] }, clé de chantier « <weekTag>|<bi> »). Aucune RPC ne l'écrit.
--
-- LA RÈGLE : pour chaque Beleg dont le rattachement CHANGE dans cette écriture,
-- si sa demande (beleg → transaktion → anfrage, lus dans 'state:fuelreq') porte
-- une liste `freigegebenFuer` non vide, chaque chantier visé doit être celui
-- d'une Schicht de la liste. Un rattachement inchangé n'est pas rejugé : une
-- donnée d'avant ne bloque pas l'écriture d'un autre Beleg. Sans liste, ou
-- pour un Beleg du Postfach (sans transaction), rien n'est restreint.
--
-- Refus : SQLSTATE 23514 (check_violation), le message que le client dit aussi.
--
-- ROLLBACK :
--   drop trigger if exists trg_10_tankbeleg_freigabe on public.app_state;
--   drop function if exists public.tankbeleg_freigabe_ziele_pruefen();
-- =============================================================================

create or replace function public.tankbeleg_freigabe_ziele_pruefen()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  neu jsonb; alt jsonb := null; fr jsonb;
  beleg text; rec jsonb; ziel jsonb; kk text; teile text[]; praefix text;
  tx_id text; anf_id text; frei jsonb;
begin
  begin neu := new.value::jsonb; exception when others then return new; end;
  if neu is null or jsonb_typeof(neu) <> 'object' then return new; end if;
  -- La valeur EN PLACE, lue dans la table et non dans OLD : une écriture
  -- « insert … on conflict do update » (l'upsert du client) passe d'abord par
  -- le déclencheur BEFORE INSERT, où OLD n'existe pas.
  begin
    select value::jsonb into alt from public.app_state where key = new.key;
  exception when others then alt := null;
  end;
  begin
    select value::jsonb into fr from public.app_state where key = 'state:fuelreq';
  exception when others then return new;
  end;
  if fr is null or jsonb_typeof(fr) <> 'object' then return new; end if;

  for beleg, rec in select key, value from jsonb_each(neu) loop
    if alt is not null and jsonb_typeof(alt) = 'object' and (alt -> beleg) = rec then continue; end if;
    if rec is null or jsonb_typeof(rec) <> 'object' then continue; end if;

    tx_id := null; anf_id := null; frei := null;
    select b ->> 'transaktionId' into tx_id
      from jsonb_array_elements(case when jsonb_typeof(fr -> 'belege') = 'array' then fr -> 'belege' else '[]'::jsonb end) b
     where b ->> 'id' = beleg limit 1;
    if coalesce(tx_id, '') = '' then continue; end if;
    select t ->> 'anfrageId' into anf_id
      from jsonb_array_elements(case when jsonb_typeof(fr -> 'transaktionen') = 'array' then fr -> 'transaktionen' else '[]'::jsonb end) t
     where t ->> 'id' = tx_id limit 1;
    if coalesce(anf_id, '') = '' then continue; end if;
    select a -> 'freigegebenFuer' into frei
      from jsonb_array_elements(case when jsonb_typeof(fr -> 'anfragen') = 'array' then fr -> 'anfragen' else '[]'::jsonb end) a
     where a ->> 'id' = anf_id limit 1;
    if frei is null or jsonb_typeof(frei) <> 'array' or jsonb_array_length(frei) = 0 then continue; end if;

    for ziel in select value from jsonb_array_elements(
        case when jsonb_typeof(rec -> 'ziele') = 'array' then rec -> 'ziele'
             when coalesce(rec ->> 'baustelleKey', '') <> '' then jsonb_build_array(jsonb_build_object('baustelleKey', rec ->> 'baustelleKey'))
             else '[]'::jsonb end) loop
      kk := ziel ->> 'baustelleKey';
      if coalesce(kk, '') = '' then continue; end if;
      teile := regexp_match(kk, '^(.*)\|([0-9]+)$');
      if teile is null then continue; end if;
      praefix := teile[1] || '_' || teile[2] || '_';
      if not exists (select 1 from jsonb_array_elements_text(frei) f where left(f, length(praefix)) = praefix) then
        raise exception using errcode = 'check_violation',
          message = 'Dieser Tankbeleg ist nur für die freigegebenen Baustellen verwendbar',
          detail = beleg || ' → ' || kk;
      end if;
    end loop;
  end loop;
  return new;
end
$$;

-- 27.10.2026 A01 : fonction trigger fermée à authenticated (invariant db-test A01, comme les autres triggers W4).
revoke all on function public.tankbeleg_freigabe_ziele_pruefen() from public, anon, authenticated;

comment on function public.tankbeleg_freigabe_ziele_pruefen() is
  'Entscheid des Inhabers 27.10.2026 (Kraftstoff 3) : un Tankbeleg dont la demande porte freigegebenFuer ne se rattache qu''aux chantiers de ces Schichten. Juge seulement les rattachements qui changent. Le client tient la même règle (kraftstoff/logic.js freigabeZielFehler).';

drop trigger if exists trg_10_tankbeleg_freigabe on public.app_state;
create trigger trg_10_tankbeleg_freigabe
  before insert or update on public.app_state
  for each row when (new.key = 'state:tankbelegzuordnung')
  execute function public.tankbeleg_freigabe_ziele_pruefen();
