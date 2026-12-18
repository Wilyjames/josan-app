# planspiel:liste_1218

**Clé** : `read_from["planspiel:liste_1218"]` = "an". AUS par défaut, côté client seulement : aucune fonction serveur neuve, aucune migration, aucune écriture, aucune lecture de plus.
**Rückweg** : si la clé est absente, illisible ou différente de "an", `ListeTor` rend ses enfants tels quels, sans aucun élément de plus : l'onglet « Planspiel » d'hier, à l'octet. Les lectures de la ville ne sont même pas touchées.
La clé n'agit que là où `concept:planspiel_1215` est « an » : onglet « Planspiel » de « Mein Zwilling », profils du bureau.

**Pourquoi** : AUDIT PLANSPIEL, lot H6 (`docs/plan-1217/audit/AUDIT-PLANSPIEL.md`, CV:781, CV:358-364) : « Bascule « Liste » de la carte ; bandeau permanent de l'état de travail (Real / Probe) ». La carte seule ne se lit pas d'un coup d'œil, ni au téléphone, ni au lecteur d'écran. Rien ne disait non plus quand on regarde une simulation plutôt que le réel.

**Ce que fait la clé**
- **Bascule « Karte | Liste »** au-dessus de la ville.
  - La ville reste montée : elle est cachée en « Liste », rien n'est redémarré ni relu.
  - En revenant sur la Karte, la ville se remesure.
- **La liste** (`src/modules/planspiel1215/liste/PlanspielListe.jsx`, avec `liste/stadt.js` pour ce qui est pris dans la ville et `liste/stil.js` pour les styles ; lecteur pur `src/modules/planspiel1215/lesen/liste.js`) reprend les mêmes éléments que la ville, pris dans ce qu'elle a déjà lu (`window.PL_APP`, `PL.ids()`, `PL.bauWoche()`) :
  - **les Baustellen de la KW montrée** : avec Schichten (icône + mot, Schichten, Std., projet), « Ohne Baustellenname », sans Schicht cette KW (zuletzt / wieder) ;
  - **les Abläufe du catalogue** : celui de la ville, donc 1217 quand `planspiel:katalog_1217_1218` est AN. La paie y figure comme « Lohn: manuell » ;
  - **les Signale et événements** : à qui ils vont, « Kommt zu dir » ; la paie y figure aussi comme « Lohn: manuell ».
  - Tri par boutons (Art, Name, Zustand), filtre par art, recherche. Aucun `<select>`.
- **Une ligne ouvre ce qu'ouvre un clic dans la ville** : `PL_SEITE.innen(id)`, sinon la fiche `PL_SEITE.oeffne(id)`. Avant, la vue revient sur la Karte.
- **Un Ablauf du catalogue que la ville ne dessine pas** : sa ligne dit « nur in der Liste » et n'ouvre rien, rien n'est inventé.
  - Quand PLANSPIEL-2 posera `app.ablaufInnen(id)` (un intérieur pour chaque Ablauf), la ligne s'ouvrira par l'id que cette fonction rend.
- **Les noms** suivent `namenRegel` (`lesen/innen/_innen.js`) :
  - le bureau voit les noms des Mitarbeiter d'une Baustelle ;
  - un Mitarbeiter ne voit que « Du » ;
  - tout autre profil ne voit aucun nom.
- **Le bandeau de l'état de travail**, au-dessus de la bascule :
  - « Echt · Echte Daten · Stand hh:mm » (heure de Berlin de la dernière lecture, sinon « Stand: nicht gelesen ») ;
  - « Simulation · keine Änderungen am Einsatzplan » dès qu'un Spiel tourne dans la ville (`PL_SEITE.stand().spielt`). C'est la phrase du bandeau de Mein Zwilling.
  - Un état inconnu dit « Echt oder Simulation: nicht gelesen », jamais « Echt » par défaut.

**Ce que la clé ne fait PAS** :
- aucune écriture et aucun réglage ;
- aucune lecture réseau : le composant ne lit que la ville déjà chargée ;
- aucun nom hors de `namenRegel`, aucun montant, aucun motif ;
- jamais la paie au-delà de « Lohn: manuell » ;
- aucune clé interdite lue ;
- aucun fichier épinglé touché.

**Lignes de l'hôte** : ce sont les lignes de `host/**` que PLANSPIEL complète, sans ajouter de ligne :
- `PlanspielTor.jsx` :
  - la ligne des imports `neuMalen` / `V2StadtTor` reçoit `import { ListeTor } from "../liste/PlanspielListe.jsx";` ;
  - la ligne du rendu de `PlanspielBuehne` l'entoure de `<ListeTor profil={profil}>…</ListeTor>` ;
- `appDaten.jsx` : la ligne `app.lesen = lesen;` reçoit `app.gelesenAm = new Date().toISOString();`, l'heure du bandeau.

**Bancs** :
- `src/modules/planspiel1215/lesen/__tests__/liste.test.js` : le lecteur, les noms, « nur in der Liste », `ablaufInnen`, tri et filtre, le bandeau, la clé ;
- `src/modules/planspiel1215/liste/__tests__/liste-1218.test.jsx` : AUS à l'octet, bandeau, liste, la ville ;
- `src/modules/planspiel1215/liste/__tests__/liste-1218-chromium.test.js` : Chromium 390 / 1280, clair et sombre, gestes réels, 0 requête, 0 erreur ;
- les gardes `planspiel-1215-garde/*`.
