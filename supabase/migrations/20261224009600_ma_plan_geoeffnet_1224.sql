-- =============================================================================
-- JUMEAU-1 · 24.12.2026 — QUAND UNE PERSONNE A OUVERT SON PLAN (ordre du Chef :
-- la ville et Wily doivent LIRE les données, pas écrire « nicht gelesen »).
-- =============================================================================
-- AVANT : l'app ne gardait nulle part si une personne avait ouvert son plan. Le
--  téléphone d'une personne, dans la ville, ne pouvait que le dire.
-- QUOI :
--  ① public.ma_plan_geoeffnet : une ligne par (profil, semaine) : la première
--    et la dernière ouverture de l'écran « Heute » ou « Woche », horodatées
--    par le SERVEUR, et le nombre d'ouvertures comptées (une par heure au plus).
--    Aucun nom, aucun texte : le profil, la fiche (id des Stammdaten), la semaine.
--  ② ma_plan_geoeffnet_melden(tag) : la personne écrit POUR ELLE SEULE (le
--    profil est auth.uid(), la fiche est la sienne). Un compte du bureau qui
--    regarde l'écran d'une personne n'écrit rien (refus : pas de fiche).
--  ③ ma_plan_geoeffnet_lesen(tags) : lu seulement par qui voit déjà les
--    Zusagen (droit ansicht.unbest, l'écran « Bestätigungen »). La personne lit
--    ses propres lignes (RLS, select seul).
-- NON TOUCHÉ : app_state, state:conf2, aucun droit ni policy existants.
-- Côté app : clé ma:plan_geoeffnet_1224 (read_from, AUS : rien n'est écrit ni lu).
-- ROLLBACK : supabase/rollback/20261224009600_ma_plan_geoeffnet_1224_inverse.sql
-- Rejouable : if not exists / create or replace / on conflict.
-- Banc : src/modules/ma-design/__tests__/plan-geoeffnet-pglite-1224.test.js
-- =============================================================================

create table if not exists public.ma_plan_geoeffnet (
  profile_id     uuid not null references public.profiles (id) on delete cascade,
  woche_tag      text not null check (woche_tag ~ '^[0-9]{2}\.[0-9]{2}-[0-9]{2}\.[0-9]{2}\.[0-9]{2}$'),
  mitarbeiter_id text not null check (length(mitarbeiter_id) between 1 and 200),
  erst_am        timestamptz not null default now(),
  zuletzt_am     timestamptz not null default now(),
  anzahl         int not null default 1,
  primary key (profile_id, woche_tag)
);
create index if not exists ma_plan_geoeffnet_woche_idx on public.ma_plan_geoeffnet (woche_tag);
alter table public.ma_plan_geoeffnet enable row level security;
revoke all on public.ma_plan_geoeffnet from public, anon, authenticated;
grant select on public.ma_plan_geoeffnet to authenticated;
drop policy if exists ma_plan_geoeffnet_eigene_lesen on public.ma_plan_geoeffnet;
create policy ma_plan_geoeffnet_eigene_lesen on public.ma_plan_geoeffnet for select to authenticated
  using (profile_id = (select auth.uid()));
comment on table public.ma_plan_geoeffnet is
  'JUMEAU-1, 24.12.2026 : quand une personne a ouvert son plan (Heute / Woche), par semaine. Horodaté par le serveur, '
  'écrit par ma_plan_geoeffnet_melden (auth.uid() seul), lu par qui voit les Zusagen (ansicht.unbest).';

insert into public.tabellen_klassen (tabelle, klasse, begruendung)
values ('ma_plan_geoeffnet', 'betrieb',
  'JUMEAU-1, 24.12.2026 : la première et la dernière ouverture du plan par une personne, par semaine, horodatées par le serveur. '
  'Une donnée du Betrieb, lue par qui voit les Zusagen ; elle ne nourrit ni la paie ni une note.')
on conflict (tabelle) do update set klasse = excluded.klasse, begruendung = excluded.begruendung, geaendert_am = now();

create or replace function public.ma_plan_geoeffnet_melden(p_tag text)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_uid  uuid := auth.uid();
  v_tag  text := btrim(coalesce(p_tag, ''));
  v_ma   text;
  v_row  public.ma_plan_geoeffnet;
begin
  if v_uid is null then
    raise exception 'nicht angemeldet' using errcode = '42501';
  end if;
  -- la fiche de la personne : l'id des Stammdaten porté par son profil (mitarbeiter_id). Un profil sans fiche (le bureau) n'écrit rien.
  -- mitarbeiter_uuid n'est pas exigé : des comptes de personnes ne portent que l'id des Stammdaten.
  select nullif(btrim(coalesce(p.mitarbeiter_id, '')), '') into v_ma
    from public.profiles p where p.id = v_uid and coalesce(p.aktiv, true);
  if v_ma is null then
    raise exception 'nur für Mitarbeiter' using errcode = '42501';
  end if;
  if v_tag !~ '^[0-9]{2}\.[0-9]{2}-[0-9]{2}\.[0-9]{2}\.[0-9]{2}$' then
    raise exception 'Woche unbekannt' using errcode = '22023';
  end if;
  insert into public.ma_plan_geoeffnet as t (profile_id, woche_tag, mitarbeiter_id)
  values (v_uid, v_tag, v_ma)
  on conflict (profile_id, woche_tag) do update set
    mitarbeiter_id = excluded.mitarbeiter_id,
    anzahl         = t.anzahl + case when now() - t.zuletzt_am >= interval '1 hour' then 1 else 0 end,
    zuletzt_am     = now()
  returning * into v_row;
  return jsonb_build_object('tag', v_row.woche_tag, 'erstAm', v_row.erst_am, 'zuletztAm', v_row.zuletzt_am, 'anzahl', v_row.anzahl);
end $$;
revoke execute on function public.ma_plan_geoeffnet_melden(text) from public, anon, authenticated;
grant execute on function public.ma_plan_geoeffnet_melden(text) to authenticated;

create or replace function public.ma_plan_geoeffnet_lesen(p_tags text[])
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if auth.uid() is null or not public.hat_recht('ansicht.unbest') then
    raise exception 'keine Berechtigung' using errcode = '42501';
  end if;
  return coalesce((
    select jsonb_agg(jsonb_build_object(
             'tag', t.woche_tag, 'mitarbeiterId', t.mitarbeiter_id,
             'erstAm', t.erst_am, 'zuletztAm', t.zuletzt_am, 'anzahl', t.anzahl)
           order by t.woche_tag, t.mitarbeiter_id)
      from public.ma_plan_geoeffnet t
     where t.woche_tag = any (coalesce(p_tags, '{}'::text[]))
  ), '[]'::jsonb);
end $$;
revoke execute on function public.ma_plan_geoeffnet_lesen(text[]) from public, anon, authenticated;
grant execute on function public.ma_plan_geoeffnet_lesen(text[]) to authenticated;
