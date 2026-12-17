# FIX-PROFILS — rapport PARTIEL (arrêt demandé par @parent, 16.12)

Branche `reprise/fix-profils-1216` (partie de `reprise/planspiel-prod-1215` = prod). Mission `docs/fix-1216/FIX-PROFILS.md`,
audit `docs/audit-1216/2-PROFILS.md` version vérifiée 1fe6b4e340. Paie ni lue ni touchée. Aucune lecture ni écriture
prod/staging (nicht gelesen : non requis par le lot 1). Aucune migration appliquée.

## Où j'en suis

**Lot 1 — items 4, 5, 8 (G1, G2, G10) — clé `fix:profile_sicht_1216` (AUS, client ET serveur). Code et bancs faits ; pas de PRÊT.**
Les trois constats sont revérifiés dans le code : tous **vrais**.
- G1 : `MeinZwilling.jsx:106` montait `ReglerKarte` pour tout le bureau → la carte n'est montrée que si le compte porte chefin ou master (union des profils, décision REPRISE).
  Serveur `supabase/migrations/20261216110000_fix_profile_sicht.sql` : `zwilling_regler_lesen` = corps de 20261213600300 + `v_eng`
  (hors Leitung : `abwesend` null, `grund` null, seulement ses propres Szenarien). Inverse : `supabase/rollback/20261216110000_fix_profile_sicht_inverse.sql`.
- G2 : Vorausblick sans « Abwesenheiten » ni « LV-Budget » hors master/chefin/einsatzleiter, à l'écran et dans la bande.
- G10 : le Ja/Nein et l'onglet Abläufe appartiennent à la Leitung → bouton seulement pour la Leitung, phrase pour l'Einsatzleitung
  (« Ja oder Nein gibt die Geschäftsführung im Digitalen Zwilling unter „Abläufe“. »). Choix : on n'ouvre pas le Ressort, qui contient le TeamKalender avec Krank.
- Module `src/lib/fixProfileSicht1216.js` ; fiche `docs/schalter/fix-profile-sicht-1216.md` ; manifeste et fichenIndex régénérés par script.
- Bancs `src/__tests__/fix-profils-1216/` : 8/8 verts en TZ=UTC et en Europe/Berlin (PGlite : clé AUS = la sortie du corps d'avant).

**Manque avant PRÊT** : le passage des bancs existants (n3-q2-1213, tagesbericht, zwillingRegler) a été interrompu, résultat non lu.
La migration porte le numéro 20261216110000 ; @parent demande désormais 20261216500000 et suivants, après fusion de `pose-1216-d` : renumérotation à faire à la reprise.

**Pas commencés** : lot 2 (migration suppléance B1 + 7 profils à un porteur), lot 3 (Träger G4), lot 4 (`unterkunft.select` G7),
lot 5 (absence unique + correspondance Dispo↔fiche B3), lot 6 (droit temporaire B2), affichage de tous les profils portés.

## LECTURE INTÉGRALE (lot 1)

Registre `docs/fix-1216/registre-lecture-profils.json`. Commande :
`node scripts/lecture/registre-pruefen.mjs docs/fix-1216/registre-lecture-profils.json src/modules/tagesbericht/components/MeinZwilling.jsx src/modules/zwillingRegler/etape6/components/Vorausblick.jsx src/modules/zwillingRegler/q2rest/EreignisStartKarte.jsx src/modules/zwillingRegler/q2rest/ereignisStart.js supabase/migrations/20261213600300_n1_zwilling_lesen_schneller.sql supabase/migrations/20261216110000_fix_profile_sicht.sql supabase/rollback/20261216110000_fix_profile_sicht_inverse.sql src/lib/fixProfileSicht1216.js src/__tests__/fix-profils-1216`
```
périmètre : 10 fichiers, 1073 lignes ; registre : 10 fichiers
LECTURE INTÉGRALE PROUVÉE
```
