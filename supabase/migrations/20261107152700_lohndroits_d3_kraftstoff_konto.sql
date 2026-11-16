-- =============================================================================
-- LAUF 4 · lohn-droits · L-D3 (audit paie 06.11.2026, volet droits D3, Bloquant)
-- La règle MA de state:fuelreq.bewegungen (20261027035900:1033) laisse le MA
-- AJOUTER une bewegung à son nom (grund tankbeleg_differenz ou korrektur) au
-- montant LIBRE : +60 € « korrektur » sans Beleg efface sa dette, et aucune
-- retenue n'atteint le Lohn.
-- RÈGLE (serveur) : sans schreiben.kraftstoff (Kraftstoff-Manager, GF, Admin)
-- ni schreiben.lohn_abzuege (Lohn, GF, Admin), une bewegung NOUVELLE au montant
-- POSITIF (qui baisse la dette) n'est admise que si elle est le rebooking exact
-- d'un Nachreichen (kraftstoff/repository.js#belegErgaenzen) :
--   · grund = korrektur, refId = un Beleg qui était « eingereicht » avant
--     l'écriture et dont la transaction appartient à ce MA ;
--   · le Beleg gagne au moins un fichier, son montant ne baisse pas, sa base
--     (betragAusgezahlt / betragGesendet) ne bouge pas ;
--   · betrag = neuDiff − verbucht, neuDiff = min(belegBetrag − base, 0)
--     recalculé ICI, et le Beleg porte verbuchtDifferenz = neuDiff ;
--   · une seule par Beleg et par écriture.
-- Un montant ≤ 0 (la dette monte : dépôt d'un Beleg trop court) reste libre
-- dans la règle MA. Les écrivains légitimes (Kraftstoff, Lohn) ne sont pas
-- touchés. service_role et migrations : non touchés.
-- ROLLBACK : drop trigger trg_17_lohndroits_kraftstoff_konto on public.app_state;
--            drop function public.lohndroits_kraftstoff_konto_garde();
-- =============================================================================
create or replace function public.lohndroits_kraftstoff_konto_garde()
returns trigger
language plpgsql
security definer
set search_path to 'public', 'pg_temp'
as $$
declare
  v_claims text := coalesce(current_setting('request.jwt.claims', true), '');
  v_alt jsonb; v_neu jsonb;
  e jsonb; ob jsonb; nb jsonb; t jsonb;
  v_betrag numeric; v_basis numeric; v_nbasis numeric; v_verbucht numeric; v_neudiff numeric;
  v_ob_betrag numeric; v_nb_betrag numeric; v_ma text; v_tx_ma text;
  v_ob_n int; v_nb_n int;
  c_msg constant text := 'Keine Berechtigung — eine Gutschrift auf das Kraftstoff-Konto bucht nur die Kraftstoff-Verwaltung oder das Lohnbüro (ein Mitarbeiter nur durch einen nachgereichten Beleg)';
begin
  if v_claims = '' or coalesce(v_claims::jsonb ->> 'role', '') = 'service_role' then return new; end if;
  if public.app_state_grundschluessel(new.key) <> 'state:fuelreq' then return new; end if;
  if public.authorize('schreiben.kraftstoff') or public.authorize('schreiben.lohn_abzuege') then return new; end if;
  begin
    v_neu := new.value::jsonb;
    v_alt := case when tg_op = 'UPDATE' then old.value::jsonb
                  else (select s.value::jsonb from public.app_state s where s.key = new.key) end;
  exception when others then return new;   -- illisible : trg_15/trg_16 en jugent
  end;
  if jsonb_typeof(v_neu -> 'bewegungen') <> 'array' then return new; end if;
  for e in select x from jsonb_array_elements(v_neu -> 'bewegungen') x loop
    if jsonb_typeof(e) <> 'object' then continue; end if;
    if jsonb_typeof(v_alt -> 'bewegungen') = 'array' and exists (
         select 1 from jsonb_array_elements(v_alt -> 'bewegungen') y
          where jsonb_typeof(y) = 'object' and y ->> 'id' = e ->> 'id') then continue; end if;   -- pas nouvelle : la règle MA (nur_neu) en juge
    begin
      v_betrag := coalesce((e ->> 'betrag')::numeric, 0);
    exception when others then
      raise exception '%', c_msg using errcode = '42501';
    end;
    if v_betrag <= 0 then continue; end if;
    -- une Gutschrift : seulement le rebooking exact d'un Nachreichen
    if coalesce(e ->> 'grund', '') <> 'korrektur' or coalesce(e ->> 'refId', '') = '' then
      raise exception '%', c_msg using errcode = '42501';
    end if;
    if (select count(*) from jsonb_array_elements(v_neu -> 'bewegungen') z
         where jsonb_typeof(z) = 'object' and z ->> 'refId' = e ->> 'refId'
           and coalesce((z ->> 'betrag')::numeric, 0) > 0
           and not (jsonb_typeof(v_alt -> 'bewegungen') = 'array' and exists (
                 select 1 from jsonb_array_elements(v_alt -> 'bewegungen') y
                  where jsonb_typeof(y) = 'object' and y ->> 'id' = z ->> 'id'))) > 1 then
      raise exception '%', c_msg using errcode = '42501';
    end if;
    ob := null; nb := null;
    if jsonb_typeof(v_alt -> 'belege') = 'array' then
      select y into ob from jsonb_array_elements(v_alt -> 'belege') y
       where jsonb_typeof(y) = 'object' and y ->> 'id' = e ->> 'refId' limit 1;
    end if;
    if jsonb_typeof(v_neu -> 'belege') = 'array' then
      select y into nb from jsonb_array_elements(v_neu -> 'belege') y
       where jsonb_typeof(y) = 'object' and y ->> 'id' = e ->> 'refId' limit 1;
    end if;
    if ob is null or nb is null or coalesce(ob ->> 'status', '') <> 'eingereicht' then
      raise exception '%', c_msg using errcode = '42501';
    end if;
    -- la transaction du Beleg appartient au MA de la bewegung
    v_ma := e ->> 'maId'; v_tx_ma := null;
    if jsonb_typeof(v_alt -> 'transaktionen') = 'array' then
      select y into t from jsonb_array_elements(v_alt -> 'transaktionen') y
       where jsonb_typeof(y) = 'object' and y ->> 'id' = ob ->> 'transaktionId' limit 1;
      v_tx_ma := t ->> 'maId';
      if v_tx_ma is null and t is not null and jsonb_typeof(v_alt -> 'anfragen') = 'array' then
        select y ->> 'maId' into v_tx_ma from jsonb_array_elements(v_alt -> 'anfragen') y
         where jsonb_typeof(y) = 'object' and y ->> 'id' = t ->> 'anfrageId' limit 1;
      end if;
    end if;
    if v_ma is null or v_tx_ma is distinct from v_ma then
      raise exception '%', c_msg using errcode = '42501';
    end if;
    begin
      v_basis := coalesce((ob ->> 'betragAusgezahlt')::numeric, (ob ->> 'betragGesendet')::numeric, 0);
      v_nbasis := coalesce((nb ->> 'betragAusgezahlt')::numeric, (nb ->> 'betragGesendet')::numeric, 0);
      v_ob_betrag := coalesce((ob ->> 'belegBetrag')::numeric, 0);
      v_nb_betrag := coalesce((nb ->> 'belegBetrag')::numeric, 0);
      v_verbucht := coalesce((ob ->> 'verbuchtDifferenz')::numeric, least(round(v_ob_betrag - v_basis, 2), 0));
      v_neudiff := least(round(v_nb_betrag - v_basis, 2), 0);
    exception when others then
      raise exception '%', c_msg using errcode = '42501';
    end;
    v_ob_n := case when jsonb_typeof(ob -> 'dateien') = 'array' then jsonb_array_length(ob -> 'dateien')
                   when coalesce(ob ->> 'dateiId', '') <> '' then 1 else 0 end;
    v_nb_n := case when jsonb_typeof(nb -> 'dateien') = 'array' then jsonb_array_length(nb -> 'dateien') else 0 end;
    if v_nbasis <> v_basis or v_nb_betrag < v_ob_betrag or v_nb_n <= v_ob_n
       or abs(round(v_neudiff - v_verbucht, 2) - v_betrag) > 0.005
       or (nb ->> 'verbuchtDifferenz') is null
       or abs((nb ->> 'verbuchtDifferenz')::numeric - v_neudiff) > 0.005 then
      raise exception '%', c_msg using errcode = '42501';
    end if;
  end loop;
  return new;
end;
$$;
revoke all on function public.lohndroits_kraftstoff_konto_garde() from public, anon, authenticated;

drop trigger if exists trg_17_lohndroits_kraftstoff_konto on public.app_state;
create trigger trg_17_lohndroits_kraftstoff_konto
  before insert or update on public.app_state
  for each row when (new.key in ('state:fuelreq', 'demo:state:fuelreq'))
  execute function public.lohndroits_kraftstoff_konto_garde();
