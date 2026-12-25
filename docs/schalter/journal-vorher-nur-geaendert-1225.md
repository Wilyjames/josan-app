# Journal event_log — « avant » ne garde que ce qui a changé (25.12.2026)

**Pas de clé** : la migration 20261224016900 est l'interrupteur. **Rückweg** : `supabase/rollback/20261224016900_journal_vorher_nur_geaendert_1225_inverse.sql`.

**Pourquoi** : à chaque modification, `audit_zeile` écrivait la ligne entière deux fois, avant et après. Exemple mesuré au banc : une ligne de plan changée = 1 372 octets, maintenant 806 (41 % de moins).

**Ce que ça change** : seulement les nouvelles lignes. « Après » reste complet ; « avant » ne porte que les colonnes changées. Une colonne absente d'« avant » n'avait pas bougé : `audit_payload_voll(payload)` rend l'ancienne ligne entière, au caractère près. Aucune ancienne ligne n'est touchée, la chaîne de preuve reste fermée, l'écran Verlauf ne lit pas ces lignes.

**À poser** au TEST, puis en production. Mesure avant de poser, en lecture seule : `scripts/w4-storage/journal-gewicht.sql` (`rueckbau_ungleich` doit valoir 0).

**Banc** : `src/__tests__/w4/journal-vorher-1225-pglite.test.js`.
