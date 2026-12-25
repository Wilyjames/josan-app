-- =============================================================================
-- 20261224019900_planung_lohn_nebenan_1225 · COORD (25.12.2026) · après 20261224019800, même clé planung:nur_einsatzleitung_1225
-- MESURÉ EN PRODUCTION après 019800 : des Abläufe d'à côté changeaient encore seuls le planning ou le salaire (décider un congé, accorder une avance, établir des heures,
--   le renouvellement qui pose un remplaçant, l'option du Leitstand), et les lignes « ketten » du catalogue restaient à 4.
-- ICI : ils entrent dans « seulement proposition » (limite 3). Celui qui dit Ja reste le même (congé : Verwaltung ; heures et avance : leur métier) : zwilling_ja_darf_fuer n'est pas touché.
--   Exclus : ce que l'ouvrier fait lui-même (ma…, chat) et les simples messages.
-- INVERSE : supabase/rollback/20261224019900_planung_lohn_nebenan_1225_inverse.sql · BANC : src/__tests__/planung-nur-einsatzleitung-1225/pglite.test.js
-- =============================================================================
create or replace function public.zwilling_nebenan_ablauf(p_ablauf text)
returns boolean language sql immutable security definer set search_path = '' as $f$
  select coalesce(p_ablauf = any (array[
    'D1.abwesenheit.entscheiden', 'D1.abwesenheit.krankAusDurchfuehrung', 'D1.abwesenheit.urlaubAenderungEntscheiden', 'D1.app.antragEntscheidung', 'D1.app.arbzgAusnahme', 'D1.app.istZeitEntscheiden',
    'D1.app.josanHandeln', 'D1.app.wocheAbrechnen', 'D1.app.zwilling', 'D1.durchfuehrung.feststellen', 'D2.projektierung.tafelAufgaben', 'D4.antraege.vorschussStellen', 'D4.rueckgaengig.schichtAvis',
    'D4.verwaltung.uebertragVerfall', 'D4.verwaltung.urlaubAntragWirkung', 'D4.zeitbefund.abwesenheitZeitraum', 'D4.zeitbefund.durchfuehrungBefund', 'D4.zeitbefund.istErfassung', 'D4.zeitbefund.korrektur',
    'D4.zeitbefund.nachtrag', 'D4.zeitbefund.namenUmhaengen', 'D4.zeitbefund.praesenzQualifizieren', 'D4.zeitMeldung.folge', 'D5.antraege.tauschPruefen', 'D5.durchfuehrung.gesammeltFeststellen',
    'D5.ketten.baustellenende', 'D5.ketten.erneuerungFuehrerschein', 'D5.ketten.erneuerungNachweis', 'D5.ketten.erneuerungTuev', 'D5.ketten.neuerAuftrag', 'D5.leitstand.ausnahmeOption',
    'D5.leitstand.engpassRegelschleife', 'D5.regler.szenarioUebernehmen', 'D5.zustand.baustellenende', 'D5.zustand.neuerAuftrag', 'D5.zwillingRegler.ausfallVertretungRegeln',
    'D5.zwillingRegler.fgSzenarioUebernehmen']), false);
$f$;
create or replace function public.zwilling_nebenan_katalog(p_id text)
returns boolean language sql stable security definer set search_path = '' as $f$
  select exists (select 1 from public.zwilling_katalog k where k.id = p_id and k.art <> 'meldung'
    and k.modul !~ '^(ma($|[-A-Z])|chat$|notifications$)' and k.modul <> 'legacy/App.jsx (MA · Mitarbeiter-App)'
    and (k.modul in ('ketten', 'lib/ketten', 'antraege', 'durchfuehrung', 'zeitbefund', 'zeitMeldung', 'legacy/App.jsx (Antraege)', 'lib/zwilling (Katalog)')
         or k.eintrag ~* 'lohn|gehalt|vorschuss|ist-zeit|einsatzplanung|wochenplan|im plan |schicht|ersatz|urlaub|besetz'));
$f$;
create or replace function public.zwilling_nur_vorschlag(p_ablauf text, p_katalog_id text, p_domaene text)
returns boolean language sql stable security definer set search_path = '' as $f$
  select public.zwilling_planung_ablauf(p_ablauf) or public.zwilling_nebenan_ablauf(p_ablauf) or public.zwilling_lohn_ablauf(p_ablauf)
      or public.zwilling_planung_katalog(p_katalog_id) or public.zwilling_nebenan_katalog(p_katalog_id) or public.zwilling_lohn_katalog(p_katalog_id)
      or coalesce(p_domaene = 'lohn', false) or (p_ablauf is null and p_katalog_id is null and coalesce(p_domaene in ('plan', 'res'), false));
$f$;
revoke all on function public.zwilling_nebenan_ablauf(text) from public, anon, authenticated;
revoke all on function public.zwilling_nebenan_katalog(text) from public, anon, authenticated;

-- ---------- les niveaux : 4 et 5 → 3, l'avant est gardé ----------
with weg as (
  select a.katalog_id, a.stufe from public.zwilling_autonomie a where a.stufe > 3 and public.zwilling_nur_vorschlag(null, a.katalog_id, null)
), neu as (
  update public.zwilling_autonomie a set stufe = 3, geaendert_am = now() from weg w where w.katalog_id = a.katalog_id returning a.katalog_id
)
insert into public.zwilling_regler_verlauf (art, ziel, vorher, nachher, grund)
select 'autonomie', w.katalog_id, jsonb_build_object('stufe', w.stufe), jsonb_build_object('stufe', 3), 'Planung und Lohn nur als Vorschlag (25.12.2026, 2)' from weg w join neu n using (katalog_id);
with weg as (
  select s.ablauf_id, s.stufe from public.zwilling_ablauf_stufe s where s.stufe > 3 and public.zwilling_nur_vorschlag(s.ablauf_id, null, null)
), neu as (
  update public.zwilling_ablauf_stufe s set stufe = 3 from weg w where w.ablauf_id = s.ablauf_id returning s.ablauf_id
)
insert into public.zwilling_regler_verlauf (art, ziel, vorher, nachher, grund)
select 'autonomie', w.ablauf_id, jsonb_build_object('stufe', w.stufe, 'ablauf', true), jsonb_build_object('stufe', 3), 'Planung und Lohn nur als Vorschlag (25.12.2026, 2)' from weg w join neu n using (ablauf_id);
