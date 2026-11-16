-- =============================================================================
-- LAUF 4 · lohn-droits · L-D6 (audit paie 06.11.2026, volet droits D6, Majeur)
-- La Sperre du mois de paie n'était tenue que par le client (monatsTor,
-- abschlussWachePruefen) : par la porte REST, le Kraftstoff-Manager posait une
-- retenue `monat: 2026-10` sur un mois clos, et la photo du mois clos ne la
-- portait jamais.
-- RÈGLE (serveur, tout profil — même règle que monatsTor, sans exception) :
-- dans state:fuelreq.lohnabzuege, une retenue NOUVELLE dont le mois est clos est
-- refusée ; une retenue existante ne change ni de mois, ni de montant, ni de MA
-- quand l'ancien ou le nouveau mois est clos ; sur un mois clos, elle ne sort
-- pas de la liste (ni la liste entière : clé ôtée, null, objet — rejeu
-- C.aud-lohn) et ne passe ni vers ni depuis « storniert » (relecture
-- A.rel-paie L-D6-R). Les autres changements de STATUT (vorgeschlagen →
-- bestaetigt / abgelehnt, la transition du Lohn à la clôture) restent libres.
-- Le monde demo: juge par sa propre clé demo:state:monatsabschluss.
-- Mois clos = state:monatsabschluss[monat].status = geschlossen, ou la ligne
-- monatsabschluesse (kanal baustelle) au statut geschlossen — les deux sources
-- de baustelle_lohnmonate_gesperrt.
-- Fonction et trigger PROPRES à ce lot (pas app_state_ma_eigene_garde, que
-- tient B.ps01). service_role et migrations : non touchés.
-- Hors de ce lot (noté au RENDU) : la Sperre des autres écrivains (Ist,
-- Klärung, AZK…).
-- ROLLBACK : drop trigger trg_17_lohndroits_lohnabzug_monat on public.app_state;
--            drop function public.lohndroits_lohnabzug_monat_garde();
--            drop function public.lohnmonat_geschlossen(text, text);
-- =============================================================================
create or replace function public.lohnmonat_geschlossen(p_monat text, p_vor text default '')
returns boolean
language sql
stable
security definer
set search_path to 'public', 'pg_temp'
as $$
  select coalesce(p_monat, '') ~ '^[0-9]{4}-(0[1-9]|1[0-2])$' and (
    (coalesce(p_vor, '') = '' and exists (select 1 from public.monatsabschluesse ma
             where ma.kanal = 'baustelle' and ma.monat = p_monat and ma.status = 'geschlossen'))
    or exists (select 1 from public.app_state a
                where a.key = coalesce(p_vor, '') || 'state:monatsabschluss' and a.value ~ '^\s*\{'
                  and a.value::jsonb -> p_monat ->> 'status' = 'geschlossen'));
$$;
revoke all on function public.lohnmonat_geschlossen(text, text) from public, anon;
grant execute on function public.lohnmonat_geschlossen(text, text) to authenticated, service_role;
comment on function public.lohnmonat_geschlossen(text, text) is
  'LAUF4 lohn-droits L-D6 : le mois de paie Baustelle est-il clos (KV, ou table hors demo) ? p_vor = préfixe du monde (demo:). Lecture, sans montant.';

create or replace function public.lohndroits_lohnabzug_monat_garde()
returns trigger
language plpgsql
security definer
set search_path to 'public', 'pg_temp'
as $$
declare
  v_claims text := coalesce(current_setting('request.jwt.claims', true), '');
  v_alt jsonb; v_neu jsonb; e jsonb; a jsonb;
  v_vor text := case when new.key like 'demo:%' then 'demo:' else '' end;
begin
  if v_claims = '' or coalesce(v_claims::jsonb ->> 'role', '') = 'service_role' then return new; end if;
  if public.app_state_grundschluessel(new.key) <> 'state:fuelreq' then return new; end if;
  begin
    v_neu := new.value::jsonb;
    v_alt := case when tg_op = 'UPDATE' then old.value::jsonb
                  else (select s.value::jsonb from public.app_state s where s.key = new.key) end;
  exception when others then return new;   -- illisible : trg_15/trg_16 en jugent
  end;
  if coalesce(jsonb_typeof(v_neu -> 'lohnabzuege'), '') <> 'array' then
    -- relecture C.aud-lohn (rejeu L-D6-R) : la liste disparaît (clé ôtée, null, objet) —
    -- refusé dès que l'ancienne porte une retenue d'un mois clos
    if jsonb_typeof(v_alt -> 'lohnabzuege') = 'array' then
      for a in select y from jsonb_array_elements(v_alt -> 'lohnabzuege') y loop
        if jsonb_typeof(a) = 'object' and public.lohnmonat_geschlossen(a ->> 'monat', v_vor) then
          raise exception 'Monat % ist abgeschlossen — zuerst den Monat wieder öffnen', a ->> 'monat'
            using errcode = '42501';
        end if;
      end loop;
    end if;
    return new;
  end if;
  for e in select x from jsonb_array_elements(v_neu -> 'lohnabzuege') x loop
    if jsonb_typeof(e) <> 'object' then continue; end if;
    a := null;
    if jsonb_typeof(v_alt -> 'lohnabzuege') = 'array' then
      select y into a from jsonb_array_elements(v_alt -> 'lohnabzuege') y
       where jsonb_typeof(y) = 'object' and y ->> 'id' = e ->> 'id' limit 1;
    end if;
    if a is null then
      if public.lohnmonat_geschlossen(e ->> 'monat', v_vor) then
        raise exception 'Monat % ist abgeschlossen — zuerst den Monat wieder öffnen', e ->> 'monat'
          using errcode = '42501';
      end if;
    elsif ((a ->> 'monat') is distinct from (e ->> 'monat')
           or (a -> 'betrag') is distinct from (e -> 'betrag')
           or (a ->> 'maId') is distinct from (e ->> 'maId'))
          and (public.lohnmonat_geschlossen(a ->> 'monat', v_vor) or public.lohnmonat_geschlossen(e ->> 'monat', v_vor)) then
      raise exception 'Monat % ist abgeschlossen — zuerst den Monat wieder öffnen',
        coalesce(e ->> 'monat', a ->> 'monat') using errcode = '42501';
    elsif (a ->> 'status') is distinct from (e ->> 'status')
          and 'storniert' in (coalesce(a ->> 'status', ''), coalesce(e ->> 'status', ''))
          and public.lohnmonat_geschlossen(a ->> 'monat', v_vor) then
      -- relecture L-D6-R : stornieren (ou dé-stornieren) une retenue d'un mois clos changerait la paie close
      raise exception 'Monat % ist abgeschlossen — zuerst den Monat wieder öffnen', a ->> 'monat'
        using errcode = '42501';
    end if;
  end loop;
  -- relecture L-D6-R : une retenue d'un mois clos ne sort pas de la liste
  if jsonb_typeof(v_alt -> 'lohnabzuege') = 'array' then
    for a in select y from jsonb_array_elements(v_alt -> 'lohnabzuege') y loop
      if jsonb_typeof(a) <> 'object' then continue; end if;
      if not exists (select 1 from jsonb_array_elements(v_neu -> 'lohnabzuege') z
                      where jsonb_typeof(z) = 'object' and z ->> 'id' = a ->> 'id')
         and public.lohnmonat_geschlossen(a ->> 'monat', v_vor) then
        raise exception 'Monat % ist abgeschlossen — zuerst den Monat wieder öffnen', a ->> 'monat'
          using errcode = '42501';
      end if;
    end loop;
  end if;
  return new;
end;
$$;
revoke all on function public.lohndroits_lohnabzug_monat_garde() from public, anon, authenticated;

drop trigger if exists trg_17_lohndroits_lohnabzug_monat on public.app_state;
create trigger trg_17_lohndroits_lohnabzug_monat
  before insert or update on public.app_state
  for each row when (new.key in ('state:fuelreq', 'demo:state:fuelreq'))
  execute function public.lohndroits_lohnabzug_monat_garde();
