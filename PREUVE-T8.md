# PREUVE-T8 — relecture adverse H2-bis tour 8 (6d095f76b)

**Verdict : ACCEPTÉ.**
- Pas de bloquant ni de majeur. MA-1 et MA-2 du T7 sont corrigés.
- Quatre mineurs : mi-T8-1 à mi-T8-4. Aucun ne casse un geste et aucun ne fait perdre de saisie.

Modèle : cette relecture tourne en claude-opus-5-5. La clause 548 a été levée par Wilfrid, d'après la trace `coord/sync-fenetres:SYNC/GO.md` (ligne 116, entrée de 06:30 UTC), citée par le coordinateur. Je la cite telle quelle, je ne l'ai pas vérifiée auprès de lui.

## Identité
- origin/coord/h2-bis = **6d095f76b**. Il est en avance rapide depuis 4aeeb0f2c et compte trois commits : 71e15ed97, f27b777d9 et 6d095f76b.
- `git diff 4aeeb0f2c 6d095f76b | git patch-id --stable` → **a00ffe86804f**4ab6043edccae13e783db390271d. C'est conforme à l'annonce.
- App.jsx : `diff -U0 4aeeb0f2c 6d095f76b` donne exactement `@@ -116 +116` et `@@ -3945 +3945` (numstat 2/2). Ce sont deux remplacements purs.
- roles.js, styles.js et storage.js ne sont pas touchés. Aucun artefact LAUF-4 n'est touché.
- Invariants : App.jsx 22520 · roles.js 1901 · styles.js 21440.

## MA-2 · cherry-pick et merge-tree — CORRIGÉ
- 71e15ed97 porte `(cherry picked from commit 62365e7d6…)`.
- Les fichiers de 62365e7d6 moins ceux de 71e15ed97 donnent exactement les 2 json LAUF-4 (HERITAGE-LAUF-4.json, INVARIANTEN-LAUF-4.json).
- Pour chacun des 27 autres fichiers :
  - le contenu est identique à `62365e7d6:<fichier>` (`cmp`), sauf OfflineLeiste.jsx ;
  - le patch-id par fichier est identique, sauf OfflineLeiste.jsx.
- **Union d'OfflineLeiste juste.** Test : `git merge-file 4aeeb0f2c:OfflineLeiste 62365e7d6^:… 62365e7d6:…`.
  - Le seul conflit est l'insertion adjacente : `kaskaden` (hotfix) d'un côté, `einzeln` (tour 7) de l'autre.
  - Une fois les deux lignes gardées, le résultat est IDENTIQUE à `71e15ed97:OfflineLeiste.jsx`.
- f27b777d9 remonte `einzeln` sous `halt` (OfflineLeiste.jsx:48). Il reste avant le premier retour (:283), donc B-1 tient. Il n'y a plus d'insertion adjacente avec le hotfix (:75).
- merge-tree (`--write-tree --name-only`) :

| contre | sortie | conflits | de code |
|---|---|---|---|
| origin/v2-socle (71d168f34) | 1 | artefacts seulement | **0** |
| 78c7a3e0d | 1 | 14, tous artefacts LAUF-4 / gate-sweep.json | **0** |
| 0da52d588 | 1 | 17, tous artefacts | **0** |
| a1f95e4a4 (prod, train 22) | 1 | 18 artefacts + **1 banc** | **1 : voir mi-T8-2** |

## MA-1 · ausstandDatei statique — CORRIGÉ
- OfflineLeiste importe `dateiSichernUndBehalten, kollegenVersionBehalten, gestenMeldung, DATEI_FEHLER` statiquement.
- App.jsx:116 importe `* as ausstandDatei` et App.jsx:3945 l'utilise. Il n'y a plus aucun `import()` de ausstandDatei.
- **Build** (`vite build`, base / tête) :

| | 71e15ed97 (base du tour, après cherry-pick) | 6d095f76b (tête) |
|---|---|---|
| chunk `ausstandDatei-*.js` | oui (1 326 o) | **aucun** |
| INEFFECTIVE_DYNAMIC_IMPORT | 32, aucun pour ausstandDatei | 32, aucun pour ausstandDatei |
| code de la boîte (« Version des Kollegen behalten? ») | dans le chunk à part | dans `App-*.js` |

- **Coût sur le bundle de démarrage.** `App-*.js` est chargé au démarrage (lazy dans `index-*.js`, demandé à la première peinture) :

| fichier | 71e15ed97 | 6d095f76b | Δ |
|---|---|---|---|
| index-*.js | 362 484 o · gz 112 267 · br 94 482 | 362 484 o · gz 112 259 · br 94 263 | 0 o |
| App-*.js | 1 487 079 o · gz 447 824 · br 350 006 | 1 488 165 o · gz 448 048 · br 350 178 | **+1 086 o · +224 o gz · +172 o br** (+0,07 %) |
| ausstandDatei-*.js | 1 326 o · gz 802 | — | −1 326 o |
| total JS | 18 965 682 o | 18 965 442 o | −240 o |

- **Banc du lot `h2bis-tour8-sw`** : build de prod, vite preview, vrai /sw.js, Chromium, réseau coupé.
  - Tête : **3/3 verts**.
  - 71e15ed97 : **2 rouges / 3**, avec `mitCode: 0` et `fehlend: ["ausstandDatei-DnFN60Ka.js"]`.
- **Ma sonde de bout en bout, `sonde-t8/sonde-t8.mjs`** :
  - Le harnais T7 (vrai OfflineLeiste et FrageHost) est bâti en PRODUCTION, avec le vrai `public/sw.js` enregistré.
  - Les mêmes chunks que l'app sont présents (base : `ausstandDatei-ChsgakBJ.js` à part ; tête : aucun).
  - La page est chargée deux fois en ligne : `serviceWorker.controller` est actif.
  - Ensuite `ctx.setOffline(true)` : réseau coupé, confirmé par `requestfailed` sur toute requête réseau. Puis les gestes sont menés jusqu'au bout.

| geste, hors ligne | 71e15ed97 | 6d095f76b |
|---|---|---|
| Meine Version als Datei sichern | rien ; `FAILED /assets/ausstandDatei-ChsgakBJ.js` | **fichier 1**, boîte « Deine Version ist als Datei gesichert. Sie wird nie gesendet… », confirmée → « Eingabe verworfen — sie liegt im Papierkorb. », file vide |
| Version des Kollegen behalten | rien ; même FAILED | **boîte** « Version des Kollegen behalten? » sans rappel de fichier, confirmée → Papierkorb, « Eingabe verworfen… » |
| Kollege, panne forcée après la boîte (`echec.mjs`) | — | **« Nichts wurde verworfen »** à l'écran (100 ms → 2,5 s), saisie toujours en file, boîte refermée |

- Note : le champ `meldung` de `resultat-e2e-*.json` ne capte que les nœuds `[role=status]`, qui ne contiennent pas la phrase d'échec du geste. Pour l'échec, `echec.mjs` fait foi : il lit `body.innerText`.
- **Sonde vitest `sonde-t8/sonde-t8.test.js`** : c'est ma sonde T7 portée au mode statique.
  - Elle joue la poignée RÉELLE du tiroir, extraite d'App.jsx:3945 ; la seule réécriture est un `return` devant la chaîne.
  - T1d remplace le 404 du T7 : le module jette, et je vérifie le message par bouton.
  - T1g est nouveau et couvre mi-c.
  - Résultat : tête **11/11 verts** ; 71e15ed97 **7 rouges / 11** (les 7 T1 du tiroir).

## mi-a, mi-b, mi-c — TENUS
- **mi-a** : le mutant MK (catch muet du tiroir) est **tué** par le banc du lot (h2bis-tour8.test.js).
- **mi-b** : dans le tiroir, l'échec de « Kollege » dit « Nichts wurde verworfen » et ne parle plus de fichier. La phrase passe par `tt()` ; vérifié par la sonde T1d.
- **mi-c** : « Deine Version ist als Datei gesichert. » passe par `tt()`, et seulement après un fichier parti (T1g et la sonde de bout en bout).
- **Phrases** : `RAPPORTS/H2-TER/PHRASES.md` (sur origin/coord/h2-ter, commit 9bc673c2f) déclare la phrase neuve de mi-c et la réutilisation de « Nichts wurde verworfen ». Cette dernière existait déjà dans la base (`git grep` 4aeeb0f2c : OfflineLeiste, App.jsx, ausstandDatei.js, 2 bancs).

## Constats

### BLOQUANT
Aucun.

### MAJEUR
Aucun.

### MINEURS
**mi-T8-1 · ESLint : 2 erreurs nouvelles dans un banc du lot.** Ligne : `src/__tests__/h2bis/h2bis-tour7.test.js:13`.
- Le tour 8 a retiré le test mi-2 « dynamique partout » (renversé), mais a laissé `readdirSync, statSync` importés et inutilisés : 2 erreurs `no-unused-vars`.
- Sur 4aeeb0f2c, ce fichier : 0 erreur. Les sources touchées (OfflineLeiste, App.jsx, ausstandDatei, baustelleCascade, kaskade*) : 0 erreur.
- `eslint .` est déjà rouge à la base : 4aeeb0f2c → 175 erreurs ; 6d095f76b → 182.
  - +2 viennent du tour 8 : h2bis-tour7.test.js.
  - +5 viennent du hotfix 62365e7d6 repris à l'identique : hotfix-kaskade-tour6-la-marque-de-chat-survit.test.js ×4 et r32-kaskade-nachholen-nur-mit-planrecht.test.js +1. Ces fichiers sont identiques à 62365e7d6, ce n'est pas un défaut du cherry-pick.
  - Le constat reste donc mineur.
- Correction : retirer les deux noms de l'import.

**mi-T8-2 · merge-tree contre la prod a1f95e4a4 : un conflit hors artefact, sur un banc.** Fichier : `src/modules/verwaltung/__tests__/sim5-t6u-cascade-16-le-refus-se-propage.test.js:241`.
- Les deux côtés passent `toBe(2420)` → `toBe(2422)`, chacun avec un commentaire différent :
  - côté lot : 3c3577d6a, venu de la base de la branche ;
  - côté prod : 974376f61 (k3/rouges).
- Ce conflit n'est PAS du tour 8 : il est déjà présent avec 4aeeb0f2c. La valeur est identique des deux côtés, la résolution est triviale (un des deux commentaires).
- Contre v2-socle, la cible du train : aucun conflit de code.
- L'annonce « aucun conflit de code contre a1f95e4a4 » est donc inexacte à la lettre. Ce n'est pas un défaut du lot.

**mi-T8-3 · phrase fausse quand le fichier est parti puis que la suite jette.** Lignes : `OfflineLeiste.jsx:429` et `App.jsx:3945` (`art==="datei"?m.DATEI_FEHLER`).
- Scénario (`echec-datei.mjs`, prod, hors ligne) :
  - « Meine Version als Datei sichern » : le fichier part (dl = 1) ;
  - la boîte dit « Deine Version ist als Datei gesichert. » et on la confirme ;
  - `ausstandVerwerfen` jette (panne forcée).
- Résultat : « **Datei konnte nicht gesichert werden** — nichts wurde verworfen ». C'est faux : le fichier est sur l'appareil, et la boîte vient de le dire.
- Rien n'est perdu : la saisie reste en file. Le cas est rare, car `ausstandVerwerfen` rend ses refus au lieu de jeter (storage.js:1240-1266).
- Piste : « Nichts wurde verworfen » pour un rejet survenu après `dateiSichern`, ou une phrase qui distingue les deux temps.

**mi-T8-4 · le banc du lot ne garde pas le catch « Datei » du bandeau.** Ligne : `OfflineLeiste.jsx:429`.
- Le mutant M8f (`.catch(() => setMeldung(tt(DATEI_FEHLER)))` → `.catch(() => {})`) passe les 18 fichiers h2bis.
- Le défaut est antérieur, mais mi-3 exige « un échec se dit à l'écran, pour CHAQUE geste ».
- Un banc qui pinne la ligne, comme `h2bis-tour8.test.js:28` pour « Kollege », suffit.

## Rouges sur la base, verts sur la tête
- `h2bis-tour8.test.js`, joué sur 71e15ed97 : **4 rouges / 4**. Sur la tête : 4/4 verts.
- `h2bis-tour8-sw.test.js` : **2 rouges / 3** sur 71e15ed97, 3/3 verts sur la tête.
- Ma sonde vitest : 7 rouges / 11 sur 71e15ed97, 11/11 verts sur la tête.
- Ma sonde de bout en bout : 4/4 gestes morts sur 71e15ed97, 4/4 au bout sur la tête.

## Mutants (les miens)
- Tous ont été remis ; `git checkout` puis `git diff --quiet -- src` après chacun.
- Joués contre les 18 fichiers h2bis (hors -sw), arrêt au premier rouge. Sortie brute : `sonde-t8/resultat-mutants.txt`.

| mutant | changement | banc du lot |
|---|---|---|
| M8a = MK | tiroir : catch muet | tué (tour8) |
| M8b | bandeau : catch « Kollege » → console.warn | tué (tour8) |
| M8c | tiroir : « Kollege » dit DATEI_FEHLER | tué (tour8) |
| M8d | mi-c : rappel retiré | tué (tour8) |
| M8e | mi-c : rappel pour « Kollege » seul | tué (tour8) |
| M8f | bandeau : catch « Datei » muet | **survit** → mi-T8-4 |
| M8g | tiroir : échec sans « err » | tué (tour8) |
| M8h | tiroir : « Kollege » en échec dit « Eingabe verworfen » | tué (tour8) |
| M8i | bandeau : « Kollege » dit DATEI_FEHLER | tué (tour8) |
| M8j | bandeau : gestes inversés | tué (tour7) |

Bilan : banc du lot 9/10. Les sondes de bout en bout couvrent le comportement de M8f (`echec-datei.mjs`), mais pas en banc.

## Bancs, portes, build, ESLint
```
TZ=Europe/Berlin npx vitest run <fichier>, un à la fois, src/__tests__/h2bis (hors -sw) → 18 fichiers verts
TZ=Europe/Berlin npx vitest run src/__tests__/h2bis/h2bis-tour8-sw.test.js         → 3/3 verts (tête)
node scripts/v10/lauf4/liens.mjs --plan --controle; echo $?                         → 0 (7820 gestes, 4834 liens ouverts. Rien à relancer.)
node scripts/v10/lauf4/refus-motif-leer.mjs; echo $?                                → 0 (0 violation sur 7820 gestes)
vite build (tête, base 4aeeb0f2c, 71e15ed97)                                        → 0, 0, 0 ; 32 INEFFECTIVE chacun
npx eslint <sources touchées + bancs h2bis>                                         → 1 : 2 erreurs, h2bis-tour7.test.js:13 (mi-T8-1)
npx eslint .                                                                        → 1 : 182 erreurs (base 4aeeb0f2c : 175 ; +2 tour 8, +5 hotfix repris)
```
- Aucune connexion à la prod ni au staging. Les sondes de navigateur coupent tout hôte hors 127.0.0.1 (`ctx.route` → abort).
- Une passe de diagnostic (`dbg`, harnais bâti avec la config de l'app, rejeté ensuite) a tourné une fois sans ce filtre. Rejouée avec le filtre, elle ne tente aucune requête externe (`EXT: []`).
- Worktrees jetables dans le scratchpad, node_modules en lien symbolique, builds sous /dev/shm. Aucune branche de lot modifiée.
