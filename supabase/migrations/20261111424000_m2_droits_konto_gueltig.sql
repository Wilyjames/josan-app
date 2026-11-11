-- =============================================================================
--  M2.s-droits · S-DROITS-01 (11.11.2026) — « Zugang deaktiviert » ferme AUSSI le serveur.
--  DERRIÈRE UN INTERRUPTEUR, STANDARD AUS : tant que A ne bascule pas, RIEN ne change.
-- =============================================================================
--  CE QUI A ÉTÉ MESURÉ (banc src/__tests__/m2-s-droits/s-droits-01-konto-gueltig-pglite.test.js,
--  matrice docs/PREUVES-1111/MATRICE-RLS-1111.md, colonnes « inaktiv » et « ohne ») :
--    · un compte DÉSACTIVÉ (profiles.aktiv = false ; « zugang_deaktiviert » de admin-accounts
--      ne touche que cette colonne, la session reste valable et se renouvelle) et un compte
--      connecté SANS ligne profiles sont jugés « comme un Mitarbeiter » (app_state_ma_sitzung :
--      aucun rôle porteur de droit) : ils lisent 39 clés du KV (plan:week:*, state:ist,
--      state:conf, state:ln, state:dokumente, state:material…), les tables miroir de ces clés,
--      leurs propres lignes (notifications, todos, dateien…), les photos foto:* du bucket ;
--      le compte sans profil passe en plus la porte d'écriture de 37 clés et dépose des pièces.
--    · l'écran, lui, refuse déjà : profil.aktiv === false → « kein_zugang » (src/lib/profil-laden.js).
--  CE QUE FAIT CE FICHIER (porte « e42_40 » de app_state_c15_schalter, AUS) :
--    ① public.konto_gueltig() : vrai tant que la porte est AUS ; porte EIN : vrai pour le
--       service_role et les sessions SQL, et pour un compte connecté seulement s'il a une ligne
--       profiles avec aktiv <> false.
--    ② une policy RESTRICTIVE « konto_gueltig_sperre » (for all, to authenticated) sur chaque
--       table de public que `authenticated` peut atteindre, et sur storage.objects. Restrictive :
--       elle s'ajoute par ET aux policies existantes, AUCUNE n'est réécrite, aucun droit d'un
--       profil ACTIF ne bouge. `profiles` est EXCLUE : le compte doit pouvoir relire SA ligne
--       (« self read ») pour que l'écran dise « deaktiviert ».
--  Les RPC security definer ne passent pas par la RLS : leur porte est 20261111424100.
--  ROLLBACK : update public.app_state_c15_schalter set scharf = false where tuer = 'e42_40';
--    (retrait complet : select public.konto_gueltig_sperre_setzen(false);)
-- =============================================================================

insert into public.app_state_c15_schalter (tuer, scharf, notiz) values
  ('e42_40', false, 'M2.s-droits S-DROITS-01 (11.11.2026) : compte desactive (profiles.aktiv = false) ou sans ligne profiles = plus rien au serveur (RLS restrictive konto_gueltig_sperre + pre-request 424100). Standard AUS. Avant EIN : compter les comptes concernes (fiche docs/schalter/konto-gueltig.md).')
on conflict (tuer) do nothing;

create or replace function public.konto_gueltig()
returns boolean
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
declare
  v_claims text := coalesce(current_setting('request.jwt.claims', true), '');
  v_uid    uuid;
begin
  if not public.c15_tuer_zu('e42_40') then return true; end if;          -- porte AUS : rien ne change
  if v_claims = '' then return true; end if;                              -- session SQL (migration, cron)
  if coalesce(v_claims::jsonb ->> 'role', '') <> 'authenticated' then return true; end if;  -- service_role
  v_uid := auth.uid();
  if v_uid is null then return false; end if;
  return exists (select 1 from public.profiles p where p.id = v_uid and p.aktiv is not false);
end;
$$;
revoke all on function public.konto_gueltig() from public, anon;
grant execute on function public.konto_gueltig() to authenticated, service_role;
comment on function public.konto_gueltig() is
  'S-DROITS-01 : faux seulement quand la porte e42_40 est EIN et que le compte connecte est desactive (profiles.aktiv = false) ou sans ligne profiles.';

-- Pose (p_an = true) ou retire (false) la policy restrictive sur toutes les tables atteignables.
-- Idempotente ; se rejoue après un lot qui crée des tables (le banc nomme celles qui manquent).
create or replace function public.konto_gueltig_sperre_setzen(p_an boolean default true)
returns integer
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  r record;
  n integer := 0;
begin
  for r in
    select c.oid, n.nspname as s, c.relname as t
      from pg_class c join pg_namespace n on n.oid = c.relnamespace
     where c.relkind in ('r', 'p') and c.relrowsecurity
       and ((n.nspname = 'public' and c.relname <> 'profiles'
             and (has_table_privilege('authenticated', c.oid, 'select, insert, update, delete')
                  or has_any_column_privilege('authenticated', c.oid, 'select, insert, update')))
            or (n.nspname = 'storage' and c.relname = 'objects'))
  loop
    execute format('drop policy if exists konto_gueltig_sperre on %I.%I', r.s, r.t);
    if p_an then
      execute format('create policy konto_gueltig_sperre on %I.%I as restrictive for all to authenticated '
                     'using ((select public.konto_gueltig())) with check ((select public.konto_gueltig()))', r.s, r.t);
    end if;
    n := n + 1;
  end loop;
  return n;
end;
$$;
revoke all on function public.konto_gueltig_sperre_setzen(boolean) from public, anon, authenticated;
grant execute on function public.konto_gueltig_sperre_setzen(boolean) to service_role;
comment on function public.konto_gueltig_sperre_setzen(boolean) is
  'S-DROITS-01 : pose ou retire la policy restrictive konto_gueltig_sperre (tables de public atteignables par authenticated, hors profiles ; storage.objects). Rend le nombre de tables traitees.';

select public.konto_gueltig_sperre_setzen(true);
