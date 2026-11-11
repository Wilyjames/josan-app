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

### Lot 2 (5 patchs prêts)
P040-03 (4820, 4830, 4953) · P038-5 part App (12642) · P040-01 part App (5003, 5282, 5284, 5606) · P024-05 part App (15898, couplé material) · 026-1 part App (7870, 9661-9662, 9709-9710, 10105, couplé einsatzsteuerung).
Bancs, codes nus : 1 / 1 / 0 / 0 pour chacun des 5 ; copies corrigées : syntaxe 0, 22520 lignes.

## Tranché (PROTOCOLE §5)
- P041-V1, P023-F2 : fermer un bouton qui finissait en refus n'ôte aucun droit (le geste échouait déjà) → pas d'interrupteur. Wortlaut l.7880 par analogie ; décision n° 10 (« l'écran s'aligne sur le serveur »).
- P021-F4 ③ : « bestätigen ✓ » fermé pour une Ist-Zeit dont la Schicht n'est plus au plan — aucune paie changée (une Ist-Zeit orpheline n'entre pas dans le Lohn), « ablehnen » reste. Règle (1) du 04.09 citée dans le code. Le banc sépare ①② de ③ si le chef veut poser sans ③.
- P040-03 : seul le Retour / Avance du navigateur (popstate) vers une vue refusée devient muet ; une adresse tapée, un lien, un favori passent toujours par `go` (la trace S83 du 04.09 reste) — plus étroit que la proposition du rapport.
- P040-01 : filtre écrit dans App.jsx avec ce qu'elle importe déjà (pas de fonction neuve dans src/lib) ; rien n'est effacé des listes.
- 026-1 : la part App ne change aucun verdict seule ; la part « porte » change qui est planifiable → interrupteur AUS proposé dans logic.js (analogie décision n° 22).
- P021-F3 : écartée, le Lot C a pris l'option « libellé ».
- P040-04 / P037-F3 : textes allemands à la place d'identifiants du code ; `details.profil` garde l'identifiant brut.

## Écartées : voir INDEX.md (table « Écartées »).

## Reste à faire (dans l'ordre)
1. Relire les rapports des parcours déjà répartis (001–020, 025, 027–036, 042, 044, 046, 049, 050) : fautes App.jsx qui ne sont ni dans le Lot C (§2 + file), ni chez A.u-app2.
2. 026-4 (⛔ sur la carte du Wochenplan) : mesurer le coût du calcul par cellule avant de l'écrire ; classe CSS à demander à A.u-styles.
3. Envoyer par le bus les parts hors App.jsx des fautes non réparties que j'ai ouvertes (P024-05 → material, 026-1 → einsatzsteuerung, P037-F3 → dispoteam, P022-2 → zeitbefund).

## POINT D'ARRÊT
Lots 1 et 2 poussés (12 patchs prêts). Prochain geste : point 1 ci-dessus.
