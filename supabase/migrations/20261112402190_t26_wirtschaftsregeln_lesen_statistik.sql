-- =============================================================================
-- T26 (12.11.2026) — SEUILS DE RENTABILITÉ INVISIBLES AUX SALARIÉS.
-- statistik_wirtschaftsregeln NE SE LIT PLUS QUE PAR UN PROFIL QUI A LA
-- STATISTIQUE — derrière read_from["statistik:regeln_lesen"], Standard AUS.
-- =============================================================================
-- PREUVE : 20260912220000:1308 — statistik_wirtschaftsregeln_select
--  « for select to authenticated using (true) » : tout compte lit les seuils
--  Grün/Orange, la qualité minimale et la règle Verwaltungskosten. La restrictive
--  c15_e22_14_nur_dispo (20261031160700) ne ferme qu'au MA et aux comptes sans
--  profil Dispo, et seulement si e22_14 est scharf ; un profil Dispo SANS la
--  statistique (einsatzleiter, fuhrpark, unterkunft, verwaltung …) lit toujours.
--
-- COMMENT LA STATISTIQUE EST JUGÉE AILLEURS (même migration, J.2) : les cinq
--  tables statistik_* se lisent par authorize('statistik.select') ; la table des
--  seuils s'écrit par authorize('statistik.regeln.write'). On reprend les deux.
--
-- WAS :
--  ① statistik_regeln_lesen_an() : true seulement si read_from vaut « ein ».
--  ② UNE policy NOUVELLE, RESTRICTIVE, FOR SELECT TO authenticated, sur
--    statistik_wirtschaftsregeln : passe si l'interrupteur est éteint, OU si la
--    session a statistik.select, OU statistik.regeln.write (celui qui règle les
--    seuils les relit toujours). Une restrictive ne peut que retirer.
--
-- INTERRUPTEUR AUS (absent, « aus », toute autre valeur) : ① est false, la
--  policy laisse tout passer — les mêmes lignes qu'aujourd'hui, mot pour mot.
-- INTERRUPTEUR EIN : MA, compte sans profil, profils Dispo sans statistique :
--  0 ligne (pas d'erreur). Lisent toujours (rollenrechte-produktion.json) :
--  administrator, geschaeftsfuehrung, lohn, projektmanager, qualitaetsmanagement,
--  statistiker, teamleiter. service_role et sans connexion : RLS contournée,
--  inchangé.
--
-- LECTEURS : aucun dans src/ ni supabase/functions (l'écran et les calculs
--  lisent state:statistik_wirtschaftregeln via le KV / statistik_kv_eintraege,
--  src/modules/statistik/entscheidungen.js:372, kvLeseQuellen.js:177) ; aucune
--  fonction SQL ne lit la table. Rien ne change pour eux.
--
-- NICHT GEÄNDERT : aucune policy existante, aucun droit, aucune ligne, pas de
--  DROP de table, pas de DELETE.
-- REJOUABLE : create or replace ; drop policy if exists (nom propre).
-- SCHALTER : NE PAS allumer avant que cette migration soit posée (staging, puis prod).
-- ROLLBACK : immédiat :
--   update public.app_config set value = value - 'statistik:regeln_lesen' where key = 'read_from';
--  complet :
--   drop policy if exists t26_regeln_nur_statistik on public.statistik_wirtschaftsregeln;
--   drop function if exists public.statistik_regeln_lesen_an();
-- Banc : src/__tests__/t26-1112/wirtschaftsregeln-lesen-statistik-pglite.test.js
-- Runbook : docs/schalter/statistik-regeln-lesen.md
-- =============================================================================

-- ① ---------------------------------------------------------------------------
create or replace function public.statistik_regeln_lesen_an()
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select coalesce((select c.value ->> 'statistik:regeln_lesen' from public.app_config c where c.key = 'read_from'), '') = 'ein'
$$;
revoke all on function public.statistik_regeln_lesen_an() from public, anon;
grant execute on function public.statistik_regeln_lesen_an() to authenticated, service_role;

-- ② ---------------------------------------------------------------------------
do $do$
begin
  if to_regclass('public.statistik_wirtschaftsregeln') is null then
    raise notice 'T26 : Tabelle statistik_wirtschaftsregeln fehlt in dieser Welt';
    return;
  end if;
  drop policy if exists t26_regeln_nur_statistik on public.statistik_wirtschaftsregeln;
  create policy t26_regeln_nur_statistik on public.statistik_wirtschaftsregeln
    as restrictive for select to authenticated
    using (
      not (select public.statistik_regeln_lesen_an())
      or (select public.authorize('statistik.select'))
      or (select public.authorize('statistik.regeln.write'))
    );
end
$do$;
