# BESOIN COMPTE 1 — rouges-tete (lot I126, ROUGES-TETE-PATCHS-C1, compte 2, 19.12.2026)

Tête : `reprise/pose-1218-n-essai` @ 5b7489ad20. Deux bancs des fenêtres C1 sont rouges sur la tête à cause d'importeurs déjà
livrés et légitimes : leur liste d'exceptions n'a pas suivi. Ces deux patchs ne touchent que les **bancs** : aucun code d'app,
aucune clé. Chaque garde reste **étroite**, fichier par fichier, et rien n'est élargi par motif. Prouvés dans un arbre jetable ;
`git apply --check` passe sur la tête.

## 01 — `src/modules/v2/anschluss/__tests__/lot6-konvergenz-1218.test.js` (zone V2-RACCORD)

Le test fautif : « hors de v2/, le modèle V2 n'est lu QUE par anschluss ou les écrans v2/ansicht ». Il contient **deux rouges** :

1. `src/supabase.js` et `src/components/FaulerBildschirm.jsx` → `kern/appTor.js` (A61 #121). `zeit.test.js` (« AUS = l'app
   identique ») les déclare déjà, lot6 non. Patch : les deux entrées sont ajoutées à `PUR_NAMENTLICH` (cible `kern`),
   **comme dans zeit.test**, avec les mêmes vérifications étroites que les exceptions voisines :
   - `supabase.js` n'a qu'une ligne v2, `from "./modules/v2/kern/appTor.js"` ;
   - `FaulerBildschirm.jsx` n'a qu'une ligne v2, `from "../modules/v2/kern/appTor.js"` ;
   - le code de `kern/appTor.js` n'a aucun import : la porte ne lit rien, l'app y dépose.
2. Trouvé en chemin : `src/hooks/useC2Quellen.js`. L'exception étroite de la ligne 113 attendait encore les imports directs
   `kanal/chatEreignis.js` et `kanal/einmal.js`. Depuis V2 F16 (c2-chat-ereignis + c2-relecture), le fichier passe par le
   relais `ansicht/kanal/chatHost.js`, et zeit.test le déclare ainsi. Patch : l'attente est remise au nouvel état exact (une
   seule ligne, `from "../modules/v2/ansicht/kanal/chatHost.js"`). Ce n'est pas un élargissement : `ansicht/` était déjà permis
   par la règle générale.

Preuve, chaque fichier lancé seul, `--maxWorkers=1`, en TZ=UTC et en TZ=Europe/Berlin :
- avant : 9/10 (1 test rouge, les 2 causes ci-dessus) ;
- après : 10/10 ; `zeit/__tests__/zeit.test.js` 33/33 inchangé.

## 02 — `src/modules/v2/zeit/__tests__/zeit-audit13-1219.test.js` ⑥ (garde des importeurs d'audit13)

`src/modules/v2/quellen/widerspruchLage.js:18` importe `schluesseNachQuellen` d'`audit13.js` (A42 QUELLEN, 40ade67b36), derrière
`fix:quellen_widerspruch_1219` AUS. Patch : le fichier est ajouté aux importeurs permis, **comme `zeit/schlussFolge.js`**
(A16), avec sa clé et son banc en commentaire.

Pourquoi pas « passer par schlussFolge » : `schlussFolge.js` n'est pas un relais d'`audit13`. Il expose
`schluesseNachZustand(schluesse, quellen {nom → état})`, qui n'a pas la même API (états déjà calculés, sans `jetzt`).
Rebrancher `widerspruchLage` changerait du code QUELLEN, et rien n'en fait une règle de couche : `quellen/` n'est pas dans
les couches de 16.1 §1b. Si C1 préfère cette voie, c'est un correctif de code chez QUELLEN, pas un patch de banc.

À noter : la branche `reprise/c2-seul-zeitband-1219` (940368998b) ajoute à cette même ligne l'exception
`ansicht/zeit/V2ZeitBand.jsx`. Les deux ajouts se suivent sur la même ligne : si les deux entrent, un conflit textuel est
possible, et il se résout en gardant les deux `&& !p.endsWith(…)`.

Preuve, en UTC et Berlin :
- avant : 9/10 (⑥ rouge : `widerspruchLage.js`) ;
- après : 10/10 ; `quellen/__tests__/widerspruch-lage-a42-1219.test.jsx` 5/5 inchangé.

## Application

```
git apply docs/plan-1217/compte2/besoins/rouges-tete/01-lot6-apptor-chathost.patch
git apply docs/plan-1217/compte2/besoins/rouges-tete/02-zeit-audit13-widerspruchLage.patch
```
