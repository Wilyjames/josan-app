-- =============================================================================
-- 20261213210000 · Q7 SÉCURITÉ EXÉCUTÉE — un trou trouvé par les bancs PGlite (Z1, 13.12.2026).
-- Bancs : src/__tests__/q7-securite-1213/ (UTC puis Europe/Berlin). Rapport : docs/z1-rapports/q7-securite-1213.md.
-- Inverse : supabase/rollback/20261213210000_q7_sicherheit_inverse.sql (n'efface aucune donnée).
-- Aucune clé allumée ou lue en plus, aucune ligne de paie touchée, aucun calcul de paie changé.
--
-- ① LA PORTE e42_40 COUVRE AUSSI LES TABLES NÉES APRÈS SA BASCULE.
--    konto_gueltig_sperre_setzen(true) (20261111424000) pose la policy RESTRICTIVE konto_gueltig_sperre sur les tables
--    atteignables À L'INSTANT de l'appel. Une table créée ensuite ne l'a pas (docs/schalter/konto-gueltig.md, « À savoir »).
--    Mesuré sur le manifeste de production du 25.11 (supabase/baseline/manifest-produktion.json : porte e42_40 scharf,
--    265 policies) contre la base du dépôt : 15 tables atteignables par authenticated n'ont pas la policy
--    (kraftstoff_beleg_ablehnung, kraftstoff_beleg_stellvertretend, rechte_je_konto, vertrag_kontingent_freigaben,
--    psa_ausgaben, client_fehler_zaehler, kraftstoff_lexoffice_belege, ln_mail_* …). Un compte désactivé ou sans
--    profil y reste joignable hors PostgREST (Realtime) : seule la pré-requête REST le refuse.
--    Correctif : konto_gueltig_sperre_nachziehen() pose la policy sur chaque table atteignable qui ne l'a pas, SEULEMENT
--    si la porte est scharf (porte AUS : rien, comme 20261111424010), et note chaque table couverte dans
--    q7_sperre_nachzug (l'inverse ne retire que celles-là). Appelée une fois ici ; à rappeler (service_role) après une
--    migration qui crée une table.
--
-- ② (retiré) : le trou « Krankmeldung émise par n'importe quel profil du bureau » est fermé par 20261213110500_zwilling_ausfall
--    (krankmeldung, arbeitsunfall, ausfall refusés à tous par zwilling_ereignis_melden ; titre fixe ; zwilling_ausfall_melden
--    réservée à qui tient le plan). Cette migration ne redéfinit plus zwilling_ereignis_melden : le banc q7-korrekturen ②
--    vérifie le corps de 110500 pour les 15 profils.
-- =============================================================================

-- ① ---------------------------------------------------------------------------------------------------------------
create table if not exists public.q7_sperre_nachzug (
  tabelle text primary key,
  am timestamptz not null default now()
);
alter table public.q7_sperre_nachzug enable row level security;
revoke all on table public.q7_sperre_nachzug from public, anon, authenticated;
grant select, insert on table public.q7_sperre_nachzug to service_role;
insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key, ordnung) values
  ('q7_sperre_nachzug', 'system', 'Q7 (13.12.2026) : Spur der Tabellen, auf die konto_gueltig_sperre_nachziehen() die Sperre gelegt hat. Klasse system : nicht gesichert, nicht wiederhergestellt — die Spur überlebt eine Wiederherstellung.', null, 1)
on conflict (tabelle) do update set klasse = excluded.klasse, begruendung = excluded.begruendung,
  quelle_key = excluded.quelle_key, ordnung = excluded.ordnung, geaendert_am = now();
comment on table public.q7_sperre_nachzug is
  'Q7 (20261213210000) : les tables de public sur lesquelles konto_gueltig_sperre_nachziehen() a posé la policy konto_gueltig_sperre. Lue par l inverse ; aucune policy : service_role seulement.';

create or replace function public.konto_gueltig_sperre_nachziehen()
returns integer
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  r record;
  n integer := 0;
begin
  if not public.c15_tuer_zu('e42_40') then return 0; end if;   -- porte AUS : la policy n'existe pas (20261111424010)
  for r in
    select c.oid, n.nspname as s, c.relname as t
      from pg_class c join pg_namespace n on n.oid = c.relnamespace
     where c.relkind in ('r', 'p') and c.relrowsecurity
       and ((n.nspname = 'public' and c.relname <> 'profiles'
             and (has_table_privilege('authenticated', c.oid, 'select, insert, update, delete')
                  or has_any_column_privilege('authenticated', c.oid, 'select, insert, update')))
            or (n.nspname = 'storage' and c.relname = 'objects'))
       and not exists (select 1 from pg_policy p where p.polrelid = c.oid and p.polname = 'konto_gueltig_sperre')
  loop
    execute format('create policy konto_gueltig_sperre on %I.%I as restrictive for all to authenticated '
                   'using ((select public.konto_gueltig())) with check ((select public.konto_gueltig()))', r.s, r.t);
    insert into public.q7_sperre_nachzug (tabelle) values (r.s || '.' || r.t) on conflict (tabelle) do nothing;
    n := n + 1;
  end loop;
  return n;
end;
$$;
revoke all on function public.konto_gueltig_sperre_nachziehen() from public, anon, authenticated;
grant execute on function public.konto_gueltig_sperre_nachziehen() to service_role;
comment on function public.konto_gueltig_sperre_nachziehen() is
  'Q7 (20261213210000) : porte e42_40 scharf → pose konto_gueltig_sperre sur chaque table atteignable qui ne l a pas encore (tables nées après la bascule) et la note dans q7_sperre_nachzug. Porte AUS : 0, rien. Rend le nombre de tables couvertes.';

select public.konto_gueltig_sperre_nachziehen();
