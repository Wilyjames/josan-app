# Constat #101 instruit au banc · la semaine d'aujourd'hui au petit matin

Branche `lauf4-befunde-101`, coupée de `origin/v2-socle` (c595e71c0). Banc `src/__tests__/lauf4/befunde-07-morgenfenster-der-woche.test.js`, quinze clauses, vertes EN PROUVANT le défaut ; annexe `LAUF-4/BEFUNDE-101-PAARE.jsonl`, treize lignes. Aucune base, aucun correctif : le constat se joue, il se répare après le test.

LA MÉCANIQUE, mesurée. `isoDay` écrit « AAAA-MM-JJ » avec les accesseurs locaux ; une telle chaîne passée à `new Date()` (donc à `revDate`) est lue à minuit UTC, soit minuit local PLUS le décalage du poste ; `weekIndexForDate` compare les deux par `getTime()`. Mesuré : l'écart vaut exactement 120 min le 19.10.2026 et 60 min le 14.12.2026. Le banc ne fixe aucune heure en dur, il mesure la minute de bascule et la compare au décalage que le poste déclare à cet instant.

TROIS PRÉCISIONS, qui ne contredisent pas la ligne mais l'étendent, et que je ne porte donc pas dans BEFUNDE moi-même.

Premièrement, la fenêtre n'est pas de deux heures dans l'app, elle est de vingt-quatre. Les cinq appelants de `weekIndexForDate` passent tous `today0()`, c'est-à-dire minuit local, la même valeur du premier au dernier instant de la journée : le lundi est donc faux toute la journée. Aucun appelant de l'app ne passe l'heure courante (App.jsx l.6171 nomme sa variable `now` mais lui affecte `today0()`), et la fenêtre de deux heures est celle d'un BANC qui lit la vraie horloge, ce qui explique le clignotement de S29.

Deuxièmement, le résultat n'est pas toujours moins un. Quand la semaine précédente est chargée, c'est elle qui tombe dans la fenêtre décalée : l'écran montre la semaine d'avant sans le dire. Un index faux est pire qu'un index absent, et le banc tient les deux cas.

Troisièmement, et c'est le plus lourd : `Cockpit` (App.jsx l.6173) calcule le jour de la semaine par `Math.floor((today0() − revDate(week.monday)) / 86400000)`. Ici le décalage se RETRANCHE au lieu de s'absorber dans le plancher : avec un lundi en date seule, le résultat vaut un jour de moins TOUTE LA SEMAINE, pas seulement le lundi.

CE QUI BORNE TOUT CELA, et qu'il faut dire pour ne pas crier au feu : aucun écrivain de l'app ne pose un lundi en date seule. Les neuf écrivains vérifiés (packWeek, App.jsx 2573 et 2677, ladeplan 125, demoData 89, 150, 155, excel.js 121, dispoImport 1394) sérialisent tous un instant. Les classes A de l'annexe sont donc des défauts LATENTS : ils mordent dès qu'un jour sans heure atteint ces lignes, par un outil, un import à la main, un magasin écrit hors chemin ou un gabarit de mesure, et c'est déjà arrivé aux instruments. Le remède existe dans la maison, aux deux formes : `+ "T00:00:00"` (planung.js 312) ou `+ "T12:00:00"` (aktionen.js 176) ; l'annexe les nomme comme immunisés, ainsi qu'un cas de classe C juste à Berlin et faux à l'ouest de Greenwich.

L'HÉRITAGE le confirme : `DEF:n251` (« le Zeitraum pré-rempli commençait un jour trop tôt, fuseau UTC ») cite déjà `dates.js:15`. Ce constat est un cousin non traité, pas une surprise.

UNE CHOSE À RÉGLER CHEZ LA COORDINATION : sur ce socle, `docs/AUTOPILOT/VT2609/BEFUNDE.jsonl` compte 98 lignes et aucune ne parle de ce défaut ; `HERITAGE-LAUF-4.json` ne porte pas de `DEF:VT2609#101`. Je n'ai donc pas pu lire la ligne 101 et je cite le message de la coordination comme source. La ligne est-elle sur une branche pas encore posée ?
