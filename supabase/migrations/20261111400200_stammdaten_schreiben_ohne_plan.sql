-- =============================================================================
-- U-ROLES 11.11.2026 (P029 / P030) — DER BEREICH « plan » ALLEIN ÖFFNET DIE
-- FELDGRUPPEN « stamm » UND « mitarbeiter » VON app:stammdaten NICHT MEHR —
-- hinter dem Schalter read_from["stammdaten.schreiben_ohne_plan"], Standard AUS.
-- =============================================================================
-- Wortlaut : roles.js l.279 (Wilfrid) « le einsatzleiter doit pouvoir voir les
-- stammdaten » — LECTURE. Der Client (roles.js stammGruppeDarf, l.966) liest
-- denselben Schalter ; diese Migration ist seine Server-Seite. Mit den
-- Standardrechten verliert unter EIN genau EIN Profil Schrift : die
-- Einsatzleitung (stamm, mitarbeiter). Bank : src/__tests__/u-roles-1111/
-- stamm-ohne-plan-server-pglite.test.js (16 Rollen × alle Schlüssel : AUS = wie
-- vorher ; EIN = Server und Client urteilen für stamm/mitarbeiter gleich).
--
-- WAS :
--  ① app_state_stammdaten_ohne_plan_an() : true nur bei read_from-Wert « ein ».
--  ② app_state_feld_halt(p_gk) : der Körper von 20261029181000 WORT FÜR WORT ;
--    einzige Änderung : für app:stammdaten / stamm|mitarbeiter wird unter ①
--    der Bereich « plan » aus g.bereiche herausgenommen (array_remove) — die
--    Bereiche verwaltung / stammdaten_import und die rechte der Gruppe zählen
--    weiter. Schalter AUS : dieselben Gruppen wie vorher, in jeder Stellung.
--
-- NICHT GEÄNDERT : app_state_feldgruppe (keine Zeile : die Tabelle behält
--  « plan » in bereiche, der Richter überspringt es unter EIN), baustellen_adresse
--  (eigene Zeile, eigenes Recht), jede Policy, jede Tabelle. Kein DROP, kein DELETE.
-- RECHTE : app_state_feld_halt wie in 20261028020000 / 20261029181000 (keine
--  Grant-Zeile dort, keine hier).
-- SCHALTER : NICHT einschalten, bevor diese Migration (Staging, dann Prod) liegt —
--  sonst schließt EIN nur den Bildschirm. Runbook : docs/schalter/stammdaten-schreiben-ohne-plan.md
-- REJOUABLE : create or replace ; revoke idempotent.
-- ROLLBACK : sofort : update public.app_config set value = value - 'stammdaten.schreiben_ohne_plan' where key = 'read_from';
--   ganz : app_state_feld_halt aus 20261029181000 neu einspielen (create or replace), dann
--   drop function if exists public.app_state_stammdaten_ohne_plan_an();
-- =============================================================================

-- ① ---------------------------------------------------------------------------
create or replace function public.app_state_stammdaten_ohne_plan_an()
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select coalesce((select c.value ->> 'stammdaten.schreiben_ohne_plan' from public.app_config c where c.key = 'read_from'), '') = 'ein'
$$;
revoke all on function public.app_state_stammdaten_ohne_plan_an() from public, anon;
grant execute on function public.app_state_stammdaten_ohne_plan_an() to authenticated, service_role;

-- ② ---------------------------------------------------------------------------
do $$
begin
  if to_regclass('public.app_state_feldgruppe') is null then return; end if;

  execute $f$
create or replace function public.app_state_feld_halt(p_gk text)
returns text[]
language plpgsql
stable
security definer
set search_path to 'public', 'pg_temp'
as $function$
declare
  v_drole text := public.app_state_drole();
  v_ohne_plan boolean := p_gk = 'app:stammdaten' and public.app_state_stammdaten_ohne_plan_an();
begin
  if v_drole is not null and not exists (select 1 from public.app_state_dispo_profil p where p.drole = v_drole) then
    v_drole := null;
  end if;
  return array(
    select g.gruppe from public.app_state_feldgruppe g
     where g.grundschluessel = p_gk
       and (exists (select 1 from unnest(case when v_ohne_plan and g.gruppe in ('stamm', 'mitarbeiter')
                                              then array_remove(g.bereiche, 'plan') else g.bereiche end) b(b)
                     where (v_drole is not null and v_drole = any (public.app_state_bereich_droles(b.b)))
                        or public.authorize('schreiben.' || b.b))
            or exists (select 1 from unnest(g.rechte) r(r)
                        where not exists (select 1 from unnest(string_to_array(r.r, '&')) t(t)
                                           where not public.authorize(btrim(t.t)))))
     order by g.gruppe);
end $function$;
$f$;
end $$;
