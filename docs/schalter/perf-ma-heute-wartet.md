# Interrupteur `read_from["perf:ma_heute_wartet"]` — H6 (fenêtre PERF, train 41, 14.11.2026)

Code : `src/lib/maStartPlan.js` (`MA_HEUTE_SCHALTER`, `wennMaSteht`) ; `src/lib/maStartVorladen.js` (la décision).
Banc : `src/__tests__/perf-h6-1114/h6-ma-heute-wartet.test.js` (AUS, EIN, et le témoin).
Aucune migration. Côté client seulement.

## Ce que c'est
Depuis le point 21, le démarrage du salarié EST le plan : `MaPlan` se rend sans écran paresseux. Les trois chunks de la vue « Heute » et les têtes de son catalogue (`lib/dokument/maKatalog.js#kopfVorlesen`) partaient pourtant au milieu du démarrage et prenaient au plan la ligne, les connexions et le CPU. Relevé W2-k 01-B1 c (audit du 30.10.2026).

## AUS (défaut)
Tout part comme avant, au moment où le profil est lu : les trois chunks puis le catalogue, en microtâches.

## EIN
Et seulement si le salarié démarre bien SUR LE PLAN (`maStartPlan` rend `true`) : les trois chunks et le catalogue attendent que les onglets du salarié soient debout et qu'aucun écran de démarrage ne reste — au plus tard 30 s. Après quoi le tap sur « Heute » est aussi rapide qu'avant, puisque les chunks sont là.

Si le salarié n'ouvre pas le plan (lien profond, autre rôle, route inconnue), `maStartPlan` rend `false` et rien n'attend : le comportement est celui d'AUS.

## Qui perd quoi
Personne ne perd de droit ni d'écran. Sous EIN, un salarié qui tape « Heute » dans la toute première seconde, avant que ses onglets soient debout, attend le chunk comme avant la H6 du 28.10 : l'écran s'ouvre, il se charge.

## Basculer
Les deux mêmes gestes que H4, et la ligne est la MÊME (un seul lecteur sert tous les `perf:*`) :
1. la ligne de `src/data/backendFlag.js` — déposée dans `travail/M4/lignes/T41/H4.txt` ;
2. en base : `… value || '{"perf:ma_heute_wartet":"an"}'::jsonb …` ; retour : `value - 'perf:ma_heute_wartet'`.

Aucun texte neuf, aucun écran neuf.

## La barre d'onglets : PAS D'INTERRUPTEUR POSSIBLE (accepté par la coordination, 14.11 11:59Z)
La barre d'onglets de la coque (`src/ma/MaSchlank.jsx`, W2-k 36-10) est livrée SANS interrupteur. Deux raisons, dites franchement :
* c'est la correction d'un défaut constaté à l'écran, pas un comportement neuf : la coque roulait de côté, coupait « Profil » et tenait sous 48 px, alors que `styles.js` l.803-806 dit que la barre appartient au cadre de l'app et qu'aucun module ne la redéfinit ;
* un interrupteur y serait de toute façon INATTEIGNABLE : la coque se rend pendant le démarrage, avant que la carte `read_from` soit lue, donc il vaudrait toujours AUS.

## H7, le tap qui vidait l'écran : PAS D'INTERRUPTEUR NON PLUS (même raison)
`src/ma/MaSchlank.jsx`, même module, train 42, item H7 (défaut constaté le 30.10.2026).
Un tap sur un onglet posait `setVoll(true)` : la coque disparaissait aussitôt et rendait
`<App/>`, dont le code n'est pas forcément arrivé — l'écran restait vide. On retient
maintenant l'onglet choisi, la coque reste, et l'App vient par l'effet déjà existant,
donc PAS PLUS TARD qu'avant.

Les deux mêmes raisons qu'au-dessus valent ici :
* c'est la correction d'un défaut, pas un comportement neuf — on ne va pas garder un
  écran vide atteignable derrière un interrupteur AUS ;
* un interrupteur y serait INATTEIGNABLE : la coque se rend pendant le démarrage,
  avant que la carte `read_from` soit lue, donc il vaudrait toujours AUS — c'est-à-dire
  qu'il garderait le défaut allumé.

Aucune clé neuve n'entre donc au train pour H7.
