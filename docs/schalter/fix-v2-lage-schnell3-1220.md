# fix:v2_lage_schnell3_1220

**Clé** : `read_from["fix:v2_lage_schnell3_1220"]` = "an". Livrée AUS. Aucune ligne dans plan.js (clé fix:).
**Profil** : tout profil qui ouvre la Lage (et le Leitstand, le Regelkreis, la Startseite). Rien de visible : les mêmes valeurs, avec moins d'appels.
**Rückweg** : clé absente, illisible ou différente de "an" → les 15 lecteurs appellent `weekEinsaetze` de lib/woche.js, comme hier.

**Pourquoi** : n°130, 3e lot. Mesure de K-CONCEPT-LOTS sur 54a5253086, avec schnell et schnell2 AN : Lage devient calme en 3,1 à 4,2 s. `weekEinsaetze` reste en tête du profil inclusif (1 667 ms, 682 appels) : les lecteurs de la Lage le rappellent à chaque rendu, pour les mêmes semaines. lib/woche.js est de la PAIE : on n'y touche pas, et on ne le lit pas.

**Ce que fait la clé** (AN) : les lecteurs passent par `weekEinsaetzeLage` (src/lib/weekEinsaetzeLage.js), qui sert `weekEinsaetzeGemerkt` (src/lib/weekEinsaetzeCache.js, PERF 03.11, déjà utilisé par App.jsx, checkliste, deckungLage…). Le contrat est le même que l'appel d'hier :
- une liste NEUVE de copies à chaque appel (l'Einsatz et sa `wirk`) ;
- un recalcul quand la semaine, ses `blocks` (remplacés ou de longueur changée), le stand des réglages (einsatzWelt) ou lohn:ohne_pause_schicht changent ;
- un brouillon de geste n'est jamais mis en cache.

**Fichiers** :
- `src/lib/weekEinsaetzeLage.js` (neuf) ;
- 15 lecteurs, où seule la ligne d'import change (même nombre de lignes) : `weekEinsaetze` vient de `weekEinsaetzeLage.js` sous le même nom, les autres noms restent importés de woche.js. Ce sont :
  - zwillingRegler/leitstand/kette.js, stundenKette.js ;
  - kettePremium/{wahrheit, vertrag, lnFakten, lvBeobachter}.js ;
  - q3/{abdeckung, schichtLv}.js, q2/{abwesenheitPrognose, aushangRisiko}.js ;
  - raccord7/stimme.js, r36/bilanzGemessen.js ;
  - lib/smart/{beifahrerPlan, startTag, verbunden}.js.

Aucun fichier épinglé (planZwilling, LeitstandPremium*, App.jsx… ne sont pas touchés). Aucun fichier de paie n'est ni ouvert ni modifié.

**Ce que la clé ne fait PAS** : aucune lecture ni écriture, aucun texte changé, aucun autre lecteur de weekEinsaetze touché.

**Banc** : `src/lib/__tests__/lage-schnell3-1220.test.js`, 23 tests, en UTC et en Berlin. Pour la paie, woche.js est remplacé par une attrape nommée : une fonction pure inventée qui rend une liste neuve.
- ① clé absente, « aus », « AN », true ou vide : un appel d'hier à chaque lecture, même compte d'appels.
- ② AN : mêmes valeurs (toEqual) sur une semaine dense inventée. 20 lectures donnent 1 recalcul et 19 lectures servies par le cache. Les copies sont neuves : muter la liste reçue ne touche pas la suivante.
- ③ AN : une semaine neuve, des blocks remplacés ou allongés en place sont relus.
- ④ les 15 lecteurs importent `weekEinsaetzeLage` sous le nom `weekEinsaetze`, et plus jamais `weekEinsaetze` de woche.js.

Deux mutations font rougir le banc :
- clé ignorée (toujours le cache) → 5 rouges ;
- cache sans copie → 1 rouge.

**Mesure** : la prod réelle, avant et après, est mesurée par K-CONCEPT-LOTS.
