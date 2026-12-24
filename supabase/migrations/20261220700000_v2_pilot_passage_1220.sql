-- =============================================================================
-- NOM PROPOSÉ À LA POSE : supabase/migrations/20261220700000_v2_pilot_passage_1220.sql
-- (lot 26, compte 3, K-CONCEPT-FIN-E, 20.12.2026) — LA VALIDATION DU PASSAGE PAR RÔLE (concept 17.4, l. 1346 :
-- « Disposition, ressources, métier et direction valident chacun leur part »). ÉCRITE ICI, POSÉE PAR COORD2 SEULEMENT.
--
-- Pourquoi pas l'ancienne 20261219506100_v2_pilot_validierung : elle a été annulée avant toute ligne parce qu'elle
-- DOUBLAIT une migration existante (B K1, 20261218550000_v2_dossier_zweiter). Vérifié pour ce fichier : aucune
-- migration de l'arbre (base ca80798274) ne crée de table, de fonction ou de politique « pilot » / « passage » /
-- « uebergang » ; 550000 stocke le SECOND RESPONSABLE d'un dossier, pas les validations du passage. Ce fichier ne
-- redéfinit AUCUNE fonction existante, ne touche aucune porte de droits ni aucune table existante.
--
--  ① table public.v2_pilot_passage_validierung : une ligne par geste (jamais réécrite ni effacée) ; la dernière ligne
--    d'un point compte. Colonnes : point, oui/non, profil du point, compte (auth.uid) et heure posés PAR LE SERVEUR.
--    Aucun texte libre, aucun nom, aucun montant, aucun motif.
--  ② RLS par rôle, avec la seule fonction de rôle existante public.zwilling_konto_profile(uuid) (20261213030000) :
--      lire  : einsatzleiter, fuhrpark, master, chefin (compte actif du Büro) ;
--      poser : seulement le profil du point —
--              disposition_geprueft → einsatzleiter, ressourcen_bestaetigt → fuhrpark,
--              fach_validiert → master, direktion_entscheidet → chefin ;
--      aucune politique UPDATE / DELETE : historique ajouté seulement.
--  ③ clé serveur : read_from["concept:v2_pilot_passage_1220"] = "an" ; absente ou ≠ "an" → rien lisible, rien posable.
-- IDEMPOTENT : une 2e application ne change rien. Inverse : concept-v2-pilot-passage-1220.down.sql
-- (nom proposé : supabase/rollback/20261220700000_v2_pilot_passage_1220_inverse.sql).
-- =============================================================================

create or replace function public.v2_pilot_passage_an()
returns boolean language sql stable security definer set search_path = '' as $$
  select coalesce((select value ->> 'concept:v2_pilot_passage_1220' from public.app_config where key = 'read_from'), '') = 'an';
$$;

create or replace function public.v2_pilot_passage_profil(p_punkt text)
returns text language sql immutable security definer set search_path = '' as $$
  select case p_punkt when 'disposition_geprueft' then 'einsatzleiter' when 'ressourcen_bestaetigt' then 'fuhrpark'
                      when 'fach_validiert' then 'master' when 'direktion_entscheidet' then 'chefin' end;
$$;

-- « je peux lire » : clé an, compte du Büro actif portant l'un des quatre profils du passage.
create or replace function public.v2_pilot_passage_sieht()
returns boolean language sql stable security definer set search_path = '' as $$
  select auth.uid() is not null and public.v2_pilot_passage_an()
     and public.zwilling_konto_profile(auth.uid()) && array['einsatzleiter', 'fuhrpark', 'master', 'chefin']::text[];
$$;

-- « je peux poser ce point » : clé an, mon compte porte LE profil du point.
create or replace function public.v2_pilot_passage_darf(p_punkt text)
returns boolean language sql stable security definer set search_path = '' as $$
  select auth.uid() is not null and public.v2_pilot_passage_an() and public.v2_pilot_passage_profil(p_punkt) is not null
     and public.v2_pilot_passage_profil(p_punkt) = any (public.zwilling_konto_profile(auth.uid()));
$$;

revoke all on function public.v2_pilot_passage_an() from public, anon;
revoke all on function public.v2_pilot_passage_profil(text) from public, anon;
revoke all on function public.v2_pilot_passage_sieht() from public, anon;
revoke all on function public.v2_pilot_passage_darf(text) from public, anon;
grant execute on function public.v2_pilot_passage_an() to authenticated, service_role;
grant execute on function public.v2_pilot_passage_profil(text) to authenticated, service_role;
grant execute on function public.v2_pilot_passage_sieht() to authenticated, service_role;
grant execute on function public.v2_pilot_passage_darf(text) to authenticated, service_role;

-- ① la table ---------------------------------------------------------------------------------------------------------------------
create table if not exists public.v2_pilot_passage_validierung (
  id     uuid primary key default gen_random_uuid(),
  punkt  text not null check (punkt in ('disposition_geprueft', 'ressourcen_bestaetigt', 'fach_validiert', 'direktion_entscheidet')),
  wert   boolean not null,
  profil text not null check (profil in ('einsatzleiter', 'fuhrpark', 'master', 'chefin')),
  von    uuid,
  am     timestamptz not null default now()
);
comment on table public.v2_pilot_passage_validierung is 'V2 Pilot concept 17.4 (20.12.2026) : Freigabe des Übergangs je Rolle (Punkt, ja/nein, Profil, Konto, Zeit). Nur angefügt, nie überschrieben.';
create index if not exists v2_pilot_passage_validierung_punkt_idx on public.v2_pilot_passage_validierung (punkt, am desc);

-- le compte et l'heure viennent du serveur, jamais du navigateur
create or replace function public.v2_pilot_passage_stempel()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  new.von := auth.uid();
  new.am := now();
  return new;
end;
$$;
revoke all on function public.v2_pilot_passage_stempel() from public, anon, authenticated;
drop trigger if exists v2_pilot_passage_stempel on public.v2_pilot_passage_validierung;
create trigger v2_pilot_passage_stempel before insert on public.v2_pilot_passage_validierung
  for each row execute function public.v2_pilot_passage_stempel();

-- ② RLS par rôle ------------------------------------------------------------------------------------------------------------------
alter table public.v2_pilot_passage_validierung enable row level security;
revoke all on table public.v2_pilot_passage_validierung from public, anon, authenticated;
grant select, insert on table public.v2_pilot_passage_validierung to authenticated;
grant all on table public.v2_pilot_passage_validierung to service_role;

drop policy if exists v2_pilot_passage_lesen on public.v2_pilot_passage_validierung;
create policy v2_pilot_passage_lesen on public.v2_pilot_passage_validierung
  for select to authenticated using (public.v2_pilot_passage_sieht());

drop policy if exists v2_pilot_passage_setzen on public.v2_pilot_passage_validierung;
create policy v2_pilot_passage_setzen on public.v2_pilot_passage_validierung
  for insert to authenticated
  with check (von = auth.uid() and profil = public.v2_pilot_passage_profil(punkt) and public.v2_pilot_passage_darf(punkt));

do $kl$
begin
  if to_regclass('public.tabellen_klassen') is null then return; end if;
  insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key, ordnung)
  values ('v2_pilot_passage_validierung', 'betrieb', 'V2 Pilot 17.4 (20.12) : Freigabe des Übergangs je Rolle im Betrieb.', null, 0)
  on conflict (tabelle) do nothing;
end
$kl$;
