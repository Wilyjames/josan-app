# dateien:auslagern_1225 — eine Datei steht nicht mehr doppelt in der Datenbank

**Clé** : `read_from["dateien:auslagern_1225"] = "an"`. Éteinte, rien ne peut sortir de la base. Elle n'agit pas seule : elle autorise la fonction de bord `dateien-auslagern`.

**Pourquoi** (25.12.2026) : les pièces jointes (scans, PDF, tickets) sont écrites deux fois, dans `app_state` et dans le stockage de fichiers `kv-dateien`. Dans la base, elles pèsent 155,9 Mo sur les 183,7 Mo d'`app_state`.

**Ce que ça fait** : pour une pièce relue dans le stockage et prouvée identique (sha256), la base garde le nom, le type, la taille et l'empreinte. Le contenu se lit dans le stockage. L'écran ne change pas.

**Ordre à suivre**, au TEST puis en production. Personne ne sort la clé service du coffre : la base appelle la fonction de bord avec un billet à usage unique.
1. `scripts/w4-storage/vergleich-ohne-schluessel.sql` (lecture seule) : tout doit être « bereit » ou « klein_bleibt ».
2. Poser 20261224016800, puis 20261224017100 ; déployer `dateien-auslagern` avec `--no-verify-jwt`.
3. `select public.kv_dateien_lauf_starten('pruefen', 'https://<projet>.supabase.co/functions/v1/dateien-auslagern', 50);` — relit chaque fichier dans le stockage, ne change rien, marche clé éteinte. À répéter jusqu'à `dateien = 0`. Résultat : `select erstellt_am, aktion, ergebnis from public.kv_dateien_lauf order by erstellt_am desc limit 10;`
4. Mettre l'app en ligne et attendre que tous les appareils aient la nouvelle version : une version plus ancienne montrerait une erreur à la place de la pièce.
5. Clé sur `an`, puis `kv_dateien_lauf_starten('auslagern', …, 5)`, ouvrir ces pièces dans l'app, puis le reste par 50.
6. `vacuum full public.app_state;` — c'est seulement là que la taille de la base baisse. La table est bloquée pendant ce temps : le faire la nuit.

(L'outil `scripts/w4-storage/auslagern.mjs` fait la même chose, mais demande la clé service.)

**À savoir avant de dire oui** :
- Le stockage devient la seule copie de ces pièces. Une sauvegarde de la base ne les contient plus : il faut copier aussi `kv-dateien`.
- Sans réseau vers le stockage, la pièce ne s'ouvre pas (message d'erreur, jamais « absente »).
- Les justificatifs carburant protégés contre toute modification restent dans la base (`gehalten`).

**Rückweg** : `kv_dateien_lauf_starten('zurueck', …, 50)`, à répéter jusqu'à `dateien = 0` ; marche clé éteinte, chaque pièce est remise à l'octet près, empreinte vérifiée. Ensuite les deux fichiers `_inverse.sql` de `supabase/rollback/`.

**Banc** : `src/__tests__/w4/dateien-lauf-1225-pglite.test.js`, `src/__tests__/w4/dateien-auslagern-1225-pglite.test.js`.

## Versand (26.12.)
`ln-mail` und `lexoffice-tankbeleg` lesen ihre Datei über `_shared/anlage.js` : Verweis → Bucket, Prüfsumme geprüft.
Antwortet der Bucket nicht, wartet der Versand und versucht es weiter ; anderer Inhalt geht nie hinaus.
**Beide Funktionen neu ausrollen, bevor Dateien ausgelagert werden.**
Bank : `ln-mail-ablage-1226-pglite.test.js`, `lexoffice-ablage-1226/edge-ablage-1226.test.js`.
