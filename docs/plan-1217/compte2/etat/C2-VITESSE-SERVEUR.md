# État C2-VITESSE-SERVEUR (23.12 10:17Z, UTC)
1. **Identité et mission** : fenêtre fille de COORD2 ; vitesse du serveur de production.
2. **Statut** : jeu unique PRÊT, c2/serveur-eins-1223 @ 4681f6de04e (base h96d 3ad4ba9ac80) ; point 4 en cours.
3. **Livré** : sept migrations, 134000, 135000, 620000 à 624000 (réunies avec SRV2-SCHNELL). Remplace c2/vitesse-serveur-1223b.
4. **Mesuré** (banc PGlite) : rappel horaire 30,7 s → 0,25 s ; tick 4,0 s → 0,7 s ; kv_zeilen_lesen environ divisé par deux. Rien n'est mesuré en production.
5. **À la pose** : fiche planspiel-direkt-1223/prets/C2-VITESSE-SERVEUR.md ; lectures V1, V2, N1, N2 dans besoins/serveur-eins-1223-VOR-NACH.sql.
6. **Suite** : lectures d'un Mitarbeiter (kv_tabellen_lesen, app_state_eigen_viele_lesen), dokumente_ketten_der_ids, app_state_datei_waisen_berechnen.
7. **Comment reprendre** : banc src/__tests__/c2-serveur-eins-1223/ensemble-pglite.test.js.
