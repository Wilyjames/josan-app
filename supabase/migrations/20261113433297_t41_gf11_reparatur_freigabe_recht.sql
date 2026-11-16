-- =============================================================================
-- T41 · GF-11 (M1.a3-sql, couloir SQL du domaine, compte M5) — SANS NUMÉRO :
-- M4 numérote et pose. Reprise de 20261031120100 (k3_reparatur_freigabe_recht,
-- jamais posée, classée « abandon : droit sans lecteur ») : le lecteur vient
-- maintenant avec la part module de GF-11 (C6a, Fuhrpark › Pannen).
--
-- Reparatur-Freigabe (09-H2) : la Geschäftsführung libère ou refuse (motif)
-- une facture de réparation du Fuhrpark ; seulement ensuite le Fuhrpark peut
-- clore la réparation (« erledigt »).
--
-- CE QUE POSE CE FICHIER, ET RIEN D'AUTRE :
--   ① le droit NEUF `sonder.reparatur_freigeben` au catalogue (art sonder,
--     gruppe Fuhrpark), standard {master, chefin}, unentziehbar {master} ;
--   ② au PREMIER passage seulement : role_permissions pour administrator et
--     geschaeftsfuehrung. Rejoué, il ne redonne rien : un retrait fait à la
--     main dans l'écran des droits n'est pas annulé.
-- Aucun droit existant ne change ; aucune fonction, aucune policy. Le droit
-- n'a d'effet que là où le module le lit (interrupteur de la part module).
-- Client, avec le numéro : src/lib/rechteKatalog.js (1 entrée) et
-- scripts/w4/rechte-saat.mjs.
-- Banc : src/__tests__/t41-sql/gf11-rechte-pglite.test.js.
--
-- ROLLBACK (seulement sur ordre ; on archive, on ne supprime pas en prod) :
--   le droit se retire par l'écran des droits ; la ligne du catalogue reste.
-- =============================================================================

with neu as (
  insert into public.rechte_katalog (recht, art, gruppe, label, erklaerung, standard, unentziehbar) values
    ('sonder.reparatur_freigeben', 'sonder', 'Fuhrpark', 'Reparatur freigeben',
     'Gibt eine Reparatur-Rechnung des Fuhrparks frei oder lehnt sie mit Grund ab. Erst danach kann der Fuhrpark die Reparatur als erledigt schließen.',
     array['master', 'chefin']::text[], array['master']::text[])
  on conflict (recht) do nothing
  returning recht
)
insert into public.role_permissions (rolle, permission)
select r.rolle::public.rolle, neu.recht
  from neu cross join (values ('administrator'), ('geschaeftsfuehrung')) as r(rolle)
on conflict do nothing;
