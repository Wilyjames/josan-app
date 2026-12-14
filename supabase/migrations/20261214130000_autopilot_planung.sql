-- =============================================================================
-- 20261214130000 · Z1 · AUTO-PLAN (14.12.2026) — LA PLANUNG TOURNE SEULE, SAUF LA PAIE (premier lot).
-- Clé du domaine read_from["autopilot:planung_1214"] ET clé maîtresse read_from["zwilling:autopilot_1214"] (posée par la
-- fenêtre AUTO) : les DEUX à « an », sinon AUS. AUS = l'app d'hier, à l'octet (chaque garde rend à sa première ligne).
--
-- CE QUE POSE CETTE MIGRATION (additive ; aucune table effacée, aucune ligne effacée, aucun DELETE) :
--  ① public.autopilot_planung_an() — la règle des deux clés (service_role seulement) ;
--  ② public.autopilot_planung_spur — la trace « automatisch » : ce que le serveur a fait SEUL dans la Planung, quand,
--     pourquoi (grund, en allemand), pour quel PROFIL de l'app. Append-only : ni UPDATE ni DELETE ouverts, RLS sans
--     politique (lue par ③ seulement), classée dans tabellen_klassen ;
--  ③ public.autopilot_planung_heute() — la carte de la Planung : « Heute automatisch erledigt: n », pour le bureau de
--     la Disposition actif (42501 sinon) ; clé AUS → {an:false} sans rien lire de la trace ;
--  ④ public.planungsfall_offen_erinnern(timestamptz) — DERNIER corps (20261130197000) à l'identique, sauf la garde :
--     elle tourne aussi quand l'autopilote est allumé (la cloche quotidienne au profil dispo:einsatzleiter, jusqu'à ce
--     que le Planungsfall soit réglé — personne n'a plus à allumer bestaetigung:planungsfall_erinnerung_1130 à la main).
--     Quand c'est l'autopilote seul qui la fait tourner, chaque cloche neuve laisse une ligne dans ② (grund
--     « Planungsfall offen — automatisch erinnert »). Plafonds d'hier inchangés : une cloche par fall et par jour,
--     jamais la nuit, garde n°1064, retrait des cloches de la veille. Rien n'est réglé à la place de l'Einsatzleiter :
--     un Planungsfall reste une décision humaine (qui va où), envoyée à UN profil.
-- PAIE : aucune table de paie lue ni écrite. Aucune clé interdite lue. Destinataires : profils de l'app seulement.
-- INVERSE : supabase/rollback/20261214130000_autopilot_planung_inverse.sql (corps d'hier de ④ à l'octet, ①③ retirés,
-- ② gardée avec ses lignes).
-- =============================================================================

-- ① les deux clés --------------------------------------------------------------------------------------------------------
create or replace function public.autopilot_planung_an()
returns boolean language sql stable security definer set search_path = '' as $$
  select coalesce((select c.value ->> 'autopilot:planung_1214' = 'an' and c.value ->> 'zwilling:autopilot_1214' = 'an'
                     from public.app_config c where c.key = 'read_from'), false);
$$;
revoke all on function public.autopilot_planung_an() from public, anon, authenticated;
grant execute on function public.autopilot_planung_an() to service_role;

-- ② la trace « automatisch » ---------------------------------------------------------------------------------------------
create table if not exists public.autopilot_planung_spur (
  id      bigint generated always as identity primary key,
  am      timestamptz not null default now(),
  art     text not null check (art ~ '^[a-z0-9_]{1,60}$'),
  grund   text not null check (length(grund) between 1 and 300),
  profil  text not null check (profil ~ '^[a-z0-9_:]{1,60}$'),
  anzahl  int  not null default 1 check (anzahl >= 0),
  objekt  text check (objekt is null or length(objekt) <= 200)
);
create index if not exists autopilot_planung_spur_am on public.autopilot_planung_spur (am);
alter table public.autopilot_planung_spur enable row level security;
revoke all on table public.autopilot_planung_spur from public, anon, authenticated;
comment on table public.autopilot_planung_spur is
  'AUTO-PLAN (14.12.2026) : Spur « automatisch » der Planung — was der Server allein getan hat, warum, für welches Profil. Nie gelöscht.';

do $kl$
begin
  if to_regclass('public.tabellen_klassen') is not null then
    insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key, ordnung) values
      ('autopilot_planung_spur', 'system', 'AUTO-PLAN (14.12) : Spur « automatisch » der Planung (Autopilot), nie gelöscht (Spur des Akts).', null, 0)
    on conflict do nothing;
  end if;
end $kl$;

-- ③ la carte : « Heute automatisch erledigt » ----------------------------------------------------------------------------
create or replace function public.autopilot_planung_heute()
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  v_ich uuid := auth.uid();
  v_von timestamptz;
  v_bis timestamptz;
  v_heute date := (now() at time zone 'Europe/Berlin')::date;
begin
  if v_ich is null or not exists (select 1 from public.profiles p where p.id = v_ich and p.role::text = 'disposition'
                                                                      and coalesce(p.aktiv, false)) then
    raise exception 'Keine Berechtigung — nur das aktive Büro der Disposition' using errcode = '42501';
  end if;
  if not public.autopilot_planung_an() then
    return jsonb_build_object('an', false);
  end if;
  v_von := v_heute::timestamp at time zone 'Europe/Berlin';
  v_bis := (v_heute + 1)::timestamp at time zone 'Europe/Berlin';
  return jsonb_build_object(
    'an', true,
    'tag', to_char(v_heute, 'YYYY-MM-DD'),
    'heute_automatisch', coalesce((select sum(s.anzahl) from public.autopilot_planung_spur s where s.am >= v_von and s.am < v_bis), 0),
    'je_art', coalesce((select jsonb_object_agg(x.art, x.n) from (select s.art, sum(s.anzahl) n from public.autopilot_planung_spur s
                                                               where s.am >= v_von and s.am < v_bis group by s.art) x), '{}'::jsonb),
    'letzte', coalesce((select jsonb_agg(jsonb_build_object('am', y.am, 'art', y.art, 'grund', y.grund, 'profil', y.profil, 'anzahl', y.anzahl) order by y.am desc)
                          from (select s.am, s.art, s.grund, s.profil, s.anzahl from public.autopilot_planung_spur s
                                 where s.am >= v_von and s.am < v_bis order by s.am desc limit 5) y), '[]'::jsonb));
end;
$$;
revoke all on function public.autopilot_planung_heute() from public, anon;
grant execute on function public.autopilot_planung_heute() to authenticated, service_role;

-- ④ le Planungsfall ouvert : la cloche tourne seule sous l'autopilote. Redéfinie SEULEMENT si 20261130197000 est là
--    (sans elle, la fonction n'existe pas et ne naît pas ici : le banc G3 « sans 197000 » reste rouge comme hier).
do $ap$
begin
  if to_regprocedure('public.planungsfall_offen_erinnern(timestamptz)') is null then return; end if;
  execute $q$
create or replace function public.planungsfall_offen_erinnern(p_jetzt timestamptz default null)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_heute  date := (coalesce(p_jetzt, pg_catalog.now()) at time zone 'Europe/Berlin')::date;
  v_stunde int := extract(hour from (coalesce(p_jetzt, pg_catalog.now()) at time zone 'Europe/Berlin'))::int;
  v_an constant text := 'dispo:einsatzleiter';
  v_wt constant text[] := array['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'];
  v_1064 boolean := coalesce((select c.value ->> 'glocke:keine_auferstehung_1064' = 'an' from public.app_config c where c.key = 'read_from'), false);
  v_roh text; v_faelle jsonb; f jsonb; e uuid; v_id uuid;
  v_fall text; v_basis text; v_quelle text; v_seit text; v_schicht text; v_text text;
  v_m text[]; v_ende date; v_day int;
  v_lebend text[] := '{}'; v_offen int := 0; v_geschr int := 0; v_empf int := 0; v_zurueck int := 0; v_n int;
  v_eigen boolean;   -- AUTO-PLAN (14.12) : la clé propre ; fausse = c'est l'autopilote qui tourne
begin
  v_eigen := coalesce((select c.value ->> 'bestaetigung:planungsfall_erinnerung_1130' = 'an' from public.app_config c where c.key = 'read_from'), false);   -- AUTO-PLAN (14.12)
  if not v_eigen and not public.autopilot_planung_an() then   -- AUTO-PLAN (14.12) : l'autopilote fait tourner la cloche seule
    return pg_catalog.jsonb_build_object('lauf', 'aus');
  end if;
  if v_stunde < 7 or v_stunde >= 21 then
    return pg_catalog.jsonb_build_object('lauf', 'nacht', 'stunde', v_stunde);
  end if;
  select a.value into v_roh from public.app_state a where a.key = 'state:planungsfaelle';
  if v_roh is null then
    return pg_catalog.jsonb_build_object('lauf', 'leer', 'grund', 'state:planungsfaelle fehlt');
  end if;
  begin
    v_faelle := pg_catalog.regexp_replace(v_roh, '(?<!\\)((?:\\\\)*)\\u0000', '\1', 'g')::jsonb;
  exception when others then
    return pg_catalog.jsonb_build_object('lauf', 'quelle_unlesbar');
  end;
  if pg_catalog.jsonb_typeof(v_faelle) is distinct from 'array' then
    return pg_catalog.jsonb_build_object('lauf', 'quelle_unlesbar');
  end if;

  perform pg_catalog.set_config('josan.intern', 'on', true);   -- die Spaltenwache lässt den Server selbst durch
  for f in select x from pg_catalog.jsonb_array_elements(v_faelle) x
            where pg_catalog.jsonb_typeof(x) = 'object' and pg_catalog.jsonb_typeof(x -> 'id') = 'string'
              and coalesce(x ->> 'id', '') <> '' and x ->> 'status' = 'offen'
  loop
    v_fall := f ->> 'id';
    v_basis := 'planungsfall-offen:' || v_fall || ':';
    v_quelle := v_basis || pg_catalog.to_char(v_heute, 'YYYY-MM-DD');
    v_lebend := v_lebend || v_basis;
    v_offen := v_offen + 1;
    -- « seit » : created_at, Berliner Datum
    v_seit := null;
    if coalesce(f ->> 'created_at', '') ~ '^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}' then
      begin
        v_seit := pg_catalog.to_char(((f ->> 'created_at')::timestamptz at time zone 'Europe/Berlin'), 'DD.MM.YYYY');
      exception when others then v_seit := null;
      end;
    end if;
    -- die Schicht : Wochen-Tag « TT.MM-TT.MM.JJ » (Mo–So) + day (0 = Montag)
    v_schicht := null;
    v_m := pg_catalog.regexp_match(coalesce(f ->> 'tag', ''), '^\d{2}\.\d{2}-(\d{2})\.(\d{2})\.(\d{2})$');
    if v_m is not null and coalesce(f ->> 'day', '') ~ '^[0-6]$' then
      begin
        v_ende := pg_catalog.make_date(2000 + v_m[3]::int, v_m[2]::int, v_m[1]::int);
        v_day := (f ->> 'day')::int;
        v_schicht := 'Schicht ' || v_wt[v_day + 1] || ' ' || pg_catalog.to_char(v_ende - 6 + v_day, 'DD.MM.YYYY');
      exception when others then v_schicht := null;
      end;
    end if;
    if v_schicht is null and coalesce(f ->> 'tag', '') <> '' then
      v_schicht := 'Woche ' || pg_catalog.left(f ->> 'tag', 40);
    end if;
    v_text := 'Planungsfall offen seit ' || coalesce(v_seit, '?')
      || coalesce(' (' || v_schicht || ')', '') || ' — bitte klären oder schließen.';

    for e in select public.glocke_empfaenger(v_an) loop
      v_empf := v_empf + 1; v_id := null;
      insert into public.notifications as n
        (empfaenger_id, an, typ, prioritaet, titel, text, ziel, daten, quelle_id, absender_id)
      values (e, v_an, 'abwesenheit_konflikt', 'wichtig'::public.notification_prioritaet, 'Planungsfall offen', v_text,
              pg_catalog.jsonb_build_object('view', 'unbest'),
              pg_catalog.jsonb_build_object('planungsfall', v_fall, 'tag', pg_catalog.to_char(v_heute, 'YYYY-MM-DD')),
              v_quelle, null)
      on conflict (empfaenger_id, quelle_id) where quelle_id is not null
      do update set
        an = excluded.an, typ = excluded.typ, prioritaet = excluded.prioritaet,
        titel = excluded.titel, text = excluded.text, ziel = excluded.ziel,
        deadline = excluded.deadline, daten = excluded.daten, absender_id = excluded.absender_id,
        created_at = pg_catalog.now(), gelesen_am = null, bestaetigt_am = null,
        abgelehnt_am = null, ablehnung_grund = null, zurueckgezogen_am = null,
        push_gesendet_am = null, push_ergebnis = null, push_versuche = 0,
        push_naechster_versuch = null, push_beansprucht_bis = null, push_rest = null
      where (n.typ, n.prioritaet, n.titel, n.text, n.ziel, n.daten, n.deadline)
            is distinct from (excluded.typ, excluded.prioritaet, excluded.titel, excluded.text,
                              excluded.ziel, excluded.daten, excluded.deadline)
         or (n.zurueckgezogen_am is not null and not v_1064)   -- n°1064 : keine Auferstehung im Gleichen
      returning n.id into v_id;
      if v_id is not null then v_geschr := v_geschr + 1; end if;
    end loop;

    -- die neue Tagesglocke zieht die der Vortage desselben Falls zurück
    update public.notifications n set zurueckgezogen_am = pg_catalog.now()
     where n.zurueckgezogen_am is null
       and pg_catalog.left(n.quelle_id, pg_catalog.length(v_basis)) = v_basis
       and n.quelle_id <> v_quelle;
    get diagnostics v_n = row_count; v_zurueck := v_zurueck + v_n;
  end loop;

  -- nicht mehr offen / verschwunden → alle seine Glocken zurück
  update public.notifications n set zurueckgezogen_am = pg_catalog.now()
   where n.zurueckgezogen_am is null
     and n.quelle_id like 'planungsfall-offen:%'
     and not exists (select 1 from pg_catalog.unnest(v_lebend) b where pg_catalog.left(n.quelle_id, pg_catalog.length(b)) = b);
  get diagnostics v_n = row_count; v_zurueck := v_zurueck + v_n;
  if not v_eigen and v_geschr > 0 then   -- AUTO-PLAN (14.12) : la trace « automatisch », avec sa raison et son profil
    insert into public.autopilot_planung_spur (art, grund, profil, anzahl)
    values ('planungsfall_erinnert', 'Planungsfall offen — automatisch erinnert, bis die Einsatzleitung ihn klärt', 'dispo:einsatzleiter', v_geschr);
  end if;
  perform pg_catalog.set_config('josan.intern', '', true);
  return pg_catalog.jsonb_build_object('lauf', 'gelaufen', 'tag', pg_catalog.to_char(v_heute, 'YYYY-MM-DD'),
    'offen', v_offen, 'empfaenger', v_empf, 'geschrieben', v_geschr, 'zurueckgezogen', v_zurueck);
end $$;
  $q$;
  execute $q$revoke all on function public.planungsfall_offen_erinnern(timestamptz) from public, anon, authenticated$q$;
  execute $q$grant execute on function public.planungsfall_offen_erinnern(timestamptz) to service_role$q$;
  execute $q$comment on function public.planungsfall_offen_erinnern(timestamptz) is
  'Vague 4 G3 (30.11.2026) : je offenem Planungsfall (state:planungsfaelle, status offen) eine Glocke je Berliner Tag an dispo:einsatzleiter (planungsfall-offen:<fallId>:<Tag>), Vortage und geschlossene Fälle zurückgezogen, nie nachts, Garde 1064. Schalter read_from["bestaetigung:planungsfall_erinnerung_1130"] = "an", AUS bei der Pose. AUTO-PLAN (14.12) : läuft auch unter autopilot_planung_an() (autopilot:planung_1214 + zwilling:autopilot_1214), Spur in autopilot_planung_spur.'$q$;
end $ap$;

-- ⑤ le refus sans Ersatz (L1, 20261130101000) : le suivi et l'escalade J-1 tournent seuls sous l'autopilote. DERNIER corps
--    à l'identique, sauf : la garde (clé propre OU autopilote), la trace dans ②, et search_path '' (toutes les références
--    du corps sont déjà qualifiées public. ; les fonctions natives restent dans pg_catalog). Ni pose ni retrait de Schicht :
--    l'Ersatz reste le geste de l'Einsatzleitung (lot suivant). Redéfinie SEULEMENT si 101000 est là.
do $ap$
begin
  if to_regprocedure('public.l1_abgelehnt_ohne_ersatz_ticken(timestamptz)') is null then return; end if;
  execute $q$
create or replace function public.l1_abgelehnt_ohne_ersatz_ticken(p_jetzt timestamptz default null)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_jetzt  timestamptz := coalesce(p_jetzt, now());
  v_heute  date := (coalesce(p_jetzt, now()) at time zone 'Europe/Berlin')::date;
  v_stunde int := extract(hour from (coalesce(p_jetzt, now()) at time zone 'Europe/Berlin'))::int;
  v_setzen boolean;
  v_text   text;
  v_conf2  jsonb;
  x        record;
  r        jsonb;
  v_wer    text;
  v_suffix text;
  v_datum  text;
  v_soll   text[] := '{}';
  v_offen  int := 0;
  v_esk    int := 0;
  v_geschr int := 0;
  v_weg    int := 0;
  v_eigen  boolean;   -- AUTO-PLAN (14.12) : la clé propre ; fausse = c'est l'autopilote qui tourne
  v_esk_geschr int := 0;   -- AUTO-PLAN (14.12) : cloches d'escalade écrites (pour la trace)
begin
  v_eigen := coalesce((select c.value ->> 'bestaetigung:abgelehnt_ohne_ersatz_1130' = 'an' from public.app_config c where c.key = 'read_from'), false);   -- AUTO-PLAN (14.12)
  if not v_eigen and not public.autopilot_planung_an() then   -- AUTO-PLAN (14.12) : l'autopilote fait tourner le suivi seul
    return jsonb_build_object('lauf', 'aus');
  end if;
  if to_regclass('public.waechter_uhr') is not null
     and not coalesce((select u.aktiv from public.waechter_uhr u where u.id = 1), false) then
    return jsonb_build_object('lauf', 'waechter_uhr_aus');
  end if;
  begin
    select regexp_replace(a.value, '(?<!\\)((?:\\\\)*)\\u0000', '\1', 'g') into strict v_text from public.app_state a where a.key = 'state:conf2';
    v_conf2 := v_text::jsonb;
    if jsonb_typeof(v_conf2) <> 'object' then raise exception 'state:conf2 ist kein Objekt'; end if;
  exception when others then
    return jsonb_build_object('lauf', 'quelle_unlesbar');
  end;
  v_setzen := v_stunde between 7 and 20;
  for x in select * from public.l1_abgelehnt_ohne_ersatz(v_jetzt, v_conf2) loop
    v_wer := coalesce(nullif(btrim(x.ma_id), ''), 'n:' || public.namens_schluessel(x.name));
    v_suffix := x.tag || ':b' || x.bi || ':t' || x.d || ':p' || x.pi || ':' || v_wer;
    v_datum := to_char(x.beginn, 'DD.MM.YYYY');
    v_offen := v_offen + 1;
    v_soll := v_soll || ('abgelehnt-ohne-ersatz:' || v_suffix);
    if v_setzen then
      r := public.e6_glocke_setzen('dispo:einsatzleiter', 'abgelehnt-ohne-ersatz:' || v_suffix,
             'schicht_abgelehnt_ohne_ersatz', 'wichtig',
             'Abgelehnt, noch ohne Ersatz: ' || coalesce(x.name, '?'),
             coalesce(x.name, '?') || ' hat die Schicht am ' || v_datum || ' abgelehnt. Es ist noch kein Ersatz eingeplant.',
             jsonb_build_object('view', 'plan', 'weekTag', x.tag, 'block', x.bi, 'tag', x.d),
             jsonb_build_object('weekTag', x.tag, 'maId', x.ma_id));
      v_geschr := v_geschr + coalesce((r ->> 'geschrieben')::int, 0);
    end if;
    if x.beginn::date - v_heute <= 1 then   -- J-1 (et le jour même, Schicht pas encore commencée)
      v_esk := v_esk + 1;
      v_soll := v_soll || ('abgelehnt-ohne-ersatz-eskalation:' || v_suffix);
      if v_setzen then
        r := public.e6_glocke_setzen('dispo:teamleiter', 'abgelehnt-ohne-ersatz-eskalation:' || v_suffix,
               'schicht_ohne_ersatz_eskalation', 'kritisch',
               'Ohne Ersatz am ' || v_datum || ': ' || coalesce(x.name, '?'),
               coalesce(x.name, '?') || ' hat die Schicht am ' || v_datum || ' abgelehnt, und bis heute ist kein Ersatz eingeplant. Bitte mit der Einsatzplanung klären.',
               jsonb_build_object('view', 'plan', 'weekTag', x.tag, 'block', x.bi, 'tag', x.d),
               jsonb_build_object('weekTag', x.tag, 'maId', x.ma_id));
        v_geschr := v_geschr + coalesce((r ->> 'geschrieben')::int, 0);
        v_esk_geschr := v_esk_geschr + coalesce((r ->> 'geschrieben')::int, 0);   -- AUTO-PLAN (14.12)
      end if;
    end if;
  end loop;
  perform set_config('josan.intern', 'on', true);
  update public.notifications n set zurueckgezogen_am = now()
   where n.zurueckgezogen_am is null
     and n.typ in ('schicht_abgelehnt_ohne_ersatz', 'schicht_ohne_ersatz_eskalation')
     and (n.quelle_id like 'abgelehnt-ohne-ersatz:%' or n.quelle_id like 'abgelehnt-ohne-ersatz-eskalation:%')
     and not (n.quelle_id = any (v_soll));
  get diagnostics v_weg = row_count;
  if not v_eigen and v_geschr - v_esk_geschr > 0 then   -- AUTO-PLAN (14.12) : la trace « automatisch » (sans nom)
    insert into public.autopilot_planung_spur (art, grund, profil, anzahl)
    values ('abgelehnt_ohne_ersatz_gemeldet', 'Abgelehnte Schicht noch ohne Ersatz — automatisch gemeldet', 'dispo:einsatzleiter', v_geschr - v_esk_geschr);
  end if;
  if not v_eigen and v_esk_geschr > 0 then
    insert into public.autopilot_planung_spur (art, grund, profil, anzahl)
    values ('ohne_ersatz_eskaliert', 'Am Vortag noch ohne Ersatz — automatisch an die Teamleitung eskaliert', 'dispo:teamleiter', v_esk_geschr);
  end if;
  perform set_config('josan.intern', '', true);
  return jsonb_build_object('lauf', 'gelaufen', 'setzen', v_setzen, 'offen', v_offen, 'eskalation', v_esk,
    'geschrieben', v_geschr, 'zurueckgezogen', v_weg);
end $$;
  $q$;
  execute $q$revoke all on function public.l1_abgelehnt_ohne_ersatz_ticken(timestamptz) from public, anon, authenticated$q$;
end $ap$;
