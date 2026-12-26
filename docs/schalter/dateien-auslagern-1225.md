# dateien:auslagern_1225 — eine Datei steht nicht mehr doppelt in der Datenbank

**Clé** : `read_from["dateien:auslagern_1225"] = "an"`. Éteinte, rien ne peut sortir de la base. Elle n'agit pas seule : elle autorise la fonction de bord `dateien-auslagern`.

**Pourquoi** (25.12.2026) : les pièces jointes (scans, PDF, tickets) sont écrites deux fois, dans `app_state` et dans le stockage de fichiers `kv-dateien`. Dans la base, elles pèsent 155,9 Mo sur les 183,7 Mo d'`app_state`.

**Ce que ça fait** : pour une pièce relue dans le stockage et prouvée identique (sha256), la base garde le nom, le type, la taille et l'empreinte. Le contenu se lit dans le stockage. L'écran ne change pas.

**Ordre à suivre**, au TEST puis en production. Personne ne sort la clé service du coffre : la base appelle la fonction de bord avec un billet à usage unique.
1. `scripts/w4-storage/vergleich-ohne-schluessel.sql` (lecture seule) : tout doit être « bereit » ou « klein_bleibt ».
2. Poser 20261224016800, puis 20261224017100, puis 20261226010200 (les trois derniers lecteurs SQL ; sans elle, ne rien sortir) ; déployer `dateien-auslagern` avec `--no-verify-jwt`.
3. `select public.kv_dateien_lauf_starten('pruefen', 'https://<projet>.supabase.co/functions/v1/dateien-auslagern', 50);` — relit chaque fichier dans le stockage, ne change rien, marche clé éteinte. À répéter jusqu'à `dateien = 0`. Résultat : `select erstellt_am, aktion, ergebnis from public.kv_dateien_lauf order by erstellt_am desc limit 10;`
4. Mettre l'app en ligne et attendre que tous les appareils aient la nouvelle version : une version plus ancienne montrerait une erreur à la place de la pièce.
5. Clé sur `an`, puis `kv_dateien_lauf_starten('auslagern', …, 5)`, ouvrir ces pièces dans l'app, puis le reste par 50.
6. `vacuum full public.app_state;` — c'est seulement là que la taille de la base baisse. La table est bloquée pendant ce temps : le faire la nuit.

(L'outil `scripts/w4-storage/auslagern.mjs` fait la même chose, mais demande la clé service.)

**À savoir avant de dire oui** :
- Le stockage devient la seule copie de ces pièces. Une sauvegarde de la base ne les contient plus : il faut copier aussi `kv-dateien`.
- Sans réseau vers le stockage, la pièce ne s'ouvre pas (message d'erreur, jamais « absente »).
- Les justificatifs carburant protégés contre toute modification restent dans la base (`gehalten`).

**Qui lit une pièce, et comprend le renvoi** (vérifié le 26.12.2026, un par un) : l'app entière (toute lecture passe par `lib/dateienSpeicher.js` : écrans, sauvegarde JSON, d9, recherche de doublon) ; `ln-mail` et `lexoffice-tankbeleg` (vont au stockage) ; `audit_g6_datei_kopf`, donc noms, tailles et listes ; `tankbeleg_doppel_sha` ; depuis 20261226010200 aussi `kraftstoff_beleg_stellvertretend_protokollieren`, `uebernahme_chat_notif_dateien`, `kv_dateien_paritaet`. L'essai `dateien-leser-1226-pglite` devient rouge si une fonction neuve lit une pièce sans connaître le renvoi.
**Ne garde que le renvoi** : la sauvegarde du serveur (`sicherung_*`, éteinte sur ordre du Chef). Ne pas restaurer avec elle une pièce remplacée depuis : le renvoi viserait l'ancien contenu.

**Pièces neuves, chaque nuit** (migration 20261226010300, clé `read_from["dateien:nacht_1226"] = "an"`, éteinte) : à 03:53 UTC, un seul passage de 50 pièces au plus, inchangées depuis 7 jours, mêmes contrôles qu'à la main. Une pièce restée dans la base (protégée, copie absente ou différente) n'est réessayée qu'après 30 jours, ou si elle a été réécrite. Il faut aussi `dateien:auslagern_1225` sur `an`, et un passage à la main terminé APRÈS la pose de la migration : il donne l'adresse de la fonction. Voir les nuits : `select erstellt_am, ergebnis from public.kv_dateien_lauf where nacht order by erstellt_am desc limit 10;`. Pour garder une pièce revenue avec `zurueck`, éteindre d'abord cette clé.

**Les appareils ont-ils la bonne version ?** Une app ouverte demande la version toutes les 60 s et à chaque retour à l'écran, puis se recharge seule après la saisie (`src/main.jsx`). Un appareil fermé prend la nouvelle version à l'ouverture. Le renvoi est connu depuis le train 55 au plus tard.

**Rückweg** : `kv_dateien_lauf_starten('zurueck', …, 50)`, à répéter jusqu'à `dateien = 0` ; marche clé éteinte, chaque pièce est remise à l'octet près, empreinte vérifiée. Ensuite les deux fichiers `_inverse.sql` de `supabase/rollback/`.

**Banc** : `src/__tests__/w4/dateien-lauf-1225-pglite.test.js`, `src/__tests__/w4/dateien-auslagern-1225-pglite.test.js`.

## Versand (26.12.)
`ln-mail` und `lexoffice-tankbeleg` lesen ihre Datei über `_shared/anlage.js` : Verweis → Bucket, Prüfsumme geprüft.
Antwortet der Bucket nicht, wartet der Versand und versucht es weiter ; anderer Inhalt geht nie hinaus.
**Beide Funktionen neu ausrollen, bevor Dateien ausgelagert werden.**
Bank : `ln-mail-ablage-1226-pglite.test.js`, `lexoffice-ablage-1226/edge-ablage-1226.test.js`.
