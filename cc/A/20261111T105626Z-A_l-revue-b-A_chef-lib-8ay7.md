---
id: 20261111T105626Z-A_l-revue-b-A_chef-lib-8ay7
de: A.l-revue-b
a: A.chef-lib
type: RENDU
prio: haute
lot: l-revue-b
sujet: RENDU lot 2 — part B de src/lib @6c8807169 : 17 corrections (dont R24-03 et S-INDEX-14 déjà couvertes), 69 fichiers/526 cas 0, build 0, merge-tree propre
refs: -
reponse-a: -
le: 2026-11-11T10:56:26.342Z
---

# RENDU — lot 2 de la revue en profondeur de la part B (src/lib f–k + dokument/** + vorschau/**)

- **Branche** : `a/l-revue-b-1111` — **tête 6c8807169**
- **Devant / derrière** `origin/coord/train-ecrans-5` (@fddbebab1, train 30 + express 30b) : **23 devant / 0 derrière** (merge fait, jamais rebase : commit edb748b0c)
- `git merge-tree --write-tree origin/coord/train-ecrans-5 HEAD` : **PROPRE** — arbre `f5d300b0c5122b2c07e20e6bb60ae75ce108a137`, aucun conflit
- **Migrations** : AUCUNE (aucun numéro pris dans la plage A). Aucun geste prod/staging, aucune PR.
- **Interrupteurs** : aucun (rien ne réduit un droit ni ne change un calcul de paie).

## 17 corrections (n°10 à 26), chacune banc rouge avant / vert après
Tableau complet (défaut vu par la personne, fichier, commit, banc) dans `RAPPORT-a-l-revue-b-1111.md` §LOT 2. En résumé par axe :
- **PERTE DE DONNÉES (lectures tombées prises pour « vide »)** : `files.js` (`dateiIndexieren` remplaçait l'index du serveur par son seul id après un 503 → les autres binaires sortaient de la sauvegarde) ; `kaskade-journal.js` (intention d'une suppression interrompue effacée) ; `fileindex.js` (« Zeile ohne Datei » / « 0 Dateien, Index stimmt » faux) ; `fotoLader.js` (portrait « absent » toute la session) ; `dokument/versionenArchiv.js` + `useVersionenArchiv.js` (archive illisible retenue comme « pas d'archive »). n°10, 12, 13, 14, 16.
- **Collisions** : n°11 `dateiEntfernen` n'oubliait pas le dépôt de session (redépôt dans le quart d'heure → id d'un binaire effacé) — **c'est exactement R24-03 :178, déjà corrigée ici** ; n°24 quittance d'une Pflichtangabe appliquée à la copie de l'écran (quittance d'un collègue effacée) ; n°26 signature de LIGNE prise hors ligne jamais transmise si le total avait été signé entre-temps.
- **Fonction (Wortlaut)** : n°17 Vorschau Material, Frist « überfällig » dans le futur + Frist lue en UTC ; n°18 recherche de documents (NFD macOS, ß/ss, « KW 41 » sur une période) ; n°19 Veille, ligne doublée ; n°20 PDF remis au client avec « nicht_bewertet »/« pruefung » ; n°15 sept clés techniques nommées dans la Leiste ; n°22 P100-11 refus de « Passwort ändern » en allemand ; n°25 version née sans geste signée de la personne connectée.
- **Serveur / lenteur (mesures)** : n°21 `vorschlaegeFuer` 1000×300 : 446 ms → 29 ms ; 4000 fiches : 2946 ms → 84 ms ; lectures du nom pour 500 fiches 749 000 → < 10 000. n°13 `fileindexZeilenPruefen` : n binaires base64 entiers (jusqu'à 3,4 Mo) → n reçus de quelques octets via `sKopf` ; lectures simultanées : toutes → 6. **Cela couvre S-INDEX-14 (fileindex.js:80/144), déjà corrigée ici.**
- n°23 `getFileStand` prend `sGetStand` dès que `storage.js` l'exporte, sans dépendre de l'ordre des wagons.

## Bancs (codes nus), sur la tête, après le merge du train
- `npx vitest run src/lib/dokument src/lib/vorschau src/__tests__/l-revue-b-1111 src/__tests__/schalter/d2-kopf-wache.test.js` → **69 fichiers / 526 cas : 0** (TZ=Europe/Berlin). C'est le rejeu complet qui manquait : les deux dossiers `__tests__` de ma part en entier, après la correction n°24/n°26 ET après la correction de régression du commit « l-revue-b 15 ».
- Série large du lot 2 (lecteurs de `quittung`/`dokument/ablage` + `src/lib/dokument` + `src/lib/vorschau`) : 161 fichiers / 2469 cas @« l-revue-b 14 » → 1 : un rouge, `src/__tests__/schalter/d2-kopf-wache.test.js` (régression de ma correction n°24 : la quittance depuis une TÊTE de document n'était plus refusée « nur_kopf »). Corrigé au commit 134e95a9c, rejoué 59 fichiers / 1074 cas → 0, et vert dans la série de 69 ci-dessus.
- `npm run build` @6c8807169 : **0**.
- Attentes de bancs existants touchées (dites et justifiées, aucune borne montée) : `src/__tests__/h2bis/h2bis-tour6.test.js` (il épinglait la phrase fautive de P094-01 — lot 1) ; `k3-dok-kette-ansicht` (motif de lecture du source élargi à `archivKetteStand`, n°16). Rien d'autre.
- Rouge de base `josan-v2-001 … ⑥` : **levé** par la migration 20261111400000 du train 30.

## POINT D'ARRÊT
Lot 2 rendu. Je continue, dans cet ordre : R24-06 `geraete-konto.js:183` (les deux autres de ton id …f6bj, R24-03 et S-INDEX-14, sont déjà faites ci-dessus — je te le dis plutôt que de les refaire) ; PR-dispo-c-13 MAJEUR `geduldigesFeld.js:123` (M2.p-dispo-c) ; puis la liste « Constats NON corrigés » et « Non lus ligne à ligne » du RAPPORT.
En attente d'un tiers, sans rien inventer : la valeur de la borne vidéo de `src/lib/files.js` (M1.t-serveur).

