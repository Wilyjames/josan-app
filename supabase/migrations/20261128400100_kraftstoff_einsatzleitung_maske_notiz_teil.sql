-- =============================================================================
-- 20261128400100_kraftstoff_einsatzleitung_maske_notiz_teil.sql — M3, 28.11.2026
-- Décision du coordinateur (Q2, 28.11) : la NOTE des écritures du compte Kraftstoff
-- (bewegungen[*].notiz) peut porter un montant (« Prüfung: Beleg … € »,
-- « Beleg nachgereicht: … € » — 7 écritures en prod, mesuré en lecture seule) ;
-- elle est masquée à l'Einsatzleitung au même endroit que `betrag`
-- (règle 1 de einsatzleitung_ohne, 20261111422100 ; même droit, même
-- interrupteur kraftstoff:geld_einsatzleitung_maske, même profil).
-- Aucun écran de l'Einsatzleitung n'en a besoin pour travailler : le seul lecteur
-- est le Verlauf du compte (LeitstandBelege, « kf-bew-n »), où le montant est
-- déjà « verborgen » ; le motif (`grund`) reste lisible.
-- Avec elle, les montants des champs NEUFS de la clé kraftstoff:beleg_teilannahme_1128
-- (inertes sans la clé) : le montant accepté d'une Teilannahme
-- (ablehnungen[*].betragAngenommen) et l'OCR d'une pièce remplacée
-- (ersetzteDateien[*].ocrBetrag, ersetzteDateien[*].ocrTickets[*].betrag).
-- À l'écriture, app_state_eigen_schreiben REMET ces feuilles depuis le serveur.
-- Aucun droit, aucune fonction, aucune donnée touchés. Rejouable (garde @>) ;
-- sans la règle 1 : notice, rien.
-- Inverse : supabase/rollback/20261128400100_kraftstoff_einsatzleitung_maske_notiz_teil_inverse.sql
-- =============================================================================

do $$
begin
  if not exists (select 1 from public.app_state_eigen_spec
                  where grundschluessel = 'state:fuelreq'
                    and jsonb_typeof(spec #> '{einsatzleitung_ohne,0,pfade}') = 'array') then
    raise notice '20261128400100 : la règle 1 de einsatzleitung_ohne (20261111422100) est absente — rien à étendre';
  end if;
end $$;

update public.app_state_eigen_spec s
   set spec = jsonb_set(s.spec, '{einsatzleitung_ohne,0,pfade}', (s.spec #> '{einsatzleitung_ohne,0,pfade}') || (
         select jsonb_agg(p order by o) from (values
           ('["bewegungen","*","notiz"]'::jsonb, 1),
           ('["belege","*","ablehnungen","*","betragAngenommen"]'::jsonb, 2),
           ('["belege","*","ersetzteDateien","*","ocrBetrag"]'::jsonb, 3),
           ('["belege","*","ersetzteDateien","*","ocrTickets","*","betrag"]'::jsonb, 4)) v(p, o))),
       notiz = coalesce(s.notiz || ' · ', '')
               || 'Q2 28.11.2026 (20261128400100) : einsatzleitung_ohne couvre bewegungen[*].notiz, ablehnungen[*].betragAngenommen, ersetzteDateien[*] (OCR).'
 where s.grundschluessel = 'state:fuelreq'
   and jsonb_typeof(s.spec #> '{einsatzleitung_ohne,0,pfade}') = 'array'
   and not (s.spec #> '{einsatzleitung_ohne,0,pfade}') @> '[["bewegungen","*","notiz"]]'::jsonb;
