-- =============================================================================
-- INVERSE de 20261205100910_fuhrpark_glocke_lot2_d8.sql (M12, lot 2) — JAMAIS JOUÉ D'OFFICE.
-- Refuse (55000) tant que read_from["fuhrpark:glocke_lot2_1205"] = "an" : éteindre la clé d'abord.
-- Sinon : rend _fz_tuev_soll (20261130020000) et _fz_tuev60_soll (20261204200100) À L'OCTET, droits réémis.
-- =============================================================================
do $inv$
begin
  if coalesce((select c.value ->> 'fuhrpark:glocke_lot2_1205' = 'an' from public.app_config c where c.key = 'read_from'), false) then
    raise exception 'inverse 20261205100910 : la clé fuhrpark:glocke_lot2_1205 est AN — l''éteindre d''abord' using errcode = '55000';
  end if;
end
$inv$;
-- le corps de 20261130020000, à l'octet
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
revoke execute on function public._fz_tuev_soll(jsonb, timestamptz, boolean) from public, anon, authenticated, service_role;

-- le corps de 20261204200100, à l'octet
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
revoke execute on function public._fz_tuev60_soll(jsonb, timestamptz) from public, anon, authenticated, service_role;
