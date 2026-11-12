-- ============================================================
--  M2.reste-non-fait · 12.11.2026 · WORTLAUT 523 ① — LE DOSSIER KRAFTSTOFF
--  PAR MITARBEITER, ARCHIVÉ PAR SEMAINE (interrupteur AUS
--  read_from["kraftstoff:wochen_archiv"]). Numéro 20261112431150 attribué par M2
--  (travail/NUMEROS.md), remplace le provisoire 20261112421500 (jamais posé).
--
--  « pour le krafstoß il doit avoir un dossier pour les mitarbeiter qui
--  archive leurr consomation de carburant par semaine avec leur estimation »
--  Clause : « chaque semaine passée est figée dans le dossier et reste
--  lisible, la semaine en cours vit ».
--
--  L'archive vit dans state:fuelreq, champ `wochenArchiv` (un tableau : une
--  entrée par semaine × Mitarbeiter, id « <semaine>|<maId> »), écrit par la
--  porte kraftstoff/repository.js#wocheArchivieren (droit « kraftstoff »).
--
--  CE QUE POSE CETTE MIGRATION
--   ① app_state_eigen_spec['state:fuelreq'] reçoit un teil NEUF
--      {feld: wochenArchiv, eigen: {felder: [maId]}} SANS « schreiben » :
--      le Mitarbeiter LIT ses seules lignes (les autres lui restent cachées)
--      et n'en écrit aucune (modus « nein » : 42501 s'il en change une).
--      Avant cette migration, le champ n'était pas dans la part du MA : il ne
--      le voyait pas du tout. Aucun droit retiré.
--   ② einsatzleitung_ohne (422100) reçoit les montants de wochenArchiv : le
--      même masque que les autres € Kraftstoff, actif seulement quand
--      kraftstoff:geld_einsatzleitung_maske = 'an'.
--   ③ la SEMAINE FIGÉE côté serveur : une fonction appelée par la garde
--      existante trg_11 (BEFORE INSERT/UPDATE de state:fuelreq), aucun déclencheur neuf. Interrupteur 'an' : chaque
--      entrée wochenArchiv déjà en place est REMISE telle qu'elle était (même
--      si l'écriture l'efface ou la change) ; une entrée neuve passe. Rien
--      n'est refusé (même doctrine que 20261111422300) ; service_role et
--      migrations ne sont pas touchés. AUS : la fonction rend NEW intact.
--
--  Aucune donnée existante réécrite. Rejouable.
--  Fiche : docs/schalter/kraftstoff-wochen-archiv.md.
--  ROLLBACK : rejouer tankbeleg_doppel_pruefen de 20261111422300 (sans l'appel), puis
--             drop function if exists public.kraftstoff_wochenarchiv_fest(text, text);
--             update public.app_state_eigen_spec set spec = jsonb_set(spec, '{teile}',
--               (select coalesce(jsonb_agg(t), '[]'::jsonb) from jsonb_array_elements(spec -> 'teile') t
--                 where t ->> 'feld' <> 'wochenArchiv')) where grundschluessel = 'state:fuelreq';
--             (les chemins wochenArchiv de einsatzleitung_ohne sont inertes sans le champ)
-- ============================================================

do $$
begin
  if not exists (select 1 from public.app_state_eigen_spec
                  where grundschluessel = 'state:fuelreq' and jsonb_typeof(spec -> 'teile') = 'array') then
    raise exception 'm2 523① : la part de state:fuelreq (teile) est attendue';
  end if;
end $$;

-- ① la part du Mitarbeiter : ses lignes de l'archive, en lecture seule
update public.app_state_eigen_spec s
   set spec = jsonb_set(s.spec, '{teile}', (s.spec -> 'teile')
         || '[{"feld": "wochenArchiv", "eigen": {"felder": ["maId"]}}]'::jsonb),
       notiz = coalesce(s.notiz || ' · ', '')
               || 'M2 523① 12.11.2026 : wochenArchiv, le MA lit ses semaines archivées, n''écrit rien.'
 where s.grundschluessel = 'state:fuelreq'
   and not exists (select 1 from jsonb_array_elements(s.spec -> 'teile') t where t ->> 'feld' = 'wochenArchiv');

-- ② le masque de l'Einsatzleitung (règle 1 de 422100 : des feuilles qu'on retire)
update public.app_state_eigen_spec s
   set spec = jsonb_set(s.spec, '{einsatzleitung_ohne,0,pfade}', (s.spec #> '{einsatzleitung_ohne,0,pfade}') || (
         select jsonb_agg(p) from (values
           ('["wochenArchiv","*","ausgezahlt"]'::jsonb), ('["wochenArchiv","*","ohneAuto"]'::jsonb),
           ('["wochenArchiv","*","rest"]'::jsonb), ('["wochenArchiv","*","restSchaetzung"]'::jsonb),
           ('["wochenArchiv","*","schaetzung","eur"]'::jsonb),
           ('["wochenArchiv","*","ausserhalb","materialabholung"]'::jsonb), ('["wochenArchiv","*","ausserhalb","werkstatt"]'::jsonb),
           ('["wochenArchiv","*","ausserhalb","buero"]'::jsonb), ('["wochenArchiv","*","ausserhalb","sonstiges"]'::jsonb),
           ('["wochenArchiv","*","ausserhalb","summe"]'::jsonb)) v(p)))
 where s.grundschluessel = 'state:fuelreq'
   and jsonb_typeof(s.spec #> '{einsatzleitung_ohne,0,pfade}') = 'array'
   and not (s.spec #> '{einsatzleitung_ohne,0,pfade}') @> '[["wochenArchiv","*","ausgezahlt"]]'::jsonb;

-- ③ la semaine figée : une fonction de VALEUR (pas de déclencheur neuf : le banc hygiene-base compte
--    ceux de app_state, et la sonde dokumente_wache_probe les recopie). Elle est appelée par la garde
--    existante trg_11 (tankbeleg_doppel_pruefen, BEFORE INSERT/UPDATE de state:fuelreq), dont le corps de
--    20261111422300 est repris À L'IDENTIQUE avec cet appel juste après celui de 422300 (même modèle).
--    Les gardes trg_17 (lohndroits) ne sont pas touchées (banc lauf4/wache-sonden-t26 ④).
create or replace function public.kraftstoff_wochenarchiv_fest(p_key text, p_wert text)
returns text
language plpgsql stable security definer
set search_path = public, pg_temp
as $fn$
declare
  v_claims text := coalesce(current_setting('request.jwt.claims', true), '');
  v_alt jsonb; v_neu jsonb; v_aus jsonb := '[]'::jsonb; v_ids jsonb := '[]'::jsonb;
  e jsonb; v_id text;
begin
  if not coalesce((select c.value ->> 'kraftstoff:wochen_archiv' = 'an' from public.app_config c where c.key = 'read_from'), false) then
    return null;
  end if;
  if v_claims = '' or coalesce(v_claims::jsonb ->> 'role', '') = 'service_role' then return null; end if;
  if public.app_state_grundschluessel(p_key) <> 'state:fuelreq' then return null; end if;
  begin
    v_neu := p_wert::jsonb;
    select s.value::jsonb into v_alt from public.app_state s where s.key = p_key;
  exception when others then return null;   -- illisible : les autres gardes en jugent
  end;
  if v_alt is null or jsonb_typeof(v_alt -> 'wochenArchiv') <> 'array' or jsonb_typeof(v_neu) <> 'object' then return null; end if;
  -- les entrées d'avant, dans leur ordre, telles qu'elles étaient
  for e in select x.e from jsonb_array_elements(v_alt -> 'wochenArchiv') with ordinality x(e, n) order by x.n loop
    v_aus := v_aus || jsonb_build_array(e);
    if jsonb_typeof(e) = 'object' and coalesce(e ->> 'id', '') <> '' then v_ids := v_ids || to_jsonb(e ->> 'id'); end if;
  end loop;
  -- puis les entrées neuves
  if jsonb_typeof(v_neu -> 'wochenArchiv') = 'array' then
    for e in select x.e from jsonb_array_elements(v_neu -> 'wochenArchiv') with ordinality x(e, n) order by x.n loop
      v_id := case when jsonb_typeof(e) = 'object' then e ->> 'id' end;
      if coalesce(v_id, '') = '' or v_ids ? v_id then continue; end if;
      v_aus := v_aus || jsonb_build_array(e);
      v_ids := v_ids || to_jsonb(v_id);
    end loop;
  end if;
  if (v_neu -> 'wochenArchiv') is not distinct from v_aus then return null; end if;
  return (v_neu || jsonb_build_object('wochenArchiv', v_aus))::text;
end $fn$;
revoke all on function public.kraftstoff_wochenarchiv_fest(text, text) from public, anon, authenticated;
comment on function public.kraftstoff_wochenarchiv_fest(text, text) is
  'M2 523① 12.11.2026 : interrupteur kraftstoff:wochen_archiv = an — rend la valeur où chaque semaine déjà archivée de state:fuelreq.wochenArchiv est remise telle quelle (jamais refusée) ; null = rien à changer (AUS, hors session client, autre clé).';

-- même corps qu'en 20261111422300, plus l'appel après celui de 422300 (trg_11 inchangé) ; l'appel de 422300
-- est gardé par to_regprocedure (même effet quand 422300 est posée, ce qui est le cas en prod)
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
  -- (M2 523① : l'appel de 422300 n'est fait que si sa fonction existe — un monde sans 422300 garde sa conduite d'avant)
  if to_regprocedure('public.kraftstoff_anfrage_server_zeit(text, text)') is not null then
    neu := public.kraftstoff_anfrage_server_zeit(new.key, new.value);
    if neu is not null then new.value := neu::text; end if;
  end if;
  -- M2 523① (20261112431150) : la semaine archivée reste (interrupteur AUS kraftstoff:wochen_archiv ;
  -- AUS, hors session client ou autre clé : la fonction rend null, NEW n'est pas touché).
  x := public.kraftstoff_wochenarchiv_fest(new.key, new.value);
  if x is not null then new.value := x; end if;
  x := null;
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
