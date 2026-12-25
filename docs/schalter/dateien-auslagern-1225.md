# dateien:auslagern_1225 — eine Datei steht nicht mehr doppelt in der Datenbank

**Clé** : `read_from["dateien:auslagern_1225"] = "an"`. Éteinte, rien ne peut sortir de la base. Elle n'agit pas seule : elle autorise l'outil `scripts/w4-storage/auslagern.mjs`.

**Pourquoi** (25.12.2026) : les pièces jointes (scans, PDF, tickets) sont écrites deux fois, dans `app_state` et dans le stockage de fichiers `kv-dateien`. Dans la base, elles pèsent 155,9 Mo sur les 183,7 Mo d'`app_state`.

**Ce que ça fait** : pour une pièce relue dans le stockage et prouvée identique (sha256), la base garde le nom, le type, la taille et l'empreinte. Le contenu se lit dans le stockage. L'écran ne change pas.

**Ordre à suivre**, au TEST puis en production :
0. Sans aucune clé, en SQL et en lecture seule : `scripts/w4-storage/vergleich-ohne-schluessel.sql` (taille et md5 notées par le Storage).
1. Trockenlauf : `node scripts/w4-storage/auslagern.mjs --ref <ref>`. Il n'écrit rien, marche avant la migration et clé éteinte. `objekt_fehlt` et `objekt_anders` doivent valoir 0 ; sinon passer d'abord `scripts/w2-kv/dateien-uebernahme.mjs`.
2. Poser 20261224016800.
3. Mettre l'app en ligne et attendre que tous les appareils aient la nouvelle version : une version plus ancienne montrerait une erreur à la place de la pièce.
4. Clé sur `an`, puis `--ja --erwartet <N> --hoechstens 5`, ouvrir ces pièces, puis le reste.
5. `vacuum full public.app_state;` — c'est seulement là que la taille de la base baisse. La table est bloquée pendant ce temps : le faire la nuit.

**À savoir avant de dire oui** :
- Le stockage devient la seule copie de ces pièces. Une sauvegarde de la base ne les contient plus : il faut copier aussi `kv-dateien`.
- Sans réseau vers le stockage, la pièce ne s'ouvre pas (message d'erreur, jamais « absente »).
- Les justificatifs carburant protégés contre toute modification restent dans la base (`gehalten`).

**Rückweg** : `node scripts/w4-storage/auslagern.mjs --ref <ref> --zurueck --ja` remet chaque pièce dans la base, empreinte vérifiée. Ensuite `supabase/rollback/20261224016800_dateien_auslagern_1225_inverse.sql`.

**Banc** : `src/__tests__/w4/dateien-auslagern-1225-pglite.test.js`.
