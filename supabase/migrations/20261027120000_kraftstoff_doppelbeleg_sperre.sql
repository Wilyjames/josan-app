-- =============================================================================
-- ORDRE DU INHABER (27.10.2026, Release 3.2) — UN MÊME TANKBELEG NE S'ENVOIE
-- PAS DEUX FOIS, AUSSI CÔTÉ SERVEUR.
-- =============================================================================
-- Le client refuse à chaque chemin d'envoi (kraftstoff/repository.js
-- `doppelTor` : app du salarié, Postfach Dispo/LN, Nachreichen) un Beleg
-- CERTAINEMENT déjà envoyé (kraftstoff/doppelbeleg.js `einreichDoppel`). Ce
-- déclencheur tient la même règle pour toute écriture qui contournerait le
-- client.
--
-- LE SEUL CHEMIN D'ÉCRITURE : les Tankbelege vivent dans app_state, clé
-- 'state:fuelreq' (`belege[]`). Le miroir des tables (RPC tankbeleg_einreichen)
-- est coupé par défaut et n'est appelé qu'APRÈS la porte du client.
--
-- CE QUI EST JUGÉ : un Beleg NOUVEAU (absent de la valeur en place, ou case
-- « fehlt » qui reçoit son justificatif), ou les PARTIES NOUVELLES d'un Beleg
-- qui change (fichiers, empreintes, tickets ajoutés : le Nachreichen). Un
-- Beleg inchangé, ou qui change pour autre chose (Prüfung, corbeille), n'est
-- jamais rejugé : un doublon d'avant ne bloque pas l'écriture d'un autre.
--
-- « LE MÊME » — seulement le certain, comme le client :
--   ① datei    même fichier, ou même empreinte sha256 — l'empreinte d'un
--              fichier NOUVEAU est recalculée ici sur ses octets
--              ('file:<id>'), le client n'est pas cru sur parole ;
--   ② ticket   même numéro de caisse à la même station (lus tous deux) ;
--   ③ einkauf  même jour, même station, montant et litres à 0,01 près
--              (arrondi de l'OCR), et la même heure si elle se lit des deux
--              côtés ;
--   ④ kmstand  même relevé de compteur et même montant (à 0,01 près).
--
-- LA LIBÉRATION : un vrai second Beleg passe si une entrée de
-- `doppelFreigaben` est consommée par lui (`verbrauchtVon` = son id) contre
-- l'un des Belege trouvés. Créer ou modifier une libération est un geste
-- NOMMÉ : `authorize('kraftstoff.doppelbeleg_freigeben')` ; la consommer
-- (`verbrauchtVon` posé une fois) est l'envoi lui-même, ouvert à l'expéditeur.
-- Sans contexte d'authentification (service, migration), rien n'est exigé.
--
-- Refus : SQLSTATE 23514 (check_violation) pour le doublon, 42501 pour la
-- libération sans droit.
--
-- ROLLBACK :
--   drop trigger if exists trg_11_tankbeleg_doppel on public.app_state;
--   drop function if exists public.tankbeleg_doppel_pruefen();
--   drop function if exists public.tankbeleg_doppel_gelesen(jsonb, text);
--   drop function if exists public.tankbeleg_doppel_zahl(jsonb);
--   drop function if exists public.tankbeleg_doppel_sha(text);
--   delete from public.role_permissions where permission = 'kraftstoff.doppelbeleg_freigeben';
--   update public.app_state_ma_schreibregel set regel = regel #- '{teile,doppelVersuche}' #- '{teile,doppelFreigaben}'
--    where muster = 'state:fuelreq';
-- =============================================================================

-- Le droit nommé, pour les rôles qui traitent déjà le carburant.
insert into public.role_permissions (rolle, permission)
select distinct rp.rolle, 'kraftstoff.doppelbeleg_freigeben'
  from public.role_permissions rp
 where rp.permission = 'kraftstoff.bearbeiten'
on conflict do nothing;

-- La règle d'écriture du Mitarbeiter (W4, 20261027040000) garde le reste de
-- 'state:fuelreq' INCHANGÉ : les deux collections neuves y sont nommées.
--  · doppelVersuche — le refus de SON envoi se garde (nouvelle entrée de sa
--    transaction seulement ; il ne la modifie ni ne la retire) ;
--  · doppelFreigaben — il n'en crée aucune ; sur celle de SA transaction, il
--    ne pose que la consommation (verbrauchtVon / verbrauchtAm).
-- (Gardé : un banc qui rejoue les migrations sans la W4 n'a pas la table.)
do $w4$
begin
if to_regclass('public.app_state_ma_schreibregel') is not null then
update public.app_state_ma_schreibregel
   set regel = jsonb_set(jsonb_set(regel,
         '{teile,doppelVersuche}',
         '{"form":"liste","nur_neu":true,"kein_weg":true,"eigen":"fuelreq_tx:transaktionId"}'::jsonb),
         '{teile,doppelFreigaben}',
         '{"form":"liste","kein_neu":true,"kein_weg":true,"eigen":"fuelreq_tx:transaktionId","eigen_regel":{"form":"objekt","rest":{"form":"gleich"},"teile":{"verbrauchtVon":{"form":"frei"},"verbrauchtAm":{"form":"frei"}}}}'::jsonb),
       notiz = notiz || ' R3.2 : le refus de son envoi (doppelVersuche, nouveau seulement), la consommation d''une libération de sa transaction (doppelFreigaben).'
 where muster = 'state:fuelreq';
end if;
end
$w4$;

-- Un champ de ticket ne compte que s'il est LU : présent et absent de
-- `unsicher` (l'OCR dit lui-même ce dont il ne répond pas).
create or replace function public.tankbeleg_doppel_gelesen(t jsonb, feld text)
returns boolean
language sql immutable
set search_path = public, pg_temp
as $$
  select coalesce(t ->> feld, '') <> ''
     and not (jsonb_typeof(t -> 'unsicher') = 'array' and (t -> 'unsicher') ? feld);
$$;

create or replace function public.tankbeleg_doppel_zahl(x jsonb)
returns numeric
language plpgsql immutable
set search_path = public, pg_temp
as $$
begin
  if x is null or jsonb_typeof(x) not in ('number', 'string') then return null; end if;
  return replace(x #>> '{}', ',', '.')::numeric;
exception when others then return null;
end
$$;

-- L'empreinte sha256 (hex) des OCTETS d'un fichier 'file:<id>' (data URL
-- base64). Illisible ou absent : null — le doute ne refuse jamais.
create or replace function public.tankbeleg_doppel_sha(p_datei text)
returns text
language plpgsql stable
security definer
set search_path = public, pg_temp
as $$
declare d text;
begin
  if coalesce(p_datei, '') = '' then return null; end if;
  select value::jsonb ->> 'data' into d from public.app_state where key = 'file:' || p_datei;
  if d is null or position(';base64,' in d) = 0 then return null; end if;
  return encode(sha256(decode(regexp_replace(split_part(d, ',', 2), '\s', '', 'g'), 'base64')), 'hex');
exception when others then return null;
end
$$;

create or replace function public.tankbeleg_doppel_pruefen()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  neu jsonb; alt jsonb := null; alt_belege jsonb := '{}'::jsonb; alt_frei jsonb := '{}'::jsonb;
  b jsonb; ab jsonb; o jsonb; f jsonb; fa jsonb; t jsonb; u jsonb;
  neu_dat text[]; neu_sha text[]; neue_tickets jsonb; km numeric; betrag numeric;
  o_dat text[]; o_sha text[]; treffer text[]; rang text; x text;
begin
  begin neu := new.value::jsonb; exception when others then return new; end;
  if neu is null or jsonb_typeof(neu) <> 'object' then return new; end if;
  -- La valeur EN PLACE, lue dans la table et non dans OLD : l'upsert du client
  -- passe d'abord par le déclencheur BEFORE INSERT, où OLD n'existe pas.
  begin
    select value::jsonb into alt from public.app_state where key = new.key;
  exception when others then alt := null;
  end;
  -- Aucune valeur en place : rien n'a encore été envoyé (premier dépôt, ou
  -- restauration d'une sauvegarde) — rien à comparer.
  if alt is null or jsonb_typeof(alt) <> 'object' then return new; end if;
  select coalesce(jsonb_object_agg(e ->> 'id', e), '{}'::jsonb) into alt_belege
    from jsonb_array_elements(case when jsonb_typeof(alt -> 'belege') = 'array' then alt -> 'belege' else '[]'::jsonb end) e
   where coalesce(e ->> 'id', '') <> '';
  select coalesce(jsonb_object_agg(e ->> 'id', e), '{}'::jsonb) into alt_frei
    from jsonb_array_elements(case when jsonb_typeof(alt -> 'doppelFreigaben') = 'array' then alt -> 'doppelFreigaben' else '[]'::jsonb end) e
   where coalesce(e ->> 'id', '') <> '';

  -- ① la libération est un geste nommé
  if auth.uid() is not null then
    for f in select value from jsonb_array_elements(
        case when jsonb_typeof(neu -> 'doppelFreigaben') = 'array' then neu -> 'doppelFreigaben' else '[]'::jsonb end) loop
      fa := alt_frei -> (f ->> 'id');
      if fa is not null
         and (fa - 'verbrauchtVon' - 'verbrauchtAm') = (f - 'verbrauchtVon' - 'verbrauchtAm')
         and (coalesce(fa ->> 'verbrauchtVon', '') = '' or (fa -> 'verbrauchtVon') = (f -> 'verbrauchtVon')) then
        continue;
      end if;
      if not public.authorize('kraftstoff.doppelbeleg_freigeben') then
        raise exception using errcode = 'insufficient_privilege',
          message = 'Einen zweiten Tankbeleg gibt nur der Kraftstoff-Manager frei (Recht kraftstoff.doppelbeleg_freigeben)',
          detail = coalesce(f ->> 'id', '');
      end if;
    end loop;
  end if;

  -- ② les Belege nouveaux, ou leurs parties nouvelles
  for b in select value from jsonb_array_elements(
      case when jsonb_typeof(neu -> 'belege') = 'array' then neu -> 'belege' else '[]'::jsonb end) loop
    if b is null or jsonb_typeof(b) <> 'object' or coalesce(b ->> 'id', '') = '' then continue; end if;
    if (b -> 'geloescht') = 'true'::jsonb or b ->> 'status' = 'fehlt' then continue; end if;
    ab := alt_belege -> (b ->> 'id');
    if ab = b then continue; end if;
    if ab is not null and ((ab -> 'geloescht') = 'true'::jsonb or ab ->> 'status' = 'fehlt') then
      if (ab -> 'geloescht') = 'true'::jsonb then continue; end if;   -- retour de corbeille : rien de nouveau
      ab := null;                                                                -- la case « fehlt » reçoit son justificatif
    end if;

    select coalesce(array_agg(distinct d), '{}') into neu_dat from (
      select jsonb_array_elements_text(case when jsonb_typeof(b -> 'dateien') = 'array' then b -> 'dateien' else '[]'::jsonb end) d
      union select b ->> 'dateiId'
    ) z where coalesce(d, '') <> ''
      and (ab is null or not (d = coalesce(ab ->> 'dateiId', '')
        or coalesce(jsonb_typeof(ab -> 'dateien') = 'array' and (ab -> 'dateien') ? d, false)));
    select coalesce(array_agg(distinct lower(h)), '{}') into neu_sha from (
      select public.tankbeleg_doppel_sha(d) h from unnest(neu_dat) d
      union select jsonb_array_elements_text(case when jsonb_typeof(b -> 'dateienSha256') = 'array' then b -> 'dateienSha256' else '[]'::jsonb end)
    ) z where coalesce(h, '') <> ''
      and (ab is null or not coalesce(jsonb_typeof(ab -> 'dateienSha256') = 'array' and (ab -> 'dateienSha256') ? lower(h), false));
    select coalesce(jsonb_agg(e), '[]'::jsonb) into neue_tickets
      from jsonb_array_elements(case when jsonb_typeof(b -> 'ocrTickets') = 'array' then b -> 'ocrTickets' else '[]'::jsonb end) e
     where ab is null or not coalesce(jsonb_typeof(ab -> 'ocrTickets') = 'array' and (ab -> 'ocrTickets') @> jsonb_build_array(e), false);
    km := case when ab is null then public.tankbeleg_doppel_zahl(b -> 'kmStand') else null end;
    betrag := public.tankbeleg_doppel_zahl(b -> 'belegBetrag');
    if cardinality(neu_dat) = 0 and cardinality(neu_sha) = 0 and jsonb_array_length(neue_tickets) = 0 and km is null then continue; end if;

    treffer := '{}'; rang := null;
    for o in
      select e from jsonb_array_elements(neu -> 'belege') e
       where jsonb_typeof(e) = 'object' and e ->> 'id' is distinct from b ->> 'id'
         and (e -> 'geloescht') is distinct from 'true'::jsonb and coalesce(e ->> 'status', '') <> 'fehlt'
      union all select ab where ab is not null
    loop
      select coalesce(array_agg(d), '{}') into o_dat from (
        select jsonb_array_elements_text(case when jsonb_typeof(o -> 'dateien') = 'array' then o -> 'dateien' else '[]'::jsonb end) d
        union select o ->> 'dateiId') z where coalesce(d, '') <> '';
      select coalesce(array_agg(lower(h)), '{}') into o_sha from
        jsonb_array_elements_text(case when jsonb_typeof(o -> 'dateienSha256') = 'array' then o -> 'dateienSha256' else '[]'::jsonb end) h;
      x := null;
      if ab is not null and (o ->> 'id') = (b ->> 'id') then
        -- le Beleg lui-même, avant : une page déjà jointe (ses empreintes, et
        -- celles recalculées sur ses fichiers), ou un ticket déjà lu
        o_sha := o_sha || coalesce((select array_agg(lower(h)) from (
          select public.tankbeleg_doppel_sha(d) h from unnest(o_dat) d) z where h is not null), '{}');
        if neu_sha && o_sha then x := 'datei'; end if;
      elsif neu_dat && o_dat or neu_sha && o_sha then x := 'datei';
      end if;
      if x is null then
        for t in select value from jsonb_array_elements(neue_tickets) loop
          for u in select value from jsonb_array_elements(case when jsonb_typeof(o -> 'ocrTickets') = 'array' then o -> 'ocrTickets' else '[]'::jsonb end) loop
            if public.tankbeleg_doppel_gelesen(t, 'ticketNr') and public.tankbeleg_doppel_gelesen(u, 'ticketNr')
               and public.tankbeleg_doppel_gelesen(t, 'station') and public.tankbeleg_doppel_gelesen(u, 'station')
               and upper(trim(t ->> 'ticketNr')) = upper(trim(u ->> 'ticketNr'))
               and upper(trim(t ->> 'station')) = upper(trim(u ->> 'station')) then
              x := 'ticket'; exit;
            end if;
            if public.tankbeleg_doppel_gelesen(t, 'datum') and public.tankbeleg_doppel_gelesen(u, 'datum')
               and public.tankbeleg_doppel_gelesen(t, 'station') and public.tankbeleg_doppel_gelesen(u, 'station')
               and public.tankbeleg_doppel_gelesen(t, 'betrag') and public.tankbeleg_doppel_gelesen(u, 'betrag')
               and public.tankbeleg_doppel_gelesen(t, 'menge') and public.tankbeleg_doppel_gelesen(u, 'menge')
               and upper(trim(t ->> 'datum')) = upper(trim(u ->> 'datum'))
               and upper(trim(t ->> 'station')) = upper(trim(u ->> 'station'))
               and abs(public.tankbeleg_doppel_zahl(t -> 'betrag') - public.tankbeleg_doppel_zahl(u -> 'betrag')) <= 0.01
               and abs(public.tankbeleg_doppel_zahl(t -> 'menge') - public.tankbeleg_doppel_zahl(u -> 'menge')) <= 0.01
               and not (public.tankbeleg_doppel_gelesen(t, 'uhrzeit') and public.tankbeleg_doppel_gelesen(u, 'uhrzeit')
                        and trim(t ->> 'uhrzeit') <> trim(u ->> 'uhrzeit')) then
              x := 'einkauf'; exit;
            end if;
          end loop;
          exit when x is not null;
        end loop;
      end if;
      if x is null and km is not null and (o ->> 'id') is distinct from (b ->> 'id')
         and public.tankbeleg_doppel_zahl(o -> 'kmStand') = km
         and abs(coalesce(betrag, -1) - coalesce(public.tankbeleg_doppel_zahl(o -> 'belegBetrag'), -2)) <= 0.01 then
        x := 'kmstand';
      end if;
      if x is not null then treffer := treffer || (o ->> 'id'); rang := coalesce(rang, x); end if;
    end loop;

    if cardinality(treffer) = 0 then continue; end if;
    if exists (select 1 from jsonb_array_elements(
        case when jsonb_typeof(neu -> 'doppelFreigaben') = 'array' then neu -> 'doppelFreigaben' else '[]'::jsonb end) fr
       where fr ->> 'verbrauchtVon' = b ->> 'id' and (fr ->> 'gegenBelegId') = any (treffer)) then
      continue;
    end if;
    raise exception using errcode = 'check_violation',
      message = 'Dieser Tankbeleg wurde bereits eingereicht',
      detail = (b ->> 'id') || ' → ' || array_to_string(treffer, ',') || ' (' || rang || ')';
  end loop;
  return new;
end
$$;

-- 27.10.2026 A01 : fonction trigger fermée à authenticated (invariant db-test A01).
revoke all on function public.tankbeleg_doppel_pruefen() from public, anon, authenticated;

comment on function public.tankbeleg_doppel_pruefen() is
  'Ordre du Inhaber 27.10.2026 (R3.2) : un Tankbeleg certainement déjà envoyé (même fichier ou empreinte, même ticket, même achat, même compteur) est refusé, sauf libération consommée (doppelFreigaben, droit kraftstoff.doppelbeleg_freigeben). Juge seulement les Belege nouveaux et les parties nouvelles. Le client tient la même règle (kraftstoff/doppelbeleg.js einreichDoppel).';

drop trigger if exists trg_11_tankbeleg_doppel on public.app_state;
create trigger trg_11_tankbeleg_doppel
  before insert or update on public.app_state
  for each row when (new.key = 'state:fuelreq')
  execute function public.tankbeleg_doppel_pruefen();
