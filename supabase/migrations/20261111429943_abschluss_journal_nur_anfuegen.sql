-- v2 (A.mig, 14.11.2026, décision M4 11:15Z) : anon RETIRÉ du grant execute et des 2 policies (seuls changements).
--   anon n'a aucun droit SELECT/INSERT/UPDATE/DELETE sur monatsabschluss_verlauf ni buero_abschluss_verlauf :
--   ses policies n'étaient jamais évaluées, son EXECUTE ne servait à rien et ouvrait une 2e fonction à anon (s-secu37-anon ②).
-- =============================================================================
--  M2 · ZÉRO LOHN SERVEUR · FAUTE b-2 (mineure, 12.11.2026) — les journaux de
--  clôture ne se RÉÉCRIVENT plus (append-only), derrière un interrupteur AUS.
-- =============================================================================
--  CE QUI A ÉTÉ MESURÉ (banc src/__tests__/m2-zero-lohn-srv/b-abschluss-schliessen-
--  oeffnen-pglite.test.js, LOHN_SRV_SOLL=1) :
--    · public.monatsabschluss_verlauf : policy PERMISSIVE « _schreiben » FOR ALL
--      (abschluss.write : Administrator, Geschäftsführung, Lohn) → UPDATE permis ;
--    · public.buero_abschluss_verlauf : policy PERMISSIVE « _update »
--      (lohn.write : Administrator, Geschäftsführung, Lohn) → UPDATE permis ;
--    · DELETE déjà fermé (policies RESTRICTIVE « _kein_loeschen », 20260912350000).
--  GRANTS (constat, inchangés) : authenticated = SELECT, INSERT, UPDATE, DELETE
--  sur les deux tables ; PAS de TRUNCATE (ni anon) ; service_role = ALL.
--
--  CE QUE FAIT CE FICHIER : une policy RESTRICTIVE d'UPDATE par table, pour
--  authenticated et anon, vraie tant que l'interrupteur est AUS :
--      using (not public.abschluss_journal_nur_anfuegen_an())
--  Interrupteur : app_config 'read_from' ->> 'lohn.abschluss_journal_nur_anfuegen'
--  = 'ein' → aucun UPDATE de ligne par l'API (0 ligne, sans erreur : la RLS
--  cache la ligne à l'UPDATE). Absent / autre valeur (AUS, défaut) → la policy
--  vaut true : les droits sont exactement ceux d'aujourd'hui.
--  Ce qui ne change pas : INSERT (le geste du journal), SELECT, DELETE (déjà
--  fermé), service_role et postgres (BYPASSRLS), la reprise
--  reprise_lohn_buero_aus_kv (SECURITY DEFINER propriétaire postgres, INSERT
--  … on conflict do nothing), les actions de clé étrangère (on delete set null
--  d'akteur/akteur_id, on delete cascade de buero_monatsabschluss : les
--  requêtes RI ne passent pas par la RLS). Aucun trigger (c-eventlog).
--  Aucun chemin client n'écrit ces tables (read_from.lohn = 'kv').
--
--  Idempotente (create or replace / drop policy if exists). Aucune donnée touchée.
--  Fiche : docs/schalter/lohn-abschluss-journal-nur-anfuegen.md
--  ROLLBACK : bascule AUS
--    update public.app_config set value = value - 'lohn.abschluss_journal_nur_anfuegen' where key = 'read_from';
--  en dernier recours (retrait de l'objet) :
--    drop policy if exists monatsabschluss_verlauf_nur_anfuegen on public.monatsabschluss_verlauf;
--    drop policy if exists buero_abschluss_verlauf_nur_anfuegen on public.buero_abschluss_verlauf;
--    drop function if exists public.abschluss_journal_nur_anfuegen_an();
-- =============================================================================

create or replace function public.abschluss_journal_nur_anfuegen_an()
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select coalesce((select c.value ->> 'lohn.abschluss_journal_nur_anfuegen' = 'ein'
                     from public.app_config c where c.key = 'read_from'), false);
$$;
revoke all on function public.abschluss_journal_nur_anfuegen_an() from public;
grant execute on function public.abschluss_journal_nur_anfuegen_an() to authenticated, service_role;

drop policy if exists monatsabschluss_verlauf_nur_anfuegen on public.monatsabschluss_verlauf;
create policy monatsabschluss_verlauf_nur_anfuegen on public.monatsabschluss_verlauf
  as restrictive for update to authenticated
  using (not (select public.abschluss_journal_nur_anfuegen_an()));

drop policy if exists buero_abschluss_verlauf_nur_anfuegen on public.buero_abschluss_verlauf;
create policy buero_abschluss_verlauf_nur_anfuegen on public.buero_abschluss_verlauf
  as restrictive for update to authenticated
  using (not (select public.abschluss_journal_nur_anfuegen_an()));
