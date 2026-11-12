# Mission L3b — Le Leistungsnachweis-Postfach, les paliers APRÈS L3 (concept Postfach v1, §7 à §13)

## Ce qui fait foi
Wortlaut 266 et ses compléments ; Wortlaut 274 (la version 1 fait foi) ; Wortlaut 276 (tous les concepts s'exécutent jusqu'au bout). Texte : docs/KONZEPT-LEISTUNGSNACHWEIS-POSTFACH-2026-09-30.md (version 1). L3 a exécuté les paliers 1 et 2 (§2 à §6 : identité commune, l'écran, le suivi contenu / preuves / décision, la Zuordnung unique, les quatre tris). Tu exécutes la suite : §7 le radar des LN attendus, §8 une file commune avec une prochaine action, §9 une intelligence qui montre ses raisons, §10 les gestes et leurs limites, §11 les vues de chacun et leurs droits, §12 la passerelle classique et la migration, §13 la scène qui résume le parcours ; §14 les recettes ; §15 les arbitrages (à poser à le propriétaire, jamais tranchés par toi). Lis le concept EN ENTIER d'abord, puis le rapport de L3 (`AGENTS.md`, la branche `worktree-wf_ec874c74-53e-1`), puis la tête fusionnée.

## Le contexte de l'app
Tout ce que L3 a livré dans `src/modules/ln/` (source unique du Postfach, portes `zuordnen`, `papierLnAnlegen`, `akzeptieren`, `korrekturAnfordern`, `kwSchliessen`, lecture « Deckung », écran, section LN du Baustellen-Postfach) ; `dokumentLeser` de K0 (`src/lib/dokument/leser.js`) ; la file unique de décision (`src/lib/entscheidungen.js`) pour §8 ; `lnwVorbereiten` et `lnwPerioden` pour §7 ; la matrice `roles.js` pour §11 ; le flux classique `state:ln` et sa passerelle (`postfachAdapter.js` si L3 l'a nommé ainsi) pour §12 ; le registre des obligations S1 s'il est fusionné (le radar des LN attendus en est une lecture).

## Ce que tu livres
Les sections §7 à §13 telles qu'écrites, chacune avec ses bancs à deux étages et son ancre au registre des écrans ; le radar des LN attendus comme règle de la file (jamais une seconde file) ; §9 : chaque proposition dit ses raisons et ses sources ; §12 : la passerelle lit, elle ne crée ni copie ni signature déduite ; §13 : la scène du concept rejouée sur un monde inventé comme recette. Rien de la §15 n'est tranché par toi : tu listes les arbitrages dans `offen`.

## Règles
Arbre séparé, jamais `git push`, commits fréquents en français, WIP nommé ; tu ne touches PAS `src/legacy/App.jsx` (lignes à poser au rapport) ; aucune donnée personnelle ; gardes jamais affaiblies ; `x || {}` interdit ; `null` ≠ `[]` ; S38 ; six langues ; Gate Sweep zéro rouge ; bancs ciblés seulement. Rapport : branche, sha, fichiers, bancs, api, offen, resume.

## Deux obligations ajoutées le 01.10, après la livraison de K1 (fenêtre 3) et du palier 1 et 2 (agent L3)

1. **Un rangement est un Zeiger, jamais une seconde fiche.** La clause 266 demande que le tri fait dans l'un des deux Postfächer se retrouve dans l'autre, et cela ne demande AUCUNE synchronisation de copies : la Zuordnung est un Zeiger, et l'autre écran le lit au même endroit. Le tri lit donc `zeiger[]`, et rien ne duplique une fiche pour la ranger deux fois.
2. **Un Zeiger non confirmé ne prouve aucune couverture.** Le registre de K1 propose des rattachements (`bestaetigt: false`) : ils ne doivent jamais compter dans la couverture. Le modèle porte `zeigerBeweisend` (`src/lib/dokument/register.js`) : emploie-la, ne refais pas le filtre. C'est la règle des trois états appliquée aux rattachements, proposé n'est pas confirmé et confirmé n'est pas vérifié.

Et la convergence que l'agent L3 avait laissée en attente est désormais possible : une pièce passée au registre rend `wurzelArt: "persistent"` avec une racine STABLE, là où K0 marquait `"abgeleitet"`. Le rangement et la complétude peuvent donc tenir sur cette identité. La ligne de partage reste celle qu'il a proposée et que la fenêtre 1 retient : le lecteur du Datencenter dit ce qu'un document EST, `postfach.js` dit ce qu'un Leistungsnachweis SIGNIFIE.
