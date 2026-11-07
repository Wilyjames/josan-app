-- =============================================================================
-- AUDIT-DROITS A3 (mineur, droits) — UN COMPTE SUPPRIMÉ NE GARDE PLUS SES
-- DROITS PAR LE CLAIM DU JETON.
-- =============================================================================
-- BEFUND : aktuelle_rollen() lit rollen_von(auth.uid()). Quand la ligne
--  profiles n'existe plus (admin-accounts `delete`), rollen_von rend NULL et
--  aktuelle_rollen retombait sur le claim JWT `user_role` (jwt_rolle()). Le
--  jeton déjà émis restait valable jusqu'à son `exp` : la GF supprimée gardait
--  sonder.vollzugriff. Le compte DÉSACTIVÉ, lui, était déjà coupé ('{}').
--
-- WAS :
--  ① public.konto_geloescht (uid, am) : la trace d'un compte SUPPRIMÉ. Un
--     trigger AFTER DELETE sur profiles l'écrit (ENABLE ALWAYS : aussi en
--     mode réplica ; la suppression Auth → profiles ON DELETE CASCADE le
--     déclenche aussi). Seulement l'uuid et l'heure, aucune donnée de la
--     personne. Table « system », fermée (RLS, aucun droit client).
--  ② aktuelle_rollen() : quand rollen_von rend NULL ET que l'uid de la
--     session est dans konto_geloescht → '{}' (fail-closed, comme le compte
--     désactivé). Sinon le repli sur le claim reste tel quel.
--  Pourquoi pas « auth.uid() posé sans profil → '{}' » tout court : des
--  bancs de la maison jouent une session sub + user_role sans ligne
--  profiles (13 fichiers, 48 tests) ; le comportement de ces sessions-là
--  ne change pas. Seul le compte dont la suppression est tracée perd le repli.
--
-- COMMENT (②) : greffe sur le corps EN PLACE (pg_get_functiondef + replace),
--  comme droits-fuites : le corps de prod (20261103120000, mémo josan.rollen)
--  et celui de 20261028030000 portent la même expression de repli ; seule
--  elle est remplacée, le reste (mémo, signature, search_path) reste mot pour
--  mot. Si l'expression n'est pas trouvée, NOTICE et rien ne change (même
--  règle que 20261103120000). create or replace garde l'ACL.
--  Objets droits-fuites : aucun (aktuelle_rollen n'est pas redéfinie par
--  20261106120000–120510).
--
-- ROLLBACK : la même greffe à l'envers (remettre l'expression d'avant à la
--  place du « case when exists (… konto_geloescht …) … end »), ou rejouer ②
--  de 20261103120000_perf_rls_app_state.sql ; puis
--  drop trigger if exists trg_97_konto_geloescht on public.profiles;
--  drop function if exists public.konto_geloescht_trg();
--  delete from public.tabellen_klassen where tabelle = 'konto_geloescht';
--  drop table if exists public.konto_geloescht;
-- Bank : src/__tests__/audit-droits/a3-geloeschtes-konto-behaelt-rechte-pglite.test.js
-- =============================================================================
create table if not exists public.konto_geloescht (
  uid uuid primary key,
  am  timestamptz not null default now()
);
alter table public.konto_geloescht enable row level security;
do $$ begin
  revoke all on public.konto_geloescht from public, anon, authenticated;
exception when others then null; end $$;
comment on table public.konto_geloescht is
  'A3 (07.11.2026) : uuid des comptes dont la ligne profiles a été supprimée. Lue par aktuelle_rollen() (security definer) : un jeton encore valable d''un compte supprimé ne retombe plus sur son claim user_role.';
insert into public.tabellen_klassen (tabelle, klasse, begruendung)
values ('konto_geloescht', 'system',
  'A3 (07.11.2026) : trace technique des comptes supprimés (uuid, heure), pour fermer le repli JWT. Un état système : une remise à zéro ne le vide pas.')
on conflict (tabelle) do update
  set klasse = excluded.klasse, begruendung = excluded.begruendung, geaendert_am = now();

create or replace function public.konto_geloescht_trg()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  insert into public.konto_geloescht (uid) values (old.id) on conflict (uid) do nothing;
  return null;
end $$;
revoke all on function public.konto_geloescht_trg() from public, anon, authenticated;
drop trigger if exists trg_97_konto_geloescht on public.profiles;
create trigger trg_97_konto_geloescht
  after delete on public.profiles
  for each row execute function public.konto_geloescht_trg();
alter table public.profiles enable always trigger trg_97_konto_geloescht;

do $a3$
declare
  v_alt constant text := 'coalesce(array_remove(array[public.jwt_rolle()], null), ''{}'')';
  v_neu constant text := 'case when exists (select 1 from public.konto_geloescht g where g.uid = auth.uid()) then ''{}''::text[] else coalesce(array_remove(array[public.jwt_rolle()], null), ''{}'') end';
  v_def text;
begin
  if to_regprocedure('public.aktuelle_rollen()') is null then
    raise notice 'A3 : aktuelle_rollen() absente, rien à faire';
    return;
  end if;
  v_def := pg_get_functiondef(to_regprocedure('public.aktuelle_rollen()'));
  if position(v_neu in v_def) > 0 then
    raise notice 'A3 : déjà posé';
    return;
  end if;
  if position(v_alt in v_def) = 0 then
    raise notice 'A3 : repli jwt_rolle introuvable, aktuelle_rollen inchangée';
    return;
  end if;
  execute replace(v_def, v_alt, v_neu);
end
$a3$;
