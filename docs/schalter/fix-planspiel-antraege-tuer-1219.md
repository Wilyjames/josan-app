# fix:planspiel_antraege_tuer_1219

**Clé** : `read_from["fix:planspiel_antraege_tuer_1219"]` = "an". Livrée AUS.
**Profil** : jedes Büro-Profil mit Planspiel — „Mein Zwilling“, Reiter „Planspiel“, Klick auf den Bahnhof 3 der Stunde (g3). Der Mitarbeiter hat kein Planspiel.
**Rückweg** : clé absente, illisible ou différente de "an" → innenEintrag lit la ligne g3 d'avant (Wochenplan), à l'objet près pour toutes les lignes de la table (banc ①). La clé AN mais la clé de l'intérieur Anträge AUS → g3 garde aussi le Wochenplan.

**Pourquoi** : relevé de PLANSPIEL-2 (19.12, transmis par COORD) : l'intérieur Anträge n'avait aucun lieu peint dans la ville. Ses 16 éléments (abl.urlaub_antrag, abl.schicht_tausch, sig.tausch_offen, ter.einreichen…) habitent d'autres lieux ; aucun n'est lui-même un lieu. Le clic n'y menait donc jamais.

**Ce que fait la clé** :
- La gare g3 (« Hier bestätigt der Mitarbeiter seine Schicht ») ouvre l'intérieur Anträge (`lesenInnenAntraege`, ancre « Objekte »), avec l'avertissement « nur der Zustand « abwesend », nie der Grund ».
- Le Wochenplan garde ses portes g2 et bed.gleis.
- Toutes les autres lignes de la table sont inchangées.

**Fichiers** :
- `scripts/planspiel-1218/zuordnung.py` § 2c : la table `tueren` (hors de `elemente`, donc fiche.js et les autres lecteurs de `elemente` ne voient rien) ;
- `src/modules/planspiel1215/lesen/innen/zuordnung.gen.json` régénéré par le script (seul ajout : `tueren.g3`) ;
- `src/modules/planspiel1215/host/innen.js` : `innenEintrag(id, tabelle, an)` prend la porte de `tueren` seulement si sa clé ET son domaine sont AN ; `innenWas` et `innenLesen` lui passent `an`.

**Ce que la clé ne fait PAS** :
- aucune lecture ni écriture ;
- aucun lecteur changé ;
- aucun lieu dessiné ou déplacé ;
- aucun fichier épinglé touché ;
- aucun motif d'absence, aucun montant de paie.

**Reste dit** : le domaine « mitarbeiter » n'a pas de lieu peint, et c'est voulu : c'est la personne qu'on ouvre depuis une Baustelle ou le Wochenplan. Aucun lieu de la ville n'est une personne.

**Banc** : `src/modules/planspiel1215/host/__tests__/antraege-tuer-1219.test.js` :
- ① AUS : chaque ligne est identique à la table sans `tueren` ;
- ② AN : chaque domaine a un lieu peint qui l'ouvre, sauf mitarbeiter ;
- ③ la clé exactement « an » ET le domaine Anträge AN ;
- ④ l'avertissement d'absence.

**Ordre d'allumage** : après la clé du moteur des intérieurs et la clé de l'intérieur Anträge, dans cet ordre. C'est COORD qui allume.
