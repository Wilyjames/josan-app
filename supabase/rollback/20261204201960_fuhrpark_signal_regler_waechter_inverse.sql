-- =============================================================================
-- INVERSE de 20261204201960_fuhrpark_signal_regler_waechter.sql — JAMAIS JOUÉ D'OFFICE (acte de M3, à la main).
-- REFUSE (55000) tant que read_from["zwilling:signal_regler_1204"] = "an".
-- Rend À L'OCTET : _fz_tuev_soll (20261130020000), _fz_tuev60_soll (20261204200100), _fz_fs_soll (20261130160100),
-- _fz_fs60_soll (20261204200110). À jouer AVANT les inverses de 20261204200700, 200100 et 200110. 0 DELETE.
-- =============================================================================
do $inv$
begin
  if coalesce((select c.value ->> 'zwilling:signal_regler_1204' = 'an' from public.app_config c where c.key = 'read_from'), false) then
    raise exception 'Inverse 20261204201960 refusé : zwilling:signal_regler_1204 est an' using errcode = '55000';
  end if;
end
$inv$;

-- M40-P8 (05.12), décision D78, forme D77 b, correction K1-1 (décision de M3 14:46Z, voie a) : CONTRÔLE GLOBAL AVANT TOUTE
--  ÉCRITURE — si UNE des 4 fonctions manque ou ne porte aucun des DEUX corps admis POUR ELLE, 55000 et rien n'est écrit.
--  Corps admis, propres à chaque fonction :
--   (1) celui que 20261204201960 a posé → l'inverse fait son travail ;
--   (2) celui que cet inverse rend lui-même → le passage réécrit les mêmes octets (rejouable, sans effet).
--  Tout autre corps (lot 2 de M12, 20261205101300, inconnu) → 55000 : un corps posé après 201960 n'est jamais écrasé. Après
--  101300⁻¹ (corps de M12, clé AN en prod), cet inverse REFUSE donc, au lieu d'effacer D3/D8.
--  Provenance des md5(prosrc) : les corps des FICHIERS de migration (aucune lecture de la prod) —
--   (1) supabase/migrations/20261204201960_fuhrpark_signal_regler_waechter.sql ;
--   (2) _fz_tuev_soll : 20261130020000_fuhrpark_tuev_server_tick.sql ; _fz_tuev60_soll : 20261204200100_fuhrpark_tuev_60_server.sql ;
--       _fz_fs_soll : 20261130160100_fuhrpark_fuehrerschein_server_tick.sql ; _fz_fs60_soll : 20261204200110_fuhrpark_fuehrerschein_60_server.sql
--       (= les corps rendus ci-dessous, à l'octet).
do $g_d78$
declare
  r record;
begin
  for r in select * from (values
    (to_regprocedure('public._fz_tuev_soll(jsonb, timestamptz, boolean)'), array['3084f4774a3aa2d67d8bc9a0524a8539', 'f2d28c96c513a15b851004c2e5e7cd01']),
    (to_regprocedure('public._fz_tuev60_soll(jsonb, timestamptz)'), array['4b18b35edb394b8ee2c8f23d3e654633', '0725754af1e6c427f59dd142d5190c2c']),
    (to_regprocedure('public._fz_fs_soll(jsonb, jsonb, timestamptz)'), array['7caa3ef6c42b55d7d9089fbede565c69', 'c079743c2fe386f0364761458f5f8e77']),
    (to_regprocedure('public._fz_fs60_soll(jsonb, jsonb, timestamptz)'), array['ae0e140de471bfd24f7f5071037a9a5b', 'b32491de9689280277f8a72f52610440'])
  ) v(f, erlaubt) loop
    if r.f is null or not exists (select 1 from pg_catalog.pg_proc p where p.oid = r.f and md5(p.prosrc) = any (r.erlaubt)) then
      raise exception 'Inverse 20261204201960 refusé : % ne porte ni le corps posé par 20261204201960 ni celui que cet inverse rend (20261205101300 posée, ou lot 2 de M12 en place) — rien n''est écrit', coalesce(r.f::text, '(fonction absente)') using errcode = '55000';
    end if;
  end loop;
end
$g_d78$;

-- _fz_tuev_soll : rendu au corps de 20261130020000 À L'OCTET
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

-- _fz_tuev60_soll : rendu au corps de 20261204200100 À L'OCTET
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
    continue when v_tage < 31 or v_tage > 60;   -- le palier 60 SEUL (30, 7, 0, abgelaufen : 20261130020000)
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
      o_titel := 'TÜV-Termin planen';
      o_text := v_bez || ' — TÜV läuft in weniger als 2 Monaten ab (' || to_char(v_bis, 'DD.MM.YYYY') || ').';
      o_ziel := case when v_an like 'ma:%' then '{"tab": "profil"}'::jsonb else '{"view": "fzwartung"}'::jsonb end;
      return next;
    end loop;
  end loop;
end $$;

-- _fz_fs_soll : rendu au corps de 20261130160100 À L'OCTET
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
  v_key    text;
  v_wann   text;
  v_name   text;
  v_prio   text;
  v_titel  text;
begin
  for k in select * from public._fz_fs_karte(p_fp, p_v) loop
    continue when k.gueltig_bis is null or k.gueltig_bis !~ '^\d{4}-\d{2}-\d{2}$';
    begin v_bis := k.gueltig_bis::date; exception when others then v_bis := null; end;
    continue when v_bis is null;
    v_tage := v_bis - v_heute;
    v_ab := v_tage < 0;
    v_stufe := case when v_ab or v_tage <= 7 then 7 when v_tage <= 30 then 30 end;
    continue when v_stufe is null;   -- 31 jours et plus : le palier 60 reste au navigateur
    v_key := 'fz-fs:' || k.ma_id || ':' || k.gueltig_bis || ':' || case when v_ab then 'abgelaufen' else v_stufe::text end;
    v_wann := case when v_ab then 'ist ABGELAUFEN (' || k.gueltig_bis || ')'
                   when v_stufe = 7 then 'läuft in weniger als 1 Woche ab (' || k.gueltig_bis || ')'
                   else 'läuft in weniger als 1 Monat ab (' || k.gueltig_bis || ')' end;
    v_prio := case when v_ab or v_stufe <= 7 then 'kritisch' else 'wichtig' end;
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

-- _fz_fs60_soll : rendu au corps de 20261204200110 À L'OCTET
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
  v_key    text;
  v_wann   text;
  v_name   text;
begin
  for k in select * from public._fz_fs_karte(p_fp, p_v) loop
    continue when k.gueltig_bis is null or k.gueltig_bis !~ '^\d{4}-\d{2}-\d{2}$';
    begin v_bis := k.gueltig_bis::date; exception when others then v_bis := null; end;
    continue when v_bis is null;
    v_tage := v_bis - v_heute;
    continue when v_tage < 31 or v_tage > 60;   -- le palier 60 SEUL (30, 7, abgelaufen : 20261130160100)
    v_key := 'fz-fs:' || k.ma_id || ':' || k.gueltig_bis || ':60';
    v_wann := 'läuft in weniger als 2 Monaten ab (' || k.gueltig_bis || ')';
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
    o_text := coalesce(v_name, 'Mitarbeiter') || ' — Führerschein ' || v_wann || '.';
    o_ziel := '{"view": "fzfuehrerschein"}'::jsonb;
    return next;
    o_an := 'ma:' || k.ma_id; o_quelle := left(v_key || ':' || o_an, 160); o_prio := 'info'; o_titel := 'Führerschein läuft ab';
    o_text := 'Dein Führerschein ' || v_wann || '. Bitte den neuen beim Fuhrpark vorlegen.';
    o_ziel := '{"tab": "profil"}'::jsonb;
    return next;
  end loop;
end $$;
