-- ============================================================
--  M2.s-flotte · 11.11.2026 · S-FLOTTE-10 = PR-off-c-02 — LA KRAFTSTOFF-ANFRAGE
--  PORTE L'HEURE DU SERVEUR (interrupteur AUS read_from["kraftstoff:server_eingang"]).
--
--  FAUTE (M2.p-off-c, mesurée ; banc ici
--  src/__tests__/m2-s-flotte/s-flotte-10-anfrage-server-zeit-pglite.test.js ①) :
--  une Anfrage écrite depuis un téléphone à l'horloge fausse garde
--  createdAt = l'heure du téléphone ; le module range par ce champ
--  (kraftstoff/logic.js:1301 semaine, :1203 mois) → mauvaise semaine, mauvais
--  mois, « Neueste zuerst » faux. Le serveur ne datait rien.
--
--  RÈGLE (par analogie avec 20261031151200 : « createdAt der Rückgabe setzt der
--  Server ») : une Anfrage NEUVE reçoit eingegangenAm = now() ; si son createdAt
--  manque, est dans le futur (> now()+5 min) ou a plus de 7 jours (plus vieux
--  qu'une file hors ligne), createdAt := now() et l'heure du téléphone va dans
--  createdAtGeraet. Une Anfrage déjà là garde ce que le serveur a posé
--  (eingegangenAm ; createdAt + createdAtGeraet), même si le téléphone renvoie
--  sa copie périmée. Rien n'est refusé, aucune donnée existante réécrite.
--
--  OÙ : PAS de déclencheur neuf (le banc hygiene-base c-eventlog compte ceux
--  de app_state). Le corps de tankbeleg_doppel_pruefen (trg_11, BEFORE
--  INSERT/UPDATE de state:fuelreq, 20261027120000) est repris À L'IDENTIQUE avec
--  un appel en tête ; trg_11 passe AVANT le garde Mitarbeiter trg_15 (sinon la
--  copie périmée du téléphone serait refusée en 42501 — banc ④).
--  Rejouable (aucune garde qui lève). Fiche : docs/schalter/kraftstoff-server-eingang.md.
-- ============================================================

create or replace function public.kraftstoff_anfrage_server_zeit(p_key text, p_wert text)
returns jsonb
language plpgsql stable security definer
set search_path = public, pg_temp
as $fn$
declare
  v_claims text := coalesce(current_setting('request.jwt.claims', true), '');
  v_jetzt  timestamptz := now();
  v_iso    text := to_char(now() at time zone 'utc', 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"');
  v_neu    jsonb;
  v_alt    jsonb;
  v_altz   jsonb;
  v_aus    jsonb := '[]'::jsonb;
  v_e      jsonb;
  v_a      jsonb;
  v_b      jsonb;
  v_ts     timestamptz;
  v_geaendert boolean := false;
begin
  if not coalesce((select c.value ->> 'kraftstoff:server_eingang' = 'an' from public.app_config c where c.key = 'read_from'), false) then
    return null;
  end if;
  -- hors session client (semis, service_role, migration) : rien
  if v_claims = '' or coalesce(v_claims::jsonb ->> 'role', '') = 'service_role' then return null; end if;
  if public.app_state_grundschluessel(p_key) <> 'state:fuelreq' then return null; end if;
  begin v_neu := p_wert::jsonb; exception when others then return null; end;
  if jsonb_typeof(v_neu -> 'anfragen') is distinct from 'array' then return null; end if;
  begin
    select s.value::jsonb into v_alt from public.app_state s where s.key = p_key;
  exception when others then v_alt := null;
  end;
  select coalesce(jsonb_object_agg(x.e ->> 'id', x.e), '{}'::jsonb) into v_altz
    from jsonb_array_elements(case when jsonb_typeof(v_alt -> 'anfragen') = 'array' then v_alt -> 'anfragen' else '[]'::jsonb end) x(e)
   where jsonb_typeof(x.e) = 'object' and coalesce(x.e ->> 'id', '') <> '';
  for v_e in select b.e from jsonb_array_elements(v_neu -> 'anfragen') with ordinality b(e, n) order by b.n loop
    v_b := v_e;
    if jsonb_typeof(v_e) = 'object' and coalesce(v_e ->> 'id', '') <> '' then
      v_a := v_altz -> (v_e ->> 'id');
      if v_a is null then
        v_b := v_e || jsonb_build_object('eingegangenAm', v_iso);
        begin v_ts := (v_e ->> 'createdAt')::timestamptz; exception when others then v_ts := null; end;
        if v_ts is null or v_ts > v_jetzt + interval '5 minutes' or v_ts < v_jetzt - interval '7 days' then
          v_b := v_b || jsonb_build_object('createdAt', v_iso)
                     || case when v_e ? 'createdAt' and (v_e -> 'createdAt') <> 'null'::jsonb
                             then jsonb_build_object('createdAtGeraet', v_e -> 'createdAt') else '{}'::jsonb end;
        end if;
      else
        -- ce que le serveur a posé reste ; une Anfrage d'avant l'interrupteur n'est pas touchée
        v_b := (v_e - 'eingegangenAm' - 'createdAtGeraet')
          || case when v_a ? 'eingegangenAm' then jsonb_build_object('eingegangenAm', v_a -> 'eingegangenAm') else '{}'::jsonb end
          || case when v_a ? 'createdAtGeraet' then jsonb_build_object('createdAt', v_a -> 'createdAt', 'createdAtGeraet', v_a -> 'createdAtGeraet')
                  when v_e ? 'createdAtGeraet' then case when v_a ? 'createdAt' then jsonb_build_object('createdAt', v_a -> 'createdAt') else '{}'::jsonb end
                  else '{}'::jsonb end;
      end if;
    end if;
    if v_b is distinct from v_e then v_geaendert := true; end if;
    v_aus := v_aus || jsonb_build_array(v_b);
  end loop;
  if not v_geaendert then return null; end if;
  return v_neu || jsonb_build_object('anfragen', v_aus);
end $fn$;
revoke all on function public.kraftstoff_anfrage_server_zeit(text, text) from public, anon, authenticated;

create or replace function public.tankbeleg_doppel_pruefen()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $fn$
declare
  neu jsonb; alt jsonb := null; alt_belege jsonb := '{}'::jsonb; alt_frei jsonb := '{}'::jsonb;
  b jsonb; ab jsonb; o jsonb; f jsonb; fa jsonb; t jsonb; u jsonb;
  neu_dat text[]; neu_sha text[]; neue_tickets jsonb; km numeric; betrag numeric;
  o_dat text[]; o_sha text[]; treffer text[]; rang text; x text;
begin
  -- S-FLOTTE-10 = PR-off-c-02 (20261111422300) : l'heure du serveur sur les Anfragen,
  -- AVANT les gardes (trg_15 compare au serveur ce que le téléphone renvoie).
  -- Interrupteur AUS : la fonction ne rend rien, NEW n'est pas touché.
  neu := public.kraftstoff_anfrage_server_zeit(new.key, new.value);
  if neu is not null then new.value := neu::text; end if;
  neu := null;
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
$fn$
;
