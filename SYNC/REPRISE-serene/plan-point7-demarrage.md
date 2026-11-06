# Plan — point 7 du lot lenteur : l'écran bloqué 30 s au démarrage (serene/H3, 06.11.2026)

Sans code. Mesure reprise de `coord/lenteur:docs/AUTOPILOT/VT2609/LAUF-4/TABLEAU/LENTEUR.md` (point 7) et relue sur d61b5c158.

## Le fait
- `setLoaded(true)` (App.jsx:1636) attend sept lectures lancées ensemble par `bootVorab` (ladeplan.js:223) : index, fenêtre des semaines, `sd`, `zust` (25 clés groupées, `BOOT_ZUSTAND`), `mig`, `lohn`, `ui`. La plus lente fixe l'écran.
- Une lecture qui ne répond pas est coupée par `mitLeseFrist` (storage.js:2519) au bout de `SCHREIB_FRIST_MS` (30 s) ; elle devient alors une lecture TOMBÉE : repli (miroir/copie/`fb`), version effacée (storage.js:492), Lesefehler posé, bandeau.

## Le piège (pourquoi « repli à 8 s » ne suffit pas)
- Une lecture tombée efface la VERSION de la clé : l'écriture suivante part SANS CAS (upsert). Les écrivains de module gardés par H3 relisent avant d'écrire et refusent — mais l'App écrit aussi depuis l'ÉTAT REACT posé au démarrage (sSet/sSeriell/spiegelSchreiben sur des clés de `BOOT_ZUSTAND` : durchfuehrung ×2, hinweise, brett, brettack, anwesen, au moins). Si `zust` rend le repli à 8 s, l'état React porte le repli, et le premier geste qui réécrit cette clé depuis l'état écrase le serveur. C'est exactement la perte que H3 interdit.
- Donc : à 8 s, on peut MONTRER, pas laisser ÉCRIRE ce qui n'est pas arrivé.

## Le plan (4 étapes, chacune rouge → vert, aucune ligne décalée)
1. **Délai de démarrage dans `bootVorab`** (ladeplan.js, fin de fichier ; 0 ligne App.jsx si l'appel garde sa forme) : chaque lecture du boot rend au plus tard à 8 s ce qu'une lecture tombée rend aujourd'hui (repli + Lesefehler), et marque la clé « en retard ». La vraie lecture continue en fond (elle n'est PAS coupée à 8 s). Coût : ~0,5 j. Banc : une lecture à 30 s → écran métier ≤ 8 s, bandeau visible.
2. **Écritures verrouillées tant que la clé est en retard** : toute écriture d'une clé marquée « en retard » est REFUSÉE nommée (« … wird noch geladen — nichts gespeichert, bitte gleich erneut versuchen »), quelle que soit la voie (sSet/sSeriell/spiegelSchreiben). Le verrou vit dans un module neuf consulté par la porte d'écriture → touche storage.js (1 ligne, sur une ligne existante) : à coordonner avec h2-bis (+498 lignes). Coût : ~1 j. Bancs : pour chacun des 6 écrivains App.jsx identifiés + un écrivain de module, « clé en retard → aucun octet écrit ».
3. **Arrivée de la vraie valeur** : à l'arrivée (ou à l'échec final à 30 s), la clé quitte l'état « en retard » ; si la valeur est arrivée, elle est POSÉE dans l'état React par le même setter que le boot (le contrat de `bootVorab` rend déjà une promesse par lecture) et le Lesefehler retombe ; si elle a échoué, on reste dans la sémantique actuelle de la lecture tombée (version absente, gardes H3). Touche App.jsx : 1 à 2 lignes existantes (1517, 1636) → jeton App.jsx nécessaire. Coût : ~1 j. Banc : la valeur tardive remplace le repli à l'écran, sans écriture.
4. **Recensement** : banc statique qui liste les écrivains des 25 clés de `BOOT_ZUSTAND` + `sd`/`lohn`/`ui` (comme le recensement verwaltung) et exige que chacun passe par la porte de l'étape 2 ; tout nouvel écrivain rougit. Coût : ~0,5 j.

Total : ~3 j, 1 jeton App.jsx (2 lignes), 1 ligne storage.js (après h2-bis). Risque restant : un écran qui affiche « vide » une clé en retard (lecture seule, bandeau présent) — c'est le comportement actuel d'une lecture tombée, pas une perte.

## Ce que je ne recommande PAS
- Repli à 8 s sans verrou d'écriture (perte certaine au premier geste sur state:durchfuehrung / brett / hinweise / anwesen).
- Couper la lecture à 8 s (`mitLeseFrist` plus court) : elle tomberait pour de bon, la valeur ne reviendrait qu'au prochain temps réel.
- Mettre le repli dans le miroir ou le marquer « frais ».

## Décisions demandées
- (a) délai : 8 s ? (b) texte allemand du refus d'écriture ; (c) ordre vis-à-vis de h2-bis (storage.js) ; (d) jeton App.jsx pour l'étape 3.
