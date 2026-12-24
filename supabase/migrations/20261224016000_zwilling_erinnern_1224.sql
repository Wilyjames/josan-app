-- =============================================================================
-- 20261224016000 · Z1 (24.12.2026, ordre du Chef de 23:08, demandé par COORD) : « 6 PERSONEN JETZT ERINNERN », EN UN APPUI.
-- ÉCRITE SEULEMENT : COORD la pose, sans ordre imposé. L'app s'en sert sous sa propre clé zwilling:loest_alles_1224 ; sans appel, rien ne change.
--
-- NEUF : ① zwilling_erinnern_1224 reçoit exactement les choses montrées et envoie UNE cloche par personne, qui les nomme toutes. Elle passe par glocke_senden :
--          mêmes droits, mêmes chemins (push, personne sans compte → Verwaltung).
--        ② zwilling_erinnert_lesen_1224 : qui a rappelé chaque chose, et quand ; pour tout compte actif du bureau.
--        ③ zwilling_erinnern_zurueck_1224 : retire les cloches d'un appui ; un rappel d'avant, remplacé par celui-ci, revient.
--        ④ zwilling_erinnert_erledigt_1224, appelée par glocke_zurueckziehen : une chose réglée sort du rappel ; la cloche part avec la dernière.
-- DOUBLE CLIC : une chose rappelée il y a moins d'une minute n'est pas renvoyée ; elle revient dans « nicht », avec l'heure et le nom. Le même p_lauf rejoué rend la même réponse.
-- CE QUI NE CHANGE PAS : les rappels d'aujourd'hui, un par un ; aucun cran (erinnerungsStufe, retenue sur salaire) ne monte ici ; la réponse de glocke_zurueckziehen.
-- DONNÉES : une table de repères (chose, adresse, qui, quand). Pas de texte, pas de nom, pas de montant ; fermée à tous les comptes.
-- ROLLBACK : supabase/rollback/20261224016000_zwilling_erinnern_1224_inverse.sql
-- BANC : src/__tests__/serveur-1224/zwilling-erinnern-pglite.test.js
-- =============================================================================
create table if not exists public.zwilling_erinnert_1224 (
  id         bigint generated always as identity primary key,
  lauf       uuid not null,
  ursache    text not null,
  ding       text not null,
  an         text not null,
  glocke     text not null,               -- quelle_id de la cloche envoyée
  alt_glocke text,                        -- la cloche que l'app retire quand la chose est réglée
  ersetzt    uuid[] not null default '{}',-- les cloches d'avant que celle-ci a remplacées
  umgeleitet boolean not null default false,
  von        uuid not null,
  am         timestamptz not null default clock_timestamp(),
  erledigt_am timestamptz,
  zurueck_am timestamptz,
  zurueck_von uuid
);
create unique index if not exists zwilling_erinnert_1224_lauf_ding on public.zwilling_erinnert_1224 (lauf, ding, an);
create index if not exists zwilling_erinnert_1224_ding on public.zwilling_erinnert_1224 (ursache, ding, am desc) where zurueck_am is null;
create index if not exists zwilling_erinnert_1224_alt on public.zwilling_erinnert_1224 (alt_glocke) where alt_glocke is not null and erledigt_am is null and zurueck_am is null;
create index if not exists zwilling_erinnert_1224_glocke on public.zwilling_erinnert_1224 (glocke);
comment on table public.zwilling_erinnert_1224 is 'Z1 20261224016000 : wer hat welches Ding wann erinnert. Kein Text, kein Name, kein Betrag ; nur über zwilling_erinnern_1224 und Geschwister.';
alter table public.zwilling_erinnert_1224 enable row level security;
revoke all on table public.zwilling_erinnert_1224 from public, anon, authenticated;
do $klasse$
begin
  if to_regclass('public.tabellen_klassen') is not null then
    insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key, ordnung) values
      ('zwilling_erinnert_1224', 'system', 'Z1 20261224016000 : wer hat welches Ding wann erinnert.', null, 0) on conflict (tabelle) do nothing;
  end if;
end
$klasse$;

-- le bureau actif, et lui seul
create or replace function public.zwilling_erinnern_konto_1224()
returns uuid language plpgsql stable security definer set search_path to '' as $f$
declare ich uuid := auth.uid();
begin
  if ich is null then raise exception 'Nicht angemeldet' using errcode = '28000'; end if;
  if not exists (select 1 from public.profiles p where p.id = ich and p.role = 'disposition' and p.aktiv) or public.app_state_ma_sitzung() then
    raise exception 'Nur für das Büro' using errcode = '42501';
  end if;
  return ich;
end $f$;
revoke all on function public.zwilling_erinnern_konto_1224() from public, anon, authenticated;

-- le titre et le texte d'une cloche, depuis ce qu'elle porte ; le titre seul quand il n'y a qu'une chose sans texte
create or replace function public.zwilling_erinnern_text_1224(p_meldung jsonb, p_zeilen text[], p_n integer)
returns jsonb language sql immutable set search_path to '' as $f$
  select jsonb_build_object(
    'titel', case when p_n = 1 then p_meldung ->> 'titel' else replace(coalesce(nullif(p_meldung ->> 'titel_mehr', ''), (p_meldung ->> 'titel') || ' ({n})'), '{n}', p_n::text) end,
    'text', nullif(concat_ws(E'\n', nullif(p_meldung ->> 'kopf', ''), nullif((select string_agg('• ' || z.x, E'\n' order by z.o) from unnest(p_zeilen) with ordinality z(x, o) where z.o <= 12), ''),
              case when cardinality(p_zeilen) > 12 then 'und ' || (cardinality(p_zeilen) - 12) || ' weitere' end), ''));
$f$;
revoke all on function public.zwilling_erinnern_text_1224(jsonb, text[], integer) from public, anon, authenticated;

-- ce qu'un appui a donné, relu dans la table : la même réponse au premier envoi et au rejeu
create or replace function public.zwilling_erinnern_antwort_1224(p_lauf uuid, p_nicht jsonb)
returns jsonb language sql stable security definer set search_path to '' as $f$
  select jsonb_build_object('lauf', p_lauf, 'am', min(e.am),
    'von', (select coalesce(nullif(btrim(p.name), ''), 'Büro') from public.profiles p where p.id = (array_agg(e.von))[1]),
    'personen', count(distinct e.an), 'erinnert', coalesce(jsonb_agg(distinct e.ding), '[]'::jsonb), 'nicht', coalesce(p_nicht, '[]'::jsonb),
    'ohne_konto', coalesce(jsonb_agg(distinct e.an) filter (where e.umgeleitet), '[]'::jsonb), 'zurueckgenommen', coalesce(bool_and(e.zurueck_am is not null), false))
    from public.zwilling_erinnert_1224 e where e.lauf = p_lauf;
$f$;
revoke all on function public.zwilling_erinnern_antwort_1224(uuid, jsonb) from public, anon, authenticated;

create or replace function public.zwilling_erinnern_1224(p_lauf uuid, p_ursache text, p_dinge jsonb, p_meldung jsonb)
returns jsonb language plpgsql security definer set search_path to '' as $f$
declare
  ich     uuid := public.zwilling_erinnern_konto_1224();
  v_nicht jsonb := '[]'::jsonb;
  v_liste jsonb := '[]'::jsonb;
  v_prio  text := lower(coalesce(p_meldung ->> 'prioritaet', 'wichtig'));
  v_t     jsonb;
  v_id    text;
  v_alt   uuid[];
  v_antw  jsonb;
  r       record;
begin
  if p_lauf is null or coalesce(p_ursache, '') !~ '^[a-z0-9_]{2,40}$' then raise exception 'Lauf oder Ursache fehlt' using errcode = '22023'; end if;
  if jsonb_typeof(p_dinge) is distinct from 'array' or jsonb_array_length(p_dinge) not between 1 and 500 then raise exception 'Dinge : eine Liste, 1 bis 500' using errcode = '22023'; end if;
  if jsonb_typeof(p_meldung) is distinct from 'object' or coalesce(btrim(p_meldung ->> 'titel'), '') = '' or v_prio not in ('info', 'wichtig', 'kritisch') then raise exception 'Meldung : Titel oder Priorität fehlt' using errcode = '22023'; end if;
  if not exists (select 1 from public.signal_namen_1223() n where n.typ = p_meldung ->> 'typ') then raise exception 'Unbekannte Art von Meldung' using errcode = '22023'; end if;
  if exists (select 1 from jsonb_array_elements(p_dinge) d where jsonb_typeof(d.value) <> 'object' or coalesce(length(d.value ->> 'ding'), 0) not between 1 and 200
               or coalesce(d.value ->> 'an', '') !~ '^(ma:[^*[:space:]][^[:space:]]{0,119}|konto:[0-9a-f-]{36}|dispo:[a-z_]{2,40})$') then
    raise exception 'Ein Ding ohne Kennung oder ohne Empfänger' using errcode = '22023';
  end if;
  -- deux appuis sur la même cause passent l'un après l'autre
  perform pg_advisory_xact_lock(hashtextextended('zwilling_erinnern_1224:' || p_ursache, 0));
  if exists (select 1 from public.zwilling_erinnert_1224 e where e.lauf = p_lauf) then
    if exists (select 1 from public.zwilling_erinnert_1224 e where e.lauf = p_lauf and e.von <> ich) then raise exception 'Dieser Lauf gehört einem anderen Konto' using errcode = '42501'; end if;
    return public.zwilling_erinnern_antwort_1224(p_lauf, '[]'::jsonb) || jsonb_build_object('schon', true);
  end if;

  select coalesce(jsonb_agg(jsonb_build_array(x.ding, 'gerade_erinnert', x.am, x.name) order by x.ding), '[]'::jsonb) into v_nicht from (
    select distinct on (e.ding) e.ding, e.am, coalesce(nullif(btrim(p.name), ''), 'Büro') name
      from public.zwilling_erinnert_1224 e left join public.profiles p on p.id = e.von
     where e.ursache = p_ursache and e.zurueck_am is null and e.am > clock_timestamp() - interval '1 minute'
       and exists (select 1 from jsonb_array_elements(p_dinge) d where d.value ->> 'ding' = e.ding and d.value ->> 'an' = e.an)
     order by e.ding, e.am desc) x;

  for r in
    with d as (
      select distinct on (y.value ->> 'an', y.value ->> 'ding') y.value ->> 'an' an, y.value ->> 'ding' ding, left(nullif(btrim(y.value ->> 'text'), ''), 160) txt, left(nullif(btrim(y.value ->> 'glocke'), ''), 160) glocke, y.o
        from jsonb_array_elements(p_dinge) with ordinality y(value, o)
       where not exists (select 1 from public.zwilling_erinnert_1224 e where e.ursache = p_ursache and e.ding = y.value ->> 'ding' and e.an = y.value ->> 'an'
                            and e.zurueck_am is null and e.am > clock_timestamp() - interval '1 minute')
       order by y.value ->> 'an', y.value ->> 'ding', y.o)
    select d.an, min(d.o) o, count(*)::int n, array_agg(d.ding order by d.o) dinge, array_agg(d.glocke order by d.o) glocken, coalesce(array_agg(d.txt order by d.o) filter (where d.txt is not null), '{}') zeilen,
           jsonb_agg(jsonb_build_object('ding', d.ding, 'text', d.txt) order by d.o) jd
      from d group by d.an order by min(d.o)
  loop
    v_id := 'zw-erinnern:' || p_lauf || ':' || left(md5(r.an), 12);
    v_t := public.zwilling_erinnern_text_1224(p_meldung, r.zeilen, r.n);
    -- un rappel d'avant, pour la même personne et la même cause, dont tout est redit ici : il cède la place
    v_alt := array(select n.id from public.notifications n
      where n.zurueckgezogen_am is null and n.gelesen_am is null
        and n.quelle_id in (select e.glocke from public.zwilling_erinnert_1224 e where e.ursache = p_ursache and e.an = r.an and e.zurueck_am is null and e.erledigt_am is null and e.ding = any (r.dinge))
        and not exists (select 1 from public.zwilling_erinnert_1224 e where e.glocke = n.quelle_id and e.erledigt_am is null and e.zurueck_am is null and not (e.ding = any (r.dinge))));
    insert into public.zwilling_erinnert_1224 (lauf, ursache, ding, an, glocke, alt_glocke, ersetzt, von)
      select p_lauf, p_ursache, x.ding, r.an, v_id, x.glocke, v_alt, ich from unnest(r.dinge, r.glocken) x(ding, glocke);
    v_liste := v_liste || jsonb_build_array(jsonb_strip_nulls(jsonb_build_object('id', v_id, 'an', r.an, 'typ', p_meldung ->> 'typ', 'prioritaet', v_prio, 'titel', v_t ->> 'titel', 'text', v_t ->> 'text',
      'ziel', case when jsonb_typeof(p_meldung -> 'ziel') = 'object' then p_meldung -> 'ziel' end))
      || jsonb_build_object('erinnern', jsonb_build_object('ursache', p_ursache, 'dinge', r.jd, 'meldung', jsonb_build_object('titel', p_meldung ->> 'titel', 'titel_mehr', p_meldung ->> 'titel_mehr', 'kopf', p_meldung ->> 'kopf'))));
  end loop;

  if jsonb_array_length(v_liste) > 0 then
    v_antw := public.glocke_senden(v_liste);
    update public.zwilling_erinnert_1224 e set umgeleitet = true where e.lauf = p_lauf and (v_antw -> 'umgeleitet') ? e.glocke;
    -- personne ne l'a reçue : ce n'est pas un rappel, et la réponse le dit
    with weg as (delete from public.zwilling_erinnert_1224 e where e.lauf = p_lauf and not exists (select 1 from public.notifications n where n.quelle_id = e.glocke) returning e.ding)
    select v_nicht || coalesce(jsonb_agg(jsonb_build_array(w.ding, 'kein_empfaenger', null, null) order by w.ding), '[]'::jsonb) into v_nicht from weg w;
    perform set_config('josan.intern', 'on', true);
    update public.notifications n set zurueckgezogen_am = now() where n.zurueckgezogen_am is null and n.id in (select unnest(e.ersetzt) from public.zwilling_erinnert_1224 e where e.lauf = p_lauf);
    perform set_config('josan.intern', '', true);
  end if;
  return public.zwilling_erinnern_antwort_1224(p_lauf, v_nicht);
end $f$;
revoke all on function public.zwilling_erinnern_1224(uuid, text, jsonb, jsonb) from public, anon;
grant execute on function public.zwilling_erinnern_1224(uuid, text, jsonb, jsonb) to authenticated;

create or replace function public.zwilling_erinnert_lesen_1224(p_ursache text, p_dinge text[])
returns jsonb language plpgsql stable security definer set search_path to '' as $f$
begin
  perform public.zwilling_erinnern_konto_1224();
  if coalesce(cardinality(p_dinge), 0) > 2000 then raise exception 'Höchstens 2000 Dinge' using errcode = '22023'; end if;
  return coalesce((select jsonb_agg(jsonb_build_object('ding', x.ding, 'am', x.am, 'von', coalesce(nullif(btrim(p.name), ''), 'Büro'), 'lauf', x.lauf, 'mal', x.mal) order by x.ding)
    from (select distinct on (e.ding) e.ding, e.am, e.von, e.lauf, dense_rank() over (partition by e.ding order by e.lauf) + dense_rank() over (partition by e.ding order by e.lauf desc) - 1 mal   -- des appuis, pas des personnes
            from public.zwilling_erinnert_1224 e where e.ursache = p_ursache and e.ding = any (p_dinge) and e.zurueck_am is null order by e.ding, e.am desc, e.id desc) x
    left join public.profiles p on p.id = x.von), '[]'::jsonb);
end $f$;
revoke all on function public.zwilling_erinnert_lesen_1224(text, text[]) from public, anon;
grant execute on function public.zwilling_erinnert_lesen_1224(text, text[]) to authenticated;

create or replace function public.zwilling_erinnern_zurueck_1224(p_lauf uuid)
returns jsonb language plpgsql security definer set search_path to '' as $f$
declare
  ich   uuid := public.zwilling_erinnern_konto_1224();
  v_n   integer;
  v_g   integer;
  v_ers uuid[];
begin
  if not exists (select 1 from public.zwilling_erinnert_1224 e where e.lauf = p_lauf) then raise exception 'Diese Erinnerung gibt es nicht' using errcode = 'P0002'; end if;
  perform pg_advisory_xact_lock(hashtextextended('zwilling_erinnern_1224:' || (select e.ursache from public.zwilling_erinnert_1224 e where e.lauf = p_lauf limit 1), 0));
  -- le rappel d'avant revient, sauf si un appui plus récent l'a déjà remplacé, si ses choses sont réglées ou s'il a été repris lui-même
  v_ers := array(select distinct u.x from public.zwilling_erinnert_1224 e cross join lateral unnest(e.ersetzt) u(x) join public.notifications n on n.id = u.x
    where e.lauf = p_lauf and e.zurueck_am is null
      and exists (select 1 from public.zwilling_erinnert_1224 v where v.glocke = n.quelle_id and v.erledigt_am is null and v.zurueck_am is null)
      and not exists (select 1 from public.zwilling_erinnert_1224 s where s.lauf <> p_lauf and s.zurueck_am is null and u.x = any (s.ersetzt)));
  update public.zwilling_erinnert_1224 e set zurueck_am = clock_timestamp(), zurueck_von = ich where e.lauf = p_lauf and e.zurueck_am is null;
  get diagnostics v_n = row_count;
  if v_n = 0 then return jsonb_build_object('zurueck', 0, 'schon_gelesen', 0, 'schon', true); end if;
  perform set_config('josan.intern', 'on', true);
  with weg as (update public.notifications n set zurueckgezogen_am = now()
     where n.zurueckgezogen_am is null and n.quelle_id in (select e.glocke from public.zwilling_erinnert_1224 e where e.lauf = p_lauf) returning n.gelesen_am)
  select count(*), count(gelesen_am) into v_n, v_g from weg;
  update public.notifications n set zurueckgezogen_am = null where n.id = any (v_ers) and n.zurueckgezogen_am is not null;
  perform set_config('josan.intern', '', true);
  return jsonb_build_object('zurueck', v_n, 'schon_gelesen', v_g);
end $f$;
revoke all on function public.zwilling_erinnern_zurueck_1224(uuid) from public, anon;
grant execute on function public.zwilling_erinnern_zurueck_1224(uuid) to authenticated;

-- une chose réglée (l'app retire sa cloche habituelle) : elle sort du rappel groupé. Un Mitarbeiter ne touche que ce qui lui est adressé.
create or replace function public.zwilling_erinnert_erledigt_1224(p_ids text[])
returns void language plpgsql security definer set search_path to '' as $f$
declare
  v_ma boolean;
  v_g  text[];
  r    record;
  v_d  jsonb;
  v_t  jsonb;
  v_intern text := coalesce(current_setting('josan.intern', true), '');
begin
  if not exists (select 1 from public.zwilling_erinnert_1224 e where e.alt_glocke = any (p_ids) and e.erledigt_am is null and e.zurueck_am is null) then return; end if;
  v_ma := public.app_state_ma_sitzung();
  with fertig as (update public.zwilling_erinnert_1224 e set erledigt_am = clock_timestamp()
     where e.alt_glocke = any (p_ids) and e.erledigt_am is null and e.zurueck_am is null
       and (not v_ma or exists (select 1 from public.notifications n where n.quelle_id = e.glocke and n.empfaenger_id = auth.uid())) returning e.glocke)
  select array_agg(distinct f.glocke) into v_g from fertig f;
  if v_g is null then return; end if;
  perform set_config('josan.intern', 'on', true);
  for r in select n.id, n.quelle_id, n.daten from public.notifications n where n.quelle_id = any (v_g) and n.zurueckgezogen_am is null loop
    select jsonb_agg(d.value order by d.o) into v_d from jsonb_array_elements(coalesce(r.daten #> '{erinnern,dinge}', '[]'::jsonb)) with ordinality d(value, o)
     where exists (select 1 from public.zwilling_erinnert_1224 e where e.glocke = r.quelle_id and e.ding = d.value ->> 'ding' and e.erledigt_am is null);
    if v_d is null then update public.notifications n set zurueckgezogen_am = now() where n.id = r.id; continue; end if;
    v_t := public.zwilling_erinnern_text_1224(r.daten #> '{erinnern,meldung}', array(select x.value ->> 'text' from jsonb_array_elements(v_d) with ordinality x(value, o) where x.value ->> 'text' is not null order by x.o), jsonb_array_length(v_d));
    -- une personne sans compte : le texte commence par son nom et reste celui de la Verwaltung
    update public.notifications n set daten = jsonb_set(n.daten, '{erinnern,dinge}', v_d), titel = case when n.daten ? 'umgeleitet_von' then n.titel else left(v_t ->> 'titel', 200) end,
           text = case when n.daten ? 'umgeleitet_von' then n.text else v_t ->> 'text' end where n.id = r.id;
  end loop;
  perform set_config('josan.intern', v_intern, true);
end $f$;
revoke all on function public.zwilling_erinnert_erledigt_1224(text[]) from public, anon, authenticated;

do $z1$
declare
  v_fn  constant regprocedure := to_regprocedure('public.glocke_zurueckziehen(text[])');
  v_def text;
  v_alt constant text := $a$  get diagnostics v_n = row_count;
$a$;
  v_neu constant text := $b$  get diagnostics v_n = row_count;
  perform public.zwilling_erinnert_erledigt_1224(p_ids);   -- 20261224016000 : la chose réglée sort aussi du rappel groupé
$b$;
begin
  if v_fn is null then raise exception '20261224016000 : glocke_zurueckziehen fehlt'; end if;
  v_def := replace(pg_get_functiondef(v_fn), E'\r', '');
  if position(v_neu in v_def) > 0 then return; end if;
  if length(v_def) - length(replace(v_def, v_alt, '')) <> length(v_alt) then raise exception '20261224016000 : Anker nicht genau einmal : nichts geändert'; end if;
  execute replace(v_def, v_alt, v_neu);
end
$z1$;
