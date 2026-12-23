-- =============================================================================
-- C2-STUFE4 lot 1 (23.12.2026) — ABWESENHEIT ↔ BESTÄTIGTE SCHICHT : LE SERVEUR FAIT L'ABGLEICH, SANS FENÊTRE OUVERTE
--
-- Hier : la règle existe (modules/bestaetigung/absenz.js, `abwesenheitAbgleichen`), mais elle ne tourne que si quelqu'un
--  ouvre CETTE semaine dans le Wochenplan. Un Urlaub accordé le vendredi pour une semaine que personne n'ouvre laisse la
--  Schicht « bestätigt », et personne ne cherche de remplaçant.
-- Aujourd'hui : la MÊME règle, toutes les 15 minutes, écrite aux mêmes endroits que l'app :
--   state:conf2 (statut + motif), state:planungsfaelle (le cas à traiter), le Verlauf « abwesenheit_abgeglichen »,
--   la cloche de l'Einsatzleitung et celle du Mitarbeiter (mêmes identifiants : l'app et le serveur ne sonnent pas deux fois).
-- Volontairement plus étroit que l'app (dans le doute le serveur n'écrit pas, l'app reste là) :
--   · seulement une Schicht dont le début est à venir (un jour passé touche la paie) ; jamais un mois clos ;
--   · seulement une confirmation dont la version est, sans aucun doute, celle du plan ; le reste est compté « unsicher » ;
--   · l'absence se lit par la maId ; par le nom seulement si la demande n'a pas de maId (homonymes) ;
--   · UNE fois par fait : un cas déjà ouvert OU déjà clos pour cette Schicht n'est pas refait (la décision d'un humain reste) ;
--   · « krank » s'écrit « Abwesend » : le motif de santé n'est pas recopié.
-- Zurück : la Einsatzplanung reconfirme la Schicht dans l'app ; le serveur n'y revient pas.
-- Stopp du Bereich Planung (Pupitre ou Selbstständigkeit 1) : rien n'est écrit.
-- Clé : read_from["abwesenheit:abgleich_server_1223"] = "an". Absente : rien n'est lu, rien n'est écrit.
-- Contrôle : select public.abwesenheit_abgleich_ticken(now());   → {"lauf":"aus"} tant que la clé est absente
-- Inverse : supabase/rollback/20261223147000_abwesenheit_abgleich_server_1223_inverse.sql
-- =============================================================================

-- ① Le Stopp d'un Bereich, lu par les exécuteurs serveur de ce lot ---------------
create or replace function public.stufe4_bereich_haelt(p_domaene text)
returns boolean language sql stable security definer set search_path = '' as $$
  select (public.zwilling_bereich_stopp_an()
          and exists (select 1 from public.zwilling_bereich_stopp s where s.domaene = p_domaene))
      or (public.zwilling_selbst_stopp_deckel_an()
          and coalesce(public.zwilling_selbst_wert(public.autopilot_bereich(p_domaene)) = 1, false));
$$;
revoke all on function public.stufe4_bereich_haelt(text) from public, anon, authenticated;
comment on function public.stufe4_bereich_haelt(text) is
  'C2-STUFE4 (23.12.2026) : vrai si le Bereich est arrêté (Pupitre-Stopp ou Selbstständigkeit 1). Les exécuteurs serveur n''écrivent alors rien.';

-- ② Un magasin JSON de app_state, NUL retirés ; erreur si illisible ---------------
create or replace function public.stufe4_kv(p_key text, p_leer jsonb)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare v jsonb;
begin
  select pg_catalog.regexp_replace(a.value, '(?<!\\)((?:\\\\)*)\\u0000', '\1', 'g')::jsonb into v
    from public.app_state a where a.key = p_key;
  if v is null or v = 'null'::jsonb then return p_leer; end if;
  if pg_catalog.jsonb_typeof(v) <> pg_catalog.jsonb_typeof(p_leer) then
    raise exception '% : unerwartete Form', p_key using errcode = '22023';
  end if;
  return v;
end $$;
revoke all on function public.stufe4_kv(text, jsonb) from public, anon, authenticated;

create or replace function public.stufe4_norm(p text)
returns text language sql immutable set search_path = '' as $$
  select lower(public.bestaetigung_trim(regexp_replace(coalesce(p, ''), '[\s\u00a0\u1680\u2000-\u200a\u2028\u2029\u202f\u205f\u3000\ufeff]+', ' ', 'g')));
$$;
revoke all on function public.stufe4_norm(text) from public, anon, authenticated;

-- ③ Les conflits : même lecture du plan que l1_abgelehnt_ohne_ersatz (20261130101000) ----
create or replace function public.abwesenheit_abgleich_konflikte(p_jetzt timestamptz, p_conf2 jsonb, p_antraege jsonb,
  p_freigaben jsonb, p_verf jsonb, p_durch jsonb)
returns table (tag text, wk text, name text, ma_id text, bi int, d int, pi int, sk text, datum date, baustelle text, grund text, sicher boolean)
language sql stable security definer set search_path = public, pg_temp as $$
  with zellen as (
    select pw.tag, pb.block_index bi, s.wochentag d, z.zeilen_index pi,
           coalesce(pw.monday, (public.kv_ts(pw.kopf ->> 'monday') at time zone 'Europe/Berlin')::date) + s.wochentag as datum,
           coalesce(make_time(least((m.t)[1]::int, 23), least((m.t)[2]::int, 59), 0), time '00:00') as von,
           coalesce(nullif(pb.kasten -> 't' ->> s.wochentag, ''),
                    (select t.v from jsonb_array_elements_text(case when jsonb_typeof(pb.kasten -> 't') = 'array' then pb.kasten -> 't' else '[]'::jsonb end)
                       with ordinality t(v, o) where coalesce(t.v, '') <> '' order by t.o limit 1), '—') as baustelle,
           coalesce(s.roh ->> 8, '') as tp, coalesce(z.roh ->> 0, '') as funktion,
           nullif(btrim(coalesce(z.roh ->> 2, '')), '') ab, nullif(btrim(coalesce(z.roh ->> 1, '')), '') gm,
           nullif(btrim(coalesce(z.roh ->> 5, '')), '') ma_ab, nullif(btrim(coalesce(z.roh ->> 4, '')), '') ma_gm
      from public.plan_wochen pw
      join public.plan_bloecke pb on pb.woche_id = pw.id
      join public.schichten s on s.block_id = pb.id
      join public.schicht_zeilen z on z.schicht_id = s.id
      left join lateral (select regexp_match(coalesce(s.roh ->> 0, ''), '^\s*(\d{1,2})[:.](\d{2})') t) m on true
     where pw.deleted_at is null and jsonb_typeof(s.roh) = 'array' and jsonb_typeof(z.roh) = 'array'
       and coalesce(pw.monday, (public.kv_ts(pw.kopf ->> 'monday') at time zone 'Europe/Berlin')::date) + 6 >= (p_jetzt at time zone 'Europe/Berlin')::date
       and (coalesce(s.roh ->> 0, '') <> '' or coalesce(s.roh ->> 1, '') <> '' or coalesce(s.roh ->> 2, '') <> ''
            or coalesce(pb.kasten -> 't' ->> s.wochentag, '') <> '')
       and public.stufe4_norm(s.roh ->> 6) !~ '^(storniert$|ausfallschicht)'   -- « Ausfallschicht bezahlt » touche la paie : laissée à l'app
  ), eff as (
    select zl.*, coalesce(zl.ab, zl.gm) as nm, case when zl.ab is not null then zl.ma_ab else zl.ma_gm end as ma_zelle,
           'b' || zl.bi || ':t' || zl.d || ':p' || zl.pi as skey
      from zellen zl
     where coalesce(zl.ab, zl.gm) is not null and zl.datum is not null
       and zl.datum + zl.von > (p_jetzt at time zone 'Europe/Berlin')   -- la Schicht n'a pas commencé
  ), a22 as (
    select coalesce((select c.value ->> 'ma:homonym_kein_namensrueckfall' from public.app_config c where c.key = 'read_from'), '') = 'an' as an
  ), pers as (
    select e.*, a.an, coalesce(e.ma_zelle,
             (select min(m.source_key) from public.mitarbeiter m
               where m.deleted_at is null and m.aktiv and coalesce(m.source_key, '') <> ''
                 and public.namens_schluessel(m.name) = public.namens_schluessel(e.nm)
              having count(*) = 1)) as id,
           e.tag || '_' || public.namens_schluessel(e.nm) as wk_name
      from eff e, a22 a
  ), lese as (   -- la clé où l'entrée de CETTE Schicht est écrite, puis l'entrée elle-même (règle A22 de bestaetigung_offen)
    select p.*, case when p.an and p_conf2 #> array[k.k, 'schichten', p.skey] is not null then k.k else p.wk_name end as wks,
           case when p.an then public.a22_wochen_eintrag_fusion(p_conf2, p.tag, p.nm, p.id) else p_conf2 -> p.wk_name end
             #> array['schichten', p.skey] as e
      from pers p
      cross join lateral (select public.a22_wochen_eintrag_schluessel(p_conf2, p.tag, p.nm, p.id) as k) k
  ), gruen as (
    select l.*, case when jsonb_typeof(l.e -> 'v') = 'string' and jsonb_typeof(l.e -> 'snap') = 'object' then l.e ->> 'v' end as v
      from lese l
     where l.e ->> 'st' = 'bestaetigt'
       and coalesce(p_durch #>> array[l.wk_name, 'schichten', l.skey, 'st'], '') <> 'nicht_durchgefuehrt'
  ), jug as (
    select g.*, string_to_array(g.v, '|') as t,
           -- la version se lit-elle sans aucun doute ? sinon : l'app juge
           (g.v is null or (strpos(g.v, '\') = 0 and array_length(string_to_array(g.v, '|'), 1) in (4, 5)))
           and jsonb_typeof(coalesce(g.e -> 'aktuelleVersion', 'null'::jsonb)) = 'null'
           and not exists (select 1 from jsonb_each(p_conf2) f   -- entrée écrite sous la fiche (bestaetigung:zellname_fiche_1121) pour cette case
                            where left(f.key, length(g.tag) + 1) = g.tag || '_' and f.key <> g.wks
                              and jsonb_typeof(f.value) = 'object' and f.value -> 'zelleFiche' = 'true'::jsonb
                              and btrim(coalesce(f.value ->> 'maId', '')) = coalesce(g.ma_zelle, '')
                              and public.stufe4_norm(f.value ->> 'zelle') = public.stufe4_norm(g.nm)
                              and f.value -> 'schichten' ? g.skey) as lesbar
      from gruen g
  ), gleich as (   -- schichtNorm.js#gleicherFingerprint : date, Baustelle, Treffpunkt ; l'heure ne périme pas
    select j.*,
           j.v is null or not j.lesbar or (lower(btrim(j.t[1])) = to_char(j.datum, 'YYYY-MM-DD')
             and public.stufe4_norm(j.t[3]) = public.stufe4_norm(j.baustelle)
             and public.stufe4_norm(j.t[4]) = public.stufe4_norm(j.tp)) as passt,
           j.v is null or not j.lesbar or array_length(j.t, 1) = 4
             or public.stufe4_norm(j.t[5]) = public.stufe4_norm(j.funktion)
             or (strpos(j.t[5], '/') = 0 and strpos(j.funktion, '/') = 0
                 and substring(btrim(j.t[5]) from '^\d{3}') = substring(btrim(j.funktion) from '^\d{3}')) as funktion_gleich
      from jug j
  ), abw as (
    select a.von, a.bis, nullif(a.aid, '') as aid, a.nk,
           coalesce((select case when x.v ->> 'typ' = 'krank' then 'Abwesend' else nullif(btrim(coalesce(x.v ->> 'art', '')), '') end
                       from jsonb_array_elements(case when jsonb_typeof(p_antraege) = 'array' then p_antraege else '[]'::jsonb end) x(v)
                      where jsonb_typeof(x.v) = 'object' and x.v ->> 'id' = a.antrag_id limit 1), 'Abwesend') as grund
      from public.bestaetigung_abwesenheiten(p_antraege, p_freigaben) a where a.gueltig
  )
  select g.tag, g.wks, g.nm, g.id, g.bi, g.d, g.pi, g.skey, g.datum, g.baustelle, gr.grund, coalesce(g.lesbar and g.funktion_gleich, false)
    from gleich g
    cross join lateral (
      select coalesce(
        (select a.grund from abw a
          where to_char(g.datum, 'YYYY-MM-DD') between a.von and a.bis
            and case when a.aid is not null and g.id is not null then a.aid = g.id
                     else a.nk = public.bestaetigung_name_norm(g.nm) end
          order by a.von, a.grund limit 1),
        case when g.id is not null and p_verf #>> array[g.id, to_char(g.datum, 'YYYY-MM-DD')] = 'nein' then 'nicht verfügbar' end) as grund) gr
   where g.passt and gr.grund is not null
   order by g.datum, g.bi, g.pi
$$;
revoke all on function public.abwesenheit_abgleich_konflikte(timestamptz, jsonb, jsonb, jsonb, jsonb, jsonb) from public, anon, authenticated;

-- ④ Le geste -------------------------------------------------------------------
create or replace function public.abwesenheit_abgleich_ticken(p_jetzt timestamptz default null)
returns jsonb language plpgsql volatile security definer set search_path = public, pg_temp as $$
declare
  v_jetzt timestamptz := coalesce(p_jetzt, now());
  v_heute date := (coalesce(p_jetzt, now()) at time zone 'Europe/Berlin')::date;
  v_ts    text := to_char(coalesce(p_jetzt, now()) at time zone 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"');
  v_karte jsonb;
  v_conf2 jsonb; v_faelle jsonb; v_antr jsonb; v_frei jsonb; v_verf jsonb; v_durch jsonb;
  v_vc bigint; v_vf bigint; v_fda boolean;
  v_p48 boolean;
  x record;
  v_st text; v_wort text; v_dat text; v_zu boolean;
  v_neu jsonb := '[]'::jsonb; v_glocken jsonb := '[]'::jsonb; v_wer jsonb := '[]'::jsonb; g jsonb;
  v_n int := 0; v_unsicher int := 0; v_schon int := 0; v_monat int := 0; v_stats text[] := '{}';
begin
  select c.value into v_karte from public.app_config c where c.key = 'read_from';
  if coalesce(v_karte ->> 'abwesenheit:abgleich_server_1223', '') <> 'an' then return jsonb_build_object('lauf', 'aus'); end if;
  if extract(hour from v_jetzt at time zone 'Europe/Berlin') not between 5 and 21 then return jsonb_build_object('lauf', 'nacht'); end if;
  if public.stufe4_bereich_haelt('plan') then return jsonb_build_object('lauf', 'stopp'); end if;
  begin
    v_conf2 := public.stufe4_kv('state:conf2', '{}'::jsonb);
    v_antr  := public.stufe4_kv('state:antraege', '[]'::jsonb);
    v_frei  := coalesce(public.stufe4_kv('state:verwaltung', '{}'::jsonb) -> 'urlaubFreigaben', '{}'::jsonb);
    v_verf  := public.stufe4_kv('state:verf', '{}'::jsonb);
    v_durch := public.stufe4_kv('state:durchfuehrung', '{}'::jsonb);
    v_faelle := public.stufe4_kv('state:planungsfaelle', '[]'::jsonb);
    perform public.stufe4_kv('state:monatsabschluss', '{}'::jsonb);   -- illisible : rien (fail-closed, comme l'app)
  exception when others then
    return jsonb_build_object('lauf', 'quelle_unlesbar', 'grund', left(sqlerrm, 200));
  end;
  -- d'abord sans verrou : presque toujours, il n'y a rien à faire
  if not exists (select 1 from public.abwesenheit_abgleich_konflikte(v_jetzt, v_conf2, v_antr, v_frei, v_verf, v_durch)) then
    return jsonb_build_object('lauf', 'gelaufen', 'abgeglichen', 0, 'unsicher', 0);
  end if;
  -- puis sous verrou, le fait relu dans la même transaction
  select a.version into v_vc from public.app_state a where a.key = 'state:conf2' for update;
  select a.version into v_vf from public.app_state a where a.key = 'state:planungsfaelle' for update;
  v_fda := found;
  v_conf2 := public.stufe4_kv('state:conf2', '{}'::jsonb);
  v_faelle := public.stufe4_kv('state:planungsfaelle', '[]'::jsonb);
  v_p48 := coalesce(v_karte ->> 'abwesenheit:kollision_zukunft_abgelehnt', '') = 'an';

  for x in select * from public.abwesenheit_abgleich_konflikte(v_jetzt, v_conf2, v_antr, v_frei, v_verf, v_durch) loop
    if not x.sicher then v_unsicher := v_unsicher + 1; continue; end if;
    begin v_zu := public.lohnmonat_geschlossen(to_char(x.datum, 'YYYY-MM')); exception when others then v_zu := true; end;
    if v_zu is distinct from false then v_monat := v_monat + 1; continue; end if;
    if exists (select 1 from jsonb_array_elements(v_faelle) f
                where jsonb_typeof(f) = 'object' and f ->> 'quelle' = 'abwesenheit' and f ->> 'tag' = x.tag and f ->> 'schichtKey' = x.sk
                  and public.namens_schluessel(f ->> 'name') = public.namens_schluessel(x.name)) then
      v_schon := v_schon + 1; continue;
    end if;
    v_st := case when v_p48 and x.datum > v_heute then 'abgelehnt' else 'pendeln' end;
    v_wort := case when v_st = 'abgelehnt' then 'abgesagt' else 'noch unsicher' end;
    v_dat := to_char(x.datum, 'DD.MM.YYYY');
    v_conf2 := jsonb_set(jsonb_set(v_conf2, array[x.wk, 'ts'], to_jsonb(v_ts)), array[x.wk, 'schichten', x.sk],
      jsonb_build_object('st', v_st, 'ts', v_ts, 'quelle', 'app', 'grund', 'Abwesenheit (' || x.grund || ') am ' || v_dat
        || case when v_st = 'abgelehnt' then ' — Einsatz abgesagt, Ersatz einplanen' else ' — Zuweisung erneut prüfen' end));
    v_neu := v_neu || jsonb_build_array(jsonb_build_object('id', 'abw-' || replace(gen_random_uuid()::text, '-', ''),
      'tag', x.tag, 'name', x.name, 'schichtKey', x.sk, 'day', x.d, 'status', 'offen', 'quelle', 'abwesenheit', 'created_at', v_ts,
      'beschreibung', x.name || ' ist am ' || v_dat || ' abwesend (' || x.grund || '), war aber für ' || x.baustelle
        || ' bestätigt eingeplant. Die Zuweisung steht jetzt auf „' || v_wort || '“ — Ersatz prüfen oder Einsatz anpassen.'));
    v_wer := v_wer || to_jsonb(x.name || ' ' || x.sk);
    v_stats := v_stats || v_st;
    v_glocken := v_glocken || jsonb_build_array(jsonb_build_object('an', 'dispo:einsatzleiter', 'id', 'abwesenheit-konflikt:' || x.tag || ':' || x.sk,
      'titel', 'Abwesenheit kollidiert mit Zuweisung', 'view', 'unbest',
      'text', x.name || ': Abwesenheit (' || x.grund || ') am ' || v_dat || ' trotz bestätigter Zuweisung (' || x.baustelle
        || '). Zuweisung steht jetzt auf „' || v_wort || '“.'));
    if x.ma_id is not null then
      v_glocken := v_glocken || jsonb_build_array(jsonb_build_object('an', 'ma:' || x.ma_id, 'id', 'abwesenheit-konflikt-ma:' || x.tag || ':' || x.sk,
        'titel', 'Deine Zusage ist aufgehoben', 'view', 'plan',
        'text', x.baustelle || ' · ' || v_dat || ': Abwesenheit (' || x.grund || ') — du musst diese Schicht nicht antreten. Die Einsatzleitung plant neu.'));
    end if;
    v_n := v_n + 1;
  end loop;

  if v_n > 0 then
    update public.app_state a set value = v_conf2::text, version = coalesce(v_vc, 0) + 1, updated_at = now() where a.key = 'state:conf2';
    if v_fda then
      update public.app_state a set value = (v_faelle || v_neu)::text, version = coalesce(v_vf, 0) + 1, updated_at = now() where a.key = 'state:planungsfaelle';
    else
      insert into public.app_state (key, value, version) values ('state:planungsfaelle', v_neu::text, 1);
    end if;
    perform public.verlauf_schreiben('abwesenheit_abgeglichen', 'bestaetigung', 'System', 'system', null, 'bestaetigt',
      (select string_agg(s, '+' order by s) from (select distinct unnest(v_stats) s) q), null, null,
      jsonb_build_object('anzahl', v_n, 'betroffen', v_wer, 'quelle', 'server'));
    for g in select e from jsonb_array_elements(v_glocken) e loop
      perform public.e6_glocke_setzen(g ->> 'an', g ->> 'id', 'abwesenheit_konflikt', 'wichtig', g ->> 'titel', g ->> 'text',
        jsonb_build_object('view', g ->> 'view'), '{}'::jsonb);
    end loop;
  end if;
  return jsonb_build_object('lauf', 'gelaufen', 'abgeglichen', v_n, 'unsicher', v_unsicher, 'schon_behandelt', v_schon, 'monat_zu', v_monat);
end $$;
revoke all on function public.abwesenheit_abgleich_ticken(timestamptz) from public, anon, authenticated;
comment on function public.abwesenheit_abgleich_ticken(timestamptz) is
  'C2-STUFE4 lot 1 (23.12.2026) : absence accordée contre Schicht bestätigt, au serveur, avec la règle de modules/bestaetigung/absenz.js. Clé abwesenheit:abgleich_server_1223, AUS : rien.';

-- ⑤ Le Takt --------------------------------------------------------------------
do $do$
begin
  if to_regprocedure('cron.schedule(text,text,text)') is not null then
    perform cron.schedule('abwesenheit-abgleich-server', '4-59/15 * * * *', $c$ select public.abwesenheit_abgleich_ticken(now()) $c$);
  else
    raise notice 'pg_cron absent — job "abwesenheit-abgleich-server" à planifier au staging/prod.';
  end if;
end $do$;
