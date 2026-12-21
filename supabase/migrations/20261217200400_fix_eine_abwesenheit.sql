-- =============================================================================
-- 20261217200400 · REPRISE 17.12.2026 (C7) — FIX-PROFILS LOT 5 · clé `fix:eine_abwesenheit_1217` (AUS par défaut).
-- Audit 2 (vérifié 1fe6b4e340), B3 / mission point 3 : l'absence d'une personne du bureau n'est presque jamais vue.
--  · le jumeau (zwilling_konto_abwesend) lit la fenêtre du Tagesbericht puis les Anträge approuvés, mais seulement pour un
--    compte relié à sa fiche Mitarbeiter (mesure : 1 compte Dispo sur 20) ;
--  · le Netz (tagesbericht_abwesend_am) lit la fenêtre et le statut du jour, jamais les congés approuvés. Deux vérités.
-- =============================================================================
--  ① public.fix_eine_abwesenheit_1217_an() → boolean : read_from["fix:eine_abwesenheit_1217"] = "an".
--  ② public.buero_abwesend_am(uid, tag) → boolean : LA règle, une seule — fenêtre du Tagesbericht OU statut du jour
--     (urlaub, krank, frei) OU absence approuvée (zwilling_abwesenheit_zeitraeume : le motif n'est jamais rendu).
--  ③ zwilling_konto_abwesend (corps de 20261213110000) et tagesbericht_abwesend_am (corps de 20261125200000) : sous la clé,
--     les deux appellent ②. Clé AUS : le corps d'hier, au résultat près.
--  ④ correspondance comptes Dispo ↔ fiche Mitarbeiter, PROPOSÉE puis appliquée par REPRISE :
--     public.buero_fiche_vorschlag() (service_role ; agrégats, aucun nom ni id) — pour chaque compte Dispo actif non relié,
--     les fiches actives de même courriel (sans casse) ou, à défaut, de même nom (sans casse ni espaces) : eindeutig /
--     mehrdeutig / keine ;
--     public.buero_fiche_vorschlag_anwenden() (service_role ; sous la clé) — relie (profiles.mitarbeiter_uuid) SEULEMENT les
--     comptes eindeutig et non reliés ; chaque lien est noté dans public.fix_fiche_link_journal. Rejouable.
-- Aucun DELETE, aucune paie lue (state:antraege n'est lu que par la fonction existante, qui ne rend jamais le motif).
-- INVERSE : supabase/rollback/20261217200400_fix_eine_abwesenheit_inverse.sql (③ au corps d'hier ; les liens du journal
--   encore inchangés remis à vide ; fonctions retirées ; le journal reste, pour la trace).
-- =============================================================================

create or replace function public.fix_eine_abwesenheit_1217_an()
returns boolean language sql stable security definer set search_path = '' as $$
  select coalesce((select c.value ->> 'fix:eine_abwesenheit_1217' = 'an' from public.app_config c where c.key = 'read_from'), false);
$$;
revoke all on function public.fix_eine_abwesenheit_1217_an() from public, anon;
grant execute on function public.fix_eine_abwesenheit_1217_an() to authenticated, service_role;

create or replace function public.buero_abwesend_am(p_uid uuid, p_tag date)
returns boolean language plpgsql stable security definer set search_path = '' as $$
begin
  if p_uid is null or p_tag is null then return false; end if;
  if to_regclass('public.tagesbericht_fenster') is not null
     and exists (select 1 from public.tagesbericht_fenster f
                  where f.profil_id = p_uid and f.archiviert_am is null
                    and f.von <= p_tag and (f.bis is null or f.bis >= p_tag)) then
    return true;
  end if;
  if to_regclass('public.tagesbericht_tage') is not null
     and exists (select 1 from public.tagesbericht_tage g
                  where g.profil_id = p_uid and g.datum = p_tag and g.archiviert_am is null
                    and g.status in ('urlaub', 'krank', 'frei')) then
    return true;
  end if;
  return exists (select 1 from public.zwilling_abwesenheit_zeitraeume() z
                  where z.konto = p_uid and z.von <= p_tag and z.bis >= p_tag);
end;
$$;
revoke all on function public.buero_abwesend_am(uuid, date) from public, anon, authenticated;
grant execute on function public.buero_abwesend_am(uuid, date) to service_role;

create or replace function public.zwilling_konto_abwesend(p_uid uuid, p_tag date)
returns boolean language plpgsql stable security definer set search_path = '' as $$
begin
  if public.fix_eine_abwesenheit_1217_an() then return public.buero_abwesend_am(p_uid, p_tag); end if;   -- FIX-PROFILS B3 : une seule règle
  if to_regclass('public.tagesbericht_fenster') is not null
     and exists (select 1 from public.tagesbericht_fenster f
                  where f.profil_id = p_uid and f.archiviert_am is null
                    and f.von <= p_tag and (f.bis is null or f.bis >= p_tag)) then
    return true;
  end if;
  if public.zwilling_ueberall_an() then
    return exists (select 1 from public.zwilling_abwesenheit_zeitraeume() z
                    where z.konto = p_uid and z.von <= p_tag and z.bis >= p_tag);
  end if;
  return false;
end;
$$;

-- C8 17.12 : posée seulement si la fonction d'hier existe (prod : oui ; un monde de banc sans le Tagesbericht : rien à remplacer)
do $g$ begin
  if to_regprocedure('public.tagesbericht_abwesend_am(uuid, date)') is not null then
    execute $def$
create or replace function public.tagesbericht_abwesend_am(p_profil uuid, p_datum date)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select case when public.fix_eine_abwesenheit_1217_an()   -- FIX-PROFILS B3 : la même règle que le jumeau (AUS : l'expression d'hier)
    then p_profil is null or p_datum is null
      or not exists (select 1 from public.profiles p where p.id = p_profil and coalesce(p.aktiv, true))
      or public.buero_abwesend_am(p_profil, p_datum)
    else p_profil is null or p_datum is null
      or not exists (select 1 from public.profiles p where p.id = p_profil and coalesce(p.aktiv, true))
      or exists (select 1 from public.tagesbericht_fenster w
                  where w.profil_id = p_profil and w.archiviert_am is null
                    and w.von <= p_datum and (w.bis is null or w.bis >= p_datum))
      or exists (select 1 from public.tagesbericht_tage g
                  where g.profil_id = p_profil and g.datum = p_datum and g.archiviert_am is null
                    and g.status in ('urlaub', 'krank', 'frei')) end;
$$;
$def$;
  end if;
end $g$;


create table if not exists public.fix_fiche_link_journal (
  id               bigint generated always as identity primary key,
  profil           uuid not null,
  mitarbeiter_uuid uuid not null,
  am               timestamptz not null default now()
);
comment on table public.fix_fiche_link_journal is
  'FIX-PROFILS lot 5 (17.12.2026) : chaque lien compte Dispo → fiche posé par buero_fiche_vorschlag_anwenden(). Nie löschen.';
alter table public.fix_fiche_link_journal enable row level security;
revoke all on table public.fix_fiche_link_journal from public, anon, authenticated;

create or replace function public.buero_fiche_kandidaten()
returns table (profil uuid, kandidaten uuid[]) language sql stable security definer set search_path = '' as $$
  with k as (
    select p.id,
           nullif(lower(btrim(coalesce(p.email, ''))), '') as mail,
           nullif(regexp_replace(lower(coalesce(p.name, '')), '\s+', '', 'g'), '') as nam
      from public.profiles p
     where p.role = 'disposition' and coalesce(p.aktiv, true)
       and p.mitarbeiter_uuid is null and nullif(btrim(coalesce(p.mitarbeiter_id, '')), '') is null),
  m as (
    select m.id, nullif(lower(btrim(coalesce(m.email, ''))), '') as mail,
           nullif(regexp_replace(lower(coalesce(m.name, '')), '\s+', '', 'g'), '') as nam
      from public.mitarbeiter m where coalesce(m.aktiv, true))
  select k.id,
         coalesce(nullif((select array_agg(m.id order by m.id) from m where k.mail is not null and m.mail = k.mail), '{}'),
                  (select array_agg(m.id order by m.id) from m where k.nam is not null and m.nam = k.nam), '{}'::uuid[])
    from k;
$$;
revoke all on function public.buero_fiche_kandidaten() from public, anon, authenticated;
grant execute on function public.buero_fiche_kandidaten() to service_role;

create or replace function public.buero_fiche_vorschlag()
returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object(
    'dispo_aktiv', (select count(*) from public.profiles p where p.role = 'disposition' and coalesce(p.aktiv, true)),
    'ohne_fiche', count(*),
    'eindeutig', count(*) filter (where cardinality(c.kandidaten) = 1),
    'mehrdeutig', count(*) filter (where cardinality(c.kandidaten) > 1),
    'keine', count(*) filter (where cardinality(c.kandidaten) = 0))
    from public.buero_fiche_kandidaten() c;
$$;
revoke all on function public.buero_fiche_vorschlag() from public, anon, authenticated;
grant execute on function public.buero_fiche_vorschlag() to service_role;

create or replace function public.buero_fiche_vorschlag_anwenden()
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  r record;
  n int := 0;
begin
  if not public.fix_eine_abwesenheit_1217_an() then
    return jsonb_build_object('angewendet', false, 'grund', 'Schlüssel fix:eine_abwesenheit_1217 aus', 'verknuepft', 0);
  end if;
  for r in select c.profil, c.kandidaten[1] as ma from public.buero_fiche_kandidaten() c
            where cardinality(c.kandidaten) = 1
              and not exists (select 1 from public.profiles x where x.mitarbeiter_uuid = c.kandidaten[1]) loop
    update public.profiles p set mitarbeiter_uuid = r.ma where p.id = r.profil and p.mitarbeiter_uuid is null;
    if found then
      insert into public.fix_fiche_link_journal (profil, mitarbeiter_uuid) values (r.profil, r.ma);
      n := n + 1;
    end if;
  end loop;
  return jsonb_build_object('angewendet', true, 'verknuepft', n, 'stand', public.buero_fiche_vorschlag());
end;
$$;
revoke all on function public.buero_fiche_vorschlag_anwenden() from public, anon, authenticated;
grant execute on function public.buero_fiche_vorschlag_anwenden() to service_role;

-- C8 17.12 : la classe de chaque table neuve (garde lot-d-feld-merge : « die Welt ist vollständig klassiert »). Métadonnée, sans effet sur l'app.
do $kl$
begin
  if to_regclass('public.tabellen_klassen') is not null then
    insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key, ordnung) values
      ('fix_fiche_link_journal', 'system', 'FIX-PROFILS lot 5 (17.12) : Journal jedes Links Dispo-Konto → Mitarbeiter-Akte (buero_fiche_vorschlag_anwenden), nie gelöscht.', null, 0)
    on conflict (tabelle) do nothing;
  end if;
end
$kl$;
