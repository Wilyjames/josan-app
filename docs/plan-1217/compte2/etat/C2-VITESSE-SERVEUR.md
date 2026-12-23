# État C2-VITESSE-SERVEUR (23.12 07:57Z, UTC)
1. **Identité et mission** : fenêtre fille de COORD2 ; vitesse du serveur de production (ordre du 23.12.).
2. **Statut** : EN COURS, c2/vitesse-serveur-1223b @ ec707e90714 (base h96 c8df5beecde).
3. **Livré** : 20261223130000 (rappel horaire), 20261223131000 (read_from sans compression, effet à la prochaine écriture de clé), 20261223132000 (tick : personnel recalculé seulement si quelque chose a changé).
4. **Mesuré** (banc PGlite) : rappel horaire 32,9 s → 0,11 s ; lecture d'une clé 0,36 ms → 0,07 ms ; contrôle des pièces 2,9 s → 0,16 s, 0,03 s avec les deux. Rien n'est mesuré en production.
5. **À la pose** : comparer le corps d'avant à supabase/rollback/20261223130000_v2_erinnerung_lauf_schnell_1223_inverse.sql.
6. **Suite** : reste du tick (Unterkunft, Material), lectures à l'ouverture, temps réel, état p1 à p12.
7. **Comment reprendre** : banc src/modules/v2/propagation/__tests__/erinnerung-lauf-schnell-1223-pglite.test.js.
