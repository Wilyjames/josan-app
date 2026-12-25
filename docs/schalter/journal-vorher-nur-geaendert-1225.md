# Journal event_log — « avant » ne garde que ce qui a changé (25.12.2026)

**Pas de clé** : la migration 20261224016900 est l'interrupteur. **Rückweg** : `supabase/rollback/20261224016900_journal_vorher_nur_geaendert_1225_inverse.sql`.

**Pourquoi** : à chaque modification, `audit_zeile` écrivait la ligne entière deux fois, avant et après. Exemple mesuré au banc : une ligne de plan changée = 1 372 octets, maintenant 806 (41 % de moins).

**Ce que ça change** : seulement les nouvelles lignes. « Après » reste complet, sauf pour les gros objets (plus bas) ; « avant » ne porte que les colonnes changées. Une colonne absente d'« avant » n'avait pas bougé : `audit_payload_voll(payload)` rend l'ancienne ligne entière, au caractère près. Aucune ancienne ligne n'est touchée, la chaîne de preuve reste fermée, l'écran Verlauf ne lit pas ces lignes.

**Gros objets** (la vraie cause, mesurée en production : 13,82 des 14,27 Mo de la semaine viennent de `app_config`) : chaque clé allumée réécrivait toute la table des clés, deux fois. Au-delà de 4 Ko, seules les clés changées sont écrites, avec l'empreinte de l'objet complet avant et après. Mesuré au banc avec 2 522 clés : 66,6 Ko → 0,5 Ko par clé allumée.

**Retrouver un état complet** : `select * from audit_zeile_verlauf('app_config', '{"key":"read_from"}', now() - interval '7 days');` (service_role). `geprueft = false` veut dire que la table a été changée sans passer par le journal : l'état affiché n'est alors pas prouvé.

**À poser** au TEST, puis en production. Mesure avant de poser, en lecture seule : `scripts/w4-storage/journal-gewicht.sql` (les deux tableaux ne portent que des nombres).

**Banc** : `src/__tests__/w4/journal-vorher-1225-pglite.test.js`.
