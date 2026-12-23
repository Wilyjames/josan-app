# P1-PROJEKTE

**LOTS 1, 2 ET 3 PRÊTS, à poser par COORD2** · branche `c4/app-projekte-1223` @ **f792368cbf8** (contient le lot 1, 2b729b2862a, et le lot 2, e720581ab23) · base c8df5beecde · aucune migration.

**Ce qui change pour les gens**
- Lot 1 : la page d'un projet redevient lisible (453 cartes rangées en quelques lignes), les phrases et les nombres sont justes, la vue mensuelle et le cockpit disent le même budget.
- Lot 2 : une panne de lecture se dit au lieu de ressembler à « rien » ou « OK » ; la zone de signature de la Dokumentation ne disparaît plus ; l'app répond juste après un refus ; le Baustellen-Register montre la période dans le bon sens ; un Nachtrag sans prix dit « Betrag fehlt ».
- Lot 3 : **« 1.250 » saisi comme montant de facture ou Menge vaut 1250, plus 1,25** ; les heures sans prix se disent à côté du « Verbraucht » (avant, le total avait l'air complet) ; sans prix, les PDF n'écrivent plus « 0,00 € » ; nombres à l'allemande au NT-Antrag et à l'import du LV.

**Clé** : `projekte:stammdaten_bearbeiten_1223`, livrée éteinte, fiche `docs/schalter/projekte-stammdaten-bearbeiten-1223.md`, Empfehlung: an. Éteinte : pas de bouton. Les autres corrections sont sans clé.

| Tests, sur f792368cbf8 | Résultat |
|---|---|
| Module Projekte, Europe/Berlin et UTC | 1 295 sur 1 295 dans chaque fuseau |
| Autres dossiers qui touchent à Projekte (158 fichiers), Berlin | 3 179 sur 3 179 |
| App montée | projektmanager à 1440 et 390 ; chefin, statistiker, qm, lnb, teamleiter à 1440, page ouverte |
| **Pas joué** | suite entière du dépôt ; 16 bancs PGlite (exclus de la suite par `vite.config.js`) ; Excel |

**Tests existants modifiés, à relire**
- 10 empreintes md5 regelées (`nachtrag-modell-1203-aus-md5`, `offenbach-ln-zeile-geste-1206-aus`) : avec les fichiers d'avant remis, les empreintes d'avant reviennent.
- `projekte-kein-falsches-gruen-1219` : ce banc n'admettait dans `ProjektDokumentation.jsx` que les lignes d'un ancien lot ; il admet maintenant aussi celles de cette correction, nommées.
- `agenten-bauD-die-entscheidung-nennt-ihren-betrag` : attend le montant ou « Betrag fehlt ».
- `m3-lv-db-1208` : attend « 122,50 € » au lieu de « 122.50 ».

**Fichier partagé touché** : `src/lib/befehle.metier.js`, seulement la phrase de réponse d'un Nachtrag.
**Conflit possible** : `fichenIndex.json` tient sur une seule ligne ; à la fusion, refaire l'index plutôt que choisir un côté.

**Images** : `docs/plan-1217/compte4/captures/p1-projekte-1223/`. La page entière d'avant n'a pas pu être photographiée (trop haute) : `avant-projet-sans-candidats-*` la montre sans les candidats.

**Tableau des défauts, réponse sur les tables vides, ce qui n'a pas été essayé** : `inventaire/P1-PROJEKTE.md`.
**Suite** : la liste « Pas essayé » de l'inventaire.
