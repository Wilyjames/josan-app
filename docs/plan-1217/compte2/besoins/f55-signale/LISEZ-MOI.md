# F55 · signale.test.js rouge sur la pose n à cause de 503600 (C2-PATCHS-EN-CHAINE-N, lot I48, 19.12.2026)

Zone `planspiel1215` : en lecture seule pour le compte 2. Le correctif est donc un PATCH à poser par le compte 1 (`git am`).
Le banc importe `lib/roles.js`, qui importe `lib/lohnKontoProfile.js`. L'import est cité ici ; la cible n'a pas été ouverte.

## Diagnostic

- Le test : `src/modules/planspiel1215/lesen/__tests__/signale.test.js:64-75`, « EREIGNIS_ALT = la liste d'hier de
  zwilling_ereignis_profile (dernier corps, 20261213170000) ».
  - Ligne 66 : il prend la DERNIÈRE migration qui définit `zwilling_ereignis_profile`.
  - Ligne 67 : il exige que ce soit 170000.
- La cause : `20261219503600_v2_chat_ereignis.sql` (V2 F16, **compte 2**, `reprise/c2-chat-ereignis-1219` @ cc0e8ad3db) redéfinit cette
  fonction après 170000. Elle ajoute `chat_problem`, sous sa propre clé `zwilling:chat_ereignis_1219`.
  - Erreur : `expected '20261219503600_v2_chat_ereignis.sql' to be '20261213170000_zwilling_concept_reste.sql'`.
- Rouge déjà sur d740a110be nu, en UTC et en Berlin (1 rouge sur 27), puis sur la chaîne complète. Ce n'est pas un effet des patchs.
- Pourquoi ce n'est pas un défaut de l'app : dans 503600, les 11 entrées d'hier sont identiques mot pour mot. Le seul ajout,
  `chat_problem`, passe par `case when public.zwilling_chat_ereignis_an() then … end`, donc la clé AUS donne la liste d'hier.
  `EREIGNIS_ALT` (signale.js) reste juste.

## Patch `01-f55-signale-503600.patch` (banc seul)

- 503600 est nommée (`SPAETER`). La référence « d'hier » reste 170000.
- Toute autre migration plus récente qui définit la fonction rend le banc rouge.
- Pour chaque migration nommée, le banc vérifie trois choses :
  - les entrées d'hier y sont identiques ;
  - chaque entrée neuve passe par la porte d'une clé `zwilling_*_an()` ;
  - la clause `p_art in ('krankmeldung', 'arbeitsunfall', 'ausfall')` est toujours là.
- Sans lookbehind, sans `<select>`, sans px.

## Preuve (chaque fichier lancé seul, `--maxWorkers=1`)

- d740 nu : 1 rouge sur 27 (UTC et Berlin) → avec le patch : 27/27 (UTC et Berlin).
- Chaîne complète (voir le rapport PATCHS-EN-CHAINE-N) : vert en UTC et en Berlin.
- Contre-épreuves sur d740 + patch, sur une copie de 503600 :
  - la porte de clé est retirée de `chat_problem` → rouge (« chat_problem … to match /when 'chat_problem'\s+then case… ») ;
  - `ausfall` perd `einsatzleiter` → rouge (liste d'hier différente).

## BESOIN COMPTE 1

`git am docs/plan-1217/compte2/besoins/f55-signale/01-f55-signale-503600.patch`. Il s'applique sur d740a110be comme sur la chaîne.
