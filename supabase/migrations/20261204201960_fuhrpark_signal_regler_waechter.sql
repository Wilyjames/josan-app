-- =============================================================================
-- 20261204201960_fuhrpark_signal_regler_waechter.sql — M10-A16, INTÉGRATION 6, DÉCISION M10 45 (lot T6a, clé
-- zwilling:signal_regler_1204). BROUILLON — POSÉ PAR M3 SEULEMENT (après son GO). Plage de l'intégrateur 201900–201990
-- (minute 19 : %15 = 4, permise).
-- Les gardiens SERVEUR du TÜV et du Führerschein lisent le réglage de T6a (netz_signal_regler_tage / _prio, 20261204200700)
-- — SEULEMENT sous la clé AN (netz_signal_regler_an()) ; AUS : v_rt / v_rp restent null, chaque ligne neuve est sautée, la
-- règle d'hier s'applique À L'OCTET. Les DERNIERS corps en vigueur, À L'OCTET, + lignes « -- lot T6a » seulement :
--   · _fz_tuev_soll   (20261130020000) : paliers « 30 » / « 7 » = 2e / 3e seuil ; priorité des paliers 30 / 7 réglée ;
--   · _fz_tuev60_soll (20261204200100, T4+T5) : fenêtre du palier 1 = ]2e seuil ; 1er seuil] ; priorité du palier 1 réglée ;
--   · _fz_fs_soll     (20261130160100) et _fz_fs60_soll (20261204200110, T4+T5) : la même chose pour le Führerschein.
-- Ce qui ne change pas, même sous AN : le jour J et « abgelaufen » restent kritisch ; les LIBELLÉS des paliers (« 60 », « 30 »,
-- « 7 ») dans les clés des cloches (quelle_id : idempotence gardée), les titres et les textes ; les destinataires ; le repos C4
-- (palier « 30 ») ; les ticks, les jobs, les droits (create or replace garde les grant/revoke) ; aucune table, 0 DELETE.
-- DÉCISION M10 62 (A16b) : sous AN, le TEXTE du palier 1 (« weniger als 2 Monaten ») suit le 1er seuil réglé (« in weniger als N
-- Tagen ») ; seuil 60 : le texte d'hier ; AUS : le texte d'hier à l'octet. Les textes des paliers 30 / 7 restent ceux d'hier.
-- Seuils lus : 3 exactement (liste blanche T6a : 60/30/7, bornes 1–180, strictement décroissants), sinon la règle d'hier.
-- Le navigateur (FuhrparkWaechter.jsx) garde ses constantes : sous la clé AN, il peut poser un palier selon le standard ; la clé
-- de la cloche étant la même, la première posée vaut (on conflict do nothing) — dit dans la fiche T6a, question à M3.
-- Ordre de pose : APRÈS 20261204200700 (lecteurs) et 20261204200100 / 200110 (corps T4+T5).
-- Inverse : supabase/rollback/20261204201960_fuhrpark_signal_regler_waechter_inverse.sql (55000 sous la clé ; 4 corps d'avant à
-- l'octet) — à jouer AVANT l'inverse de 20261204200700 et de 200100 / 200110.
-- Banc : src/__tests__/m10-t45/a16-signal-regler-waechter-1204-pglite.test.js
-- =============================================================================

-- _fz_tuev_soll : corps EN VIGUEUR (20261130020000) À L'OCTET + lignes « -- lot T6a »
create or replace function public._fz_tuev_soll(p_s jsonb, p_jetzt timestamptz default now(), p_leitung_ruht boolean default false)
returns table (o_an text, o_quelle text, o_prio text, o_titel text, o_text text, o_ziel jsonb)
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  f        jsonb;
  p        jsonb;
  v_heute  date := (p_jetzt at time zone 'Europe/Berlin')::date;
  v_id     text;
  v_roh    text;
  v_bis    date;
  v_tage   int;
  v_ab     boolean;
  v_stufe  int;
  v_rt     int[];   -- lot T6a : les 3 seuils réglés (hier : —)
  v_rp     text[];   -- lot T6a : la priorité réglée des paliers 30 et 7 (hier : —)
  v_key    text;
  v_bez    text;
  v_datum  text;
  v_ma     text;
  v_emp    text[];
  v_an     text;
  -- norm() (fuhrparkRein.js) : un tableau nu = la liste des véhicules
  v_fz     jsonb := case when jsonb_typeof(p_s) = 'array' then p_s
                         when jsonb_typeof(p_s -> 'fahrzeuge') = 'array' then p_s -> 'fahrzeuge' else '[]'::jsonb end;
  v_pr     jsonb := case when jsonb_typeof(p_s) = 'object' and jsonb_typeof(p_s -> 'protokolle') = 'array'
                         then p_s -> 'protokolle' else '[]'::jsonb end;
begin
  if public.netz_signal_regler_an() then v_rt := public.netz_signal_regler_tage('fahrzeug_tuev_laeuft_ab'); v_rp := array[public.netz_signal_regler_prio('fahrzeug_tuev_laeuft_ab', 2), public.netz_signal_regler_prio('fahrzeug_tuev_laeuft_ab', 3)]; if cardinality(v_rt) is distinct from 3 then v_rt := null; v_rp := null; end if; end if;   -- lot T6a : les paliers et la priorité réglés (zwilling:signal_regler_1204 AN seulement ; AUS : null, la règle d'hier) (hier : —)
  for f in select x from jsonb_array_elements(v_fz) x where jsonb_typeof(x) = 'object' loop
    if jsonb_typeof(f -> 'status') = 'string' and f ->> 'status' = 'stillgelegt' then continue; end if;
    v_id := case when jsonb_typeof(f -> 'id') in ('string', 'number') then f ->> 'id' end;
    if coalesce(v_id, '') = '' then continue; end if;
    v_roh := case when jsonb_typeof(f -> 'tuevBis') = 'string' then f ->> 'tuevBis' end;
    if coalesce(v_roh, '') = '' then continue; end if;
    -- le JOUR de Berlin (logic.js#tageBisBerlin) : une date nue est ce jour ; un horodatage, son jour à Berlin.
    -- Toute autre forme : le navigateur seul en juge (le serveur ne pose rien plutôt que de deviner).
    v_bis := null;
    begin
      if v_roh ~ '^\d{4}-\d{2}-\d{2}$' then
        v_bis := v_roh::date;
      elsif v_roh ~ '^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2}(\.\d+)?)?(Z|[+-]\d{2}:?\d{2})$' then
        v_bis := (v_roh::timestamptz at time zone 'Europe/Berlin')::date;
      end if;
    exception when others then v_bis := null;
    end;
    if v_bis is null then continue; end if;
    v_tage := v_bis - v_heute;
    v_ab := v_tage < 0;
    v_stufe := case when v_ab then 7 when v_tage = 0 then 0 when v_tage <= 7 then 7 when v_tage <= 30 then 30 end;
    if v_rt is not null then v_stufe := case when v_ab then 7 when v_tage = 0 then 0 when v_tage <= v_rt[3] then 7 when v_tage <= v_rt[2] then 30 end; end if;   -- lot T6a : palier « 7 » = 3e seuil, palier « 30 » = 2e seuil (libellés et clés des cloches inchangés) (hier : 7 / 30)
    if v_stufe is null then continue; end if;   -- 31 jours et plus : le palier 60 reste au navigateur
    v_key := 'fz-tuev:' || v_id || ':' || v_roh || ':' || case when v_ab then 'abgelaufen' else v_stufe::text end;
    -- `${f.kennzeichen}${f.name ? " · " + f.name : ""}` — le gabarit JS, valeur absente comprise
    v_bez := case when f -> 'kennzeichen' is null then 'undefined'
                  when jsonb_typeof(f -> 'kennzeichen') = 'null' then 'null'
                  else f ->> 'kennzeichen' end
          || case when jsonb_typeof(f -> 'name') = 'string' and f ->> 'name' <> '' then ' · ' || (f ->> 'name') else '' end;
    v_datum := to_char(v_bis, 'DD.MM.YYYY');
    -- les destinataires (logic.js#fuhrparkGlockeEmpfaenger), dans l'ordre fixe du navigateur
    v_emp := array['dispo:fuhrpark', 'dispo:chefin'];
    select x into p from jsonb_array_elements(v_pr) with ordinality z(x, n)
     where jsonb_typeof(x) = 'object' and x -> 'fahrzeugId' = f -> 'id'
       and (x -> 'widerrufen' is null or x -> 'widerrufen' in ('null'::jsonb, 'false'::jsonb, '0'::jsonb, '""'::jsonb))
     order by n desc limit 1;
    -- FP.2 : le dernier protocole non révoqué, s'il est une Übernahme, nomme le conducteur (clean(maId)) ;
    -- 09-M2 : sinon, TÜV expiré seulement, le miroir `mitarbeiterId`
    v_ma := case when p ->> 'art' = 'uebernahme'
                 then nullif(btrim(regexp_replace(coalesce(p ->> 'maId', ''), '\s+', ' ', 'g')), '') end;
    if v_ma is null and v_ab then
      v_ma := nullif(btrim(regexp_replace(coalesce(f ->> 'mitarbeiterId', ''), '\s+', ' ', 'g')), '');
    end if;
    if v_ma is not null then v_emp := v_emp || ('ma:' || v_ma); end if;
    -- C4 (vorratRuhe.js#ruheEmpfaenger) : la Leitung se tait au palier 30 seulement
    if p_leitung_ruht and not v_ab and v_stufe = 30 then
      v_emp := array_remove(v_emp, 'dispo:chefin');
    end if;
    foreach v_an in array v_emp loop
      o_an := v_an;
      o_quelle := left(v_key || ':' || v_an, 160);   -- glocke_senden coupe à 160
      o_prio := case when v_ab or v_stufe <= 7 then 'kritisch' else 'wichtig' end;
      if v_rp is not null and not v_ab and v_stufe <> 0 then o_prio := case when v_stufe = 7 then v_rp[2] else v_rp[1] end; end if;   -- lot T6a : priorité réglée (J et abgelaufen restent kritisch) (hier : —)
      o_titel := case when v_ab then 'TÜV ist ABGELAUFEN' when v_stufe = 0 then 'TÜV läuft HEUTE ab'
                      when v_stufe <= 7 then 'TÜV läuft JETZT ab' else 'TÜV-Termin planen' end;
      o_text := v_bez || ' — ' || case when v_ab then 'TÜV ist ABGELAUFEN (' || v_datum || ').'
                                     when v_stufe = 0 then 'TÜV läuft HEUTE ab (' || v_datum || ').'
                                     when v_stufe = 7 then 'TÜV läuft in weniger als 1 Woche ab (' || v_datum || ').'
                                     else 'TÜV läuft in weniger als 1 Monat ab (' || v_datum || ').' end;
      o_ziel := case when v_an like 'ma:%' then '{"tab": "profil"}'::jsonb else '{"view": "fzwartung"}'::jsonb end;
      return next;
    end loop;
  end loop;
end $$;

-- _fz_tuev60_soll : corps EN VIGUEUR (20261204200100) À L'OCTET + lignes « -- lot T6a »
create or replace function public._fz_tuev60_soll(p_s jsonb, p_jetzt timestamptz default now())
returns table (o_an text, o_quelle text, o_prio text, o_titel text, o_text text, o_ziel jsonb)
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  f        jsonb;
  p        jsonb;
  v_heute  date := (p_jetzt at time zone 'Europe/Berlin')::date;
  v_id     text;
  v_roh    text;
  v_bis    date;
  v_tage   int;
  v_rt     int[];   -- lot T6a (hier : —)
  v_rp     text;   -- lot T6a (hier : —)
  v_key    text;
  v_bez    text;
  v_ma     text;
  v_emp    text[];
  v_an     text;
  v_fz     jsonb := case when jsonb_typeof(p_s) = 'array' then p_s
                         when jsonb_typeof(p_s -> 'fahrzeuge') = 'array' then p_s -> 'fahrzeuge' else '[]'::jsonb end;
  v_pr     jsonb := case when jsonb_typeof(p_s) = 'object' and jsonb_typeof(p_s -> 'protokolle') = 'array'
                         then p_s -> 'protokolle' else '[]'::jsonb end;
begin
  if public.netz_signal_regler_an() then v_rt := public.netz_signal_regler_tage('fahrzeug_tuev_laeuft_ab'); v_rp := public.netz_signal_regler_prio('fahrzeug_tuev_laeuft_ab', 1); if cardinality(v_rt) is distinct from 3 then v_rt := null; v_rp := null; end if; end if;   -- lot T6a : les paliers et la priorité réglés (zwilling:signal_regler_1204 AN seulement ; AUS : null, la règle d'hier) (hier : —)
  for f in select x from jsonb_array_elements(v_fz) x where jsonb_typeof(x) = 'object' loop
    if jsonb_typeof(f -> 'status') = 'string' and f ->> 'status' = 'stillgelegt' then continue; end if;
    v_id := case when jsonb_typeof(f -> 'id') in ('string', 'number') then f ->> 'id' end;
    if coalesce(v_id, '') = '' then continue; end if;
    v_roh := case when jsonb_typeof(f -> 'tuevBis') = 'string' then f ->> 'tuevBis' end;
    if coalesce(v_roh, '') = '' then continue; end if;
    v_bis := null;
    begin
      if v_roh ~ '^\d{4}-\d{2}-\d{2}$' then
        v_bis := v_roh::date;
      elsif v_roh ~ '^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2}(\.\d+)?)?(Z|[+-]\d{2}:?\d{2})$' then
        v_bis := (v_roh::timestamptz at time zone 'Europe/Berlin')::date;
      end if;
    exception when others then v_bis := null;
    end;
    if v_bis is null then continue; end if;
    v_tage := v_bis - v_heute;
    if v_rt is not null then   -- lot T6a : la fenêtre du palier 1 = ]2e seuil ; 1er seuil] (hier : [31 ; 60])
      if v_tage <= v_rt[2] or v_tage > v_rt[1] then continue; end if;   -- lot T6a
    else   -- lot T6a
    continue when v_tage < 31 or v_tage > 60;   -- le palier 60 SEUL (30, 7, 0, abgelaufen : 20261130020000)
    end if;   -- lot T6a
    v_key := 'fz-tuev:' || v_id || ':' || v_roh || ':60';
    v_bez := case when f -> 'kennzeichen' is null then 'undefined'
                  when jsonb_typeof(f -> 'kennzeichen') = 'null' then 'null'
                  else f ->> 'kennzeichen' end
          || case when jsonb_typeof(f -> 'name') = 'string' and f ->> 'name' <> '' then ' · ' || (f ->> 'name') else '' end;
    v_emp := array['dispo:fuhrpark', 'dispo:chefin'];
    select x into p from jsonb_array_elements(v_pr) with ordinality z(x, n)
     where jsonb_typeof(x) = 'object' and x -> 'fahrzeugId' = f -> 'id'
       and (x -> 'widerrufen' is null or x -> 'widerrufen' in ('null'::jsonb, 'false'::jsonb, '0'::jsonb, '""'::jsonb))
     order by n desc limit 1;
    v_ma := case when p ->> 'art' = 'uebernahme'
                 then nullif(btrim(regexp_replace(coalesce(p ->> 'maId', ''), '\s+', ' ', 'g')), '') end;
    if v_ma is not null then v_emp := v_emp || ('ma:' || v_ma); end if;
    foreach v_an in array v_emp loop
      o_an := v_an;
      o_quelle := left(v_key || ':' || v_an, 160);
      o_prio := 'info';
      if v_rp is not null then o_prio := v_rp; end if;   -- lot T6a : priorité réglée du palier 1 (hier : info)
      o_titel := 'TÜV-Termin planen';
      o_text := v_bez || ' — TÜV läuft in weniger als 2 Monaten ab (' || to_char(v_bis, 'DD.MM.YYYY') || ').';
      if v_rt is not null and v_rt[1] <> 60 then o_text := v_bez || ' — TÜV läuft in weniger als ' || v_rt[1] || ' Tagen ab (' || to_char(v_bis, 'DD.MM.YYYY') || ').'; end if;   -- lot T6a (décision M10 62) : le texte du palier 1 suit le 1er seuil réglé ; 60 : le texte d'hier (hier : « 2 Monaten »)
      o_ziel := case when v_an like 'ma:%' then '{"tab": "profil"}'::jsonb else '{"view": "fzwartung"}'::jsonb end;
      return next;
    end loop;
  end loop;
end $$;

-- _fz_fs_soll : corps EN VIGUEUR (20261130160100) À L'OCTET + lignes « -- lot T6a »
create or replace function public._fz_fs_soll(p_fp jsonb, p_v jsonb, p_jetzt timestamptz default now())
returns table (o_an text, o_quelle text, o_prio text, o_titel text, o_text text, o_ziel jsonb)
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  k        record;
  v_heute  date := (p_jetzt at time zone 'Europe/Berlin')::date;
  v_bis    date;
  v_tage   int;
  v_ab     boolean;
  v_stufe  int;
  v_rt     int[];   -- lot T6a (hier : —)
  v_rp     text[];   -- lot T6a (hier : —)
  v_key    text;
  v_wann   text;
  v_name   text;
  v_prio   text;
  v_titel  text;
begin
  if public.netz_signal_regler_an() then v_rt := public.netz_signal_regler_tage('fuehrerschein_laeuft_ab'); v_rp := array[public.netz_signal_regler_prio('fuehrerschein_laeuft_ab', 2), public.netz_signal_regler_prio('fuehrerschein_laeuft_ab', 3)]; if cardinality(v_rt) is distinct from 3 then v_rt := null; v_rp := null; end if; end if;   -- lot T6a : les paliers et la priorité réglés (zwilling:signal_regler_1204 AN seulement ; AUS : null, la règle d'hier) (hier : —)
  for k in select * from public._fz_fs_karte(p_fp, p_v) loop
    continue when k.gueltig_bis is null or k.gueltig_bis !~ '^\d{4}-\d{2}-\d{2}$';
    begin v_bis := k.gueltig_bis::date; exception when others then v_bis := null; end;
    continue when v_bis is null;
    v_tage := v_bis - v_heute;
    v_ab := v_tage < 0;
    v_stufe := case when v_ab or v_tage <= 7 then 7 when v_tage <= 30 then 30 end;
    if v_rt is not null then v_stufe := case when v_ab or v_tage <= v_rt[3] then 7 when v_tage <= v_rt[2] then 30 end; end if;   -- lot T6a : palier « 7 » = 3e seuil, « 30 » = 2e seuil (hier : 7 / 30)
    continue when v_stufe is null;   -- 31 jours et plus : le palier 60 reste au navigateur
    v_key := 'fz-fs:' || k.ma_id || ':' || k.gueltig_bis || ':' || case when v_ab then 'abgelaufen' else v_stufe::text end;
    v_wann := case when v_ab then 'ist ABGELAUFEN (' || k.gueltig_bis || ')'
                   when v_stufe = 7 then 'läuft in weniger als 1 Woche ab (' || k.gueltig_bis || ')'
                   else 'läuft in weniger als 1 Monat ab (' || k.gueltig_bis || ')' end;
    v_prio := case when v_ab or v_stufe <= 7 then 'kritisch' else 'wichtig' end;
    if v_rp is not null and not v_ab and v_tage > 0 then v_prio := case when v_stufe = 7 then v_rp[2] else v_rp[1] end; end if;   -- lot T6a : priorité réglée (J et abgelaufen restent kritisch) (hier : —)
    v_titel := case when v_ab then 'Führerschein ist ABGELAUFEN' else 'Führerschein läuft ab' end;
    -- namenAusFuhrpark : zuordnungen, puis fahrzeugAnfragen, puis protokolle ; le premier nom gagne
    select n.nm into v_name
      from (select z0.l, z.i,
                   coalesce(nullif(case when jsonb_typeof(x -> 'mitarbeiterId') in ('string', 'number') then x ->> 'mitarbeiterId' end, ''),
                            nullif(case when jsonb_typeof(x -> 'maId') in ('string', 'number') then x ->> 'maId' end, '')) id,
                   coalesce(nullif(case when jsonb_typeof(x -> 'mitarbeiterName') = 'string' then x ->> 'mitarbeiterName' end, ''),
                            nullif(case when jsonb_typeof(x -> 'maName') = 'string' then x ->> 'maName' end, '')) nm
              from unnest(array['zuordnungen', 'fahrzeugAnfragen', 'protokolle']) with ordinality z0(teil, l)
              cross join lateral jsonb_array_elements(case when jsonb_typeof(p_fp -> z0.teil) = 'array' then p_fp -> z0.teil else '[]'::jsonb end)
                         with ordinality z(x, i)
             where jsonb_typeof(x) = 'object') n
     where n.id = k.ma_id and n.nm is not null
     order by n.l, n.i
     limit 1;
    o_an := 'dispo:fuhrpark'; o_quelle := left(v_key || ':' || o_an, 160); o_prio := v_prio; o_titel := v_titel;
    o_text := coalesce(v_name, 'Mitarbeiter') || ' — Führerschein ' || v_wann || '.';
    o_ziel := '{"view": "fzfuehrerschein"}'::jsonb;
    return next;
    o_an := 'ma:' || k.ma_id; o_quelle := left(v_key || ':' || o_an, 160); o_prio := v_prio; o_titel := v_titel;
    o_text := 'Dein Führerschein ' || v_wann || '. Bitte den neuen beim Fuhrpark vorlegen.';
    o_ziel := '{"tab": "profil"}'::jsonb;
    return next;
  end loop;
end $$;

-- _fz_fs60_soll : corps EN VIGUEUR (20261204200110) À L'OCTET + lignes « -- lot T6a »
create or replace function public._fz_fs60_soll(p_fp jsonb, p_v jsonb, p_jetzt timestamptz default now())
returns table (o_an text, o_quelle text, o_prio text, o_titel text, o_text text, o_ziel jsonb)
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  k        record;
  v_heute  date := (p_jetzt at time zone 'Europe/Berlin')::date;
  v_bis    date;
  v_tage   int;
  v_rt     int[];   -- lot T6a (hier : —)
  v_rp     text;   -- lot T6a (hier : —)
  v_key    text;
  v_wann   text;
  v_name   text;
begin
  if public.netz_signal_regler_an() then v_rt := public.netz_signal_regler_tage('fuehrerschein_laeuft_ab'); v_rp := public.netz_signal_regler_prio('fuehrerschein_laeuft_ab', 1); if cardinality(v_rt) is distinct from 3 then v_rt := null; v_rp := null; end if; end if;   -- lot T6a : les paliers et la priorité réglés (zwilling:signal_regler_1204 AN seulement ; AUS : null, la règle d'hier) (hier : —)
  for k in select * from public._fz_fs_karte(p_fp, p_v) loop
    continue when k.gueltig_bis is null or k.gueltig_bis !~ '^\d{4}-\d{2}-\d{2}$';
    begin v_bis := k.gueltig_bis::date; exception when others then v_bis := null; end;
    continue when v_bis is null;
    v_tage := v_bis - v_heute;
    if v_rt is not null then   -- lot T6a : la fenêtre du palier 1 = ]2e seuil ; 1er seuil] (hier : [31 ; 60])
      if v_tage <= v_rt[2] or v_tage > v_rt[1] then continue; end if;   -- lot T6a
    else   -- lot T6a
    continue when v_tage < 31 or v_tage > 60;   -- le palier 60 SEUL (30, 7, abgelaufen : 20261130160100)
    end if;   -- lot T6a
    v_key := 'fz-fs:' || k.ma_id || ':' || k.gueltig_bis || ':60';
    v_wann := 'läuft in weniger als 2 Monaten ab (' || k.gueltig_bis || ')';
    if v_rt is not null and v_rt[1] <> 60 then v_wann := 'läuft in weniger als ' || v_rt[1] || ' Tagen ab (' || k.gueltig_bis || ')'; end if;   -- lot T6a (décision M10 62) : le texte du palier 1 suit le 1er seuil réglé ; 60 : le texte d'hier (hier : « 2 Monaten »)
    select n.nm into v_name
      from (select z0.l, z.i,
                   coalesce(nullif(case when jsonb_typeof(x -> 'mitarbeiterId') in ('string', 'number') then x ->> 'mitarbeiterId' end, ''),
                            nullif(case when jsonb_typeof(x -> 'maId') in ('string', 'number') then x ->> 'maId' end, '')) id,
                   coalesce(nullif(case when jsonb_typeof(x -> 'mitarbeiterName') = 'string' then x ->> 'mitarbeiterName' end, ''),
                            nullif(case when jsonb_typeof(x -> 'maName') = 'string' then x ->> 'maName' end, '')) nm
              from unnest(array['zuordnungen', 'fahrzeugAnfragen', 'protokolle']) with ordinality z0(teil, l)
              cross join lateral jsonb_array_elements(case when jsonb_typeof(p_fp -> z0.teil) = 'array' then p_fp -> z0.teil else '[]'::jsonb end)
                         with ordinality z(x, i)
             where jsonb_typeof(x) = 'object') n
     where n.id = k.ma_id and n.nm is not null
     order by n.l, n.i
     limit 1;
    o_an := 'dispo:fuhrpark'; o_quelle := left(v_key || ':' || o_an, 160); o_prio := 'info'; o_titel := 'Führerschein läuft ab';
    if v_rp is not null then o_prio := v_rp; end if;   -- lot T6a : priorité réglée du palier 1 (hier : info)
    o_text := coalesce(v_name, 'Mitarbeiter') || ' — Führerschein ' || v_wann || '.';
    o_ziel := '{"view": "fzfuehrerschein"}'::jsonb;
    return next;
    o_an := 'ma:' || k.ma_id; o_quelle := left(v_key || ':' || o_an, 160); o_prio := 'info'; o_titel := 'Führerschein läuft ab';
    if v_rp is not null then o_prio := v_rp; end if;   -- lot T6a : priorité réglée du palier 1 (hier : info)
    o_text := 'Dein Führerschein ' || v_wann || '. Bitte den neuen beim Fuhrpark vorlegen.';
    o_ziel := '{"tab": "profil"}'::jsonb;
    return next;
  end loop;
end $$;
