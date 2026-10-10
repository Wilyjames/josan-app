-- ============================================================================
--  WORTLAUT 532 — LES STUNDENLÖHNE DANS LEURS LIGNES (étape séparée, décidée
--  par Wilfrid le 10.10.2026 : « les fiches d'abord, les taux ensuite »).
--
--  Mesuré le 10.10 (lecture seule) : `lohn_stundensaetze` et
--  `lohn_funktionszusaetze` sont VIDES dans les deux mondes. Staging : 18 taux
--  (15 personnes) et 13 Funktionszusätze au bloc `state:lohnsaetze` ;
--  production : 31 taux (9 personnes), aucun Funktionszusatz. La reprise du
--  12.09 (`on conflict do nothing`) n'insère que ce qui manque : elle ne met
--  jamais à jour un taux changé ni ne retire un taux effacé, elle ne peut donc
--  pas se rejouer avant une bascule.
--
--  Ce que pose ce fichier :
--   ① `lohnsaetze_uebernehmen()` (service_role) : le bloc fait foi, tout
--     taux et tout Funktionszusatz « depuis toujours » (1970-01-01) est posé,
--     mis à jour ou RETIRÉ pour être ce que le bloc porte. La règle est celle de
--     `lohnsaetzeTeilen` (stammdatenTabellen.js) : un taux est un NOMBRE ; une
--     chaîne reste au bloc.
--   ② `lohnsatz_schreiben(p_liste)` : les taux d'un geste, en une transaction,
--     chacun sur la valeur LUE par la page (`alt`, null = aucun) ; un taux qui
--     a bougé depuis refuse tout le geste (`satz_geaendert`, clé en détail).
--     `satz` null = le taux est effacé. Droit : `lohn.write` ET
--     `lohnsatz.select`, comme les politiques des deux tables (12.09).
--  Les lignes DATÉES (gueltig_ab ≠ 1970-01-01) ne sont pas touchées : le bloc
--  n'a jamais eu de date d'effet.
-- ============================================================================

-- ⓪ UN DÉCLENCHEUR QUI NE POUVAIT PAS TOURNER. La migration du 12.09 pose
--   `trg_90_updated_at` (setze_updated_at) sur `lohn_stundensaetze`, qui n'a
--   PAS de colonne `updated_at` (sa date est `geaendert_am`) : toute mise à
--   jour d'un taux échouait (« record "new" has no field "updated_at" »),
--   personne ne l'a vu parce que la table n'a jamais été mise à jour. Mesuré
--   par le banc PGlite de ce lot. Remplacé par la date que la table porte.
create or replace function public.setze_geaendert_am()
returns trigger language plpgsql set search_path = public, pg_temp as $$
begin
  new.geaendert_am := now();
  return new;
end $$;
revoke execute on function public.setze_geaendert_am() from public;
drop trigger if exists trg_90_updated_at on public.lohn_stundensaetze;
drop trigger if exists trg_90_geaendert_am on public.lohn_stundensaetze;
create trigger trg_90_geaendert_am before update on public.lohn_stundensaetze
  for each row execute function public.setze_geaendert_am();

-- La clé de pont, mot pour mot `lohnsatzQuelle` / `funktionszusatzQuelle`.
create or replace function public.lohnsatz_quelle(p_ref text, p_art text, p_funktion text)
returns text language sql immutable set search_path = public, pg_temp as $$
  select 'state:lohnsaetze|loehne|' || p_ref || '|' || p_art || coalesce('|' || nullif(p_funktion, ''), '')
$$;
create or replace function public.funktionszusatz_quelle(p_funktion text)
returns text language sql immutable set search_path = public, pg_temp as $$
  select 'state:lohnsaetze|funktionsZusaetze|' || p_funktion
$$;
revoke execute on function public.lohnsatz_quelle(text, text, text) from public, anon;
revoke execute on function public.funktionszusatz_quelle(text) from public, anon;
grant execute on function public.lohnsatz_quelle(text, text, text) to authenticated, service_role;
grant execute on function public.funktionszusatz_quelle(text) to authenticated, service_role;

-- Les taux que porte un bloc, à plat : (ref, art, funktion, satz).
create or replace function public.lohnsaetze_aus_bloc(v jsonb)
returns table (ref text, art text, funktion text, satz numeric)
language sql stable set search_path = public, pg_temp as $$
  select ma.key, 'grundlohn', null::text, (ma.value ->> 'std')::numeric
    from jsonb_each(public.als_objekt(v -> 'loehne')) ma
   where jsonb_typeof(ma.value) = 'object' and jsonb_typeof(ma.value -> 'std') = 'number'
  union all
  select ma.key, 'funktionssatz', f.key, (f.value #>> '{}')::numeric
    from jsonb_each(public.als_objekt(v -> 'loehne')) ma,
         lateral jsonb_each(case when jsonb_typeof(ma.value) = 'object' then ma.value else '{}'::jsonb end) f
   where f.key not in ('std', 'zusaetze') and jsonb_typeof(f.value) = 'number'
  union all
  select ma.key, 'eigener_zusatz', z.key, (z.value #>> '{}')::numeric
    from jsonb_each(public.als_objekt(v -> 'loehne')) ma,
         lateral jsonb_each(case when jsonb_typeof(ma.value) = 'object' and jsonb_typeof(ma.value -> 'zusaetze') = 'object'
                                 then ma.value -> 'zusaetze' else '{}'::jsonb end) z
   where jsonb_typeof(z.value) = 'number'
$$;
revoke execute on function public.lohnsaetze_aus_bloc(jsonb) from public, anon, authenticated;
grant execute on function public.lohnsaetze_aus_bloc(jsonb) to service_role;

-- ① ---------------------------------------------------------------------------
create or replace function public.lohnsaetze_uebernehmen()
returns table (tabelle text, gesetzt int, entfernt int)
language plpgsql
security definer set search_path = public, pg_temp
as $$
declare v jsonb; n_set int; n_weg int;
begin
  select value::jsonb into v from public.app_state where key = 'state:lohnsaetze';
  v := coalesce(v, '{}'::jsonb);

  with s as (select * from public.lohnsaetze_aus_bloc(v)),
  q as (
    insert into public.lohn_stundensaetze as t (mitarbeiter_ref, mitarbeiter_id, art, funktion, satz, gueltig_ab, source_key)
    select s.ref, public.lohn_ma_uuid(s.ref), s.art::public.lohn_satz_art, s.funktion, s.satz, date '1970-01-01',
           public.lohnsatz_quelle(s.ref, s.art, s.funktion)
      from s
    on conflict (source_key) do update set
      satz = excluded.satz, mitarbeiter_id = coalesce(excluded.mitarbeiter_id, t.mitarbeiter_id), geaendert_am = now()
    where t.satz is distinct from excluded.satz or t.mitarbeiter_id is distinct from coalesce(excluded.mitarbeiter_id, t.mitarbeiter_id)
    returning 1)
  select count(*) into n_set from q;
  with q as (
    delete from public.lohn_stundensaetze t
     where t.gueltig_ab = date '1970-01-01' and t.source_key like 'state:lohnsaetze|loehne|%'
       and t.source_key not in (select public.lohnsatz_quelle(s.ref, s.art, s.funktion) from public.lohnsaetze_aus_bloc(v) s)
    returning 1)
  select count(*) into n_weg from q;
  tabelle := 'lohn_stundensaetze'; gesetzt := n_set; entfernt := n_weg; return next;

  with z as (select f.key as funktion, (f.value #>> '{}')::numeric as zusatz
               from jsonb_each(public.als_objekt(v -> 'funktionsZusaetze')) f where jsonb_typeof(f.value) = 'number'),
  q as (
    insert into public.lohn_funktionszusaetze as t (funktion, zusatz, gueltig_ab, source_key)
    select z.funktion, z.zusatz, date '1970-01-01', public.funktionszusatz_quelle(z.funktion) from z
    on conflict (source_key) do update set zusatz = excluded.zusatz, geaendert_am = now()
    where t.zusatz is distinct from excluded.zusatz
    returning 1)
  select count(*) into n_set from q;
  with q as (
    delete from public.lohn_funktionszusaetze t
     where t.gueltig_ab = date '1970-01-01' and t.source_key like 'state:lohnsaetze|funktionsZusaetze|%'
       and t.source_key not in (select public.funktionszusatz_quelle(f.key)
                                  from jsonb_each(public.als_objekt(v -> 'funktionsZusaetze')) f where jsonb_typeof(f.value) = 'number')
    returning 1)
  select count(*) into n_weg from q;
  tabelle := 'lohn_funktionszusaetze'; gesetzt := n_set; entfernt := n_weg; return next;
end $$;
revoke execute on function public.lohnsaetze_uebernehmen() from public, anon, authenticated;
grant execute on function public.lohnsaetze_uebernehmen() to service_role;

-- ② ---------------------------------------------------------------------------
--  p_liste : [{ ref, art, funktion, satz, alt }        (un taux, `satz` null = effacé)
--           | { zusatz_funktion, zusatz, alt }]         (un Funktionszusatz)
create or replace function public.lohnsatz_schreiben(p_liste jsonb)
returns jsonb
language plpgsql
security definer set search_path = public, pg_temp
as $$
declare e jsonb; v_key text; v_ist numeric; v_alt numeric; v_neu numeric; v_n int := 0;
begin
  if auth.uid() is null then
    raise exception 'Nicht angemeldet' using errcode = '28000';
  end if;
  if not (public.authorize('lohn.write') and public.authorize('lohnsatz.select')) then
    raise exception 'Keine Berechtigung — Stundenlöhne' using errcode = '42501';
  end if;
  if p_liste is null or jsonb_typeof(p_liste) <> 'array' then
    raise exception 'Liste fehlt' using errcode = '22023';
  end if;

  for e in select value from jsonb_array_elements(p_liste) loop
    v_alt := case when jsonb_typeof(e -> 'alt') = 'number' then round((e ->> 'alt')::numeric, 4) end;
    v_neu := case when jsonb_typeof(e -> (case when e ? 'zusatz_funktion' then 'zusatz' else 'satz' end)) = 'number'
                  then (e ->> (case when e ? 'zusatz_funktion' then 'zusatz' else 'satz' end))::numeric end;
    if e ? 'zusatz_funktion' then
      if coalesce(e ->> 'zusatz_funktion', '') = '' then raise exception 'Funktion fehlt' using errcode = '22023'; end if;
      v_key := public.funktionszusatz_quelle(e ->> 'zusatz_funktion');
      select t.zusatz into v_ist from public.lohn_funktionszusaetze t where t.source_key = v_key for update;
      if v_ist is distinct from v_alt then
        raise exception 'satz_geaendert' using errcode = '40001', detail = v_key;
      end if;
      if v_neu is null then
        delete from public.lohn_funktionszusaetze where source_key = v_key;
      else
        insert into public.lohn_funktionszusaetze as t (funktion, zusatz, gueltig_ab, source_key, geaendert_von)
        values (e ->> 'zusatz_funktion', v_neu, date '1970-01-01', v_key, auth.uid())
        on conflict (source_key) do update set zusatz = excluded.zusatz, geaendert_von = excluded.geaendert_von, geaendert_am = now();
      end if;
    else
      if coalesce(e ->> 'ref', '') = '' or (e ->> 'art') not in ('grundlohn', 'funktionssatz', 'eigener_zusatz')
         or ((e ->> 'art') <> 'grundlohn' and coalesce(e ->> 'funktion', '') = '') then
        raise exception 'Satz unvollständig' using errcode = '22023';
      end if;
      v_key := public.lohnsatz_quelle(e ->> 'ref', e ->> 'art', case when e ->> 'art' = 'grundlohn' then null else e ->> 'funktion' end);
      select t.satz into v_ist from public.lohn_stundensaetze t where t.source_key = v_key for update;
      if v_ist is distinct from v_alt then
        raise exception 'satz_geaendert' using errcode = '40001', detail = v_key;
      end if;
      if v_neu is null then
        delete from public.lohn_stundensaetze where source_key = v_key;
      else
        insert into public.lohn_stundensaetze as t (mitarbeiter_ref, mitarbeiter_id, art, funktion, satz, gueltig_ab, source_key, geaendert_von)
        values (e ->> 'ref', public.lohn_ma_uuid(e ->> 'ref'), (e ->> 'art')::public.lohn_satz_art,
                case when e ->> 'art' = 'grundlohn' then null else e ->> 'funktion' end,
                v_neu, date '1970-01-01', v_key, auth.uid())
        on conflict (source_key) do update set satz = excluded.satz, geaendert_von = excluded.geaendert_von, geaendert_am = now();
      end if;
    end if;
    v_n := v_n + 1;
  end loop;
  return jsonb_build_object('ok', true, 'geschrieben', v_n);
end $$;
revoke execute on function public.lohnsatz_schreiben(jsonb) from public, anon;
grant execute on function public.lohnsatz_schreiben(jsonb) to authenticated, service_role;

comment on function public.lohnsatz_schreiben(jsonb) is
  'Wortlaut 532 : écrit les Stundenlöhne et Funktionszusätze d''un geste en une transaction, chacun sur la valeur lue (alt) ; un taux qui a bougé refuse le geste (40001 satz_geaendert). Droit : lohn.write et lohnsatz.select.';
