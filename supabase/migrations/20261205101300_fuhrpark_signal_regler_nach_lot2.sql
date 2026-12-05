-- =============================================================================
-- 20261205101300_fuhrpark_signal_regler_nach_lot2.sql — M40-P8 pour M10, INTÉGRATION 6, DÉCISION D78 (M3, 05.12.2026 11:40Z).
-- BROUILLON — POSÉ PAR M3 SEULEMENT, dans la MÊME fenêtre que 20261204201960, juste après elle.
-- CONSTAT (preuve 137 C) : 20261204201960 (lot T6a, clé zwilling:signal_regler_1204) et le lot 2 de M12 en prod
--  (20261205100200 : D3 ; 20261205100910 : D8, clé fuhrpark:glocke_lot2_1205) redéfinissent _fz_tuev_soll, _fz_tuev60_soll,
--  _fz_fs_soll et _fz_fs60_soll depuis les MÊMES corps de base : la dernière posée effaçait les lignes de l'autre.
-- CE QUE POSE CETTE MIGRATION : les 4 corps de M12 EN PROD, À L'OCTET, plus les lignes « -- lot T6a » de 201960, à l'octet et à
--  la même place (fusion à trois voies des prosrc : base, 201960, M12 ; ajouts seuls des deux côtés). Un seul endroit où les deux
--  ajouts se touchent : _fz_fs60_soll, palier 60 — la ligne T6a (texte du palier selon le 1er seuil réglé) PRÉCÈDE le bloc D3
--  (date JJ.MM.AAAA), pour que la date du texte réglé passe aussi en JJ.MM.AAAA sous la clé de M12.
-- CLÉS AUS (état livré) : le résultat de M12 clé AUS = celui d'hier, et les lignes T6a ne jouent pas (v_rt / v_rp null).
-- GARDE EN TÊTE : chaque corps en place doit être SOIT celui de M12 (monde trié par nom, et prod avant la pose de l'int6), SOIT
--  celui que 201960 vient de poser (pose réelle : 201960 juste avant celle-ci) ; sinon exception 55000, rien n'est écrit.
-- DROITS : réémis à l'identique (SECURITY DEFINER, search_path '', exécutables par PERSONNE). Rejouable. 0 DELETE, aucune table.
-- CORPS DE BASE ACCEPTÉS (md5(prosrc)) : M12 / 201960 —
--   _fz_tuev_soll : 1568457f22668be738d441f117be44dd / 3084f4774a3aa2d67d8bc9a0524a8539
--   _fz_tuev60_soll : 8a37bec80ed978b0b0372cd9dabfae39 / 4b18b35edb394b8ee2c8f23d3e654633
--   _fz_fs_soll : 763d7d9b80867c79edf2e04cbe681e0c / 7caa3ef6c42b55d7d9089fbede565c69
--   _fz_fs60_soll : 3d3307141e0f334e3c5b9d8bb32ff427 / ae0e140de471bfd24f7f5071037a9a5b
-- CORPS POSÉS :
--   _fz_tuev_soll : 4ed5b3e75e1e6b70d9aee71633a62f80
--   _fz_tuev60_soll : 9fad6b6850676f580164c65448919523
--   _fz_fs_soll : 99cfd02e942514fdc228cd39d00430b2
--   _fz_fs60_soll : fbdcb3f8e8f1dae4fda9015822883757
-- INVERSE : supabase/rollback/20261205101300_fuhrpark_signal_regler_nach_lot2_inverse.sql (55000 sous zwilling:signal_regler_1204 AN ;
--  rend les 4 corps de M12 à l'octet). L'inverse de 201960 refuse tant que celle-ci est posée.
-- Banc : src/__tests__/m10-t45/a16-signal-regler-waechter-1204-pglite.test.js (ajout D78) et g6-inverse-gardes ②.
-- =============================================================================
do $g_d78$
declare
  r record;
begin
  for r in select * from (values
    (to_regprocedure('public._fz_tuev_soll(jsonb, timestamptz, boolean)'), array['1568457f22668be738d441f117be44dd', '3084f4774a3aa2d67d8bc9a0524a8539']),
    (to_regprocedure('public._fz_tuev60_soll(jsonb, timestamptz)'), array['8a37bec80ed978b0b0372cd9dabfae39', '4b18b35edb394b8ee2c8f23d3e654633']),
    (to_regprocedure('public._fz_fs_soll(jsonb, jsonb, timestamptz)'), array['763d7d9b80867c79edf2e04cbe681e0c', '7caa3ef6c42b55d7d9089fbede565c69']),
    (to_regprocedure('public._fz_fs60_soll(jsonb, jsonb, timestamptz)'), array['3d3307141e0f334e3c5b9d8bb32ff427', 'ae0e140de471bfd24f7f5071037a9a5b'])
  ) v(f, erlaubt) loop
    if r.f is null or not exists (select 1 from pg_catalog.pg_proc p where p.oid = r.f and md5(p.prosrc) = any (r.erlaubt)) then
      raise exception '20261205101300 refusée : % ne porte ni le corps de M12 (lot 2) ni celui de 20261204201960 — rien n''est écrit', coalesce(r.f::text, '(fonction absente)') using errcode = '55000';
    end if;
  end loop;
end
$g_d78$;

-- _fz_tuev_soll : corps de M12 (lot 2) À L'OCTET + lignes « -- lot T6a » de 20261204201960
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
  v_l2     boolean := coalesce((select c.value ->> 'fuhrpark:glocke_lot2_1205' = 'an' from public.app_config c where c.key = 'read_from'), false);   -- M12 lot 2 · D8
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
    if v_l2 then   -- M12 lot 2 · D8 (20261205100910) : Kennzeichen absente ou vide → « Fahrzeug », comme l'ADAC (20261204200120)
      v_bez := coalesce(nullif(case when jsonb_typeof(f -> 'kennzeichen') in ('string', 'number') then f ->> 'kennzeichen' end, ''), 'Fahrzeug')
            || case when jsonb_typeof(f -> 'name') = 'string' and f ->> 'name' <> '' then ' · ' || (f ->> 'name') else '' end;
    end if;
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
revoke execute on function public._fz_tuev_soll(jsonb, timestamptz, boolean) from public, anon, authenticated, service_role;

-- _fz_tuev60_soll : corps de M12 (lot 2) À L'OCTET + lignes « -- lot T6a » de 20261204201960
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
  v_l2     boolean := coalesce((select c.value ->> 'fuhrpark:glocke_lot2_1205' = 'an' from public.app_config c where c.key = 'read_from'), false);   -- M12 lot 2 · D8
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
    if v_l2 then   -- M12 lot 2 · D8 (20261205100910) : Kennzeichen absente ou vide → « Fahrzeug », comme l'ADAC (20261204200120)
      v_bez := coalesce(nullif(case when jsonb_typeof(f -> 'kennzeichen') in ('string', 'number') then f ->> 'kennzeichen' end, ''), 'Fahrzeug')
            || case when jsonb_typeof(f -> 'name') = 'string' and f ->> 'name' <> '' then ' · ' || (f ->> 'name') else '' end;
    end if;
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
revoke execute on function public._fz_tuev60_soll(jsonb, timestamptz) from public, anon, authenticated, service_role;

-- _fz_fs_soll : corps de M12 (lot 2) À L'OCTET + lignes « -- lot T6a » de 20261204201960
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
  v_l2     boolean := coalesce((select c.value ->> 'fuhrpark:glocke_lot2_1205' = 'an' from public.app_config c where c.key = 'read_from'), false);   -- M12 lot 2 · D3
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
    if v_l2 then   -- M12 lot 2 · D3 (20261205100200, clé fuhrpark:glocke_lot2_1205) : la date en JJ.MM.AAAA, comme le navigateur (glockeLot2.js#fsDatum)
      v_wann := replace(v_wann, '(' || k.gueltig_bis || ')', '(' || to_char(v_bis, 'DD.MM.YYYY') || ')');
    end if;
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
revoke execute on function public._fz_fs_soll(jsonb, jsonb, timestamptz) from public, anon, authenticated, service_role;

-- _fz_fs60_soll : corps de M12 (lot 2) À L'OCTET + lignes « -- lot T6a » de 20261204201960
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
  v_l2     boolean := coalesce((select c.value ->> 'fuhrpark:glocke_lot2_1205' = 'an' from public.app_config c where c.key = 'read_from'), false);   -- M12 lot 2 · D3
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
    if v_l2 then   -- M12 lot 2 · D3 (20261205100200, clé fuhrpark:glocke_lot2_1205) : la date en JJ.MM.AAAA, comme le navigateur (glockeLot2.js#fsDatum)
      v_wann := replace(v_wann, '(' || k.gueltig_bis || ')', '(' || to_char(v_bis, 'DD.MM.YYYY') || ')');
    end if;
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
revoke execute on function public._fz_fs60_soll(jsonb, jsonb, timestamptz) from public, anon, authenticated, service_role;
