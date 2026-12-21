-- =============================================================================
-- 20261130198100 · M3 vague 4 G4, 30.11.2026 · point 2 (L6) — L'EXEMPTION WIDERRUF NE VAUT QUE POUR LE DERNIER
--   PROTOCOLE DU VÉHICULE.
-- =============================================================================
-- CONSTAT : public.fuhrpark_protokoll_pflicht (trg_17 ; corps prod 196200, md5 prosrc b93c29ad74bcdac20f2221b7903ed164)
--  exempte des gardes du permis (fs_sperre) et du TÜV (tuev_sperre) le couple (véhicule, main d'avant) de TOUT protocole
--  qui passe « widerrufen » dans l'écriture (194000 l'a déjà réduit à la main d'avant). Mais le navigateur
--  (fuhrpark/repository.js#protokollWiderrufen) ne révoque QUE le dernier protocole non révoqué du véhicule : « Für dieses
--  Fahrzeug gibt es ein neueres Protokoll — dieses hier lässt sich nicht mehr widerrufen ». Une écriture forgée (REST,
--  onglet ancien) qui révoque un PV ANCIEN — une Rückgabe d'il y a des mois par un homme au permis expiré — rend le
--  véhicule à cet homme sans aucun jugement, alors que l'app ne peut pas produire ce geste.
-- CORRECTIF (le seul cas légitime) : l'exemption exige en plus qu'aucun protocole PLUS LOIN dans la liste de l'ancienne
--  valeur, du même fahrzeugId (égalité JSON, comme === en JS), ne soit non révoqué (faux au sens JS : absent, null,
--  false, 0, ""). C'est la règle `spaeter` du navigateur, lue sur la même valeur (l'état lu juste avant l'écriture).
--  Rien d'autre ne change : signature PV, permis, TÜV, upsert, périodes, messages.
-- SANS INTERRUPTEUR NEUF : durcissement à effet nul mesuré (derrière fs_sperre / tuev_sperre, AN en prod).
-- MESURE PROD (30.11 ~16:2xZ, lecture seule, agrégats, state:fuhrpark) : 15 protocoles, 1 révoqué ; 0 protocole révoqué
--  alors qu'un protocole plus loin dans la liste, du même véhicule, existait déjà (ts < widerrufTs) et n'était pas
--  révoqué ⇒ aucun Widerruf passé n'aurait été refusé ; l'app ne peut pas en produire.
-- DROITS : re-émis à l'identique (SECURITY DEFINER, search_path public, pg_temp ; revoke all from public, anon,
--  authenticated) ; trigger trg_17 inchangé ; commentaire mis à jour. Aucun DELETE, aucun DROP. Rejouable.
-- CONTRÔLE AVANT POSE (prod, lecture seule) : select md5(prosrc) from pg_proc where proname = 'fuhrpark_protokoll_pflicht';
--  attendu AVANT : b93c29ad74bcdac20f2221b7903ed164 ; APRÈS : 0a2f0c127f31c7ad2968454a1069ee5c. Toute autre valeur avant : NE PAS poser.
-- INVERSE (JAMAIS JOUÉ D'OFFICE) : supabase/rollback/20261130198100_g4_widerruf_letztes_protokoll_inverse.sql.
-- BANC : src/__tests__/v4-g4/widerruf-letztes-protokoll-pglite.test.js ; voisins audit-l6 (161400, 194000) et v4-g1 (196200).
-- =============================================================================

create or replace function public.fuhrpark_protokoll_pflicht()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_claims text := coalesce(current_setting('request.jwt.claims', true), '');
  v_neu    jsonb;
  v_alt    jsonb;
  v_vroh   text;
  v_v      jsonb;
  v_heute  date := (now() at time zone 'Europe/Berlin')::date;
  v_bis    date;
  r        record;
  v_wer    text[] := '{}';
  v_ma     text;
  v_gb     text;
  v_zurueck text[] := '{}';
  v_fs     boolean;          -- 196200 : read_from["fuhrpark:fs_sperre_server_1130"]
  v_tuev   boolean;          -- 196200 : read_from["fuhrpark:tuev_sperre_server_1130"]
  v_tfz    text[] := '{}';   -- 196200 : les véhicules mis dans une main (Übernahme neuve, Zuordnung directe)
  v_tt     date;
  v_tv     date;
  v_tb     date;
  v_fz     jsonb;
begin
  if v_claims = '' or coalesce(v_claims::jsonb ->> 'role', '') = 'service_role' then return new; end if;
  if public.app_state_grundschluessel(new.key) <> 'state:fuhrpark' then return new; end if;
  begin
    v_neu := new.value::jsonb;
    v_alt := case when tg_op = 'UPDATE' then old.value::jsonb else '{}'::jsonb end;
    -- 161400 ① : le chemin upsert (insert … on conflict do update, supabase.js) passe par le BEFORE
    -- INSERT avec un OLD vide — la ligne en place est le vrai OLD ; une clé vraiment neuve : {}.
    if tg_op = 'INSERT' then
      select s.value::jsonb into v_alt from public.app_state s where s.key = new.key;
    end if;
  exception when others then return new;   -- illisible : d'autres gardiens jugent
  end;
  if jsonb_typeof(v_neu) <> 'object' then return new; end if;
  if v_alt is null or jsonb_typeof(v_alt) <> 'object' then v_alt := '{}'::jsonb; end if;

  -- les protocoles NEUFS (id présent, inconnu de l'ancienne valeur)
  for r in
    select x e
      from jsonb_array_elements(case when jsonb_typeof(v_neu -> 'protokolle') = 'array' then v_neu -> 'protokolle' else '[]'::jsonb end) x
     where jsonb_typeof(x) = 'object'
       and nullif(btrim(coalesce(x ->> 'id', '')), '') is not null
       and not exists (select 1
                         from jsonb_array_elements(case when jsonb_typeof(v_alt -> 'protokolle') = 'array' then v_alt -> 'protokolle' else '[]'::jsonb end) y
                        where jsonb_typeof(y) = 'object' and y ->> 'id' = x ->> 'id')
  loop
    if nullif(btrim(coalesce(r.e ->> 'unterschriftId', '')), '') is null then
      raise exception 'Unterschrift auf dem Telefon ist Pflicht' using errcode = '42501';
    end if;
    if r.e ->> 'art' = 'uebernahme'
       and coalesce(r.e -> 'widerrufen', 'null'::jsonb) in ('null'::jsonb, 'false'::jsonb)
       and nullif(btrim(coalesce(r.e ->> 'maId', '')), '') is not null then
      v_wer := v_wer || (r.e ->> 'maId');
    end if;
    -- 196200 : la remise des clés (protokollAnlegen, art uebernahme) — jugée au TÜV, quel que soit le conducteur
    if r.e ->> 'art' = 'uebernahme'
       and coalesce(r.e -> 'widerrufen', 'null'::jsonb) in ('null'::jsonb, 'false'::jsonb)
       and nullif(r.e ->> 'fahrzeugId', '') is not null then
      v_tfz := v_tfz || (r.e ->> 'fahrzeugId');
    end if;
  end loop;

  v_fs := coalesce((select c.value ->> 'fuhrpark:fs_sperre_server_1130' = 'an' from public.app_config c where c.key = 'read_from'), false);
  v_tuev := coalesce((select c.value ->> 'fuhrpark:tuev_sperre_server_1130' = 'an' from public.app_config c where c.key = 'read_from'), false);
  if not v_fs and not v_tuev then
    return new;
  end if;

  -- 161400 ② : un Widerruf rend le véhicule à la main d'avant — une révocation passe toujours.
  -- 194000 : l'exemption ne vaut QUE pour le couple (véhicule, main d'avant) du protocole révoqué,
  -- lu dans l'ANCIENNE valeur (comme repository.js#protokollWiderrufen : `mitarbeiterIdVorher` s'il
  -- est écrit, sinon pour une Rückgabe celui qui l'a rendue, sinon personne). Un Widerruf qui pose
  -- le véhicule chez un tiers est jugé comme toute Zuordnung.
  -- 198100 (M3 vague 4 G4, L6) : et seulement pour le DERNIER protocole non révoqué du véhicule dans l'ancienne valeur
  -- (repository.js#protokollWiderrufen refuse « Für dieses Fahrzeug gibt es ein neueres Protokoll » : ordre de la
  -- liste, un PV plus loin dans la liste, même fahrzeugId, non révoqué au sens JS). Un Widerruf d'un PV ancien
  -- n'ouvre plus d'exemption : le véhicule qu'il déplace est jugé comme toute Zuordnung.
  select coalesce(array_agg(distinct (y ->> 'fahrzeugId') || chr(31) || coalesce(
           case when y ? 'mitarbeiterIdVorher'
                then case when jsonb_typeof(y -> 'mitarbeiterIdVorher') in ('string', 'number') then nullif(y ->> 'mitarbeiterIdVorher', '') end
                when y ->> 'art' = 'rueckgabe' then nullif(y ->> 'maId', '')
           end, '')), '{}') into v_zurueck
    from jsonb_array_elements(case when jsonb_typeof(v_neu -> 'protokolle') = 'array' then v_neu -> 'protokolle' else '[]'::jsonb end) x
    join jsonb_array_elements(case when jsonb_typeof(v_alt -> 'protokolle') = 'array' then v_alt -> 'protokolle' else '[]'::jsonb end) y
      on jsonb_typeof(y) = 'object' and y ->> 'id' = x ->> 'id'
     and coalesce(y -> 'widerrufen', 'null'::jsonb) in ('null'::jsonb, 'false'::jsonb)
   where jsonb_typeof(x) = 'object'
     and coalesce(x -> 'widerrufen', 'null'::jsonb) not in ('null'::jsonb, 'false'::jsonb)
     and nullif(y ->> 'fahrzeugId', '') is not null
     and not exists (select 1
                       from jsonb_array_elements(v_alt -> 'protokolle') with ordinality z(e, i)
                      where jsonb_typeof(z.e) = 'object' and z.e -> 'fahrzeugId' = y -> 'fahrzeugId'
                        and coalesce(z.e -> 'widerrufen', 'null'::jsonb) in ('null'::jsonb, 'false'::jsonb, '0'::jsonb, '""'::jsonb)
                        and z.i > (select min(w.i) from jsonb_array_elements(v_alt -> 'protokolle') with ordinality w(e, i)
                                    where jsonb_typeof(w.e) = 'object' and w.e -> 'id' = y -> 'id'));

  -- un véhicule qui change de main (vers un autre homme, pas vers personne)
  for r in
    select x ->> 'mitarbeiterId' ma, x ->> 'id' fz
      from jsonb_array_elements(case when jsonb_typeof(v_neu -> 'fahrzeuge') = 'array' then v_neu -> 'fahrzeuge' else '[]'::jsonb end) x
     where jsonb_typeof(x) = 'object'
       and nullif(btrim(coalesce(x ->> 'mitarbeiterId', '')), '') is not null
       and not (((x ->> 'id') || chr(31) || (x ->> 'mitarbeiterId')) = any (v_zurueck))
       and (x ->> 'mitarbeiterId') is distinct from (
             select y ->> 'mitarbeiterId'
               from jsonb_array_elements(case when jsonb_typeof(v_alt -> 'fahrzeuge') = 'array' then v_alt -> 'fahrzeuge' else '[]'::jsonb end) y
              where jsonb_typeof(y) = 'object' and y -> 'id' = x -> 'id'
              limit 1)
  loop
    v_wer := v_wer || r.ma;
    v_tfz := v_tfz || r.fz;
  end loop;

  -- 196200 (M3 vague 4 G1, C36) · sous read_from["fuhrpark:tuev_sperre_server_1130"] = "an" : la règle du navigateur
  -- (logic.js fahrzeugNutzungssperre : le jour de Berlin de tuevBis AVANT le jour jugé = « abgelaufen »), aux trois
  -- portes qui mettent quelqu'un au volant — protokollAnlegen (Übernahme) et zuordnen (repository.js:326) : le TÜV
  -- à AUJOURD'HUI ; zuordnungPeriodeSpeichern (repository.js:425) : le TÜV au jour de « von » et au jour de « bis »
  -- (sans « bis » : aujourd'hui). Un tuevBis ou une borne illisible (ni date nue, ni horodatage ISO) : rien n'est
  -- refusé (le serveur ne devine pas). Le Widerruf (le couple véhicule / main d'avant, v_zurueck) et la Rückgabe
  -- (aucune main neuve) passent toujours.
  if v_tuev then
    foreach v_ma in array v_tfz loop
      select public._fz_tuev_tag(x -> 'tuevBis') into v_tt
        from jsonb_array_elements(case when jsonb_typeof(v_neu -> 'fahrzeuge') = 'array' then v_neu -> 'fahrzeuge' else '[]'::jsonb end) x
       where jsonb_typeof(x) = 'object' and x ->> 'id' = v_ma limit 1;
      if v_tt is not null and v_tt < v_heute then
        raise exception 'TÜV abgelaufen — Fahrzeug darf nicht genutzt/zugeordnet werden (erst neuen TÜV eintragen)' using errcode = '42501';
      end if;
    end loop;
    -- les périodes NEUVES (id inconnu de l'ancienne valeur) qui mettent un homme au volant, hors Widerruf
    for v_fz in
      select x
        from jsonb_array_elements(case when jsonb_typeof(v_neu -> 'zuordnungen') = 'array' then v_neu -> 'zuordnungen' else '[]'::jsonb end) x
       where jsonb_typeof(x) = 'object'
         and nullif(btrim(coalesce(x ->> 'id', '')), '') is not null
         and nullif(btrim(coalesce(x ->> 'mitarbeiterId', '')), '') is not null
         and not (((x ->> 'fahrzeugId') || chr(31) || (x ->> 'mitarbeiterId')) = any (v_zurueck))
         and not exists (select 1
                           from jsonb_array_elements(case when jsonb_typeof(v_alt -> 'zuordnungen') = 'array' then v_alt -> 'zuordnungen' else '[]'::jsonb end) y
                          where jsonb_typeof(y) = 'object' and y ->> 'id' = x ->> 'id')
    loop
      select public._fz_tuev_tag(x -> 'tuevBis') into v_tt
        from jsonb_array_elements(case when jsonb_typeof(v_neu -> 'fahrzeuge') = 'array' then v_neu -> 'fahrzeuge' else '[]'::jsonb end) x
       where jsonb_typeof(x) = 'object' and x ->> 'id' = v_fz ->> 'fahrzeugId' limit 1;
      continue when v_tt is null;
      v_tv := public._fz_tuev_tag(v_fz -> 'von');
      v_tb := case when coalesce(v_fz ->> 'bis', '') = '' then v_heute else public._fz_tuev_tag(v_fz -> 'bis') end;
      if (v_tv is not null and v_tt < v_tv) or (v_tb is not null and v_tt < v_tb) then
        raise exception 'TÜV abgelaufen — Fahrzeug darf nicht genutzt/zugeordnet werden (erst neuen TÜV eintragen)' using errcode = '42501';
      end if;
    end loop;
  end if;

  if not v_fs or cardinality(v_wer) = 0 then return new; end if;

  select s.value::text into v_vroh from public.app_state s
   where s.key = replace(new.key, 'state:fuhrpark', 'state:verwaltung');
  begin
    v_v := case when v_vroh is null or btrim(v_vroh) = '' then '{}'::jsonb else v_vroh::jsonb end;
  exception when others then v_v := '{}'::jsonb;
  end;
  if jsonb_typeof(v_v) <> 'object' then v_v := '{}'::jsonb; end if;

  foreach v_ma in array v_wer loop
    select k.gueltig_bis into v_gb from public._fz_fs_karte(v_neu, v_v) k where k.ma_id = v_ma limit 1;
    continue when v_gb is null or v_gb !~ '^\d{4}-\d{2}-\d{2}$';
    begin v_bis := v_gb::date; exception when others then v_bis := null; end;
    if v_bis is not null and v_bis < v_heute then
      raise exception 'Führerschein abgelaufen seit % — Fahren ist nicht erlaubt — erst den neuen Führerschein eintragen.',
        to_char(v_bis, 'DD.MM.YYYY') using errcode = '42501';
    end if;
  end loop;
  return new;
end;
$$;
comment on function public.fuhrpark_protokoll_pflicht() is
  'Audit L6 (30.11.2026, corrigé 161400, 194000, 196200 et 198100) : un PV neuf sans Unterschrift est refusé ; sous read_from["fuhrpark:fs_sperre_server_1130"] = "an", une Übernahme ou une Zuordnung vers un homme au permis expiré aussi ; sous read_from["fuhrpark:tuev_sperre_server_1130"] = "an", une Übernahme, une Zuordnung ou une période neuve vers un véhicule au TÜV échu aussi (règle de fahrzeugNutzungssperre). Le chemin upsert relit la ligne en place ; un Widerruf passe toujours quand il révoque le DERNIER protocole non révoqué du véhicule et rend celui-ci à la main d''avant, et seulement alors.';
revoke all on function public.fuhrpark_protokoll_pflicht() from public, anon, authenticated;
