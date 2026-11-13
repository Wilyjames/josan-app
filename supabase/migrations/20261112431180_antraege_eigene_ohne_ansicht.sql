-- =============================================================================
-- 20261112431180 (12.11.2026, M2.reste-partiel) — Anträge « eigene » pour les
-- profils SANS la vue Anträge. DÉCISION DU PROPRIÉTAIRE (transmise par A …bo4s) :
-- les 8 profils sans « antr » (unterkunft, fahrgemeinschaft, statistiker,
-- kraftstoff, fuhrpark, material, lnb, projektmanager) GARDENT la rubrique
-- Anträge, pour LEURS demandes seulement ; ils ne voient plus celles des autres.
--
-- INTERRUPTEUR read_from["komm:antraege_ansicht"] = "eigene" (le même que
-- l'écran Team, docs/schalter/komm-antraege-ansicht.md). Absent ou « an » :
-- cette fonction répond MOT POUR MOT comme 20261111428500.
--
-- CE QUI CHANGE sous « eigene » : app_state_spec_recht('antraege.daten_lesen')
-- est FAUX pour un rôle qui n'a NI la vue Anträge (ansicht.antr) NI un
-- Schreibbereich de state:antraege (schreiben.antraege, schreiben.zeitbefund).
-- La spec de state:antraege (20261027040770) lui rend alors ses demandes
-- ENTIÈRES (« la mienne » : maId de sa fiche, sinon son nom) et celles des
-- autres en LISTE COURTE (id, name, maId, typ, art, von, bis, status,
-- deletedAt — 428510) : ni motif, ni « detail », ni AU. Les autres restent
-- dans la liste courte parce que le Plan, la Bilanz et les absences en ont
-- besoin ; l'écran Team ne les montre plus (kommRubriken.antraegeEigene).
--
-- Production (supabase/baseline/rollenrechte-produktion.json) :
--  · ansicht.antr : administrator, geschaeftsfuehrung, teamleiter,
--    einsatzleiter, verwaltung, lohn, qualitaetsmanagement → INCHANGÉS ;
--  · ln_manager (lnb) a schreiben.zeitbefund → garde la liste entière au
--    serveur (sa Zeiterfassung réécrit state:antraege, cf. 428500 : sinon
--    42501) ; son écran Team ne montre que ses demandes ;
--  · unterkunft, fahrgemeinschaft, statistiker, kraftstoff, fuhrpark,
--    materialwirtschaft, projektmanager → la liste courte pour les autres.
--
-- L'interrupteur du lot L (antraege_daten_nur_ansicht = 'ein') garde sa règle
-- telle quelle ; les deux peuvent être allumés ensemble (une réduction suffit).
--
-- NON TOUCHÉ : signature, volatilité, search_path, droits (revoke rejoué à
-- l'identique), la spec, role_permissions. Aucune donnée, aucun DELETE.
-- REJOUABLE : create or replace + revoke.
-- ROLLBACK : rejouer le bloc app_state_spec_recht de
-- 20261111428500_lot_l_antraege_zeitbefund_liste_ganz.sql tel quel.
-- BANC : src/__tests__/antraege-eigene-1112/antraege-eigene-pglite.test.js
-- =============================================================================
create or replace function public.app_state_spec_recht(p_recht text)
returns boolean
language sql
stable
set search_path = public, pg_temp
as $fn$
  select public.app_state_lese_recht(p_recht)
     and (p_recht is distinct from 'antraege.daten_lesen'
          or not (
               -- 111970 / 428500 (lot L) : la vue Anträge par le droit d'écrire
               (coalesce((select c.value ->> 'antraege_daten_nur_ansicht' from public.app_config c
                           where c.key = 'read_from'), '') = 'ein'
                and not (public.app_state_lese_recht('schreiben.antraege')
                         or public.app_state_lese_recht('schreiben.zeitbefund')))
               -- 431180 (12.11.2026) : « eigene » — sans la vue Anträge, les siennes seulement
            or (coalesce((select c.value ->> 'komm:antraege_ansicht' from public.app_config c
                           where c.key = 'read_from'), '') = 'eigene'
                and not (public.app_state_lese_recht('ansicht.antr')
                         or public.app_state_lese_recht('schreiben.antraege')
                         or public.app_state_lese_recht('schreiben.zeitbefund')))));
$fn$;
revoke all on function public.app_state_spec_recht(text) from public, anon, authenticated;
