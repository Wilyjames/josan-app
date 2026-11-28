-- =============================================================================
-- 20261128400000_kraftstoff_ablehnung_einsatzleitung_maske.sql — M3, 28.11.2026
-- R1 (relecture indépendante, BLOQUANT avant d'allumer kraftstoff:beleg_ablehnen) :
-- LE MASQUE EINSATZLEITUNG COUVRE AUSSI belege[*].ablehnungen[*].
--
-- MESURÉ (banc src/modules/kraftstoff/__tests__/beleg-ablehnen-maske-pglite.test.js,
-- monde des droits de production, kraftstoff:geld_einsatzleitung_maske = "an"
-- comme en prod) : la part de l'Einsatzleitung (app_state_eigen_lesen) n'a plus
-- aucun montant des Belege (20261111422100), mais un Beleg REFUSÉ
-- (20261128180000, belegAblehnen.js `ablehnungAnwenden`) garde dans
-- `ablehnungen[]` le montant du dépôt refusé, l'OCR (et ses tickets), l'écart
-- porté au compte et la contre-écriture — tous lus en clair par l'Einsatzleitung.
--
-- CE QUE POSE CE FICHIER : 5 chemins de plus dans la règle 1 de
-- `einsatzleitung_ohne` (des feuilles qu'on retire ; même droit
-- kraftstoff.bearbeiten|lohn.betraege_lesen, même interrupteur, même profil).
-- Le reste (motif, commentaire, date, auteur, pièces) reste lisible. À
-- l'écriture, app_state_eigen_schreiben REMET ces feuilles depuis la valeur du
-- serveur (même mécanique que 422100) : la garde trg_13 (« une Ablehnung ne
-- change jamais ») reste satisfaite (banc ②).
-- Interrupteur kraftstoff:geld_einsatzleitung_maske AUS : app_state_eigen_spec_von
-- retire `einsatzleitung_ohne` de ce qu'elle rend — rien ne change.
-- Le miroir kraftstoff_kv_eintraege n'est pas lisible par l'Einsatzleitung (banc ③).
-- Aucun droit, aucune fonction, aucune donnée touchés. Rejouable (garde @>) ; sans la règle 1 : notice, rien.
-- Inverse : supabase/rollback/20261128400000_kraftstoff_ablehnung_einsatzleitung_maske_inverse.sql
-- =============================================================================

do $$
begin
  if not exists (select 1 from public.app_state_eigen_spec
                  where grundschluessel = 'state:fuelreq'
                    and jsonb_typeof(spec #> '{einsatzleitung_ohne,0,pfade}') = 'array') then
    raise notice '20261128400000 : la règle 1 de einsatzleitung_ohne (20261111422100) est absente — rien à étendre';
  end if;
end $$;

update public.app_state_eigen_spec s
   set spec = jsonb_set(s.spec, '{einsatzleitung_ohne,0,pfade}', (s.spec #> '{einsatzleitung_ohne,0,pfade}') || (
         select jsonb_agg(p order by o) from (values
           ('["belege","*","ablehnungen","*","belegBetrag"]'::jsonb, 1),
           ('["belege","*","ablehnungen","*","ocrBetrag"]'::jsonb, 2),
           ('["belege","*","ablehnungen","*","verbuchtDifferenz"]'::jsonb, 3),
           ('["belege","*","ablehnungen","*","kontoKorrektur"]'::jsonb, 4),
           ('["belege","*","ablehnungen","*","ocrTickets","*","betrag"]'::jsonb, 5)) v(p, o))),
       notiz = coalesce(s.notiz || ' · ', '')
               || 'R1 28.11.2026 (20261128400000) : einsatzleitung_ohne couvre belege[*].ablehnungen[*] (montant, OCR, tickets, écart, contre-écriture).'
 where s.grundschluessel = 'state:fuelreq'
   and jsonb_typeof(s.spec #> '{einsatzleitung_ohne,0,pfade}') = 'array'
   and not (s.spec #> '{einsatzleitung_ohne,0,pfade}') @> '[["belege","*","ablehnungen","*","belegBetrag"]]'::jsonb;
