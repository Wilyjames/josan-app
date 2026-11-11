-- ============================================================
--  M2.s-flotte · 11.11.2026 · S-FLOTTE-08 — MIETMATERIAL : L'ÉTAT DE LA
--  KAUTION SUIT LE MÊME INTERRUPTEUR QUE SES MONTANTS (S-FLOTTE-01).
--
--  DÉCISION Mietmaterial (M1, adoptée 11.11, complément) : la Kaution
--  (état + montant) n'est visible qu'aux profils mieteGeldSicht.
--  Le module de M1 (branche m1/c-material-1111, mieteKaution.js) range l'état
--  dans `miete[].kautionErstattet` ({am, von, ts}) et journalise
--  `miete_kaution_erstattet` / `miete_kaution_offen` avec
--  vorher/nachher.kautionErstattet. 20261111422000 retire déjà le montant
--  (`nebenkosten[].betrag`) ; l'état, lui, partirait encore.
--
--  CE QUE POSE CETTE MIGRATION : deux règles « ohne » de plus dans
--  app_state_eigen_spec['state:material'] (même droit que 422000) : le champ
--  miete[].kautionErstattet, et les lignes entières du journal
--  miete_kaution_erstattet / miete_kaution_offen (« entfernen » : à
--  l'écriture par part, le serveur les remet depuis sa valeur). Elles
--  n'agissent que par la part (app_state_eigen_lesen / _schreiben), donc
--  seulement quand app_state_lesematrix['state:material'].scharf = true :
--  AUS, rien ne change. Aucune fonction, aucune donnée.
--  Banc : src/__tests__/m2-s-flotte/s-flotte-08-miete-kaution-stand-pglite.test.js.
-- ============================================================

do $$
begin
  if not exists (select 1 from public.app_state_lesematrix
                  where grundschluessel = 'state:material' and permission = 'lohn.select|material.katalog.write') then
    raise exception 's-flotte 422200 : 20261111422000 (lesematrix state:material) est attendue';
  end if;
  if exists (select 1 from public.app_state_eigen_spec s, jsonb_array_elements(s.spec -> 'ohne') r
              where s.grundschluessel = 'state:material' and r::text like '%kautionErstattet%') then
    raise exception 's-flotte 422200 : déjà posée';
  end if;
end $$;

update public.app_state_eigen_spec
   set spec = jsonb_set(spec, '{ohne}', (spec -> 'ohne')
         || jsonb_build_array(
              jsonb_build_object('recht', 'lohn.select|material.katalog.write',
                                 'pfade', '[["miete","*","kautionErstattet"]]'::jsonb))
         -- les lignes du journal d'un geste de Kaution : leur nom même dit l'état → retirées entières
         || jsonb_build_array(
              jsonb_build_object('recht', 'lohn.select|material.katalog.write',
                                 'entfernen', jsonb_build_object('pfad', '["audit"]'::jsonb,
                                   'wenn_eines', '[{"aktion": "miete_kaution_erstattet"}, {"aktion": "miete_kaution_offen"}]'::jsonb)))),
       notiz = notiz || ' · S-FLOTTE-08 11.11.2026 (20261111422200) : + état de la Kaution (kautionErstattet, journal miete_kaution_*).'
 where grundschluessel = 'state:material';
