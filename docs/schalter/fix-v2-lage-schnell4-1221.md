# fix:v2_lage_schnell4_1221

**Clé** : `read_from["fix:v2_lage_schnell4_1221"]` = "an". Livrée AUS. Aucune ligne dans plan.js (clé fix:).
**Profil** : tout profil qui ouvre la Lage, surtout ceux du bureau (chefin, master, einsatzleiter). Rien de visible : les mêmes textes, calculés moins souvent.
**Rückweg** : clé absente, illisible ou différente de "an" → `namenErsetzen`, `verdikteMitNamen`, `rbPruefer` et `offenePosten` font le calcul d'hier. C'est le code d'hier, à l'octet.

**Pourquoi** : n°130, 4e lot. Les lots 1 et 2 sont en prod ; la Lage calme prend encore 3,1 à 6,5 s. Le lot 3 (weekEinsaetze) a réduit les appels sans gagner de temps.

Profil K-LAGE-4 dans Chromium :
- le vrai écran Lage, profil chefin avec sa table de droits ;
- la carte prod du 20.12, avec les lots 1 et 2 ;
- une semaine dense inventée : 150 personnes, 60 Kästen jour et nuit ;
- puis 20 rendus de l'hôte.

Presque tout le temps part dans des calculs REFAITS à l'identique, pour les mêmes entrées :
- `namenErsetzen` (namenSicht.js) : 435 000 appels pour 933 textes distincts. Chaque raison de chaque verdict y passe, une fois par écran qui applique le filtre des droits (sicht.js `textFuer`). Chaque appel trie toutes les Kennungen et les cherche toutes dans le texte ;
- `kennungErsetzen` (kennungNamen.js, carte Leitung) : les mêmes raisons, pour des centaines de verdicts, à chaque appel de `verdikteMitNamen` ;
- `rbPruefer` (ziel/rbPruefer.js) : la Tafel de la Lage (rahmenTafel, gewinnTafel, clés concept:v2_reserve_soll_1220 et concept:v2_gewinn_marginal_1220, AN en prod) appelle le jumeau inversé 17 fois pour UN état. Chaque appel refait le même jugement R-B de toutes les personnes pour tous les Einsätze, sans le juge rapide de concept:v2_perf_1219 ;
- `offenePosten` (parallel.js, clé concept:v2_parallel_1218) : pour CHAQUE poste, un filtre de toutes les zuteilungen (coût quadratique). Il est appelé deux fois par `v2Lage`, et `v2Lage` plusieurs fois.

**Ce que fait la clé** (AN) :
- ① `namenErsetzen` garde son résultat, par table, par (profil, selbst) et par texte. Cela ne vaut que pour une table construite par `namenTafelRoh`, marquée à sa naissance (même objet rendu). Personne ne modifie ces tables : leurs Map ne sont remplies que dans `namenTafelRoh`. Une table venue d'ailleurs (banc, appelant) passe toujours par le calcul. Le calcul fait une fois est la copie exacte du corps d'hier (`namenErsetzenHier`). Un texte non chaîne n'est jamais gardé. Au-delà de 50 000 textes par table, rien de plus n'est gardé.
- ② `verdikteMitNamen` remplace chaque raison texte UNE fois par appel, par `kennungErsetzen` (le chemin d'hier), puis la relit. La table et `wort` sont fixes pendant l'appel, et `wort` est une lecture pure. Une raison non texte prend l'appel d'hier.
- ③ `rbPruefer` :
  - il passe le juge rapide de R-B quand concept:v2_perf_1219 est AN (`schnell: true`, comme `gesamtPruefen` le fait déjà ; même sortie, motif pour motif : banc suchen-schnell-1219) ;
  - il garde son jugement pour les MÊMES entrées : mêmes objets (engagements, zuteilungen, quellen, chaque personne jugée), mêmes valeurs de `regeln` clé à clé, même clé perf. Le moteur est pur et ne modifie pas ses entrées. Chaque appelant reçoit son propre objet (même `person`, copie de `stand`). Quatre jugements gardés au plus.
- ④ `offenePosten` → `offenePostenSchnell` (lageSchnell4.js) : le même compte, par un index (engagementId, rolle) construit une fois, au premier poste lu. Mêmes règles qu'hier :
  - NaN n'est jamais compté ;
  - les trous sont sautés ;
  - `zweitfunktion` est exclue ;
  - une entrée nulle lève la même erreur, au même moment ;
  - les clés sortent dans le même ordre.

**Fichiers** :
- neuf : `src/modules/v2/anschluss/lageSchnell4.js` (la clé, `offenePostenSchnell`) ;
- `src/modules/v2/anschluss/namenSicht.js` : 2 lignes complétées sur place (`namenErsetzen`, le `return` de `namenTafelRoh`) et un bloc en bas du fichier, comme le lot 2 ;
- `src/modules/v2/ansicht/terrain/kennungNamen.js` : 1 ligne complétée sur place (`verdikteMitNamen`) et un bloc en bas ;
- `src/modules/v2/anschluss/parallel.js` : 1 ligne complétée sur place (`offenePosten`) et l'import en bas ;
- `src/modules/v2/ziel/rbPruefer.js` : 3 lignes complétées sur place (l'en-tête de la fonction, l'appel du moteur, le `return`) et un bloc en bas.

Aucune ligne déplacée. Aucun fichier épinglé (App.jsx, Lage.jsx, MeinZwilling.jsx…), ni de paie, ni du moteur : echt.js, motor.js, suchenSchnell.js et laufWorker.js ne changent pas.

**Ce que la clé ne fait PAS** : aucune lecture ni écriture, aucun texte changé, aucun résultat du moteur touché.

**Piste écartée** : faire passer `lauf` par le Worker (perf:lauf_worker_1218) pour HeuteBuero, V2LageVoll et V2Tafel. Avec les droits du profil, d'autres lecteurs synchrones (useV2Verdikte, V2TerrainLeitung) calculent `lauf` avant eux : le Worker ne recevait rien. Il faudrait changer tous les lecteurs ; ce n'est pas fait dans ce lot.

**Bancs** (UTC et Europe/Berlin) :
- `src/modules/v2/anschluss/__tests__/lage-schnell4-1221.test.js`, AN = AUS :
  - `offenePosten` : 400 mondes inventés, les cas limites et le vrai `lauf` ; `v2Lage` ;
  - `namenErsetzen` : 3 000 textes, une table d'appelant mutée, puis la table gardée, sur trois tours ;
  - `verdikteMitNamen` ;
  - `rbPruefer` : chaque jugement, puis le jugement gardé quand une entrée change (repos, personnes, plan) ; `rahmenTafel` et `gewinnTafel` en entier ;
  - `HeuteBuero` en SSR.
- `src/modules/v2/anschluss/__tests__/lage-schnell4-1221-chromium.test.js` : le vrai écran Lage, avec la carte prod (`_karte-prod-1220-lage4.json`), les droits et l'horloge figée :
  - texte et HTML finaux AN = AUS à l'octet ;
  - somme des tâches longues au moins quatre fois plus petite AN.

**Mesure** : `LAGE4_MESSUNG=<fichier.json>` sur le banc Chromium, 3 essais AUS et 3 AN alternés. Les chiffres sont dans le message de livraison. La prod réelle se mesure, avant et après, chez K-CONCEPT-LOTS.
