# H9 (42) · « en EIN, maKatalog-*.js part APRÈS l'ancre ma-tabbar » — VERDICT : la cible EST tenue au 42
M6.PERF, 14.11 18:55Z. Aucune ligne de code changée, rien poussé sur le dépôt.

## La cause de la mesure contraire (nav37, 18:42Z, −8,6 / −9,3 ms)
Arbre mesuré : m4/t41-perf-1114@850f0d4ca0. Sur cet arbre, `src/data/backendFlag.js` n'appelle PAS
`perfStartLeserSetzen` (git grep : 0). C'est la ligne de bus T41/H4 (travail/M4/lignes/T41/H4.txt) qui pose le
lecteur d'interrupteur, et elle n'est appliquée que dans les candidats. Sans elle, `perfSchalterAn()` rend
toujours faux : la clé `perf:ma_heute_wartet` ne PEUT PAS s'allumer, et la phase « EIN » était un AUS.
D'où le même écart sous AUS et sous EIN. RAPPORT-H9.md (t42-h9@4c3647bf27) l'écrivait déjà : « sans la ligne
du bus le lecteur n'est pas posé et la clé ne peut pas être allumée du tout ».

## La mesure sur le candidat 42 (m4/train42-cand-v2-1114@30d8f7acd0)
- `backendFlag.js` l.20 : `perfStartLeserSetzen((d) => schalterAn(d) === true);` en code VIVANT (col. 596 ; le
  `/* … */` de la ligne est fermé avant).
- Sonde `travail/M6.perf/H9-42-sonde-katalog.mjs` : monde PGlite local, build à l'adresse factice, 390×844,
  compte mitarbeiter, départ à froid, contexte neuf par tirage, 0 requête sortante. Temps depuis le clic de
  connexion ; écart = départ de maKatalog − apparition de [data-anker="ma-tabbar"].

| état | CPU | tirages | écart maKatalog − ancre |
|---|---|---|---|
| EIN | ×1 | 5 | +44, +44, +31, +34, +41 ms → APRÈS, 5/5 |
| EIN | ×4 | 5+2 | +135, +115, +386, +108, +137, +127, +114 ms → APRÈS, 7/7 |
| AUS | ×1 | 3 | −483, −463, −21 ms → AVANT (voulu : AUS = comme avant) |
| AUS | ×4 | 2 | −1477, −2155 ms → AVANT (voulu) |

Départ sur /ma/plan à chaque tirage (la seule voie où H6 attend ; un lien profond n'attend pas, voulu, banc h6 ⑪).
La logique est déjà gardée par src/__tests__/perf-h6-1114/h6-ma-heute-wartet.test.js ⑨-⑫ (au 42).

## Ce que je propose
1. Pas de correctif de code : il n'y a pas de rouge à écrire. Un « banc rouge d'abord » serait inventé.
2. nav37 refait son contrôle sous EIN sur un arbre où la ligne T41/H4 est appliquée : le candidat 42
   @30d8f7acd0 (ou le 41 du train). Contrôle préalable : `git grep -c perfStartLeserSetzen <arbre> -- src/data/backendFlag.js` = 1.
3. Si M4 veut une garde : un banc qui exige l'appel VIVANT du lecteur dans backendFlag.js. Il serait vert
   tout de suite, donc ce n'est pas un correctif. Je ne l'écris que sur décision.
