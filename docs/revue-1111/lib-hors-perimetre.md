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
