-- ============================================================
--  10.11.2026 · KOMM-12 · lot ⑦c — LE NOM AFFICHÉ D'UN COMPTE DISPO (Wilfrid, capture « Nachrichteninfo » du Ganzes
--  Team : « T. Yaffo, Y. Foko, A. Karche… » — « Corrige »). Numéro réservé par A (20261109112500).
--  Les comptes Dispo sont invités avec une adresse et un rôle seulement : profiles.name est vide, l'écran tire le nom
--  de l'adresse. Décision A : profiles.name N'EST PAS RÉÉCRIT (il sert de clé ailleurs : Verlauf, akteur, correspondances
--  par nom). À la place, ADDITIF :
--   ① table neuve team_anzeigename (profil pk, name, geaendert_am, von) — le nom que la personne (ou l'administration)
--      a saisi ; RLS active, aucun droit direct ;
--   ② table neuve team_namen_verlauf (profil, name_vorher, name_neu, von, am) — CHAQUE changement y reste, jamais
--      de DELETE ; RLS active, aucun droit direct ;
--   ③ team_name_setzen(p_profil, p_name) → { profil, name, neu } — la seule porte écrivante :
--      · appelant = compte Dispo actif (team_dispo_konto) ;
--      · pour soi-même (p_profil null ou = moi), OU pour un autre compte Dispo actif avec sonder.vollzugriff (authorize) ;
--      · cible inconnue / pas Dispo / pas le droit → 42501 (même réponse, pas de sonde) ;
--      · nom resserré (bords, espaces multiples), 3 à 80 signes, au moins deux mots, lettres (latin étendu), espace,
--        trait d'union, apostrophe, point ; jamais '@' → sinon 22023 ;
--      · le même nom → rien n'est écrit (neu: false) ;
--   ④ team_namen_lesen — version 112400 + team_anzeigename D'ABORD (left join) + le fil 'dispo_gruppe' (Ganzes Team :
--      messages et membres, membre = dispo_gruppe_mitglied, sinon 42501). 112400 reste intacte ; team_voller_name ne
--      change pas (elle ne connaît pas le compte : c'est la lecture qui passe d'abord par team_anzeigename).
--  Aucune ligne existante touchée, aucun droit retiré, aucune fonction d'avant supprimée. authenticated et service_role,
--  jamais anon.
-- ============================================================

create table if not exists public.team_anzeigename (
  profil       uuid        primary key references public.profiles (id),
  name         text        not null check (char_length(name) between 3 and 80 and position('@' in name) = 0),
  geaendert_am timestamptz not null default now(),
  von          uuid        not null references public.profiles (id)
);
alter table public.team_anzeigename enable row level security;
revoke all on table public.team_anzeigename from public, anon, authenticated;
grant all on table public.team_anzeigename to service_role;
comment on table public.team_anzeigename is
  'KOMM-12 (10.11.2026) : le nom affiché dans Team d''un compte Dispo (saisi par la personne ou par sonder.vollzugriff, team_name_setzen). profiles.name n''est pas touché.';

create table if not exists public.team_namen_verlauf (
  id          bigint generated always as identity primary key,
  profil      uuid        not null references public.profiles (id),
  name_vorher text,
  name_neu    text        not null,
  von         uuid        not null references public.profiles (id),
  am          timestamptz not null default now()
);
create index if not exists team_namen_verlauf_profil on public.team_namen_verlauf (profil, am);
alter table public.team_namen_verlauf enable row level security;
revoke all on table public.team_namen_verlauf from public, anon, authenticated;
grant all on table public.team_namen_verlauf to service_role;
comment on table public.team_namen_verlauf is
  'KOMM-12 (10.11.2026) : chaque changement du nom affiché dans Team (team_name_setzen) — avant, après, qui, quand. Aucune ligne n''est jamais retirée.';

insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key, ordnung) values
  ('team_anzeigename', 'betrieb',
   'KOMM-12 (10.11.2026) : le nom affiché dans Team d''un compte Dispo (prénom et nom), saisi par la personne ou l''administration. '
   'Affichage seulement, sans effet sur la paie ni sur le plan.',
   null, 1),
  ('team_namen_verlauf', 'betrieb',
   'KOMM-12 (10.11.2026) : l''historique des noms affichés dans Team (avant, après, qui, quand). Rien n''est jamais effacé.',
   null, 1)
on conflict (tabelle) do update set klasse = excluded.klasse, begruendung = excluded.begruendung,
  quelle_key = excluded.quelle_key, ordnung = excluded.ordnung, geaendert_am = now();

create or replace function public.team_name_setzen(p_profil uuid, p_name text)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  ich    uuid := auth.uid();
  ziel   uuid := coalesce(p_profil, auth.uid());
  n      text := regexp_replace(btrim(coalesce(p_name, '')), '\s+', ' ', 'g');
  vorher text;
  jetzt  timestamptz := now();
begin
  if ich is null or not public.team_dispo_konto(ich) then raise exception 'Keine Berechtigung' using errcode = '42501'; end if;
  if ziel is distinct from ich and not (public.authorize('sonder.vollzugriff') and public.team_dispo_konto(ziel)) then
    raise exception 'Keine Berechtigung' using errcode = '42501';
  end if;
  if char_length(n) not between 3 and 80
     or n !~ '^[A-Za-zÀ-ÖØ-öø-ÿĀ-ž][A-Za-zÀ-ÖØ-öø-ÿĀ-ž.''-]*( [A-Za-zÀ-ÖØ-öø-ÿĀ-ž][A-Za-zÀ-ÖØ-öø-ÿĀ-ž.''-]*)+$' then
    raise exception 'Bitte Vor- und Nachnamen eingeben' using errcode = '22023';
  end if;
  select a.name into vorher from public.team_anzeigename a where a.profil = ziel for update;
  if vorher = n then return jsonb_build_object('profil', ziel, 'name', n, 'neu', false); end if;
  insert into public.team_namen_verlauf (profil, name_vorher, name_neu, von, am) values (ziel, vorher, n, ich, jetzt);
  insert into public.team_anzeigename (profil, name, geaendert_am, von) values (ziel, n, jetzt, ich)
    on conflict (profil) do update set name = excluded.name, geaendert_am = excluded.geaendert_am, von = excluded.von;
  return jsonb_build_object('profil', ziel, 'name', n, 'neu', true);
end $$;
revoke all on function public.team_name_setzen(uuid, text) from public, anon;
grant execute on function public.team_name_setzen(uuid, text) to authenticated, service_role;

-- team_namen_lesen — version 20261109112400 + team_anzeigename d'abord + 'dispo_gruppe' (Ganzes Team).
create or replace function public.team_namen_lesen(p_quelle text, p_gruppe uuid default null)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  q    text := btrim(coalesce(p_quelle, ''));
  ich  uuid;
  v_sd jsonb;
begin
  if q = 'alle' then
    ich := auth.uid();
    if ich is null or not public.team_alle_mitglied(ich) then raise exception 'Keine Berechtigung' using errcode = '42501'; end if;
  elsif q = 'gruppe' then
    ich := public.team_gruppe_ich();
    if not public.team_gruppe_mitglied(p_gruppe, ich) then raise exception 'Keine Berechtigung' using errcode = '42501'; end if;
  elsif q = 'dispo_gruppe' then
    ich := auth.uid();
    if ich is null or not public.dispo_gruppe_mitglied(ich) then raise exception 'Keine Berechtigung' using errcode = '42501'; end if;
  else
    raise exception 'Unbekannter Chat' using errcode = '22023';
  end if;
  begin
    select s.value::jsonb into v_sd from public.app_state s where s.key = 'app:stammdaten';
  exception when others then v_sd := null;
  end;
  if q = 'alle' then
    return jsonb_build_object(
      'nachrichten', coalesce((
        select jsonb_object_agg(n.id, coalesce(a.name, public.team_voller_name(p.name, p.email, p.role::text, p.mitarbeiter_id, v_sd)))
          from public.team_alle_nachrichten n join public.profiles p on p.id = n.von
          left join public.team_anzeigename a on a.profil = p.id), '{}'::jsonb),
      'mitglieder', '{}'::jsonb);
  end if;
  if q = 'dispo_gruppe' then
    return jsonb_build_object(
      'nachrichten', coalesce((
        select jsonb_object_agg(n.id, coalesce(a.name, public.team_voller_name(p.name, p.email, p.role::text, p.mitarbeiter_id, v_sd)))
          from public.dispo_gruppe_nachrichten n join public.profiles p on p.id = n.von
          left join public.team_anzeigename a on a.profil = p.id), '{}'::jsonb),
      'mitglieder', coalesce((
        select jsonb_object_agg(p.id::text, coalesce(a.name, public.team_voller_name(p.name, p.email, p.role::text, p.mitarbeiter_id, v_sd)))
          from public.profiles p left join public.team_anzeigename a on a.profil = p.id
         where public.dispo_gruppe_mitglied(p.id)), '{}'::jsonb));
  end if;
  return jsonb_build_object(
    'nachrichten', coalesce((
      select jsonb_object_agg(n.id, coalesce(a.name, public.team_voller_name(p.name, p.email, p.role::text, p.mitarbeiter_id, v_sd)))
        from public.team_gruppen_nachrichten n join public.profiles p on p.id = n.von
        left join public.team_anzeigename a on a.profil = p.id
       where n.gruppe = p_gruppe), '{}'::jsonb),
    'mitglieder', coalesce((
      select jsonb_object_agg(p.id::text, coalesce(a.name, public.team_voller_name(p.name, p.email, p.role::text, p.mitarbeiter_id, v_sd)))
        from public.team_gruppen_mitglieder m join public.profiles p on p.id = m.profil
        left join public.team_anzeigename a on a.profil = p.id
       where m.gruppe = p_gruppe), '{}'::jsonb));
end $$;
revoke all on function public.team_namen_lesen(text, uuid) from public, anon;
grant execute on function public.team_namen_lesen(text, uuid) to authenticated, service_role;
