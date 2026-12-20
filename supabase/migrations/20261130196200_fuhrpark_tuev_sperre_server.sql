-- =============================================================================
-- 20261130196200 · M3 vague 4 G1, 30.11.2026 · C36 — LE SERVEUR REFUSE UN VÉHICULE AU TÜV ÉCHU (Übernahme, Zuordnung).
-- =============================================================================
-- DÉFAUT : le refus « TÜV abgelaufen — Fahrzeug darf nicht genutzt/zugeordnet werden » ne vivait qu'au navigateur
--  (fuhrpark/repository.js:326 zuordnen, :425 zuordnungPeriodeSpeichern, :1321 protokollAnlegen ; règle
--  logic.js fahrzeugNutzungssperre). Un onglet ancien, une file hors ligne, un appel REST mettaient quelqu'un au
--  volant d'un véhicule que la loi interdit de rouler. Le permis expiré, lui, est refusé au serveur depuis 160000
--  (fuhrpark:fs_sperre_server_1130).
-- CORRECTIF, SOUS UN INTERRUPTEUR NEUF AUS : read_from["fuhrpark:tuev_sperre_server_1130"] = "an".
--  · public._fz_tuev_tag(jsonb) → date (NEUVE) : le jour de Berlin d'une date (date nue ; horodatage ISO → son jour à
--    Berlin ; autre forme → null), la lecture de 20261130020000 (tick TÜV serveur).
--  · public.fuhrpark_protokoll_pflicht() (trg_17) : create or replace, CORPS DE DÉPART = CORPS PROD (194000, md5 prosrc
--    0068dd782d872abe28ff6b7030616b8d). Sous la clé, la règle du navigateur, mot pour mot :
--      ① une Übernahme NEUVE non révoquée (protokollAnlegen) et un véhicule qui change de main vers un homme hors
--        Widerruf (zuordnen) : refus si le TÜV du véhicule (valeur écrite) est avant AUJOURD'HUI (Berlin) ;
--      ② une période de Zuordnung NEUVE (id inconnu de l'ancienne valeur) vers un homme, hors Widerruf
--        (zuordnungPeriodeSpeichern) : refus si le TÜV est avant le jour de « von », ou avant le jour de « bis » (sans
--        « bis » : aujourd'hui).
--    Le message est celui du navigateur. Le Widerruf (le couple véhicule / main d'avant du protocole révoqué, la même
--    exemption que 194000, période comprise) et la Rückgabe (aucune main neuve) passent toujours. Un tuevBis vide ou
--    illisible ne refuse rien.
--  · Clé fuhrpark:fs_sperre_server_1130 : OCTET POUR OCTET la même règle (les deux clés sont lues ensemble ; AUS et AUS
--    → retour immédiat, comme avant ; sous fs seule, la garde du permis est inchangée). La signature du PV (toujours) :
--    inchangée.
-- MESURE PROD (30.11.2026 ~13:1xZ, lecture seule, agrégats) : 21 véhicules, 14 avec un tuevBis en date nue, 7 sans ;
--  0 véhicule au TÜV échu aujourd'hui ; 15 périodes, toutes avec id et « von » ISO. ⇒ aucun geste refusé à l'allumage.
-- RÉSERVE : l'édition d'une période (zuordnungPeriodeBearbeiten : réouverture, allongement — repository.js:501, :510)
--  reste jugée au navigateur seulement : ce fichier ne juge que les périodes NEUVES.
-- DROITS : re-émis à l'identique (revoke all from public, anon, authenticated) ; trigger trg_17 inchangé. Aucun DELETE,
--  aucun DROP. Rejouable.
-- CONTRÔLE AVANT POSE (prod, lecture seule) : select md5(prosrc) from pg_proc where proname = 'fuhrpark_protokoll_pflicht';
--  attendu AVANT : 0068dd782d872abe28ff6b7030616b8d ; APRÈS : b93c29ad74bcdac20f2221b7903ed164. Toute autre valeur avant : NE PAS poser.
-- INVERSE (JAMAIS JOUÉ D'OFFICE) : supabase/rollback/20261130196200_fuhrpark_tuev_sperre_server_inverse.sql.
-- BANCS : src/__tests__/v4-g1/fuhrpark-tuev-sperre-server-pglite.test.js ; src/__tests__/v3-f2/ (Widerruf, 194000).
-- =============================================================================

create or replace function public._fz_tuev_tag(p jsonb)
returns date
language plpgsql
stable
set search_path = public, pg_temp
as $$
begin
  -- 196200 : le JOUR de Berlin d'une date (logic.js#tageBisBerlin, comme 20261130020000) : une date nue est ce jour ;
  -- un horodatage ISO, son jour à Berlin ; toute autre forme : null (le serveur ne devine pas).
  if jsonb_typeof(p) <> 'string' then return null; end if;
  if p #>> '{}' ~ '^\d{4}-\d{2}-\d{2}$' then return (p #>> '{}')::date; end if;
  if p #>> '{}' ~ '^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2}(\.\d+)?)?(Z|[+-]\d{2}:?\d{2})$' then
    return ((p #>> '{}')::timestamptz at time zone 'Europe/Berlin')::date;
  end if;
  return null;
exception when others then return null;
end;
$$;
revoke all on function public._fz_tuev_tag(jsonb) from public, anon, authenticated;
comment on function public._fz_tuev_tag(jsonb) is
  '20261130196200 (M3 vague 4 G1, C36) : le jour de Berlin d''une date du Fuhrpark (date nue, ou horodatage ISO) ; autre forme : null. Appelée par fuhrpark_protokoll_pflicht.';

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
     and nullif(y ->> 'fahrzeugId', '') is not null;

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
  'Audit L6 (30.11.2026, corrigé 161400, 194000 et 196200) : un PV neuf sans Unterschrift est refusé ; sous read_from["fuhrpark:fs_sperre_server_1130"] = "an", une Übernahme ou une Zuordnung vers un homme au permis expiré aussi ; sous read_from["fuhrpark:tuev_sperre_server_1130"] = "an", une Übernahme, une Zuordnung ou une période neuve vers un véhicule au TÜV échu aussi (règle de fahrzeugNutzungssperre). Le chemin upsert relit la ligne en place ; un Widerruf passe toujours quand il rend le véhicule à la main d''avant du protocole révoqué, et seulement alors.';
revoke all on function public.fuhrpark_protokoll_pflicht() from public, anon, authenticated;
