-- =============================================================================
-- 20261224013700 · Z1 (24.12.2026, compte 4, donné par COORD) : « DOKUMENT LÄUFT AB » — UNE CLOCHE PAR PERSONNE ET PAR JOUR, AVEC LA LISTE.
-- ÉCRITE SEULEMENT : COORD la pose, après 20261224005600 et 20261224006300. Aucune clé.
--
-- CONSTAT (production, 24.12., compté par COORD2) : 941 cloches d'un coup à minuit, une par papier et par compte du bureau ; et l'app renvoyait à chaque
--   ouverture 207 cloches déjà dites (une cloche réglée est retirée la nuit ; l'app ne la voit plus, la croit neuve et la renvoie).
-- CORRECTIF :
--   ① dok_ablauf_gesagt_1224 : ce qui a déjà été dit au bureau (papier, date, palier), rempli au départ avec les cloches existantes, retirées comprises.
--   ② dokumente_ablauf_pruefen : dès deux papiers dans le passage, UNE cloche-liste « N Dokumente laufen ab » ; un seul papier : la cloche d'hier.
--   ③ glocke_senden : du bureau, un papier déjà dit ne sonne plus ; dès deux neufs, la même cloche-liste. Vaut aussi pour une app déjà ouverte, sans mise à jour.
--      Au salarié, une cloche de papier déjà posée ne repart plus. Elle reste une par papier : chacune porte son geste.
--   ④ une seule liste par jour (dok-ablauf-liste:<jour de Berlin>), complétée si un deuxième paquet arrive ; elle part quand tous ses papiers sont réglés.
--   ⑤ dok_ablauf_gesagt_lesen_1224 : l'app demande ce qui est déjà dit, avant d'envoyer.
-- MÉDICAL : la liste nomme les personnes, jamais le document ni son type. Un papier médical ou inconnu est seulement compté.
-- CE QUI NE CHANGE PAS : statuts, planbar, erinnerungen, journal, cloches une par une ailleurs, droits, signatures.
-- ROLLBACK : supabase/rollback/20261224013700_dok_ablauf_eine_glocke_1224_inverse.sql
-- BANC : src/__tests__/serveur-1224/dok-ablauf-eine-glocke-pglite.test.js
-- =============================================================================
create table if not exists public.dok_ablauf_gesagt_1224 (
  quelle_id text primary key,           -- dok-ablauf:<papier>:<date>:<palier>, la clé de la cloche une par une
  dok       text not null,
  liste     text,                       -- la cloche-liste qui l'a dit ; vide : dit par sa propre cloche
  am        timestamptz not null default now()
);
create index if not exists dok_ablauf_gesagt_dok_1224_idx on public.dok_ablauf_gesagt_1224 (dok);
create index if not exists dok_ablauf_gesagt_liste_1224_idx on public.dok_ablauf_gesagt_1224 (liste) where liste is not null;
comment on table public.dok_ablauf_gesagt_1224 is 'Z1 1224 : welche Ablauf-Stufe welches Dokuments dem Büro schon gemeldet wurde, einzeln oder in einer Liste.';
alter table public.dok_ablauf_gesagt_1224 enable row level security;
revoke all on table public.dok_ablauf_gesagt_1224 from public, anon, authenticated;
do $klasse$
begin
  if to_regclass('public.tabellen_klassen') is not null then
    insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key, ordnung) values
      ('dok_ablauf_gesagt_1224', 'system', 'Z1 20261224013700 : welche Ablauf-Glocke schon gesagt ist ; kein Fachinhalt.', null, 0)
    on conflict (tabelle) do nothing;
  end if;
end
$klasse$;
insert into public.dok_ablauf_gesagt_1224 (quelle_id, dok, am)
select n.quelle_id, split_part(n.quelle_id, ':', 2), min(n.created_at)
  from public.notifications n
 where n.typ = 'dokument_ablauf' and n.quelle_id ~ '^dok-ablauf:[^:]+:[^:]*:[^:]+$'
 group by n.quelle_id
on conflict (quelle_id) do nothing;

-- le nouveau type suit le même chemin que l'ancien (profil Verwaltung, canal « digest »)
do $plan$
begin
  if to_regclass('public.signale_v2_plan') is not null then
    insert into public.signale_v2_plan (typ, neu_typ, profile, kanal, ablauf, frist_std, frist_wt)
    select 'dokument_ablauf_liste', p.neu_typ, p.profile, p.kanal, p.ablauf, p.frist_std, p.frist_wt
      from public.signale_v2_plan p where p.typ = 'dokument_ablauf'
    on conflict (typ) do nothing;
  end if;
end
$plan$;

-- le titre et le texte d'une liste : qui, combien, jusqu'à quand. Jamais le type ; un papier médical ou inconnu n'est que compté.
create or replace function public.dok_ablauf_liste_text_1224(p_liste text)
returns jsonb
language plpgsql
stable
security definer
set search_path to ''
as $text$
declare
  v_vw    jsonb;
  v_frei  text[] := '{}';
  v_med   text[] := '{}';
  v_n     int; v_weg int; v_von date; v_bis date; v_ohne int; v_pers int;
  v_namen text := ''; v_rest int := 0; r record; v_titel text; v_text text;
begin
  begin
    select a.value::jsonb into v_vw from public.app_state a where a.key = 'state:verwaltung';
    v_frei := public.app_state_verwaltung_frei_typen(v_vw);
    v_med  := coalesce(array(select e ->> 'id' from jsonb_array_elements(public.app_state_verwaltung_med_eintraege(v_vw, v_frei)) e where e ->> 'id' is not null), '{}');
  exception when others then v_frei := '{}'; v_med := '{}';   -- illisible : personne n'est nommé
  end;
  for r in
    with g as (
      select s.dok, bool_or(split_part(s.quelle_id, ':', 4) = 'abgelaufen') as weg from public.dok_ablauf_gesagt_1224 s where s.liste = p_liste group by s.dok
    ), d as (
      select g.weg, x.ablauf_am, x.mitarbeiter_id,
             case when coalesce(nullif(t.source_key, ''), t.id::text) = any (v_frei) and t.kategorie::text <> 'medizinisch' and not (g.dok = any (v_med)) then nullif(btrim(m.name), '') end as name
        from g left join public.ma_dokumente x on coalesce(nullif(x.source_key, ''), x.id::text) = g.dok
               left join public.dokument_typen t on t.id = x.typ_id
               left join public.mitarbeiter m on m.id = x.mitarbeiter_id
    ), a as (
      select count(*) n, count(*) filter (where d.weg) weg, min(d.ablauf_am) von, max(d.ablauf_am) bis, count(*) filter (where d.name is null) ohne,
             count(distinct d.mitarbeiter_id) filter (where d.name is not null) pers from d
    )
    select a.*, p.name, p.k from a left join lateral (select min(d.name) as name, count(*) k from d where d.name is not null group by d.mitarbeiter_id) p on true
     order by p.k desc nulls last, p.name
  loop
    v_n := r.n; v_weg := r.weg; v_von := r.von; v_bis := r.bis; v_ohne := r.ohne; v_pers := r.pers;
    if r.name is not null then
      if length(v_namen) < 1600 then v_namen := v_namen || case when v_namen = '' then '' else ', ' end || left(r.name, 60) || ' (' || r.k || ')';
      else v_rest := v_rest + 1; end if;
    end if;
  end loop;
  if coalesce(v_n, 0) = 0 then return null; end if;
  v_titel := v_n || case when v_n = 1 then ' Dokument ' else ' Dokumente ' end
          || case when v_weg = v_n then 'abgelaufen' when v_weg = 0 then case when v_n = 1 then 'läuft ab' else 'laufen ab' end else 'laufen ab oder sind abgelaufen' end;
  v_text := concat_ws(' · ',
    case when v_von is null then null when v_von = v_bis then 'Ablauf am ' || to_char(v_von, 'DD.MM.YYYY')
         else 'Ablauf vom ' || to_char(v_von, 'DD.MM.YYYY') || ' bis ' || to_char(v_bis, 'DD.MM.YYYY') end,
    case when v_pers > 0 then v_pers || case when v_pers = 1 then ' Person: ' else ' Personen: ' end || v_namen || case when v_rest > 0 then ' und ' || v_rest || ' weitere' else '' end end,
    case when v_ohne > 0 and v_pers > 0 then 'dazu ' || v_ohne || ' weitere, Namen in der Verwaltung' when v_ohne > 0 then 'Namen in der Verwaltung' end);
  return jsonb_build_object('titel', v_titel, 'text', left(v_text, 2000), 'daten', jsonb_build_object('anzahl', v_n, 'personen', v_pers));
end
$text$;
revoke all on function public.dok_ablauf_liste_text_1224(text) from public, anon, authenticated;

-- dire ces papiers au bureau en UNE cloche : celle du jour, neuve ou complétée. Rend le nombre de papiers neufs.
create or replace function public.dok_ablauf_liste_setzen_1224(p_quellen text[])
returns integer
language plpgsql
security definer
set search_path to ''
as $setzen$
declare
  v_liste  text := 'dok-ablauf-liste:' || (now() at time zone 'Europe/Berlin')::date::text;
  v_intern text := coalesce(pg_catalog.current_setting('josan.intern', true), '');
  v_neu    int;
  v_was    jsonb;
begin
  insert into public.dok_ablauf_gesagt_1224 (quelle_id, dok, liste)
  select distinct q, split_part(q, ':', 2), v_liste from unnest(p_quellen) q where q ~ '^dok-ablauf:[^:]+:[^:]*:[^:]+$'
  on conflict (quelle_id) do nothing;
  get diagnostics v_neu = row_count;
  if v_neu = 0 then return 0; end if;
  v_was := public.dok_ablauf_liste_text_1224(v_liste);
  perform pg_catalog.set_config('josan.intern', 'on', true);
  insert into public.notifications as n (empfaenger_id, an, typ, prioritaet, titel, text, ziel, daten, quelle_id, push_gesendet_am, push_ergebnis)
  select e, 'dispo:verwaltung', 'dokument_ablauf_liste', 'wichtig'::public.notification_prioritaet, v_was ->> 'titel', v_was ->> 'text',
         '{"view":"dokumente"}'::jsonb, v_was -> 'daten', v_liste, now(), 'nur_glocke'      -- la liste porte des noms : jamais au téléphone verrouillé
    from (select distinct g as e from public.glocke_empfaenger('dispo:verwaltung') g) z
  on conflict (empfaenger_id, quelle_id) where quelle_id is not null do update
     set titel = excluded.titel, text = excluded.text, daten = coalesce(n.daten, '{}'::jsonb) || excluded.daten, created_at = now(),
         gelesen_am = null, bestaetigt_am = null, abgelehnt_am = null, ablehnung_grund = null, zurueckgezogen_am = null;
  perform pg_catalog.set_config('josan.intern', v_intern, true);
  return v_neu;
end
$setzen$;
revoke all on function public.dok_ablauf_liste_setzen_1224(text[]) from public, anon, authenticated;

-- glocke_senden, avant de poser : ce qui est déjà dit sort du paquet, les papiers neufs partent en une cloche. Un papier inconnu du serveur passe comme hier.
create or replace function public.dok_ablauf_buendeln_1224(p_liste jsonb)
returns jsonb
language plpgsql
security definer
set search_path to ''
as $buendeln$
declare
  v_neu  text[];
  v_weg  text[];   -- ce qui ne part plus
begin
  if not exists (select 1 from jsonb_array_elements(p_liste) e where jsonb_typeof(e) = 'object' and e ->> 'typ' = 'dokument_ablauf' and e ->> 'id' like 'dok-ablauf%') then return p_liste; end if;
  select coalesce(array_agg(distinct z.q) filter (where z.gesagt), '{}'), coalesce(array_agg(distinct z.q) filter (where not z.gesagt), '{}') into v_weg, v_neu
    from (select k.q, exists (select 1 from public.dok_ablauf_gesagt_1224 s where s.quelle_id = k.q) as gesagt
            from (select left(btrim(e ->> 'id'), 160) as q from jsonb_array_elements(p_liste) e
                   where jsonb_typeof(e) = 'object' and e ->> 'typ' = 'dokument_ablauf' and btrim(e ->> 'an') = 'dispo:verwaltung') k
           where k.q ~ '^dok-ablauf:[^:]+:[^:]*:[^:]+$'
             and exists (select 1 from public.ma_dokumente d where coalesce(nullif(d.source_key, ''), d.id::text) = split_part(k.q, ':', 2))) z;
  if cardinality(v_neu) > 1 or (cardinality(v_neu) = 1 and exists (select 1 from public.dok_ablauf_gesagt_1224 s
       where s.liste = 'dok-ablauf-liste:' || (now() at time zone 'Europe/Berlin')::date::text)) then
    perform public.dok_ablauf_liste_setzen_1224(v_neu);
    v_weg := v_weg || v_neu;
  elsif cardinality(v_neu) = 1 then
    insert into public.dok_ablauf_gesagt_1224 (quelle_id, dok) values (v_neu[1], split_part(v_neu[1], ':', 2)) on conflict (quelle_id) do nothing;
  end if;
  return (select coalesce(jsonb_agg(z.e order by z.o), '[]'::jsonb)
            from jsonb_array_elements(p_liste) with ordinality z(e, o)
           where not (jsonb_typeof(z.e) = 'object' and coalesce(z.e ->> 'typ', '') = 'dokument_ablauf'
                      and (coalesce(left(btrim(z.e ->> 'id'), 160) = any (v_weg), false)
                           or (z.e ->> 'id' like 'dok-ablauf-ma:%' and z.e ->> 'an' like 'ma:_%'
                               and exists (select 1 from public.notifications n where n.an = z.e ->> 'an' and n.quelle_id = left(btrim(z.e ->> 'id'), 160))))));
end
$buendeln$;
revoke all on function public.dok_ablauf_buendeln_1224(jsonb) from public, anon, authenticated;

-- ce que l'app n'a plus à envoyer, pour les papiers et les personnes qu'elle nomme elle-même. Le bureau seulement.
create or replace function public.dok_ablauf_gesagt_lesen_1224(p_dok text[], p_ma text[])
returns jsonb
language plpgsql
stable
security definer
set search_path to ''
as $lesen$
begin
  if not exists (select 1 from public.profiles p where p.id = auth.uid() and p.aktiv and p.role = 'disposition') then
    raise exception 'Kein Büro-Profil' using errcode = '42501';
  end if;
  if coalesce(cardinality(p_dok), 0) > 5000 or coalesce(cardinality(p_ma), 0) > 2000 then
    raise exception 'dok_ablauf_gesagt_lesen_1224 : zu viele Kennungen' using errcode = '22023';
  end if;
  return jsonb_build_object(
    'gesagt', (select coalesce(jsonb_agg(z.q order by z.q), '[]'::jsonb) from (
        select s.quelle_id as q from public.dok_ablauf_gesagt_1224 s where s.dok = any (p_dok)
        union
        select n.quelle_id from public.notifications n
         where n.an = any (array(select 'ma:' || x from unnest(p_ma) x)) and n.typ = 'dokument_ablauf' and n.quelle_id like 'dok-ablauf-ma:%'
           and split_part(n.quelle_id, ':', 2) = any (p_dok)) z),
    'ohneKonto', (select coalesce(jsonb_agg(distinct x), '[]'::jsonb) from unnest(p_ma) x
                   where not exists (select 1 from public.profiles p where p.aktiv and p.mitarbeiter_id = x)));
end
$lesen$;
revoke all on function public.dok_ablauf_gesagt_lesen_1224(text[], text[]) from public, anon;
grant execute on function public.dok_ablauf_gesagt_lesen_1224(text[], text[]) to authenticated;

-- la liste part quand plus aucun de ses papiers n'est ouvert : retiré, autre date, remplacé, personne sortie, ou un palier plus proche a sonné
create or replace function public.dok_ablauf_listen_geregelt_1224(p_jetzt timestamptz default now())
returns integer
language plpgsql
security definer
set search_path to ''
as $geregelt$
declare
  v_intern text := coalesce(pg_catalog.current_setting('josan.intern', true), '');
  v_weg text[]; n int;
begin
  select coalesce(array_agg(l.quelle_id), '{}') into v_weg
    from (select distinct x.quelle_id from public.notifications x where x.typ = 'dokument_ablauf_liste' and x.zurueckgezogen_am is null and x.quelle_id is not null) l
   where not exists (
     select 1 from public.dok_ablauf_gesagt_1224 s
       join public.ma_dokumente d on coalesce(nullif(d.source_key, ''), d.id::text) = s.dok
      where s.liste = l.quelle_id and d.deleted_at is null and d.ablauf_am::text = left(split_part(s.quelle_id, ':', 3), 10)
        and not exists (select 1 from public.dok_ablauf_gesagt_1224 y where y.dok = s.dok and y.quelle_id <> s.quelle_id and split_part(y.quelle_id, ':', 3) = split_part(s.quelle_id, ':', 3)
                          and case split_part(y.quelle_id, ':', 4) when 'abgelaufen' then -1 else substring(split_part(y.quelle_id, ':', 4) from '^\d{1,4}$')::int end
                            < case split_part(s.quelle_id, ':', 4) when 'abgelaufen' then -1 else substring(split_part(s.quelle_id, ':', 4) from '^\d{1,4}$')::int end)
        and not public.dokument_ablauf_erledigt(d.id));
  if cardinality(v_weg) = 0 then return 0; end if;
  perform pg_catalog.set_config('josan.intern', 'on', true);
  update public.notifications x set zurueckgezogen_am = p_jetzt where x.typ = 'dokument_ablauf_liste' and x.quelle_id = any (v_weg) and x.zurueckgezogen_am is null;
  get diagnostics n = row_count;
  perform pg_catalog.set_config('josan.intern', v_intern, true);
  return n;
end
$geregelt$;
revoke all on function public.dok_ablauf_listen_geregelt_1224(timestamptz) from public, anon, authenticated;

-- un passage du serveur : un seul papier, la cloche d'hier ; plusieurs, la liste
create or replace function public.dok_ablauf_sagen_1224(p_neu jsonb)
returns void
language plpgsql
security definer
set search_path to ''
as $sagen$
declare
  r record;
  v_offen jsonb;
  v_n int;
begin
  select coalesce(jsonb_agg(e), '[]'::jsonb), count(*) into v_offen, v_n
    from jsonb_array_elements(p_neu) e where not exists (select 1 from public.dok_ablauf_gesagt_1224 s where s.quelle_id = e ->> 'q');
  if v_n = 0 then return; end if;
  if v_n > 1 or exists (select 1 from public.dok_ablauf_gesagt_1224 s where s.liste = 'dok-ablauf-liste:' || (now() at time zone 'Europe/Berlin')::date::text) then
    perform public.dok_ablauf_liste_setzen_1224(array(select e ->> 'q' from jsonb_array_elements(v_offen) e));
    -- l'Einsatzleiter : une seule aussi, un nombre. Sous signale_v2 sa cloche revenait au bureau, qui a déjà la liste : rien.
    if not coalesce(public.signale_v2_an(), false) then
      perform public.benachrichtige_rolle('einsatzleiter', 'dokument_ablauf_liste', 'wichtig', v_n || case when v_n = 1 then ' Dokument läuft ab' else ' Dokumente laufen ab' end, 'Nachweise der Mitarbeiter laufen ab.');
    end if;
    return;
  end if;
  for r in select (e ->> 'dok')::uuid as id, e ->> 'typ' as typ_name, e ->> 'w' as w, e ->> 'q' as q from jsonb_array_elements(v_offen) e loop
    insert into public.dok_ablauf_gesagt_1224 (quelle_id, dok) values (r.q, split_part(r.q, ':', 2)) on conflict (quelle_id) do nothing;
    perform set_config('josan.intern', 'on', true);
    insert into public.notifications as n
      (empfaenger_id, an, typ, prioritaet, titel, text, ziel, ref_tabelle, ref_id, quelle_id, absender_id)
    select e, 'dispo:verwaltung', 'dokument_ablauf', 'wichtig'::public.notification_prioritaet,
           'Dokument läuft ab', r.typ_name || ' läuft in ' || r.w || ' Tagen ab.',   -- le texte de 120510 ①, inchangé
           '{"view":"dokumente"}'::jsonb, 'ma_dokumente', r.id, r.q, null
      from public.glocke_empfaenger('dispo:verwaltung') e
    on conflict (empfaenger_id, quelle_id) where quelle_id is not null do nothing;
    perform set_config('josan.intern', '', true);
    perform public.benachrichtige_rolle('einsatzleiter', 'dokument_ablauf', 'wichtig',
      'Dokument läuft ab', 'Ein Nachweis läuft in ' || r.w || ' Tagen ab.', 'ma_dokumente', r.id);
  end loop;
end
$sagen$;
revoke all on function public.dok_ablauf_sagen_1224(jsonb) from public, anon, authenticated;

do $z1$
declare
  r     record;
  v_def text;
begin
  for r in select * from (values
    ('public.dokumente_ablauf_pruefen()',
     $a$  v_alerts int := 0;
$a$,
     $b$  v_alerts int := 0;
  v_neu    jsonb := '[]'::jsonb;   -- 20261224013700 : les papiers de ce passage, dits ensemble à la fin
$b$),
    ('public.dokumente_ablauf_pruefen()',
     $a$          -- SANTE-PROD S1 (d) : le bureau, sous la clé de SA cloche (dok-ablauf:<id KV>:<ablaufAm>:<palier>,
          -- verwaltung/repository.js:2658), et seulement si elle n'est pas déjà posée — jamais un jumeau.
          perform set_config('josan.intern', 'on', true);
          insert into public.notifications as n
            (empfaenger_id, an, typ, prioritaet, titel, text, ziel, ref_tabelle, ref_id, quelle_id, absender_id)
          select e, 'dispo:verwaltung', 'dokument_ablauf', 'wichtig'::public.notification_prioritaet,
                 'Dokument läuft ab', r.typ_name || ' läuft in ' || w || ' Tagen ab.',   -- le texte de 120510 ①, inchangé
                 '{"view":"dokumente"}'::jsonb, 'ma_dokumente', r.id,
                 left('dok-ablauf:' || r.kv_id || ':' || coalesce(nullif(r.kv_ablauf, ''), r.ablauf_am::text) || ':' || w::text, 160),
                 null
            from public.glocke_empfaenger('dispo:verwaltung') e
          on conflict (empfaenger_id, quelle_id) where quelle_id is not null do nothing;
          perform set_config('josan.intern', '', true);
          perform public.benachrichtige_rolle('einsatzleiter', 'dokument_ablauf', 'wichtig',
            'Dokument läuft ab', 'Ein Nachweis läuft in ' || w || ' Tagen ab.',
            'ma_dokumente', r.id);
$a$,
     $b$          v_neu := v_neu || jsonb_build_object('dok', r.id, 'typ', r.typ_name, 'w', w,   -- 20261224013700 : rien ne sonne ici, une cloche à la fin
                     'q', left('dok-ablauf:' || r.kv_id || ':' || coalesce(nullif(r.kv_ablauf, ''), r.ablauf_am::text) || ':' || w::text, 160));
$b$),
    ('public.dokumente_ablauf_pruefen()',
     $a$  return jsonb_build_object('alerts', v_alerts);$a$,
     $b$  if v_alerts > 0 then perform public.dok_ablauf_sagen_1224(v_neu); end if;   -- 20261224013700
  return jsonb_build_object('alerts', v_alerts);$b$),
    ('public.glocke_senden(jsonb)',
     $a$  perform set_config('josan.intern', 'on', true);

  for v_n in select value from jsonb_array_elements(p_liste) loop$a$,
     $b$  if v_rolle = 'disposition' then   -- 20261224013700 : déjà dit ne repart pas ; plusieurs papiers, une cloche ; ce qui sort du paquet est compté « unveraendert »
    v_unver := jsonb_array_length(p_liste); p_liste := public.dok_ablauf_buendeln_1224(p_liste); v_unver := v_unver - jsonb_array_length(p_liste);
  end if;
  perform set_config('josan.intern', 'on', true);

  for v_n in select value from jsonb_array_elements(p_liste) loop$b$),
    ('public.dok_glocken_geregelt_1224(uuid,timestamptz)',
     $a$  get diagnostics n = row_count;
$a$,
     $b$  get diagnostics n = row_count;
  if p_ma is null then n := n + public.dok_ablauf_listen_geregelt_1224(p_jetzt); end if;   -- 20261224013700 : les listes, la nuit
$b$)
  ) x(fn, alt, neu)
  loop
    if to_regprocedure(r.fn) is null then raise warning '20261224013700 : % fehlt', r.fn; continue; end if;
    v_def := pg_get_functiondef(to_regprocedure(r.fn));
    if position(r.neu in v_def) > 0 then continue; end if;
    if length(v_def) - length(replace(v_def, r.alt, '')) <> length(r.alt) then
      raise warning '20261224013700 : Anker in % nicht genau einmal', r.fn; continue;
    end if;
    execute replace(v_def, r.alt, r.neu);
  end loop;
end
$z1$;
