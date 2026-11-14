-- =============================================================================
-- M1.ba-02 · T06 (FILE commune, validé par le propriétaire 12.11.2026, voie (A)
-- choisie par M1) — URLAUB ACCORDÉ : RACCOURCIR OU ANNULER. UN 4e GESTE DU
-- MITARBEITER DANS LA GARDE DE state:antraege, DERRIÈRE UN INTERRUPTEUR.
-- =============================================================================
-- CONSTAT : la garde 20261108250600 (app_state_antraege_ma_garde, trg_15v)
--  n'admet que trois gestes du MA sur une ligne existante (AU nachreichen,
--  réponse à une Rückfrage, selbstrueckzug d'une ligne non tranchée). Après
--  l'accord, le MA ne peut donc ni annuler ni raccourcir son Urlaub.
-- CE QUE POSE CE FICHIER (aucun droit neuf, aucune donnée, aucun DELETE) :
--  ① public.abwesenheit_aenderung_nach_genehmigung_an() : l'interrupteur
--    read_from["abwesenheit:aenderung_nach_genehmigung"] = 'an' (le même que
--    l'app, backendFlag.schalterAn) ; STANDARD AUS.
--  ② app_state_antraege_ma_garde() RECRÉÉE mot pour mot + le geste (d) : sur
--    SON Urlaub « genehmigt », seul le champ `aenderung` change
--    {art storno|kuerzen, von, bis, grund 1–1000, am, status 'offen'} ; kuerzen
--    reste dans la période accordée ; jours passés (jour de Berlin) intouchés.
--    AUS : le geste (d) ne s'ouvre pas → la garde est celle du 08.11 à l'identique.
--    Le déclencheur trg_15v n'est PAS touché (même nom de fonction).
-- CE QUI NE CHANGE PAS : la décision (bureau : status, von/bis, Urlaubkonto par
--  urlaubStornieren / urlaubVerbuchen) — hors session MA, la garde ne juge rien.
-- REJOUABLE : create or replace.
-- RETOUR : rejouer la fonction de 20261108250600 ;
--  drop function if exists public.abwesenheit_aenderung_nach_genehmigung_an();
-- BANC : src/__tests__/t06-1112/t06-aenderung-garde-pglite.test.js (20261112418450, n° d A, NUMEROS.md)
-- =============================================================================
create or replace function public.abwesenheit_aenderung_nach_genehmigung_an()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce((select c.value ->> 'abwesenheit:aenderung_nach_genehmigung' = 'an'
                     from public.app_config c where c.key = 'read_from'), false);
$$;
revoke all on function public.abwesenheit_aenderung_nach_genehmigung_an() from public, anon;
grant execute on function public.abwesenheit_aenderung_nach_genehmigung_an() to authenticated, service_role;

create or replace function public.app_state_antraege_ma_garde()
returns trigger
language plpgsql
security definer
set search_path to ''
as $function$
declare
  c_offen  constant text[] := array['eingereicht', 'in_pruefung', 'beantragt', 'pruefung', 'rueckfrage', 'kollege'];
  c_au     constant text[] := array['fileId', 'fname', 'auNachgereicht', 'auVorhanden'];
  c_antw   constant text[] := array['status', 'rueckfrageAntwort', 'rueckfrageAntwortAm'];
  c_zurueck constant text[] := array['status', 'zurueckGrund', 'zurueckgezogenVon', 'zurueckgezogenAm'];
  c_aend   constant text[] := array['art', 'von', 'bis', 'grund', 'am', 'status'];   -- T06 : les champs de la demande d'Änderung
  v_heute  date;
  v_ae     jsonb;
  c_sonst_offen constant text[] := array['kollege', 'beantragt', 'pruefung', 'rueckfrage'];
  -- champs de DÉCISION (posés par la Disposition, abwesenheitTor.entscheiden / wirkung.js) : jamais sur une ligne neuve
  c_entscheid constant text := '^(entschieden|genehmigt|abgelehnt|bearbeitet|storniert|zurueckgezogen|gebucht|kontoGebucht|freigegeben|zurueckGrund$|rueckfrageAntwort|auNachgereicht$)';
  v_claims text := coalesce(current_setting('request.jwt.claims', true), '');
  v_pf     text := case when new.key like 'demo:%' then 'demo:' else '' end;
  v_alt    jsonb;
  v_neu    jsonb;
  v_id     text;
  v_a      jsonb;
  v_b      jsonb;
  v_diff   text[];
  v_txt    text;
  v_gk     text;
  v_st_a   text;
  v_st_b   text;
begin
  v_gk := public.app_state_grundschluessel(new.key);
  if v_gk not in ('state:antraege', 'state:sonstige_antraege') then return new; end if;
  -- hors session client (semis, service_role) : rien à juger
  if v_claims = '' or coalesce(v_claims::jsonb ->> 'role', '') = 'service_role' then return new; end if;
  if not public.app_state_ma_sitzung() then return new; end if;
  if not coalesce((select s.scharf from public.app_state_ma_schalter s limit 1), false) then return new; end if;
  v_alt := public.app_state_ma_json(case when tg_op = 'UPDATE' then old.value
                                         else (select s.value from public.app_state s where s.key = new.key) end);
  v_neu := public.app_state_ma_json(new.value);

  -- state:sonstige_antraege : la schreibregel juge QUI écrit QUOI (le demandeur :
  -- entfallen ; le collègue visé : beantragt/abgelehnt) ; elle ne regardait pas
  -- D'OÙ part le statut. Une ligne déjà tranchée (genehmigt, abgelehnt, umgesetzt,
  -- abgezogen, entfallen) ne change plus de statut par le Mitarbeiter.
  if v_gk = 'state:sonstige_antraege' then
    if jsonb_typeof(v_neu -> 'antraege') is distinct from 'array' then return new; end if;
    for v_id, v_st_a, v_st_b in
      select b.e ->> 'id', coalesce(a.e ->> 'status', ''), coalesce(b.e ->> 'status', '')
        from jsonb_array_elements(v_neu -> 'antraege') b(e)
        join lateral (select x.e from jsonb_array_elements(case when jsonb_typeof(v_alt -> 'antraege') = 'array'
                                                                then v_alt -> 'antraege' else '[]'::jsonb end) x(e)
                       where jsonb_typeof(x.e) = 'object' and x.e ->> 'id' = b.e ->> 'id' limit 1) a on true
       where jsonb_typeof(b.e) = 'object' and coalesce(b.e ->> 'id', '') <> ''
         and (a.e -> 'status') is distinct from (b.e -> 'status')
    loop
      if (v_st_a = any (c_sonst_offen) and v_st_b = 'entfallen')                       -- zurückziehen (tauschZurueckziehen, entfallen)
         or (v_st_a = 'kollege' and v_st_b in ('beantragt', 'abgelehnt')) then         -- le collègue répond (tauschKollegeAntwort)
        continue;
      end if;
      raise exception 'Keine Berechtigung — ein bereits entschiedener Antrag ändert seinen Status nicht durch das Mitarbeiterkonto (%: % → %)',
        v_id, v_st_a, v_st_b using errcode = '42501';
    end loop;
    return new;
  end if;

  if jsonb_typeof(v_neu) is distinct from 'array' then return new; end if;   -- trg_15 juge la forme
  if jsonb_typeof(v_alt) is distinct from 'array' then v_alt := '[]'::jsonb; end if;

  -- une ligne SANS id qui n'existait pas telle quelle : jugée comme une ligne neuve
  if exists (select 1 from jsonb_array_elements(v_neu) b(e)
              where not (jsonb_typeof(b.e) = 'object' and coalesce(b.e ->> 'id', '') <> '')
                and not exists (select 1 from jsonb_array_elements(v_alt) a(e) where a.e = b.e)
                and (jsonb_typeof(b.e) <> 'object' or coalesce(b.e ->> 'status', '') not in ('', 'eingereicht', 'beantragt'))) then
    raise exception 'Keine Berechtigung — das Mitarbeiterkonto reicht einen Antrag ein (eingereicht), es entscheidet ihn nicht (ohne Kennung)'
      using errcode = '42501';
  end if;

  for v_id, v_a, v_b in
    with a as (select distinct on (e ->> 'id') e ->> 'id' k, e
                 from jsonb_array_elements(v_alt) e
                where jsonb_typeof(e) = 'object' and coalesce(e ->> 'id', '') <> ''),
         b as (select distinct on (e ->> 'id') e ->> 'id' k, e
                 from jsonb_array_elements(v_neu) e
                where jsonb_typeof(e) = 'object' and coalesce(e ->> 'id', '') <> '')
    select coalesce(a.k, b.k), a.e, b.e from a full join b on a.k = b.k
     where a.e is distinct from b.e
  loop
    -- une ligne NEUVE : déposée, pas tranchée
    if v_a is null then
      if coalesce(v_b ->> 'status', '') not in ('', 'eingereicht', 'beantragt') then
        raise exception 'Keine Berechtigung — das Mitarbeiterkonto reicht einen Antrag ein (eingereicht), es entscheidet ihn nicht (%)', v_id
          using errcode = '42501';
      end if;
      if exists (select 1 from jsonb_object_keys(v_b) k where k ~ c_entscheid) then
        raise exception 'Keine Berechtigung — ein neuer Antrag trägt keine Entscheidung (%: %)', v_id,
          (select string_agg(k, ', ' order by k) from jsonb_object_keys(v_b) k where k ~ c_entscheid)
          using errcode = '42501';
      end if;
      continue;
    end if;
    -- une ligne qui PART
    if v_b is null then
      raise exception 'Keine Berechtigung — ein eingereichter Antrag wird nicht entfernt (%)', v_id
        using errcode = '42501';
    end if;
    -- une ligne CHANGÉE : les clés qui diffèrent
    select coalesce(array_agg(k order by k), '{}') into v_diff
      from (select jsonb_object_keys(v_a) k union select jsonb_object_keys(v_b)) x
     where (v_a -> k) is distinct from (v_b -> k);

    -- (a) AU nachreichen : un Krank sans AU reçoit sa pièce, rien d'autre
    if v_diff <@ c_au
       and coalesce(v_a ->> 'typ', '') = 'krank'
       and coalesce(btrim(v_a ->> 'fileId'), '') = ''
       and (v_a -> 'auVorhanden') is distinct from 'true'::jsonb
       and jsonb_typeof(v_b -> 'fileId') = 'string' and btrim(v_b ->> 'fileId') <> ''
       and (v_b -> 'auVorhanden') = 'true'::jsonb
       -- la pièce est SA pièce : déposée par ce compte (app_state_ma_dateiautor, posé à l'envoi par
       -- trg_16_d4_datei_autor). Une pièce absente (illisible) ou d'un autre : refusée (C.aud-droits, 4bnh).
       and exists (select 1 from public.app_state_ma_dateiautor d
                    where d.key = v_pf || 'file:' || btrim(v_b ->> 'fileId') and d.profil = auth.uid()) then
      continue;
    end if;

    -- (b) réponse à une Rückfrage : retour en « eingereicht » avec sa réponse
    if v_diff <@ c_antw
       and coalesce(v_a ->> 'status', '') = 'rueckfrage'
       and coalesce(v_b ->> 'status', '') = 'eingereicht' then
      v_txt := case when jsonb_typeof(v_b -> 'rueckfrageAntwort') = 'string' then btrim(v_b ->> 'rueckfrageAntwort') end;
      if v_txt is null or length(v_txt) < 1 or length(v_txt) > 1000 then
        raise exception 'Keine Berechtigung — die Antwort auf die Rückfrage braucht einen Text (1–1000 Zeichen) (%)', v_id
          using errcode = '42501';
      end if;
      if v_b ? 'rueckfrageAntwortAm' and jsonb_typeof(v_b -> 'rueckfrageAntwortAm') not in ('string', 'null') then
        raise exception 'Keine Berechtigung — rueckfrageAntwortAm ist ein Zeitpunkt (%)', v_id using errcode = '42501';
      end if;
      continue;
    end if;

    -- (c) selbstrueckzug : une demande non tranchée, reprise avec son motif
    if v_diff <@ c_zurueck
       and coalesce(v_a ->> 'status', '') = any (c_offen)
       and coalesce(v_b ->> 'status', '') = 'storniert'
       and jsonb_typeof(v_b -> 'zurueckGrund') = 'string' and btrim(v_b ->> 'zurueckGrund') <> '' then
      continue;
    end if;

    -- (d) T06 · « Änderung beantragen » sur SON Urlaub GENEHMIGT (derrière
    --     read_from["abwesenheit:aenderung_nach_genehmigung"] = "an", STANDARD AUS) :
    --     seul le champ `aenderung` change ; il porte art storno|kuerzen, un motif
    --     (1–1000), status « offen », et des dates DANS la période accordée ; les
    --     jours passés (jour de Berlin) ne bougent pas. La décision reste au bureau.
    if v_diff = array['aenderung']
       and public.abwesenheit_aenderung_nach_genehmigung_an()
       and coalesce(v_a ->> 'status', '') = 'genehmigt'
       and coalesce(v_a ->> 'typ', '') = 'urlaub'
       and jsonb_typeof(v_b -> 'aenderung') = 'object' then
      v_ae := v_b -> 'aenderung';
      v_heute := (now() at time zone 'Europe/Berlin')::date;
      if not (select coalesce(bool_and(k = any (c_aend)), true) from jsonb_object_keys(v_ae) k) then
        raise exception 'Keine Berechtigung — die Änderung trägt nur art, von, bis, grund, am, status (%)', v_id using errcode = '42501';
      end if;
      if coalesce(v_ae ->> 'status', '') <> 'offen' then
        raise exception 'Keine Berechtigung — das Mitarbeiterkonto beantragt eine Änderung (offen), es entscheidet sie nicht (%)', v_id using errcode = '42501';
      end if;
      v_txt := case when jsonb_typeof(v_ae -> 'grund') = 'string' then btrim(v_ae ->> 'grund') end;
      if v_txt is null or length(v_txt) < 1 or length(v_txt) > 1000 then
        raise exception 'Keine Berechtigung — die Änderung braucht einen Grund (1–1000 Zeichen) (%)', v_id using errcode = '42501';
      end if;
      begin
        if v_ae ->> 'art' = 'storno' then
          if (v_a ->> 'von')::date < v_heute then
            raise exception 'Keine Berechtigung — vergangene Urlaubstage können nicht geändert werden (%)', v_id using errcode = '42501';
          end if;
          continue;
        elsif v_ae ->> 'art' = 'kuerzen' then
          if (v_ae ->> 'von')::date < (v_a ->> 'von')::date or (v_ae ->> 'bis')::date > coalesce(v_a ->> 'bis', v_a ->> 'von')::date
             or (v_ae ->> 'bis')::date < (v_ae ->> 'von')::date
             or ((v_ae ->> 'von')::date = (v_a ->> 'von')::date and (v_ae ->> 'bis')::date = coalesce(v_a ->> 'bis', v_a ->> 'von')::date) then
            raise exception 'Keine Berechtigung — Verkürzen geht nur innerhalb des genehmigten Zeitraums (%)', v_id using errcode = '42501';
          end if;
          -- jours passés : le début reste, et la fin ne remonte pas avant hier
          if (v_a ->> 'von')::date < v_heute
             and ((v_ae ->> 'von')::date <> (v_a ->> 'von')::date or (v_ae ->> 'bis')::date < least(v_heute - 1, coalesce(v_a ->> 'bis', v_a ->> 'von')::date)) then
            raise exception 'Keine Berechtigung — vergangene Urlaubstage können nicht geändert werden (%)', v_id using errcode = '42501';
          end if;
          continue;
        end if;
      exception when invalid_datetime_format or datetime_field_overflow then
        raise exception 'Keine Berechtigung — die Änderung braucht gültige Daten (%)', v_id using errcode = '42501';
      end;
      raise exception 'Keine Berechtigung — unbekannte Änderung (%)', v_id using errcode = '42501';
    end if;

    raise exception 'Keine Berechtigung — ein eingereichter Antrag ändert sich für das Mitarbeiterkonto nur durch AU nachreichen, Antwort auf eine Rückfrage, Zurückziehen oder (eingeschaltet) eine Änderung beantragen (%: %)',
      v_id, array_to_string(v_diff, ', ')
      using errcode = '42501';
  end loop;
  return new;
end $function$;

revoke all on function public.app_state_antraege_ma_garde() from public, anon, authenticated, service_role;
comment on function public.app_state_antraege_ma_garde() is
  'B.k5 · 250600 + T06 : le Mitarbeiter ne juge pas sa propre Abwesenheit — ligne neuve eingereicht/beantragt ; ligne existante seulement par AU nachreichen, réponse à une Rückfrage, selbstrueckzug, et (interrupteur abwesenheit:aenderung_nach_genehmigung) la demande d''Änderung d''un Urlaub genehmigt ; jamais retirée.';
