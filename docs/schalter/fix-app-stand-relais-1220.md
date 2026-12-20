# fix:app_stand_relais_1220

**Clé** : `read_from["fix:app_stand_relais_1220"]` = "an". Livrée AUS. N'agit que si `concept:v2_echte_daten_1217` est AN (sinon le relais ne dépose rien, clé ou pas).
**Profil** : jedes Profil, das den Wochenplan öffnet — aucun écran ne change, seulement le nombre de réveils des écrans V2.
**Rückweg** : clé absente, illisible ou différente de "an" → `appStandMelden` (src/modules/v2/anschluss/appStand.js) dépose chaque nouvelle référence et réveille tous les abonnés, comme avant, à l'octet.

**Pourquoi** : n°124, « l'app est devenue lente ».
- Mesure K-CONCEPT-LOTS (app entière, 150 personnes, 40 Baustellen) : ouvrir le Wochenplan prend 1,7 à 2,1 s ; sans `concept:v2_echte_daten_1217`, 0,58 s.
- Cause : à chaque rendu, l'app redonne au relais (planHost.jsx → appStandMelden) de NOUVELLES références dont le contenu est identique. Chacune réveille les ~30 abonnés `useAppStand` de l'app.

**Ce que fait la clé** (AN) :
- Un champ du relais (weeks, sd, verf, antraege, qualis, week) égal en surface garde l'ANCIENNE référence. Égal en surface : même tableau élément par élément, ou même objet simple champ par champ.
- On ne réveille les abonnés que si une valeur lue change : une référence gardée, ou l'heure de lecture.
- L'heure de lecture (`appStandZeiten`) reçoit les MÊMES valeurs que sous AUS : la dernière référence reçue est suivie à part.
- Un vrai changement (élément ajouté ou remplacé, champ changé, null) se dépose et réveille, comme avant.

**Fichiers** : `src/modules/v2/anschluss/appStand.js` (la ligne d'import et la 1re ligne de `appStandMelden` sont complétées, `_appStandLeeren` vide aussi le suivi, aides en fin de fichier) ; `src/modules/v2/anschluss/schalter.js` (3 lignes en fin de fichier : `APP_STAND_RELAIS`, `appStandRelaisAn`). App.jsx, planHost.jsx et tout fichier épinglé : 0 ligne. Aucune ligne plan.js.

**Ce que la clé ne fait PAS** : aucune lecture, aucune écriture, aucun dépôt différé (l'ordre des rendus reste celui d'avant), aucun changement des dépôts partiels (`appStandTeilMelden`) ni de la lecture propre (`appStandSelbstMelden`).

**Banc** : `src/__tests__/c3-app-stand-relais-1220/relais-gleich-1220.test.js`, en UTC et en Berlin.
- ① Sur 2 000 dépôts tirés, `appStand()`, `appStandSelbst()` et `appStandZeiten()` sont égaux AN contre AUS après chaque dépôt.
- ② AN ne réveille jamais plus que AUS, et ne réveille pas pour des copies identiques dans la même minute.
- ③ Un vrai changement réveille et se lit.
- ④ AUS réveille comme avant.
- Deux mutations ont été essayées : « tout est égal en surface » donne 2 rouges, « heure de lecture figée » donne 4 rouges.
