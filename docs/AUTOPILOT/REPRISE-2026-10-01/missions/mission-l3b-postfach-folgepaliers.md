# Mission L3b — Le Leistungsnachweis-Postfach, les paliers APRÈS L3 (concept Postfach v1, §7 à §13)

## Ce qui fait foi
Wortlaut 266 et ses compléments ; Wortlaut 274 (la version 1 fait foi) ; Wortlaut 276 (tous les concepts s'exécutent jusqu'au bout). Texte : docs/KONZEPT-LEISTUNGSNACHWEIS-POSTFACH-2026-09-30.md (version 1). L3 a exécuté les paliers 1 et 2 (§2 à §6 : identité commune, l'écran, le suivi contenu / preuves / décision, la Zuordnung unique, les quatre tris). Tu exécutes la suite : §7 le radar des LN attendus, §8 une file commune avec une prochaine action, §9 une intelligence qui montre ses raisons, §10 les gestes et leurs limites, §11 les vues de chacun et leurs droits, §12 la passerelle classique et la migration, §13 la scène qui résume le parcours ; §14 les recettes ; §15 les arbitrages (à poser à Wilfrid, jamais tranchés par toi). Lis le concept EN ENTIER d'abord, puis le rapport de L3 (`AGENTS.md`, la branche `worktree-wf_ec874c74-53e-1`), puis la tête fusionnée.

## Le contexte de l'app
Tout ce que L3 a livré dans `src/modules/ln/` (source unique du Postfach, portes `zuordnen`, `papierLnAnlegen`, `akzeptieren`, `korrekturAnfordern`, `kwSchliessen`, lecture « Deckung », écran, section LN du Baustellen-Postfach) ; `dokumentLeser` de K0 (`src/lib/dokument/leser.js`) ; la file unique de décision (`src/lib/entscheidungen.js`) pour §8 ; `lnwVorbereiten` et `lnwPerioden` pour §7 ; la matrice `roles.js` pour §11 ; le flux classique `state:ln` et sa passerelle (`postfachAdapter.js` si L3 l'a nommé ainsi) pour §12 ; le registre des obligations S1 s'il est fusionné (le radar des LN attendus en est une lecture).

## Ce que tu livres
Les sections §7 à §13 telles qu'écrites, chacune avec ses bancs à deux étages et son ancre au registre des écrans ; le radar des LN attendus comme règle de la file (jamais une seconde file) ; §9 : chaque proposition dit ses raisons et ses sources ; §12 : la passerelle lit, elle ne crée ni copie ni signature déduite ; §13 : la scène du concept rejouée sur un monde inventé comme recette. Rien de la §15 n'est tranché par toi : tu listes les arbitrages dans `offen`.

## Règles
Arbre séparé, jamais `git push`, commits fréquents en français, WIP nommé ; tu ne touches PAS `src/legacy/App.jsx` (lignes à poser au rapport) ; aucune donnée personnelle ; gardes jamais affaiblies ; `x || {}` interdit ; `null` ≠ `[]` ; S38 ; six langues ; Gate Sweep zéro rouge ; bancs ciblés seulement. Rapport : branche, sha, fichiers, bancs, api, offen, resume.
