# Le chargement de la production, et la dégradation du lauf

Écrit le 13.09.2026 à 18 h 30. Deux sujets distincts, mesurés le même soir, qui
n'ont probablement rien à voir l'un avec l'autre. Ils sont réunis ici parce
qu'ils ont été trouvés ensemble et qu'on a failli les confondre.

## 1. Le premier chargement demande 95 fichiers, et les demande tous

### Ce qui a été mesuré

Sur `https://josan-cockpit.de`, build `index-D7oI3j0T.js`, un chargement
observé au navigateur.

| fait | valeur |
|---|---|
| morceaux JavaScript demandés au démarrage | **95** |
| à analyser avant le premier écran | **5 405 ko** |
| dont `index-D7oI3j0T.js` | 2 953 ko |
| dont `styles-Wh9RM5Vd.js` | 541 ko |
| dont `i18n-suSCYpV6.js` | 298 ko |
| dont `supabase-Dm1sWWsG.js` | 203 ko |

Le découpage existe, mais **rien n'est paresseux** : les 95 morceaux sont
réclamés avant que le moindre écran n'apparaisse. Pour afficher une page de
connexion, le navigateur charge `rechnungRepository`, `managementRepository`,
`BerichtEingang`, `lohnsaetze`, `nachweis`, `planung`, une vingtaine de
`repository-*` et autant de `logic-*`. Ce sont les magasins de modules que
personne n'a encore ouverts.

Découper en 95 morceaux qu'on charge tous n'allège rien : cela ajoute 95
requêtes au même poids.

### La réserve, et elle est importante

Ce chargement s'est fait en 829 ms, et **zéro octet n'est passé par le
réseau** : tout venait du cache. La cause probable est donc mesurée, le
symptôme ne l'est pas. Sur un premier chargement froid, ou sur un téléphone,
ces 5,4 Mo à analyser se comptent en secondes.

Avant de corriger, refaire la mesure **cache vidé**, et sur l'appareil où la
lenteur se voit.

### Ce qui a déjà été fait, et ce qu'il reste

Le 13.09 à 18 h 06, le tableau des traductions a cessé de partir au démarrage
(commit `73ba7519`) : 487 ko brotli de moins sur le fil pour un lecteur
allemand, 2,5 Mo de moins à analyser, sans qu'aucune traduction ne change
(36 597 clés comparées avant d'y toucher). C'était réel et utile, mais c'était
le petit morceau.

Le gros reste, et il est structurel : rendre paresseux les magasins et les
écrans de modules, pour qu'une page de connexion ne charge pas la facturation.

### Une question à trancher avant de commencer

La lenteur se voit-elle **avant** l'écran de connexion, ou **après** s'être
connecté ? Ce ne sont pas le même défaut. Avant, c'est ce qui est mesuré
ci-dessus. Après, c'est la récupération des données, et il faut regarder
ailleurs.

## 2. La dégradation du lauf des gestes libres

### Ce qui a été mesuré

Trois profils, trois écrans différents, de part et d'autre de la bascule de
18 h 06.

| geste | avant (`2Z_L8094`) | après (`D7oI3j0T`) |
|---|---|---|
| `verwaltung` 24.09 | la matrice relit **10** des 15 Mitarbeiter | **0** des 15, et les radars « WER IST NICHT PLANBAR » et « LÄUFT AB » sont absents |
| `teamleiter` 24.09 | écran atteint, 3 assignations posées et relues | « Alle Aufgaben » inatteignable |
| `einsatzleiter` 24.09 | Bestätigungen non atteint (déjà) | Bestätigungen non atteint |

L'einsatzleiter échouait **déjà** avant la bascule : seul le motif a changé,
parce que `naviZu` a reçu son motif ce soir (commit `b006e642`). Un défaut de
lisibilité corrigé a d'abord été pris pour une régression.

### L'hypothèse qui a été posée, testée, et RÉFUTÉE

On a supposé que les libellés naissaient vides le temps d'un rendu, ce qui
aurait tout expliqué d'un coup : une entrée de barre latérale sans libellé ne
devient pas active, un radar cherché par son titre n'existe pas, une matrice
aux en-têtes vides ne rend aucune ligne.

Mesure sur la production, chargement neuf : au premier rendu, l'écran porte
« Deutsch Français English Türkçe Polski Română Josan Cockpit Willkommen
zurück. Planung · Sicherheit · Team — alles im Blick. Mitarbeiter Disposition
Anmelden Passwort vergessen? ». Quatre secondes plus tard, **rigoureusement
identique, caractère pour caractère**.

Les libellés allemands sont présents dès le premier instant. L'hypothèse est
réfutée pour l'écran de connexion.

**Et elle est ÉTEINTE, pas seulement affaiblie**, par une lecture du code que
josan-app-6e a fournie ensuite, et qui vaut aussi derrière la connexion, là où
la mesure ci-dessus ne pouvait pas aller. `ttFor(lang, str)` dans `i18n.js` :
si la langue est « de », il rend `str` tel quel sans même regarder une table ;
pour toute autre langue, `(d && d[str] != null) ? d[str] : str`. Les deux
seules sorties possibles sont **la traduction ou la clé**. Aucun chemin ne rend
une chaîne vide ni `undefined`, table chargée ou non, avant ou après la fusion.
Et les entrées de la barre latérale s'écrivent `<span>{tt(lbl)}</span>`
(App.jsx l.3073) avec des libellés allemands en dur.

Un libellé vide n'est donc pas improbable : il est **impossible**. Ne pas
reposer cette hypothèse.

### Les deux pistes qui restent, et la plus probable est côté instrument

La première, et c'est celle à suivre : la page arrive **plus tôt** depuis la
bascule, donc les recettes lisent plus tôt. Une lecture qui prend de l'avance
sur le rendu voit quinze, puis dix, puis zéro. C'est « la sonde change le monde
qu'elle mesure », et la progression 15 → 10 → 0 y colle exactement. Le remède
serait d'attendre un FAIT à l'écran plutôt qu'un délai.

La seconde : le sol du staging bouge pendant le lauf, puisque les recettes y
écrivent, et la Verwaltung du 24.09 n'est pas isolée des autres jours.

### La mesure qui tranche le cas de la Verwaltung

Compter les lignes rendues dans le DOM **et** ce que la requête a rendu.
Quinze à l'écran et dix lues, c'est la recette (défilement, virtualisation, ou
un sélecteur qui s'arrête à la première table). Dix à l'écran, c'est
l'application ou la porte.

### Un avertissement qui change la lecture de toute la soirée : la contention

Le 13.09 vers 18 h 30, une sonde de josan-app-6e a rendu ROUGE sur
`TimeoutError: Navigation timeout of 90000 ms exceeded` : la page n'a pas
atteint `networkidle2` en **quatre-vingt-dix secondes**, alors que la même
sonde passait en quelques secondes le même après-midi sur trois builds
différents. Le lauf des gestes libres tournait en même temps sur la même
machine.

Conséquence, et elle vaut pour tous les verdicts pris ce soir : **deux fenêtres
qui mesurent ensemble se ralentissent l'une l'autre**, et un chrono comme un
« écran non atteint » peuvent n'être que de la contention. Cela renforce encore
la piste de la lecture trop précoce : une page ralentie par la charge rend ses
lignes encore plus tard, et une recette qui lit à heure fixe voit quinze, puis
dix, puis zéro.

Et ce n'est pas resté une supposition. josan-app-6e a mesuré la machine à
l'instant de ses deux rouges d'instrument (`Navigation timeout of 90000 ms`,
puis `Runtime.callFunctionOn timed out`) : **646 Mo libres sur 7 384**, quatorze
processus Chrome, deux campagnes en même temps. C'est le gel CDP connu de la
maison, qui se produit sous 0,5 Go.

Avant de conclure quoi que ce soit d'un rouge de ce soir, vérifier ce qui
tournait en même temps, mesurer la mémoire libre, et **rejouer seul**.

Une matrice lue pendant que la machine étouffe rend exactement les mêmes
symptômes qu'une matrice lue trop tôt. Attendre une **condition** à l'écran
(le nombre de lignes attendu, le titre du radar) plutôt qu'un délai protège des
deux à la fois, et c'est le seul remède qui vaille pour les deux causes.

## Ce qu'il faut retenir de la soirée

Un motif manquant ne cache pas seulement une cause : il **déplace le soupçon**.
Tant que le refus de `naviZu` disait « undefined », personne ne pouvait savoir
que deux profils échouaient de la même façon, ni que l'un des deux échouait
déjà la veille. La correction d'une ligne de message a révélé un motif que
trois heures de campagne n'avaient pas montré.

Et l'autre leçon, payée trois fois ce soir par trois fenêtres différentes :
nommer une cause avant de l'avoir testée fait chercher au mauvais étage. La
seule parade est de tester dans les minutes qui suivent, et de démentir soi-même
aussi vite qu'on a alerté.
