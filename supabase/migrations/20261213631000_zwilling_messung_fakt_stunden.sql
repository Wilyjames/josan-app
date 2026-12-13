-- =============================================================================
-- 20261213631000 · MESURE 76 — Les heures en jeu de chaque fait, STOCKÉES au serveur (clé zwilling:messung_alles_1213).
-- CONSTAT (ligne 76, § 5-6) : l'action et le tri par heures sont prouvés, mais les heures ne vivaient qu'au navigateur
-- (conceptReste/effekt.js les mesure sur le Wochenplan) : le serveur ne pouvait ni les sommer ni les dater.
-- Source EXISTANTE : la mesure du plan que le navigateur fait déjà (mêmes Schichten, même règle, aucun chiffre neuf) ;
-- elle est désormais déposée, fait par fait, dans une table neuve et sommée AU SERVEUR. Aucun geste de plus.
--  · public.zwilling_fakt_stunden (fakt_id → zwilling_fakten, h, schichten, gemessen_am, von) : une ligne par fait, la
--    dernière mesure ; RLS, aucun droit direct, sa ligne tabellen_klassen ici ;
--  · public.zwilling_messung_stunden_setzen(jsonb) : dépose au plus 200 mesures [{ id, h, schichten }] ; seulement pour
--    un fait OUVERT que l'appelant voit par son Träger (inhaber, ou profils du catalogue) ; un fait qu'il ne voit pas est
--    ignoré, jamais une erreur qui le révélerait ; h hors [0, 10000] refusé ;
--  · public.zwilling_messung_im_spiel(p_profil) : la somme serveur pour un profil du Träger : summe (heures connues),
--    gemessen (faits mesurés), unbekannt (faits ouverts sans mesure — jamais comptés zéro), stand (dernière mesure),
--    beste (le fait aux heures les plus hautes ; titre rendu seulement s'il n'est pas protégé).
-- Droits : chaque fonction vérifie l'appelant (zwilling_messung_darf / zwilling_verteil_profile). Rien de la paie.
-- ADDITIF : une table neuve, deux fonctions neuves. Inverse : supabase/rollback/20261213631000_zwilling_messung_fakt_stunden_inverse.sql.
-- =============================================================================
create table if not exists public.zwilling_fakt_stunden (
  fakt_id     text primary key references public.zwilling_fakten (id),
  h           numeric not null check (h >= 0 and h <= 10000),
  schichten   int check (schichten is null or schichten >= 0),
  gemessen_am timestamptz not null default now(),
  von         uuid
);
comment on table public.zwilling_fakt_stunden is
  'MESURE 76 (13.12.2026) : heures en jeu mesurées sur le plan, une ligne par fait de la file. Nur über RPC. Nie löschen.';
alter table public.zwilling_fakt_stunden enable row level security;
revoke all on table public.zwilling_fakt_stunden from public, anon, authenticated;

do $klassen$
begin
  if to_regclass('public.tabellen_klassen') is not null then
    insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key, ordnung) values
      ('zwilling_fakt_stunden', 'betrieb', 'Zwilling (13.12) : gemessene Stunden im Spiel je Fakt der Liste, aus dem Plan.', null, 0)
    on conflict (tabelle) do nothing;
  end if;
end
$klassen$;

-- les faits ouverts qu'un ensemble de profils voit (même règle que zwilling_fakten_lesen, sans la Vertretung)
create or replace function public.zwilling_messung_fakt_sichtbar(p_fakt public.zwilling_fakten, p_profile text[])
returns boolean language sql stable security definer set search_path = '' as $$
  select p_fakt.offen and coalesce(cardinality(p_profile), 0) > 0
     and ((p_fakt.inhaber && p_profile)
          or (not p_fakt.geschuetzt and p_fakt.katalog_id is not null
              and public.zwilling_zeile_profile((select k.profile from public.zwilling_katalog k where k.id = p_fakt.katalog_id)) && p_profile));
$$;
revoke all on function public.zwilling_messung_fakt_sichtbar(public.zwilling_fakten, text[]) from public, anon, authenticated;
grant execute on function public.zwilling_messung_fakt_sichtbar(public.zwilling_fakten, text[]) to service_role;

create or replace function public.zwilling_messung_stunden_setzen(p_mess jsonb)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  ich uuid := auth.uid();
  meine text[];
  v_n int := 0;
  e jsonb;
  v_h numeric;
  v_f public.zwilling_fakten;
begin
  if ich is null then raise exception 'Nicht angemeldet' using errcode = '42501'; end if;
  if not public.zwilling_messung_an() then raise exception 'Messung ist aus' using errcode = '55000'; end if;
  meine := public.zwilling_verteil_profile(ich);
  if coalesce(cardinality(meine), 0) = 0 then raise exception 'Nur für das Büro' using errcode = '42501'; end if;
  if jsonb_typeof(p_mess) is distinct from 'array' or jsonb_array_length(p_mess) > 200 then
    raise exception 'Ungültige Messung' using errcode = '22023';
  end if;
  for e in select x from jsonb_array_elements(p_mess) x loop
    if jsonb_typeof(e) <> 'object' or jsonb_typeof(e -> 'h') <> 'number' or jsonb_typeof(e -> 'id') <> 'string' then
      raise exception 'Ungültige Messung' using errcode = '22023';
    end if;
    v_h := round((e ->> 'h')::numeric, 1);
    if v_h < 0 or v_h > 10000 then raise exception 'Ungültige Messung' using errcode = '22023'; end if;
    select * into v_f from public.zwilling_fakten f where f.id = e ->> 'id';
    if not found or not public.zwilling_messung_fakt_sichtbar(v_f, meine) then continue; end if;
    insert into public.zwilling_fakt_stunden (fakt_id, h, schichten, gemessen_am, von)
    values (v_f.id, v_h, case when jsonb_typeof(e -> 'schichten') = 'number' then greatest(0, (e ->> 'schichten')::int) end, now(), ich)
    on conflict (fakt_id) do update set h = excluded.h, schichten = excluded.schichten, gemessen_am = excluded.gemessen_am, von = excluded.von;
    v_n := v_n + 1;
  end loop;
  return jsonb_build_object('gespeichert', v_n);
end;
$$;
revoke all on function public.zwilling_messung_stunden_setzen(jsonb) from public, anon;
grant execute on function public.zwilling_messung_stunden_setzen(jsonb) to authenticated, service_role;

create or replace function public.zwilling_messung_im_spiel(p_profil text)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  v_out jsonb;
begin
  if not public.zwilling_messung_darf(p_profil) then raise exception 'Kein Zugriff' using errcode = '42501'; end if;
  with sicht as (
    select f.id, f.titel, f.geschuetzt, s.h, s.gemessen_am
      from public.zwilling_fakten f
      left join public.zwilling_fakt_stunden s on s.fakt_id = f.id
     where public.zwilling_messung_fakt_sichtbar(f, array[p_profil])
  ), top as (
    select * from sicht where h is not null order by h desc, gemessen_am desc, id limit 1
  )
  select jsonb_build_object(
           'summe', (select round(sum(h), 1) from sicht where h is not null),
           'gemessen', (select count(*) from sicht where h is not null),
           'unbekannt', (select count(*) from sicht where h is null),
           'stand', (select max(gemessen_am) from sicht),
           'beste', (select jsonb_build_object('h', t.h, 'titel', case when t.geschuetzt then null else t.titel end) from top t),
           'quelle', 'Wochenplan (Schichten des Fakts), gemessen im Regler')
    into v_out;
  return v_out;
end;
$$;
revoke all on function public.zwilling_messung_im_spiel(text) from public, anon;
grant execute on function public.zwilling_messung_im_spiel(text) to authenticated, service_role;
