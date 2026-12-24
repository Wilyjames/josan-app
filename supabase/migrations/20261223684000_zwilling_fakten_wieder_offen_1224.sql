-- =============================================================================
-- 20261223684000 · FAITS FERMÉS À TORT (A4-RESSOURCEN, 24.12.2026, demande de COORD4).
-- ÉCRITE SEULEMENT : COORD2 la pose, APRÈS la version de l'app qui porte c4/oeffnen-schreibt-prod-1224 (sinon l'ancienne app les referme).
--
-- CONSTAT (banc, app montée) : un navigateur redit les règles calculées sur la semaine ouverte à l'écran ; ce qu'il ne redit plus se ferme pour
--   tous. Une semaine pas lue (panne) : 2 vrais faits fermés. Une autre semaine ouverte dans le plan, sans aucune panne : 8.
-- ICI : rouvre ceux qui en portent la trace et que plus aucune app n'a mesurés depuis. La trace, tout à la fois : source kompass, fermé, ende =
--   'nicht_mehr_gemeldet', pas la tâche de nuit (daten.abschluss) ; dans le même passage au moins deux règles de la semaine vidées ensemble, sans
--   un seul fait redit ; aucun passage de la règle depuis (zwilling_melde_puls) ; fermé depuis moins de 7 jours ; Frist pas dépassée.
-- SANS RISQUE DE RESTER : le fait se rouvre sans témoin. Le premier navigateur qui mesure la règle le confirme (il en devient témoin) ou le
--   referme (zwilling_fakten_melden ferme ce qui n'a pas de témoin). Un cas vraiment réglé ne revient donc que jusqu'au prochain passage.
-- CE QUI NE CHANGE PAS : aucune fonction, aucun droit, aucune cloche ; titre, daten, frist, titulaires et première heure du fait. Rien d'effacé. Rejouable.
-- AVANT LA POSE : prets/A4-ZU-UNRECHT-GESCHLOSSEN.sql (lecture seule), colonne ohne_durchgang_danach. À 0, elle ne fait rien : inutile de la poser.
-- Inverse : supabase/rollback/20261223684000_zwilling_fakten_wieder_offen_1224_inverse.sql · Banc : src/__tests__/a4-fakten-wieder-offen-1224-pglite.test.js
-- =============================================================================
with zu as (
  select z.id, z.quelle, z.herkunft, z.geschlossen_am, p.zuletzt,
         exists (select 1 from public.zwilling_fakten f where f.quelle = z.quelle and f.herkunft = z.herkunft and f.letzte_am = z.geschlossen_am) as redit
    from public.zwilling_fakten z left join public.zwilling_melde_puls p on p.quelle = z.quelle and p.herkunft = z.herkunft
   where z.quelle = 'kompass' and not z.offen and z.ende = 'nicht_mehr_gemeldet' and not (coalesce(z.daten, '{}'::jsonb) ? 'abschluss')
     and z.herkunft in ('schicht_problem', 'schicht_unbestaetigt', 'ln_fehlt', 'einweisung_fehlt', 'abwesenheit_offen', 'fahrt_nach_planaenderung', 'unterkunft_fehlt', 'ln_abgelehnt',
         'ln_scan_ohne_zuordnung', 'ln_freigabe_ohne_empfaenger', 'ln_unterschrift_fehlt', 'ln_ruecklauf_zu_pruefen', 'ln_zuordnung_abweichung', 'ln_korrektur_angefordert')
), g as (
  select zu.*, (select count(distinct y.herkunft) from zu y where y.geschlossen_am = zu.geschlossen_am and not y.redit) as regeln from zu
)
update public.zwilling_fakten z
   set offen = true, geschlossen_am = null, ende = null
  from g
 where g.id = z.id and not z.offen and g.regeln >= 2 and not g.redit and (g.zuletzt is null or g.zuletzt <= g.geschlossen_am)
   and g.geschlossen_am > now() - interval '7 days'
   and (z.frist is null or z.frist >= (now() at time zone 'Europe/Berlin')::date);
