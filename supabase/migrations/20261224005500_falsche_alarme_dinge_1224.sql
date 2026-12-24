-- ============================================================
--  FALSCHE ALARME, DINGE UND GELD (24.12.2026) — le serveur dit la même chose que l'écran, et plus rien de faux.
--  · _n3_lv_verbrauch_soll : « über dem LV » seulement si c'est au-dessus ; juste plein : « LV ganz verbraucht » ; un Nachtrag en route : « nachfassen » ;
--    projet fini : seul un dépassement se dit.
--  · uk_fristen_soll : une Miete sans montant n'est pas « überfällig » ; un contrat déjà prolongé ne « finit » pas.
--  · v2_befund_l2_ticken : le Fahrer d'une Fahrt passée et le séjour retiré qui serait déjà fini ne se disent plus.
--  · v2_ereignisse_r10_ticken : pas de Panne pour un véhicule supprimé ou stillgelegt ; un défaut réparé ou mis au rebut se ferme ;
--    « Schicht nicht beendet » se ferme si la Schicht est stornée ou en Ausfall après coup, ou si le bureau a confirmé l'heure réelle.
--  · zwilling_fakt_letzter_tag, zwilling_tag_vorbei_schliessen : « Unterkunft fehlt » et « Fahrt » d'un jour passé se ferment, comme les quatre règles d'avant.
--  Une petite fonction interne en plus (_schicht_ohne_ende_1224). Aucune table, aucune clé, aucun droit ne change (create or replace garde les droits). Rien n'est effacé. Inverse : rollback du même nom.
-- ============================================================

-- Garde : chaque corps en place doit être celui d'hier, ou déjà celui d'ici ; sinon rien ne s'applique (tout est dans une transaction).
do $garde$
declare r record; v_ist text;
begin
  for r in select * from (values
    ('_n3_lv_verbrauch_soll', 'bf00cea7d7126497405b3c4987221d08', '04d1a6cb05fa3251364ff049f4002603'),
    ('uk_fristen_soll', 'a658e39aff15ade1659cd2760c985fe1', '9f4d75bae99300355b49de957c2c2385'),
    ('v2_befund_l2_ticken', '8729af3cfd0bc497626984dc5f1fd91c', '03405d9b76d4103273cf904279febbeb'),
    ('v2_ereignisse_r10_ticken', '2f862fcd226cfb6bec8ed10bb5fe87e1', '3163d000c474b209bef2f2f31dd94342'),
    ('zwilling_fakt_letzter_tag', 'c25b50e46ebea0d10b23f5a12b4bf05a', 'b5ef3129ce92a52208b0f9247df3f879'),
    ('zwilling_tag_vorbei_schliessen', 'f9041d748aa44fe876d14d0e1302ccff', '8f02234be2834bc01d14a1eaa0e460bf')
  ) x(name, alt, neu) loop
    select string_agg(md5(replace(p.prosrc, E'\r', '')), ',') into v_ist from pg_proc p where p.pronamespace = 'public'::regnamespace and p.proname = r.name;
    if v_ist is null or v_ist not in (r.alt, r.neu) then raise exception 'falsche_alarme_dinge_1224 : % a un autre corps (%), rien n''est appliqué', r.name, coalesce(v_ist, 'absent'); end if;
  end loop;
end $garde$;

-- Combien de personnes de cette Schicht (« semaine:bloc:jour ») sont « vor Ort » sans fin : ni Feierabend, ni heure réelle confirmée par le bureau (state:ist, st = ok).
create or replace function public._schicht_ohne_ende_1224(p_sref text, p_ist jsonb)
returns int language sql stable security definer set search_path = '' as $f$
  select count(*)::int from public.ma_checkin_status t
   where left(t.zuweisung_ref, length(p_sref) + 1) = p_sref || ':' and t.vor_ort_am is not null and t.feierabend_am is null
     and not exists (
       select 1 from public.plan_wochen w
         join public.schichten s on s.woche_id = w.id and s.block_index::text = split_part(p_sref, ':', 2) and s.wochentag::text = split_part(p_sref, ':', 3)
         join public.schicht_zeilen e on e.schicht_id = s.id
         cross join lateral (select p_ist -> (replace(p_sref, ':', '_') || '_' || e.zeilen_index) i) x
        where w.deleted_at is null and w.tag = split_part(p_sref, ':', 1)
          and substr(t.zuweisung_ref, length(p_sref) + 2) in (e.gemeldet_kv_id, e.abgerechnet_kv_id)
          and x.i ->> 'st' = 'ok' and coalesce(x.i ->> 'von', '') <> '' and coalesce(x.i ->> 'bis', '') <> '');
$f$;
revoke all on function public._schicht_ohne_ende_1224(text, jsonb) from public, anon, authenticated;
grant execute on function public._schicht_ohne_ende_1224(text, jsonb) to service_role;


-- hier : 20261213200000_n3_lv_verbrauch_server.sql
create or replace function public._n3_lv_verbrauch_soll(p_projekte jsonb, p_nachtraege jsonb)
returns table (o_basis text, o_prio text, o_titel text, o_text text)
language plpgsql stable security definer set search_path = '' as $$
declare
  p jsonb; l jsonb; a jsonb; pos jsonb; n jsonb; np jsonb; kv record;
  v_schwelle float8; v_verbraucht jsonb; v_nt jsonb; k text; m float8;
  v_soll float8; v_v float8; v_rest float8; v_anteil float8;
  v_teile text[]; v_erschoepft boolean; v_t jsonb;
  v_heute text := to_char(now() at time zone 'Europe/Berlin', 'YYYY-MM-DD'); v_bis text; v_fertig boolean; v_ueber boolean; v_laeuft jsonb; v_alle boolean;   -- 24.12.2026
begin
  if jsonb_typeof(p_projekte) <> 'array' then return; end if;
  for p in select x from jsonb_array_elements(p_projekte) with ordinality z(x, o) order by o loop
    continue when jsonb_typeof(p) <> 'object';
    continue when coalesce(p -> 'geloescht' = 'true'::jsonb, false) or coalesce(p -> 'archiviert' = 'true'::jsonb, false);
    continue when jsonb_typeof(p -> 'lose') <> 'array' or jsonb_array_length(p -> 'lose') = 0;
    -- 24.12.2026 : projet fini (fin passée, aucun LN après elle) : seul un dépassement se dit (projektFertig1224.js)
    v_bis := substring(p #>> '{zeitraum,bis}' from '^\s*(\d{4}-\d{2}-\d{2})');
    v_fertig := coalesce(v_bis < v_heute, false) and not exists (
      select 1 from jsonb_array_elements(p -> 'lose') y(l) cross join lateral jsonb_array_elements(case when jsonb_typeof(y.l -> 'abrufe') = 'array' then y.l -> 'abrufe' else '[]'::jsonb end) z(a)
       where substring(z.a ->> 'datum' from '^\s*(\d{4}-\d{2}-\d{2})') > v_bis);
    v_t := case when jsonb_typeof(p -> 'tracker') = 'object' then p -> 'tracker' else '{}'::jsonb end;
    v_schwelle := case
      when v_t ? 'alarm' and jsonb_typeof(v_t -> 'alarm') in ('number', 'string') and public._uk_js_clean(public._mat_js_s(v_t -> 'alarm')) <> ''
           and public._mat_js_zahl(v_t -> 'alarm') is not null then public._mat_js_zahl(v_t -> 'alarm')
      when p ? 'lvSchwelle' and jsonb_typeof(p -> 'lvSchwelle') in ('number', 'string') and public._uk_js_clean(public._mat_js_s(p -> 'lvSchwelle')) <> ''
           and public._mat_js_zahl(p -> 'lvSchwelle') is not null then public._mat_js_zahl(p -> 'lvSchwelle')
      else 0.25 end;
    for l in select x from jsonb_array_elements(p -> 'lose') with ordinality z(x, o) order by o loop
      continue when jsonb_typeof(l) <> 'object';
      -- Σ des quantités de tous les LN du Los, par position (clé = numéro sans point final)
      v_verbraucht := '{}'::jsonb;
      if jsonb_typeof(l -> 'abrufe') = 'array' then
        for a in select x from jsonb_array_elements(l -> 'abrufe') z(x) loop
          continue when jsonb_typeof(a) <> 'object' or jsonb_typeof(a -> 'mengen') <> 'object';
          for kv in select * from jsonb_each(a -> 'mengen') loop
            k := regexp_replace(public._uk_js_clean(kv.key), '\.+$', '');
            v_verbraucht := jsonb_set(v_verbraucht, array[k], to_jsonb(round((coalesce((v_verbraucht ->> k)::float8, 0) + public._n3_lv_zahl(kv.value))::numeric, 3)));
          end loop;
        end loop;
      end if;
      -- Nachträge accordés du Los (mengeGenehmigtVon : clé absente = menge ; null/"" = 0)
      v_nt := '{}'::jsonb;
      if jsonb_typeof(p_nachtraege) = 'array' then
        for n in select x from jsonb_array_elements(p_nachtraege) z(x) loop
          continue when jsonb_typeof(n) <> 'object' or (n ->> 'ref') is distinct from ('lv:' || public._mat_js_s(l -> 'id'));
          continue when coalesce(n ->> 'status', '') not in ('genehmigt', 'abgerechnet');
          continue when jsonb_typeof(n -> 'positionen') <> 'array';
          for np in select x from jsonb_array_elements(n -> 'positionen') z(x) loop
            continue when jsonb_typeof(np) <> 'object';
            k := regexp_replace(public._uk_js_clean(public._mat_js_s(np -> 'nr')), '\.+$', '');
            m := case when np ? 'mengeGenehmigt' then (case when jsonb_typeof(np -> 'mengeGenehmigt') = 'null' or np ->> 'mengeGenehmigt' = '' then 0 else public._n3_lv_zahl(np -> 'mengeGenehmigt') end)
                      else public._n3_lv_zahl(np -> 'menge') end;
            continue when k = '' or not (m > 0);
            v_nt := jsonb_set(v_nt, array[k], to_jsonb(round((coalesce((v_nt ->> k)::float8, 0) + m)::numeric, 3)));
          end loop;
        end loop;
      end if;
      -- 24.12.2026 : les positions dont un Nachtrag est déjà en route (in Prüfung, beim Kunden)
      select coalesce(jsonb_object_agg(regexp_replace(public._uk_js_clean(public._mat_js_s(z.np -> 'nr')), '\.+$', ''), true), '{}'::jsonb) into v_laeuft
        from jsonb_array_elements(case when jsonb_typeof(p_nachtraege) = 'array' then p_nachtraege else '[]'::jsonb end) y(n)
       cross join lateral jsonb_array_elements(case when jsonb_typeof(y.n -> 'positionen') = 'array' then y.n -> 'positionen' else '[]'::jsonb end) z(np)
       where jsonb_typeof(y.n) = 'object' and jsonb_typeof(z.np) = 'object' and btrim(y.n ->> 'ref') = 'lv:' || public._mat_js_s(l -> 'id')
         and btrim(y.n ->> 'status') in ('pruefung', 'eingereicht') and public._n3_lv_zahl(z.np -> 'menge') > 0;
      v_teile := '{}'; v_erschoepft := false; v_ueber := false; v_alle := true;
      if jsonb_typeof(l -> 'positionen') = 'array' then
        for pos in select x from jsonb_array_elements(l -> 'positionen') with ordinality z(x, o) order by o loop
          continue when jsonb_typeof(pos) <> 'object';
          k := regexp_replace(public._uk_js_clean(public._mat_js_s(pos -> 'nr')), '\.+$', '');
          v_soll := round((public._n3_lv_zahl(pos -> 'mengeLV') + greatest(public._n3_lv_zahl(pos -> 'mengeNT'), public._n3_lv_zahl(pos -> 'mengeNTManuell'), coalesce((v_nt ->> k)::float8, 0)))::numeric, 3);
          continue when not (v_soll > 0);
          v_v := coalesce((v_verbraucht ->> k)::float8, 0);
          v_rest := round((v_soll - v_v)::numeric, 3);
          v_anteil := v_rest / v_soll;
          continue when not (v_rest <= 0 or v_anteil <= v_schwelle + 1e-12);
          continue when v_fertig and v_rest >= 0;
          if v_rest <= 0 then v_erschoepft := true; end if;
          if v_rest < 0 then v_ueber := true; end if;
          if not (v_laeuft ? k) then v_alle := false; end if;
          v_teile := v_teile || (k || ' ' || public._uk_js_clean(public._mat_js_s(pos -> 'kurztext')) || ': verbraucht ' || public._n3_lv_de1(v_v)
                     || ' von ' || public._n3_lv_de1(v_soll) || ' · Rest ' || public._n3_lv_de1(v_anteil * 100) || ' %');
        end loop;
      end if;
      continue when cardinality(v_teile) = 0;
      o_basis := 'lv-verbrauch:' || public._mat_js_s(p -> 'id') || ':' || public._mat_js_s(l -> 'id');
      o_prio := case when v_erschoepft and not v_alle then 'kritisch' else 'wichtig' end;
      o_titel := public._uk_js_clean(public._mat_js_s(p -> 'titel')) || ' · Los ' || public._uk_js_clean(public._mat_js_s(l -> 'projektNr')) || ': '
                 || case when v_ueber then 'Leistung über dem LV' when v_erschoepft then 'LV ganz verbraucht' else 'LV fast verbraucht (geleistet, LN, offene RE)' end
                 || case when v_alle then ' — Nachtrag läuft, nachfassen' when v_erschoepft then ' — Nachtrag beantragen' else ' — Nachtrag prüfen' end;
      o_text := array_to_string(v_teile, ' · ');
      return next;
    end loop;
  end loop;
end $$;

-- hier : 20261105010200_audit_e3_unterkunft_fristen_glocken.sql
create or replace function public.uk_fristen_soll(p_heute date default null)
returns table (familie text, quelle_id text, an text, typ text, prioritaet text, titel text, text text)
language plpgsql stable security definer set search_path = public, pg_temp as $$
declare
  v_heute   date := coalesce(p_heute, (now() at time zone 'Europe/Berlin')::date);
  v_tag     text := to_char(coalesce(p_heute, (now() at time zone 'Europe/Berlin')::date), 'YYYY-MM-DD');
  v_haeuser jsonb; v_zahl jsonb; v_vert jsonb; v_regeln jsonb;
  z jsonb; v jsonb; u jsonb; haus jsonb;
  v_status text; v_soll double precision; v_ist double precision; v_faellig text;
  v_warn double precision; v_roh jsonb;
  v_bis date; v_rest int; v_ende text; v_frist double precision; v_kd date; v_kr int;
  v_drole text; a record;
  c_empf constant text[] := array['unterkunft', 'verwaltung'];
begin
  -- Quellen wie die Übersicht (sGet(KEY, {}) → .liste) ; ein unlesbarer Wert wirft (→ ② tut nichts)
  select coalesce((select a2.value::jsonb from public.app_state a2 where a2.key = 'state:unterkunft'), '{}') into v_haeuser;
  select coalesce((select a2.value::jsonb from public.app_state a2 where a2.key = 'state:unterkunft_zahlungen'), '{}') into v_zahl;
  select coalesce((select a2.value::jsonb from public.app_state a2 where a2.key = 'state:unterkunft_vertraege'), '{}') into v_vert;
  select (select a2.value::jsonb from public.app_state a2 where a2.key = 'state:unterkunft_regeln') into v_regeln;
  v_haeuser := case when jsonb_typeof(v_haeuser -> 'unterkuenfte') = 'array' then v_haeuser -> 'unterkuenfte' else '[]' end;
  v_zahl := case when jsonb_typeof(v_zahl -> 'zahlungen') = 'array' then v_zahl -> 'zahlungen' else '[]' end;
  v_vert := case when jsonb_typeof(v_vert -> 'vertraege') = 'array' then v_vert -> 'vertraege' else '[]' end;

  -- MIETE : zahlungStatus Überfällig / Fällig
  for z in select e from jsonb_array_elements(v_zahl) e loop
    if jsonb_typeof(z) <> 'object' then continue; end if;                  -- kein Objekt : « Geplant »
    if btrim(regexp_replace(case when z -> 'status' is null or jsonb_typeof(z -> 'status') = 'null' then ''
             else public.uk_js_text(z -> 'status') end, '\s+', ' ', 'g')) = 'In Klärung' then continue; end if;
    v_soll := coalesce(nullif(public.uk_js_zahl(z -> 'betragSoll'), 'NaN'), 0);
    v_ist  := coalesce(nullif(public.uk_js_zahl(z -> 'betragIst'), 'NaN'), 0);
    if v_ist >= v_soll and v_soll > 0 then continue; end if;               -- Bezahlt
    if v_ist > 0 then continue; end if;                                    -- Teilbezahlt
    if not (v_soll > 0) then continue; end if;                             -- 24.12.2026 : ohne Betrag ist nichts überfällig
    v_faellig := left(case when public.uk_js_wahr(z -> 'faelligAm') then public.uk_js_text(z -> 'faelligAm') else '' end, 10);
    if v_faellig = '' then continue; end if;
    if v_faellig collate "C" < v_tag collate "C" then v_status := 'Überfällig';
    elsif v_faellig = v_tag then v_status := 'Fällig';
    else continue; end if;
    haus := null;
    for u in select e from jsonb_array_elements(v_haeuser) e loop
      if jsonb_typeof(u) = 'object' and (u -> 'id') is not distinct from (z -> 'unterkunftId') then haus := u; exit; end if;
    end loop;
    foreach v_drole in array c_empf loop
      familie := 'uk-zahlung';
      quelle_id := 'uk-zahlung:' || v_drole || ':' || public.uk_js_text(z -> 'id');
      an := 'dispo:' || v_drole;
      typ := case when v_status = 'Überfällig' then 'unterkunft_zahlung_ueberfaellig' else 'unterkunft_zahlung_faellig' end;
      prioritaet := case when v_status = 'Überfällig' then 'wichtig' else 'info' end;
      titel := 'Miete ' || v_status || ': ' || case when haus is not null then public.uk_js_text(haus -> 'name') else public.uk_js_text(z -> 'monat') end;
      text := public.uk_datum_de(case
                when public.uk_js_wahr(z -> 'monat') then public.uk_js_text(z -> 'monat')
                when z -> 'faelligAm' is null or jsonb_typeof(z -> 'faelligAm') = 'null' then ''
                else public.uk_js_text(z -> 'faelligAm') end)
              || ' · ' || public.uk_euro(floor((v_soll - v_ist) * 100 + 0.5) / 100) || ' offen';
      return next;
    end loop;
  end loop;

  -- VERTRAG : Ablauf und Kündigungsfrist im Fenster vertragWarnTage
  v_roh := case when jsonb_typeof(v_regeln) = 'object' and v_regeln ? 'vertragWarnTage' then v_regeln -> 'vertragWarnTage' end;
  if v_roh is null or jsonb_typeof(v_roh) = 'null'
     or btrim(public.uk_js_text(v_roh), E' \t\n\r\f\v ﻿') = '' then v_warn := null;
  else v_warn := public.uk_js_zahl(v_roh); end if;
  if v_warn is null or v_warn = 'NaN' or v_warn in ('Infinity', '-Infinity') or v_warn < 0 then v_warn := 60; end if;

  for v in select e from jsonb_array_elements(v_vert) e loop
    if jsonb_typeof(v) <> 'object' then continue; end if;
    if (case when public.uk_js_wahr(v -> 'status') then public.uk_js_text(v -> 'status') else 'Aktiv' end) = 'Beendet'
       or (v -> 'status') = '"Storniert"'::jsonb then continue; end if;
    -- 24.12.2026 : la suite est déjà signée (logic.js#vertragFortgesetzt) : rien à décider
    if exists (select 1 from jsonb_array_elements(v_vert) x(w), lateral (select public.uk_js_tag(case when public.uk_js_wahr(v -> 'bis') then public.uk_js_text(v -> 'bis') end) ende,
                 public.uk_js_tag(case when public.uk_js_wahr(x.w -> 'von') then public.uk_js_text(x.w -> 'von') end) von, public.uk_js_tag(case when public.uk_js_wahr(x.w -> 'bis') then public.uk_js_text(x.w -> 'bis') end) bis) d
                where jsonb_typeof(x.w) = 'object' and (x.w -> 'id') is distinct from (v -> 'id') and public.uk_js_wahr(v -> 'unterkunftId') and (x.w -> 'unterkunftId') = (v -> 'unterkunftId')
                  and coalesce(btrim(x.w ->> 'status'), '') not in ('Beendet', 'Storniert') and d.von <= d.ende + 1 and (d.bis is null or d.bis > d.ende)) then continue; end if;
    haus := null;
    for u in select e from jsonb_array_elements(v_haeuser) e loop
      if jsonb_typeof(u) = 'object' and (u -> 'id') is not distinct from (v -> 'unterkunftId') then haus := u; exit; end if;
    end loop;
    for a in
      -- ablauf : new Date(v.bis + "T00:00:00") − heute, gerundet
      select 'ablauf'::text as art, (b - v_heute) as tage, null::date as deadline
        from (select case when public.uk_js_wahr(v -> 'bis') then public.uk_js_tag(public.uk_js_text(v -> 'bis')) end as b) x
       where b is not null and (b - v_heute) between 0 and v_warn
      union all
      -- kuendigung : kuendigungsDeadline(v) = Tag(bis) − Frist
      select 'kuendigung', (kd - v_heute), kd
        from (select case
                when e is null or f is null or f = 0 or f = 'NaN' or f in ('Infinity', '-Infinity') then null
                else make_date(extract(year from e)::int, extract(month from e)::int, 1)
                     + (trunc(extract(day from e) - f)::int - 1) end as kd
                from (select public.uk_js_tag(left(case when public.uk_js_wahr(v -> 'bis') then public.uk_js_text(v -> 'bis') else '' end, 10)) as e,
                             coalesce(nullif(public.uk_js_zahl(v -> 'kuendigungsfristTage'), 'NaN'), 0) as f) y) x
       where kd is not null and (kd - v_heute) between 0 and v_warn
    loop
      foreach v_drole in array c_empf loop
        familie := 'uk-vertrag';
        quelle_id := 'uk-vertrag:' || v_drole || ':' || a.art || ':' || public.uk_js_text(v -> 'id');
        an := 'dispo:' || v_drole;
        typ := case when a.art = 'ablauf' then 'unterkunft_vertrag_ablauf' else 'unterkunft_kuendigungsfrist' end;
        prioritaet := case when a.tage <= 14 then 'wichtig' else 'info' end;
        titel := case when a.art = 'ablauf'
                   then 'Vertrag endet ' || public.uk_js_berlin_datum(v -> 'bis') || ': ' || case when haus is not null then public.uk_js_text(haus -> 'name') else '' end
                   else 'Kündigungsfrist: ' || public.uk_js_berlin_datum(to_jsonb(to_char(a.deadline, 'YYYY-MM-DD'))) end;
        text := case when haus is not null then public.uk_js_text(haus -> 'name') else public.uk_js_text(v -> 'unterkunftId') end
                || ' · ' || case when public.uk_js_wahr(v -> 'partner') then public.uk_js_text(v -> 'partner') else '' end
                || ' · bis ' || case when public.uk_js_wahr(v -> 'bis') then public.uk_js_text(v -> 'bis') else '—' end;
        return next;
      end loop;
    end loop;
  end loop;
end $$;

-- hier : 20261218595200_v2_l2_konflikt_gedeckt.sql
create or replace function public.v2_befund_l2_ticken(p_jetzt timestamptz default now())
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  r record;
  v_heute date;
  v_auf int := 0;
  v_zu int := 0;
  v_n int := 0;
  v_ist jsonb;
begin
  if not public.v2_befund_l2_an() then
    return jsonb_build_object('aus', true);
  end if;
  v_heute := (p_jetzt at time zone 'Europe/Berlin')::date;

  -- la liste du tick : chaque constat de la source, maintenant → [{ art, objekt_art, ref, frist, titel, inhaber }]
  select coalesce(jsonb_agg(to_jsonb(q)), '[]'::jsonb) into v_ist from (
    -- ① Fahrer fällt aus : la cloche non retirée (une ligne par destinataire → une par id)
    select 'fahrer_fehlt' art, 'fahrzeug' objekt_art, 'fg-' || left(md5(n.quelle_id), 16) ref,
           case when split_part(n.quelle_id, ':', 3) ~ '^\d{4}-\d{2}-\d{2}$' then public.v2_datum_oder_null(split_part(n.quelle_id, ':', 3)) end frist,
           'Fahrer fällt aus — Mitfahrer und Rückfahrt prüfen' titel, array['fahrgemeinschaft', 'fuhrpark', 'einsatzleiter'] inhaber
      from public.notifications n
     where n.typ = 'fahrgemeinschaft_fahrer_fehlt' and n.zurueckgezogen_am is null and n.quelle_id like 'fahrt-fahrer-fehlt:%'
       and coalesce(case when split_part(n.quelle_id, ':', 3) ~ '^\d{4}-\d{2}-\d{2}$' then public.v2_datum_oder_null(split_part(n.quelle_id, ':', 3)) end, v_heute) >= v_heute   -- 24.12.2026 : la Fahrt d'hier est passée
     group by n.quelle_id
    union all
    -- ② Unterkunft fehlt : la DERNIÈRE version de la cloche du séjour dit « Aufenthalt entfernt », non retirée
    select 'unterkunft_weg', 'unterkunft', x.aid, null::date, 'Unterkunft fehlt — Nächte und Ersatz prüfen', array['unterkunft', 'einsatzleiter', 'fahrgemeinschaft']
      from (select distinct on (n.quelle_id) n.quelle_id, split_part(n.quelle_id, ':', 3) aid, n.titel, n.text, n.zurueckgezogen_am
              from public.notifications n
             where n.quelle_id like 'uk-belegt:%'
             order by n.quelle_id, n.created_at desc) x
     where x.titel = 'Aufenthalt entfernt' and x.zurueckgezogen_am is null and x.aid ~ '^[A-Za-z0-9_.-]{1,80}$'
       and coalesce(to_char(v_heute, 'YYYY-MM-DD') <= regexp_replace(substring(x.text from '→ (\d{2}\.\d{2}\.\d{4}) entfällt'), '^(..)\.(..)\.(....)$', '\3-\2-\1'), true)   -- 24.12.2026 : le séjour retiré serait déjà fini
    union all
    -- ③ LV-Menge knapp : une cloche serveur ouverte par position (projet + Los)
    select 'lv_knapp', 'lv_position', split_part(n.quelle_id, ':', 2) || ':' || split_part(n.quelle_id, ':', 3), null::date,
           'LV-Menge knapp — Restmenge und Nachtrag prüfen', array['projektmanager', 'lnb']
      from public.notifications n
     where n.quelle_id like 'lv-verbrauch:%' and n.zurueckgezogen_am is null
       and split_part(n.quelle_id, ':', 2) ~ '^[A-Za-z0-9_.-]{1,60}$' and split_part(n.quelle_id, ':', 3) ~ '^[A-Za-z0-9_.-]{1,60}$'
     group by 3
    union all
    -- ④ Funktion ungedeckt : la règle du serveur, aujourd'hui (Berlin), jour ouvré, fonction en vigueur
    select 'verantwortlich_fehlt', 'funktion', f.id, v_heute, 'Funktion ungedeckt — Vertretung oder Übergabe klären', array['teamleiter', 'chefin']
      from public.tagesbericht_funktionen f
      cross join lateral (select public.tagesbericht_traeger_am(f.id, v_heute) t) x
     where f.archiviert_am is null
       and x.t ->> 'art' = 'ungedeckt' and coalesce((x.t ->> 'werktag')::boolean, false) and coalesce((x.t ->> 'in_kraft')::boolean, false)
       and not coalesce((x.t ->> 'konflikt')::boolean, false)   -- S3 (correctif 20261218595200) : deux titulaires = couvert, pas « ungedeckt »
  ) q;

  -- ouvrir / rouvrir ce que la source dit
  for r in select distinct on (i.art, i.ref) i.* from jsonb_to_recordset(v_ist) i(art text, objekt_art text, ref text, frist date, titel text, inhaber text[]) order by i.art, i.ref loop
    insert into public.zwilling_fakten as z (id, quelle, herkunft, regel, objekt_art, objekt_ref, titel, frist, schwere, inhaber, daten)
    values (lower('ereignis:' || r.art || ':' || r.objekt_art || ':' || r.ref), 'ereignis', r.art, r.art, r.objekt_art, r.ref, r.titel, r.frist,
            'orange', r.inhaber, jsonb_build_object('l2', true))
    on conflict (id) do update
      set letzte_am = p_jetzt, frist = excluded.frist, offen = true, geschlossen_am = null
    where z.daten ? 'l2';
    v_auf := v_auf + 1;
  end loop;

  -- fermer ce que la source ne dit plus (seulement les faits nés ici)
  update public.zwilling_fakten z set offen = false, geschlossen_am = p_jetzt
   where z.quelle = 'ereignis' and z.offen and z.daten ? 'l2'
     and z.herkunft in ('fahrer_fehlt', 'unterkunft_weg', 'lv_knapp', 'verantwortlich_fehlt')
     and not exists (select 1 from jsonb_to_recordset(v_ist) i(art text, ref text) where i.art = z.herkunft and lower(i.ref) = lower(z.objekt_ref));
  get diagnostics v_n = row_count;
  v_zu := v_n;

  return jsonb_build_object('aus', false, 'gemeldet', v_auf, 'geschlossen', v_zu);
end;
$$;

-- hier : 20261218595100_v2_r10_schicht_offen_schliessen.sql
create or replace function public.v2_ereignisse_r10_ticken(p_jetzt timestamptz default now())
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  v_fp jsonb;
  v_mat jsonb;
  v_zeit jsonb;   -- 24.12.2026 : state:ist, l'heure réelle que le bureau confirme
  v_defekt text[] := '{}';   -- 24.12.2026
  r record;
  v_id text;
  n_auf int := 0;
  n_zu int := 0;
  n_ende int := 0;
  n_weg int := 0;
begin
  if not public.v2_ereignisse_r10_an() then
    return jsonb_build_object('aus', true);
  end if;

  -- ── PANNE / fahrzeug ───────────────────────────────────────────────────────────────────────────────────────────────
  begin
    select nullif(a.value, '')::jsonb into v_fp from public.app_state a where a.key = 'state:fuhrpark';
  exception when others then v_fp := null;
  end;
  if jsonb_typeof(v_fp) = 'object' and jsonb_typeof(v_fp -> 'ereignisse') = 'array' then
    for r in
      select e ->> 'fahrzeugId' fz,
             max(case when coalesce(e ->> 'createdAt', e ->> 'datum', '') ~ '^\d{4}-\d{2}-\d{2}' then public.v2_ts_oder_null(coalesce(e ->> 'createdAt', e ->> 'datum')) end) seit
        from jsonb_array_elements(v_fp -> 'ereignisse') e
       where jsonb_typeof(e) = 'object' and e ->> 'typ' = 'panne'
         and coalesce(e ->> 'panneStatus', '') <> 'erledigt' and coalesce(e ->> 'status', '') <> 'erledigt'
         and coalesce(e ->> 'deletedAt', '') = ''
         and coalesce(e ->> 'fahrzeugId', '') ~ '^[A-Za-z0-9_.-]{1,80}$'
         and exists (select 1 from jsonb_array_elements(case when jsonb_typeof(v_fp -> 'fahrzeuge') = 'array' then v_fp -> 'fahrzeuge' else '[]'::jsonb end) f
                      where jsonb_typeof(f) = 'object' and f ->> 'id' = e ->> 'fahrzeugId' and coalesce(f ->> 'status', '') <> 'stillgelegt')   -- 24.12.2026 : supprimé ou stillgelegt, il n'a plus besoin de remplaçant
       group by 1
    loop
      v_id := lower('ereignis:panne:fahrzeug:' || r.fz);
      insert into public.zwilling_fakten as z (id, quelle, herkunft, regel, objekt_art, objekt_ref, titel, schwere, inhaber, daten)
      values (v_id, 'ereignis', 'panne', 'panne', 'fahrzeug', r.fz, 'Panne am Fahrzeug — Ersatz und Fahrt prüfen', 'orange',
              array['fuhrpark', 'einsatzleiter', 'fahrgemeinschaft'], jsonb_build_object('r10', true))
      on conflict (id) do update
        set letzte_am = p_jetzt,
            offen = z.offen or (z.geschlossen_am is not null and r.seit > z.geschlossen_am),
            geschlossen_am = case when z.offen or (z.geschlossen_am is not null and r.seit > z.geschlossen_am) then null else z.geschlossen_am end;
      n_auf := n_auf + 1;
    end loop;
    -- plus aucune panne ouverte pour ce véhicule → le fait se ferme (constaté : « erledigt »)
    update public.zwilling_fakten z set offen = false, geschlossen_am = p_jetzt
     where z.quelle = 'ereignis' and z.herkunft = 'panne' and z.objekt_art = 'fahrzeug' and z.offen
       and z.daten ? 'r10'
       and not exists (select 1 from jsonb_array_elements(v_fp -> 'ereignisse') e
                        where jsonb_typeof(e) = 'object' and e ->> 'typ' = 'panne' and e ->> 'fahrzeugId' = z.objekt_ref
                          and coalesce(e ->> 'panneStatus', '') <> 'erledigt' and coalesce(e ->> 'status', '') <> 'erledigt'
                          and coalesce(e ->> 'deletedAt', '') = ''
                          and exists (select 1 from jsonb_array_elements(case when jsonb_typeof(v_fp -> 'fahrzeuge') = 'array' then v_fp -> 'fahrzeuge' else '[]'::jsonb end) f
                      where jsonb_typeof(f) = 'object' and f ->> 'id' = e ->> 'fahrzeugId' and coalesce(f ->> 'status', '') <> 'stillgelegt'));
    get diagnostics n_weg = row_count;
    n_zu := n_zu + n_weg;
  end if;

  -- ── MATERIAL DEFEKT / material ─────────────────────────────────────────────────────────────────────────────────────
  begin
    select nullif(a.value, '')::jsonb into v_mat from public.app_state a where a.key = 'state:material';
  exception when others then v_mat := null;
  end;
  if jsonb_typeof(v_mat) = 'object' and jsonb_typeof(v_mat -> 'bewegungen') = 'array' then
    -- 24.12.2026 : ce qui est ENCORE défectueux, la même somme que artikelStand (material/logic.js)
    select coalesce(array_agg(q.art), '{}') into v_defekt from (
      select b ->> 'artikelId' art
        from jsonb_array_elements(v_mat -> 'bewegungen') b
       where jsonb_typeof(b) = 'object' and coalesce(b ->> 'artikelId', '') <> '' and coalesce(b ->> 'deletedAt', '') = ''
       group by 1
      having sum(coalesce(public._mat_menge(b -> 'menge'), 0) * case
               when b ->> 'typ' = 'defekt_erledigt' then -1
               when b ->> 'typ' in ('rueckgabe', 'schaden') and b ->> 'zustand' = 'defekt' and not (b ->> 'typ' = 'rueckgabe' and coalesce(b ->> 'quelle', '') = 'transfer') then 1
               else 0 end) > 0) q;
    update public.zwilling_fakten z set offen = false, geschlossen_am = p_jetzt
     where z.quelle = 'ereignis' and z.herkunft = 'material_defekt' and z.objekt_art = 'material' and z.offen and z.daten ? 'r10'
       and not (z.objekt_ref = any (v_defekt));
    get diagnostics n_weg = row_count;
    n_zu := n_zu + n_weg;
    for r in
      select b ->> 'artikelId' art, max(public.v2_ts_oder_null(b ->> 'ts')) seit
        from jsonb_array_elements(v_mat -> 'bewegungen') b
       where jsonb_typeof(b) = 'object' and b ->> 'typ' in ('rueckgabe', 'schaden') and b ->> 'zustand' = 'defekt'
         and not (b ->> 'typ' = 'rueckgabe' and coalesce(b ->> 'quelle', '') = 'transfer')
         and coalesce(b ->> 'deletedAt', '') = ''
         and coalesce(b ->> 'artikelId', '') ~ '^[A-Za-z0-9_.-]{1,80}$'
         and coalesce(b ->> 'ts', '') ~ '^\d{4}-\d{2}-\d{2}T'
         and public.v2_ts_oder_null(b ->> 'ts') > p_jetzt - interval '7 days'
         and b ->> 'artikelId' = any (v_defekt)   -- 24.12.2026 : réparé ou mis au rebut, il n'y a plus de défaut
       group by 1
    loop
      v_id := lower('ereignis:material_defekt:material:' || r.art);
      insert into public.zwilling_fakten as z (id, quelle, herkunft, regel, objekt_art, objekt_ref, titel, schwere, inhaber, daten)
      values (v_id, 'ereignis', 'material_defekt', 'material_defekt', 'material', r.art,
              'Material zurück · defekt — Bestand und Einsätze prüfen', 'orange', array['material', 'einsatzleiter'], jsonb_build_object('r10', true))
      on conflict (id) do update
        set letzte_am = p_jetzt,
            offen = z.offen or (z.geschlossen_am is not null and r.seit > z.geschlossen_am),
            geschlossen_am = case when z.offen or (z.geschlossen_am is not null and r.seit > z.geschlossen_am) then null else z.geschlossen_am end;
      n_auf := n_auf + 1;
    end loop;
  end if;

  -- ── FIN DE VACATION / schicht ──────────────────────────────────────────────────────────────────────────────────────
  begin
    select nullif(a.value, '')::jsonb into v_zeit from public.app_state a where a.key = 'state:ist';
  exception when others then v_zeit := null;
  end;
  for r in
    with s as (
      select w.tag || ':' || s.block_index || ':' || s.wochentag as sref,
             (s.datum + s.bis + case when s.bis <= s.von then interval '1 day' else interval '0' end) at time zone 'Europe/Berlin' as ende
        from public.plan_wochen w
        join public.schichten s on s.woche_id = w.id
       where w.deleted_at is null and s.von is not null and s.bis is not null
         and s.datum between (p_jetzt at time zone 'Europe/Berlin')::date - 1 and (p_jetzt at time zone 'Europe/Berlin')::date
         and s.status::text not in ('storniert', 'ausfall_bezahlt', 'ausfall_unbezahlt')
    )
    select s.sref, s.ende,
           count(*) filter (where t.vor_ort_am is not null) as vor_ort,
           public._schicht_ohne_ende_1224(s.sref, v_zeit) as ohne_ende   -- 24.12.2026 : sans ceux dont le bureau a déjà confirmé l'heure
      from s
      join public.ma_checkin_status t on left(t.zuweisung_ref, length(s.sref) + 1) = s.sref || ':'
     where s.ende <= p_jetzt and s.ende > p_jetzt - interval '12 hours'
       and s.sref ~ '^[A-Za-z0-9_.:-]{1,120}$'
     group by s.sref, s.ende
  loop
    continue when r.vor_ort = 0;
    if r.ohne_ende > 0 then
      continue when r.ende > p_jetzt - interval '1 hour';
      v_id := lower('ereignis:schicht_offen:schicht:' || r.sref);
      insert into public.zwilling_fakten as z (id, quelle, herkunft, regel, objekt_art, objekt_ref, titel, frist, schwere, inhaber, daten)
      values (v_id, 'ereignis', 'schicht_offen', 'schicht_offen', 'schicht', r.sref,
              'Schicht nicht beendet — „Feierabend“ fehlt', (r.ende at time zone 'Europe/Berlin')::date, 'orange',
              array['einsatzleiter', 'lnb'], jsonb_build_object('r10', true, 'ohne_feierabend', r.ohne_ende))
      on conflict (id) do update set letzte_am = p_jetzt, daten = z.daten || jsonb_build_object('ohne_feierabend', r.ohne_ende);
      n_auf := n_auf + 1;
    else
      update public.zwilling_fakten z set offen = false, geschlossen_am = p_jetzt
       where z.id = lower('ereignis:schicht_offen:schicht:' || r.sref) and z.offen;
      if found then n_zu := n_zu + 1; end if;
      v_id := lower('ereignis:schicht_ende:schicht:' || r.sref);
      insert into public.zwilling_fakten (id, quelle, herkunft, regel, objekt_art, objekt_ref, titel, frist, schwere, inhaber, daten, offen, geschlossen_am)
      values (v_id, 'ereignis', 'schicht_ende', 'schicht_ende', 'schicht', r.sref,
              'Schicht beendet — Abweichungen klären', (r.ende at time zone 'Europe/Berlin')::date, 'info',
              array['einsatzleiter', 'lnb'], jsonb_build_object('r10', true, 'feierabend', r.vor_ort), false, p_jetzt)
      on conflict (id) do nothing;
      if found then n_ende := n_ende + 1; end if;
    end if;
  end loop;

  -- S2 (correctif 20261218595100) : seconde passe SANS fenêtre de temps — un « Schicht nicht beendet » ouvert se ferme dès qu'il
  -- ne reste, pour cette Schicht, aucun « vor Ort » sans « Feierabend » (même si le Feierabend vient plus de 12 Std. après la fin).
  update public.zwilling_fakten z set offen = false, geschlossen_am = p_jetzt
   where z.quelle = 'ereignis' and z.herkunft = 'schicht_offen' and z.objekt_art = 'schicht' and z.offen and z.daten ? 'r10'
     -- 24.12.2026 : plus personne sans fin (Feierabend, ou heure confirmée par le bureau), ou la Schicht a été stornée ou en Ausfall après coup
     and (public._schicht_ohne_ende_1224(z.objekt_ref, v_zeit) = 0
       or exists (select 1 from public.plan_wochen w join public.schichten s on s.woche_id = w.id
                   where w.deleted_at is null and w.tag || ':' || s.block_index || ':' || s.wochentag = z.objekt_ref and s.status::text in ('storniert', 'ausfall_bezahlt', 'ausfall_unbezahlt')));
  get diagnostics n_weg = row_count;
  n_zu := n_zu + n_weg;

  return jsonb_build_object('aus', false, 'gemeldet', n_auf, 'geschlossen', n_zu, 'schicht_ende', n_ende);
end;
$$;

-- hier : 20261223679000_zwilling_tag_vorbei_nachholen_1224.sql
create or replace function public.zwilling_fakt_letzter_tag(p_regel text, p_id text, p_daten jsonb, p_frist date)
returns text language sql stable set search_path = '' as $$
  select case p_regel
    when 'pflicht_vor_einsatz' then substring(p_daten ->> 'tag' from '^\d{4}-\d{2}-\d{2}')
    when 'material_nicht_bereit' then case when p_id like '%:engpass|%' then substring(p_daten ->> 'tag' from '^\d{4}-\d{2}-\d{2}') end
    when 'fahrzeug_bedarf' then coalesce(substring(p_id from '\d{4}-\d{2}-\d{2}_(\d{4}-\d{2}-\d{2})$'), substring(p_daten ->> 'tag' from '^\d{4}-\d{2}-\d{2}'))
    when 'unterkunft_fehlt' then substring(p_daten ->> 'tag' from '^\d{4}-\d{2}-\d{2}')           -- 24.12.2026 : die Nacht ist vorbei
    when 'fahrt_nach_planaenderung' then substring(p_daten ->> 'tag' from '^\d{4}-\d{2}-\d{2}')   -- 24.12.2026 : die Fahrt ist gefahren
    when 'planaenderung' then to_char(date_trunc('week', p_frist::timestamp) + interval '6 days', 'YYYY-MM-DD')
  end;
$$;

-- hier : 20261223679000_zwilling_tag_vorbei_nachholen_1224.sql
create or replace function public.zwilling_tag_vorbei_schliessen(p_jetzt timestamptz default now())
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  v_heute text := to_char(p_jetzt at time zone 'Europe/Berlin', 'YYYY-MM-DD');
  v_je jsonb;
begin
  if not public.zwilling_blockaden_schalter('zwilling:selbst_aufraeumen_1223') then return jsonb_build_object('aus', true); end if;
  with zu as (
    update public.zwilling_fakten z
       set offen = false, geschlossen_am = p_jetzt, ende = 'nicht_mehr_gemeldet',
           daten = coalesce(z.daten, '{}'::jsonb) || jsonb_build_object('abschluss', 'Der Tag ist vorbei')
     where z.offen and not z.geschuetzt and z.quelle in ('kompass', 'ereignis')
       and z.regel in ('pflicht_vor_einsatz', 'material_nicht_bereit', 'fahrzeug_bedarf', 'planaenderung', 'unterkunft_fehlt', 'fahrt_nach_planaenderung')
       and public.zwilling_fakt_letzter_tag(z.regel, z.id, z.daten, z.frist) < v_heute
       and not (z.regel = 'pflicht_vor_einsatz' and public.zwilling_pflicht_noch_im_plan(z.id, (p_jetzt at time zone 'Europe/Berlin')::date))
    returning z.regel)
  select coalesce(jsonb_object_agg(x.regel, x.n), '{}'::jsonb) into v_je from (select zu.regel, count(*)::int n from zu group by zu.regel) x;
  return jsonb_build_object('geschlossen', v_je, 'heute', v_heute);
end;
$$;
