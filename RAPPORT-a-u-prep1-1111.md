# RAPPORT — A.u-prep1 (branche a/u-prep1-1111)

Poste : préparateur App.jsx, fautes des parcours 001–050. Je n'écris JAMAIS dans `src/legacy/App.jsx` : chaque faute a son fichier `PATCHS-APPJSX/<faute>.md` (ligne, AVANT, APRÈS, même nombre de lignes) et son banc `src/__tests__/u-prep1-1111/<faute>.rouge.test.js`. Le porteur (A.u-app1 puis A.u-app2) applique.
Base : `origin/claude/coord-trains-27-28-pamhni` @2a8b95bc09 (candidate du train 30). Lignes relevées aussi sur `origin/a/u-app1-1111` @7db290422.

Invariants (je ne touche à aucun des trois) : `src/legacy/App.jsx` 22520 · `src/styles.js` 21440 · `src/lib/roles.js` 1901.

## Outils (dans mes fichiers)
- `PATCHS-APPJSX/appliquer.mjs <source> <sortie> <faute.md>…` : applique un patch, refuse si l'AVANT ne se trouve pas UNE fois mot pour mot ou si le nombre de lignes bouge. Sert à fabriquer la copie corrigée hors dépôt (moi) et à poser le patch (porteur).
- `src/__tests__/u-prep1-1111/_app.js` : socle des bancs (méthode du Lot C : exécute les vraies lignes d'App.jsx trouvées par leur contenu) ; `UPREP1_APP=<fichier>` = juger une autre App.jsx.
- Méthode de preuve par patch : banc sur l'App.jsx du train → rouge ; sur celle d'u-app1 → rouge ; sur la copie corrigée d'u-app1 → vert ; sur la copie corrigée du train → vert ; la copie corrigée entière se compile (oxc) ; 22520 lignes.

## Fait — état par faute : `PATCHS-APPJSX/INDEX.md` (fait foi)

### Lot 1 (7 patchs prêts)
P041-V1 (5732) · P041-V2 (12724) · P040-04 (4716) · P037-F3 part App (4713) · P023-F2 (18970) · P045-2 part 13337 (+ import 593) · P021-F4 (6425, 6426, 6436).
Bancs, codes nus (avant train / avant u-app1 / après u-app1 / après train) : 1 / 1 / 0 / 0 pour chacun des 7.
Les 7 ensemble sur la copie d'u-app1 : `appliquer` 0, syntaxe 0, `npx vitest run src/__tests__/u-prep1-1111/` → 0 (7 fichiers, 27 tests) ; sur l'App.jsx actuelle → 1. `npx eslint src/__tests__/u-prep1-1111/ PATCHS-APPJSX/appliquer.mjs` → 0.

## Tranché (PROTOCOLE §5)
- P041-V1, P023-F2 : fermer un bouton qui finissait en refus n'ôte aucun droit (le geste échouait déjà) → pas d'interrupteur. Wortlaut l.7880 par analogie ; décision n° 10 (« l'écran s'aligne sur le serveur »).
- P021-F4 ③ : « bestätigen ✓ » fermé pour une Ist-Zeit dont la Schicht n'est plus au plan — aucune paie changée (une Ist-Zeit orpheline n'entre pas dans le Lohn), « ablehnen » reste. Règle (1) du 04.09 citée dans le code. Le banc sépare ①② de ③ si le chef veut poser sans ③.
- P040-04 / P037-F3 : textes allemands à la place d'identifiants du code ; `details.profil` garde l'identifiant brut.

## Écartées : voir INDEX.md (table « Écartées »).

## Reste à faire (dans l'ordre)
1. Non répartis, encore à préparer : P021-F3 (6234, base du Cockpit), P038-5 (pluriel Monat), P040-03 (4830 retour silencieux), P040-01 part App (5282/5284/5606, dépend de `merkSichtbar` dans src/lib → A.l-revue), P026-4 (6484/6545/6723, + CSS chez A.u-styles), P026-1 part App (7870/9662/9710, dépend de logic.js:435/532 einsatzsteuerung), P024-05 part App (15898, dépend de material/repository.js:805).
2. Relire les rapports des parcours déjà répartis (001–020, 025, 027–036, 042, 044, 046, 049, 050) : fautes App.jsx qui ne sont ni dans le Lot C (§2 + file), ni chez A.u-app2.

## POINT D'ARRÊT
Lot 1 poussé (7 patchs prêts). Prochain geste : point 1 ci-dessus, en commençant par P040-03 et P038-5.
