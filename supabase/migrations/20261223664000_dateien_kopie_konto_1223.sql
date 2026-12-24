-- =============================================================================
-- 20261223664000 · SRV2-SCHNELL (24.12.2026, demande de COORD4) — UN COMPTE QUI NE SAIT QUE LIRE LES FICHIERS, POUR LA COPIE DE NUIT
-- ÉCRITE SEULEMENT : COORD2 la pose.
-- =============================================================================
-- POURQUOI : la copie de nuit (workers/dateien-kopie) tourne chez Cloudflare. Avec SUPABASE_SERVICE_ROLE_KEY, une clé volée ouvrirait toute la base.
-- CE QUE CE FICHIER POSE :
--   · dateien_kopie_konten : la liste des comptes de copie. VIDE : tant que personne n'y est inscrit, rien ne change pour personne.
--   · dateien_kopie_darf() : ce compte est-il inscrit, et SANS profil dans l'app ? Un compte avec un profil n'obtient jamais ce droit.
--   · dateien_kopie_stand() : pour ce compte seul, la liste (clé, empreinte) qui permet de vérifier la copie. Aucun contenu.
--   · storage.objects : ce compte lit le casier kv-dateien ; et, en fermeture (restrictive), il ne lit aucun autre casier et n'écrit nulle part ;
--   · app_state : ce compte n'ajoute aucune ligne (aujourd'hui, tout compte connecté peut y ajouter une clé file: neuve). Les autres comptes : inchangé.
-- DROITS D'AUJOURD'HUI : inchangés pour chaque compte existant. DONNÉES : aucune touchée.
-- ALLUMER : créer un compte sans profil (Authentication), puis inscrire son numéro : docs/sicherung/DATEIEN-KOPIE.md, point 3. ÉTEINDRE : retirer la ligne.
-- INVERSE : supabase/rollback/20261223664000_dateien_kopie_konto_1223_inverse.sql. REJOUABLE.
-- BANC : src/__tests__/srv2-schnell2-1223/dateien-kopie-konto.test.js
-- =============================================================================
create table if not exists public.dateien_kopie_konten (
  konto uuid primary key references auth.users (id) on delete cascade,
  am    timestamptz not null default now()
);
comment on table public.dateien_kopie_konten is '664000 : les comptes de la copie de nuit (lecture du casier kv-dateien seulement). Vide = personne.';
alter table public.dateien_kopie_konten enable row level security;   -- aucune politique : inscrit par celui qui pose, en SQL
revoke all on table public.dateien_kopie_konten from public, anon, authenticated;
insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key, ordnung) values
  ('dateien_kopie_konten', 'system', 'Réglage technique de la copie de nuit des fichiers (SRV2-SCHNELL, 24.12.2026) : un numéro de compte, rien d''autre.', null, 0)
on conflict (tabelle) do nothing;

create or replace function public.dateien_kopie_darf()
returns boolean language sql stable security definer set search_path to '' as $$
  select exists (select 1 from public.dateien_kopie_konten k where k.konto = auth.uid())
     and not exists (select 1 from public.profiles p where p.id = auth.uid());
$$;
revoke all on function public.dateien_kopie_darf() from public, anon;
grant execute on function public.dateien_kopie_darf() to authenticated, service_role;

create or replace function public.dateien_kopie_stand(p_nach text default null, p_zahl integer default 500)
returns table (key text, sha256 text) language plpgsql stable security definer set search_path to '' as $$
#variable_conflict use_column
begin
  if not public.dateien_kopie_darf() then raise exception 'dateien_kopie_stand : nur für das Konto der Dateikopie' using errcode = '42501'; end if;
  return query select s.key, s.sha256 from public.kv_dateien_stand s where p_nach is null or s.key > p_nach order by s.key limit least(greatest(coalesce(p_zahl, 500), 1), 500);
end
$$;
revoke all on function public.dateien_kopie_stand(text, integer) from public, anon;
grant execute on function public.dateien_kopie_stand(text, integer) to authenticated, service_role;

do $$
begin
  if to_regclass('storage.objects') is null then raise notice '664000 : pas de schéma storage ici, règles non posées'; return; end if;
  execute 'drop policy if exists dateien_kopie_lesen on storage.objects';
  execute $p$create policy dateien_kopie_lesen on storage.objects for select to authenticated using (bucket_id = 'kv-dateien' and (select public.dateien_kopie_darf()))$p$;
  -- en fermeture : pour ce compte, rien d'autre. Pour tout autre compte la condition est vraie, donc sans effet.
  execute 'drop policy if exists dateien_kopie_nur_lesen on storage.objects';
  execute $p$create policy dateien_kopie_nur_lesen on storage.objects as restrictive for select to authenticated using (bucket_id = 'kv-dateien' or not (select public.dateien_kopie_darf()))$p$;
  execute 'drop policy if exists dateien_kopie_nicht_einfuegen on storage.objects';
  execute $p$create policy dateien_kopie_nicht_einfuegen on storage.objects as restrictive for insert to authenticated with check (not (select public.dateien_kopie_darf()))$p$;
  execute 'drop policy if exists dateien_kopie_nicht_aendern on storage.objects';
  execute $p$create policy dateien_kopie_nicht_aendern on storage.objects as restrictive for update to authenticated using (not (select public.dateien_kopie_darf())) with check (not (select public.dateien_kopie_darf()))$p$;
  execute 'drop policy if exists dateien_kopie_nicht_loeschen on storage.objects';
  execute $p$create policy dateien_kopie_nicht_loeschen on storage.objects as restrictive for delete to authenticated using (not (select public.dateien_kopie_darf()))$p$;
end $$;

drop policy if exists dateien_kopie_nicht_einfuegen on public.app_state;
create policy dateien_kopie_nicht_einfuegen on public.app_state as restrictive for insert to authenticated with check (not (select public.dateien_kopie_darf()));
