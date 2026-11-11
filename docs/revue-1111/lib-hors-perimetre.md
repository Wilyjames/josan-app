# Revue rev-lib 11.11 — fautes routées vers `src/lib` qui ne sont PAS dans le périmètre « lib »

Périmètre « lib » (MISSION-REVUE-1111.md) : fichiers DIRECTEMENT dans `src/lib`, sauf roles.js,
echtzeitKarte.js, storage.js, kvEigenZeile.js et tout fichier d'écriture/synchronisation.
Les sous-dossiers (`src/lib/ketten/`, `src/lib/export/`, `src/lib/assistent/`, `src/lib/dokument/`,
`src/lib/audit/`, `src/lib/smart/`, `src/lib/planung/`…) n'en font pas partie. Rien n'est corrigé ici :
chaque faute est décrite pour être routée.

| id | fichier:ligne | obtenu → attendu | correction exacte | pourquoi pas ici |
|---|---|---|---|---|
| F12a (diagnose H1, haute) | src/lib/backup.js:819 et :1811-1821 | une ligne d'index ancienne `{ id, name }` : la sauvegarde fabrique `"file:" + ligne` → `file:[object Object]`, le fichier n'est ni sauvegardé ni restauré | `for (const fileId of fileindexIds(keys["state:fileindex"]))` à la sauvegarde ; `fileindexIds(...)` sur les deux listes de `blobsDerFamilie` | backup.js = chemin d'écriture/restauration ; le lot `a/lot-c-sid-1111` modifie backup.js et files.js en ce moment (collision) |
| F12b (diagnose H2) | src/lib/backup.js:797 et :807 | message français « sauvegarde refusée : les tranches du journal… » vu par le Master | « Sicherung abgebrochen: Der archivierte / aktuelle Verlauf übersteigt die Lesegrenze des Servers (N gelesen). » | idem F12a |
| F12c (diagnose H3) | src/lib/backup.js:1652 | `MOTIF_TABLES_REFUSEES` en français | « Die Wiederherstellung hat die Tabellen nicht erreicht: » — vérifier d'abord que rien ne compare ce texte | idem F12a |
| F12d (einsatzsteuerung) | src/modules/einsatzsteuerung/strecke-holen.js:71-74 | un 429/erreur réseau de Nominatim rend `geocode(...) === null` → « Startadresse nicht gefunden » (case notée introuvable) alors que la source n'a pas répondu | lib/geo.js distingue DÉJÀ : `geocodeMitGrund(q)` rend `{ punkt, grund, beantwortet }`. Remplacer `const A = await geocode(von)` par `const a = await geocodeMitGrund(von); if (!a.punkt) return a.grund ? { fehler: "netz" } : { km: null, grund: "Startadresse nicht gefunden" };` (même chose pour B) | la faute est chez l'appelant (einsatzsteuerung) ; le contrat de `geocode` (« le point ou null ») est lu par d'autres appelants (FgVorschlaege) et ne change pas |
| F12f (abwesenheit H1) | src/lib/export/datev.js:155 `csvFeld` | un nom commençant par `=`, `+`, `-`, `@` part tel quel dans le CSV → formule exécutée dans Excel | préfixer d'une apostrophe : `if (/^[=+\-@\t\r]/.test(s)) s = "'" + s;` avant l'échappement des guillemets (attention : un montant négatif `-12,50` ne doit PAS être préfixé — n'appliquer qu'aux champs texte) | sous-dossier `lib/export/` |
| F12g (assistent H1) | src/lib/assistent/auftragLauf.js:123-128 | l'app fermée pendant un ordre laisse sa ligne « Offen » pour toujours | voir `docs/revue-1111/assistent-hors-perimetre.md` (branche a/rev-assistent-1111, 4f3696138b) | sous-dossier `lib/assistent/` |
| G3-2 (ketten H-4) | src/lib/ketten/repository.js:366 et :650 | dossiers de chaîne ouverts sans `sid` ni identifiant : contexte gelé, « teilweise » | `fuehreBestaetigung` résout l'identifiant par le nom quand il manque (bancs voisins : a/mod-ketten-1111 @7fa6d8d) | sous-dossier `lib/ketten/` |
| G3-3 (ketten H-5) | src/lib/ketten/repository.js:261 | `abwesenheit_belegt` compte un Antrag refusé | filtrer sur le statut (genehmigt / beantragt) | sous-dossier `lib/ketten/` |
| G4 dokument | src/lib/dokument/ablage.js (versenden) | (faute routée par le chef de groupe 4) | — | sous-dossier `lib/dokument/` |
| G4 audit | src/lib/audit/quellen.js:56-57 | (faute routée par le chef de groupe 4) | — | sous-dossier `lib/audit/` |
| P002-5 (bloquant) | src/lib/files.js:190 | LN PDF → « entfernen » : le fichier est vidé, l'index refusé, l'entrée reste « hochgeladen ✓ » sur un fichier vide | encadrer `sSet(FILEINDEX_KEY, …)` d'un try/catch qui rend `false`, et n'effacer le fichier QU'APRÈS l'index accepté (ordre : index d'abord, fichier ensuite) ; banc `ln-entfernen-halb-geloescht` (a/parcours-002-1111 @c1b97df843) | files.js = chemin d'écriture des fichiers, modifié en ce moment par `a/lot-c-sid-1111` |

## Mise à jour (fautes routées après coup par les chefs de groupe 2 à 7)

Corrigées sur `a/rev-lib-1111` (voir le rapport de la revue pour les hash) : P010-1 = P020-F4, P020-F5, P016-F1,
P031-F2 (interrupteur `lohn_minute_streng`, AUS), P061-2 (banc), P027-7/8, P001-5, P072-2, F28, F16, ketten
(vorbereiten sur chaîne interrompue), ketten H-5, F12f, P081-2, P083-F5, P084-05.

| id | état | motif / voie juste |
|---|---|---|
| P004-02 (storage.js:2347/2366) | REFUSÉE dans storage.js | La file générique ne peut pas « échouer après le ok » sans changer TOUTES les écritures hors ligne. Voie juste (parcours 004) : `uebergabeBestaetigen` (src/modules/material/repository.js:1228-1243) en CAS strict — la collision remonte à `mitWiederholung` (storage.js:1691), qui rejoue le geste ; la précondition lève « bereits beantwortet » ; puis RPC neuve `material_uebergabe_beantworten` derrière un interrupteur AUS. Propriétaire : material. |
| rechteKatalog.js:105 (P069-02) | REFUSÉE ici, à livrer AVEC la migration | `standard: ["master", "fuhrpark", "chefin"]` fait rougir `src/__tests__/w4/w4-rechte-einheit-pglite.test.js` (« la Saat der Migration ist genau der Katalog ») tant que 20261111318000 n'est pas dans la même branche : à appliquer sur `a/rev-fuhrpark-1111`, une ligne pour une. |
| planMerge.js (P031-F1, P061-1, P091-1) | non touché | corrigé par le coordinateur sur `a/fix-planmerge-1111` @d868851dc4. |
| globalSuche.js (P020-F3/F9, P082-3, P085-6), konsequenzen.js (P020-F7/F15) | non touché | consignes contradictoires (00:20Z : « le coordinateur les reprend sur a/fix-lib-1111 ») : laissé au coordinateur pour éviter une collision. |
| 046-1 (src/supabase.js:288/353/1054-1064 + lib/kvEigen.js) | NON FAITE | demande un rejeu CAS après 42501 sur une clé « lue en part » ; src/supabase.js est hors src/lib. |
| P062-4 / 046-7 (src/supabase.js:60/229/282/571/905) | NON FAITE | hors src/lib ; la part lecture hors ligne de storage.js est faite (P020-F5 : plus aucune lecture réseau hors ligne depuis sGet/sGetViele). |
| 050-F4 / F4b (verlauf.js:1019/1030, verlaufNutzung.js:74-91) | NON FAITE | lire aussi la table quand `kvJournalOffen()` est faux, en modes kv/dual. |
| VL-R1 (`verlaufListeGezielt`, 14 jours) | NON FAITE | lecture ciblée de l'entrée d'origine. |
| P091-2 (storage.js:255 `versionVergessen`) | NON FAITE | effacer le spiegelstand et relire la version en fond (TRANCHÉ : une lecture de plus). |
| F23 (planung.js:193-196 `readWeek`) | NON FAITE | distinguer panne et absence. |
| F27 (storage.js:487 `sGetStand`, files.js:195) | NON FAITE | files.js est tenu par `a/lot-c-sid-1111`. |
| P083-F1 (assistent/auftragKatalog.js:163/174/206), P083-F2 (assistent/fachfragen.js:59/270), F12g (assistent/auftragLauf.js:123-128) | NON FAITES | — |
| ketten H-4 (ketten/repository.js:366/650) | NON FAITE | — |
| dokument/ablage.js (versenden), audit/quellen.js:56-57 | NON FAITES | description à reprendre du chef de groupe 4. |
| Décisions D1-D6 de l'audit lib | introuvables | elles ne sont pas dans la branche `a/mod-lib-1111` (seulement dans la transcription de l'audit) ; G1 (arrondi des absences payées) : POUR WILFRID. |
| Rouges déjà sur la base | hors périmètre | `src/modules/dokumentation/__tests__/buecher.test.js:636` (Kosten 175.885,22 € au lieu de 130.830,00 €) ; `src/__tests__/w2-datenschicht.test.js` (src/lib/echtzeitKarte.js, artefact à régénérer au train par `node scripts/echtzeit-karte.mjs`). |
