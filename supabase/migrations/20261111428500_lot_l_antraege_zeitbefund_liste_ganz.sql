-- =============================================================================
-- LOT L · ZÉRO EIN (11.11.2026) — 20261111428500 : sous l'interrupteur
-- read_from.antraege_daten_nur_ansicht = 'ein', la Zeiterfassung du
-- LN-Management (ln_manager) garde la liste ENTIÈRE de state:antraege.
--
-- CONSTAT (banc src/__tests__/zero-preuve-ein-1111, ⑥, code client réel) :
-- LN-Management → Zeiterfassung « Abwesenheit über einen Zeitraum »
-- (src/modules/zeitbefund/repository.js:550-589 abwesenheitEintragen : sGet de
-- la liste → +1 entrée → sSet de la liste). AUS : 200. EIN (111970) : le profil
-- ne lit plus que la liste courte (id, name, maId, typ, art, von, bis, status) ;
-- la nouvelle entrée porte quelle, herkunft, akteur, ts, erstellt,
-- clientRequestId, grund — hors liste blanche — et la porte refuse : 42501
-- « diese Änderung an state:antraege gehört nicht zum eigenen Schreibbereich ».
-- Une erreur NEUVE en production le jour où l'interrupteur passe EIN.
-- (La clé d'idempotence clientRequestId serait aussi invisible au relecteur.)
--
-- CORRECTION : app_state_spec_recht (corps de 111970 MOT POUR MOT) compte
-- AUSSI « schreiben.zeitbefund » à côté de « schreiben.antraege » pour
-- « antraege.daten_lesen ». « schreiben.zeitbefund » = le droit qui ouvre le
-- Schreibbereich « zeitbefund » de state:antraege (app_state_feld_halt →
-- authorize('schreiben.' || bereich), feldgruppe 20261028020100:38).
-- Production (supabase/baseline/rollenrechte-produktion.json) : administrator,
-- geschaeftsfuehrung, teamleiter, einsatzleiter, lohn — déjà dans
-- schreiben.antraege — et ln_manager, le seul qui change : il lit en EIN ce
-- qu'il lit en AUS. Les huit autres profils sans vue Anträge gardent la liste
-- courte.
--
-- CE QUI NE CHANGE PAS : interrupteur AUS (absent) → la 2e branche du « or »
-- est vraie, le résultat est app_state_lese_recht(p_recht), mot pour mot comme
-- 111970 et comme avant 111970. Tout autre droit que antraege.daten_lesen :
-- inchangé. Attributs (language sql, stable, search_path), revoke : identiques.
-- role_permissions non touché. Aucune donnée touchée. Idempotente.
--
-- ROLLBACK : rejouer le bloc app_state_spec_recht de
-- 20261111111970_lot_l_antraege_daten_nur_mit_ansicht.sql tel quel.
-- BANCS : src/__tests__/zero-preuve-ein-1111/antraege-liste-kurz-ein-pglite.test.js
-- (⑥ lnb : AUS et EIN passent ; ⑦ les huit autres : toujours la liste courte),
-- src/__tests__/lot-l-sicherheit/l15-antraege-daten-nur-mit-ansicht-pglite.test.js.
-- =============================================================================
create or replace function public.app_state_spec_recht(p_recht text)
returns boolean
language sql
stable
set search_path = public, pg_temp
as $fn$
  select public.app_state_lese_recht(p_recht)
     and (p_recht is distinct from 'antraege.daten_lesen'
          or coalesce((select c.value ->> 'antraege_daten_nur_ansicht' from public.app_config c
                        where c.key = 'read_from'), '') <> 'ein'
          or public.app_state_lese_recht('schreiben.antraege')
          or public.app_state_lese_recht('schreiben.zeitbefund'));   -- 428500 (11.11.2026) : la Zeiterfassung écrit dans state:antraege
$fn$;
revoke all on function public.app_state_spec_recht(text) from public, anon, authenticated;
