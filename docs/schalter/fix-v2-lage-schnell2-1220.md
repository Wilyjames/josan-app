# fix:v2_lage_schnell2_1220

**Clé** : `read_from["fix:v2_lage_schnell2_1220"]` = "an". Livrée AUS. Aucune ligne dans plan.js (clé fix:).
**Profil** : tout profil qui ouvre la Lage. Rien de visible : les mêmes textes, avec moins de recalculs.
**Rückweg** : clé absente, illisible ou différente de "an" → la Lage reçoit `lage.kompass` et `lage.regelkreisLesen` tels quels, et `namenTafel` recalcule à chaque appel. C'est le code d'hier, à l'octet.

**Pourquoi** : n°130, 2e lot. Mesure de K-CONCEPT-LOTS, avec fix:v2_lage_schnell_1220 AN (1aa8c65e3f) :
- Lage met encore environ 15,5 s à devenir calme ;
- le sous-arbre de Lage se re-rend environ 60 fois, et chaque rendu recalcule tout : ProfilZieleVoll 7,3 s (60 rendus), namenTafel 3,9 s (113 appels) et, sous elle, schichtenAusWochen 3,0 s (115 appels).

Deux causes :
- ① App.jsx (épinglé) reconstruit `lage` à chaque rendu (`lageFuer(…, { jetzt: new Date() })`). `lage.kompass` et `lage.regelkreisLesen` sont donc des objets neufs à chaque fois, même avec un contenu identique, et le useMemo de ProfilZieleVoll (deps `kompass`, `regelkreisLesen`) recalcule tout.
- ② `namenTafel(stand)` recalcule la table des noms (toutes les Schichten de toutes les semaines) pour le même état, à chaque appel.

**Ce que fait la clé** (AN) :
- ① Lage.jsx passe `kompass` et `regelkreisLesen` par `useStabil` (src/modules/smart/lageStabil.js). Le hook rend l'objet PRÉCÉDENT tant que le nouveau lui est égal en profondeur. La comparaison est prudente :
  - fonctions, Map, Set et objets non simples sont comparés par identité ;
  - un cycle, ou plus de 50 000 nœuds, donne « différent ».

  Même contenu, donc mêmes rendus. Les useMemo des enfants ne recalculent plus que si le contenu change.
- ② `namenTafel` garde la dernière table, avec pour clé l'identité de chaque partie lue :
  - `stand.sd` et `stand.sd.mitarbeiter` ;
  - `stand.weeks` ;
  - les 8 parts d'objets de dingeAus (`fuhrpark` … `antraege`).

  Si une partie change, la table est recalculée par le code d'hier. Un état vide, ou une lecture qui lève, n'est jamais gardé.

**Fichiers** :
- `src/modules/smart/lageStabil.js` (neuf) ;
- `src/modules/smart/components/Lage.jsx` : 3 lignes complétées sur place, et l'import en bas, car les lignes du haut sont citées par numéro (Lage.jsx:435 / :436 restent à leur place) ;
- `src/modules/v2/anschluss/namenSicht.js` : la fonction d'hier est renommée `namenTafelRoh`, et `namenTafel` choisit entre le cache et elle.

Aucun fichier épinglé (App.jsx, MeinZwilling.jsx…) ni de paie (woche.js n'est pas touché).

**Ce que la clé ne fait PAS** : aucune lecture ni écriture, aucun texte changé. Les signaux de Mein Zwilling ne sont pas touchés : ils lisent aussi l'état global, un cache par `daten` serait donc faux.

**Banc** : `src/modules/smart/__tests__/lage-schnell2-1220.test.jsx`, 12 tests, en UTC et en Berlin.
- ① `gleichTief` et le pas de `useStabil` (`stabilNehmen`) : clé absente, « aus », « AN » ou vide → la valeur reçue ; « an » → l'objet précédent seulement à contenu égal.
- ② `namenTafel` AN = AUS champ par champ, sur une semaine dense inventée (150 personnes, 420 Schichten). Le banc enchaîne : même état, enveloppe neuve, weeks neuves, sd neuf, part d'objets neuve, état vide, null, retour.
- ③ la Lage rendue en SSR, AN = AUS à l'octet : 3 profils × 3 réglages du Leitstand.

Deux mutations font rougir le banc :
- clé du cache sans `weeks` → 1 rouge ;
- `gleichTief` toujours vrai → 2 rouges.

**Mesure** : la prod réelle, avant et après, est mesurée par K-CONCEPT-LOTS.
