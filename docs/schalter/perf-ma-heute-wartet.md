# `perf:ma_heute_wartet` — Interrupteur `read_from["perf:ma_heute_wartet"]` — H6 (fenêtre PERF, train 41, 14.11.2026)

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

## Ce que la clé change, et ce qu'elle NE change PAS (mesuré par nav37, 14.11 13:06Z)
Question de nav37 : avec un départ sur « Heute », la cadence des chunks est IDENTIQUE
AUS et EIN (16 en 0,6 s, 25 à ~8,6 s) ; avec un départ sur « Plan », aucun saut non
plus, et le seul effet est `maKatalog-*.js` **+76 ms**. Réponse, sans rien défendre :

**Où la clé change quelque chose.** Seulement si les DEUX sont vrais :
* le rôle est `mitarbeiter`, ET
* `maStartPlan(role)` a rendu `true` — c'est-à-dire que le salarié démarre bien sur
  l'adresse de départ MA (le Plan). Sur un lien profond vers un autre onglet,
  `aufPlan` est FAUX et `maStartVorladen.js:51` ne passe jamais par `wennMaSteht` :
  la clé ne fait alors **rien du tout**, ni AUS ni EIN. C'est pourquoi un départ sur
  « Heute » ne montre aucune différence : il n'y en a aucune à montrer.

**Ce qu'on doit voir.** RIEN à l'écran. La seule différence observable est l'INSTANT où
partent les trois chunks et `maKatalog-*.js` : AUS au milieu de la vague de démarrage,
EIN une fois les onglets debout et plus aucun `.boot`. Dans l'onglet « Réseau », trier
par instant et regarder la ligne `maKatalog-*.js` : elle doit partir APRÈS la barre
d'onglets, pas avant.

**La taille de l'effet, dite franchement.** +76 ms. C'est petit, et c'est petit POUR UNE
BONNE RAISON : `maSteht()` attend `[data-anker="ma-tabbar"]`, que la coque légère
(`MaSchlank.jsx:89`) peint presque tout de suite — c'est l'autre moitié de la H6 qui
fonctionne. Je ne prétends donc PAS que cette clé fait gagner du temps au démarrage :
elle déplace une lecture qui n'est pas nécessaire pour partir. Sur une ligne lente, ce
déplacement vaut la bande passante qu'il rend à la vague de démarrage ; sur une machine
rapide en local, il ne se voit pas.

**La question de nav37 : `maSteht` devait-il attendre l'App, et non la coque ?**
Les deux se défendent, et je ne tranche pas tout seul :
* attendre la COQUE (aujourd'hui) veut dire « le salarié voit ses onglets et peut
  agir » — c'est le sens honnête de « le salarié est là », et le tap sur « Heute »
  trouve le chunk presque toujours déjà arrivé ;
* attendre l'APP voudrait dire reporter le catalogue de plusieurs secondes : plus
  conforme à « ce qui ne sert qu'à Heute attend », mais un tap très précoce sur
  « Heute » paierait alors le chunk.
Rien ne doit se décider sans chiffre : le banc de mesure de H9
(`scripts/perf/h9-mesure/mesure-ecrans.mjs`) sait maintenant mesurer le départ du
salarié au téléphone (`--rolle mitarbeiter --telefon --tirages 5`). Je donne le chiffre
avec H9 ; M4 tranche ensuite.
