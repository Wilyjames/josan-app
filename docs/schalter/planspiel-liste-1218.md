# planspiel:liste_1218

**Clé** : `read_from["planspiel:liste_1218"]` = "an". AUS par défaut, côté client seulement : aucune fonction serveur neuve, aucune migration, aucune écriture, aucune lecture de plus.
**Rückweg** : si la clé est absente, illisible ou différente de "an", `ListeTor` rend ses enfants tels quels, sans aucun élément de plus : l'onglet « Planspiel » d'hier, à l'octet. Les lectures de la ville ne sont même pas touchées.
La clé n'agit que là où `concept:planspiel_1215` est « an » : onglet « Planspiel » de « Mein Zwilling », profils du bureau.

**Profil** : Büro-Profile mit Planspiel („Mein Zwilling“, Reiter „Planspiel“) — Umschalter „Karte | Liste“ und Zeile Echt/Simulation; Namen: Büro sieht sie, ein Mitarbeiter nur „Du“. Nur lesend, Rechte unverändert.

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

**Le bouton « Innen » d'un Ablauf** (PLANSPIEL-2, `lesen/innen/ablauf.js`, clé `planspiel:ablauf_innen_1218`) :
- La clé est lue par `liste/stadt.js` et passée au lecteur sous `quellen.ablaufInnenAn`.
- Clé AN : chaque ligne d'Ablauf qui a un intérieur (`ablaufInnen(id)`, ce sont les 700 du catalogue 1217) porte un bouton « Innen ». Il ouvre `PL_SEITE.innen("ablauf.<id 1217>")` (`ablaufInnenZiel`), puis la vue revient sur la Karte.
- La ligne elle-même ouvre toujours l'élément de la ville (`abl.*`) quand il existe.
- Clé AUS : aucun bouton, la liste comme avant.
- L'hôte (PLANSPIEL) fait correspondre `ablauf.<id>` à l'intérieur de PLANSPIEL-2 dans `innen.was`.

**La liste suit la KW** (ordre du Chef : tout le Planspiel suit le curseur KW, passé et futur) :
- La KW de la liste est celle du **curseur de la ville** (`PL.bauWoche()`, les semaines −12 … +4 que le Leitstand a lues). Les boutons ‹ › de la liste déplacent ce même curseur ; si la ville le déplace, la liste suit.
- Changer de KW **ne relit rien** : la ville repeint, la liste regarde autrement les lectures déjà faites (`app._q`). Le banc Chromium le vérifie : 0 requête.
- Une KW passée montre ce qui a été lu, la KW courante montre ce qui est en cours, une KW future montre le plan.
- Par art :
  - **Baustelle** : la semaine du Leitstand, avec ou sans Schicht. Une semaine non lue dit « nicht gelesen ».
  - **Ablauf** : les dossiers en cours déjà lus (`dossiers.ketten`, par `dranLesen`) dont la Frist du pas ouvert tombe dans la KW. Cela donne, selon la KW :
    - KW passée : « Frist verpasst, noch offen » et « Erledigtes: nicht gelesen » ; aucun historique n'est lu ;
    - KW courante : « offene Fristen · n laufen » ;
    - KW future : « Fristen geplant ».
    - Pour un Ablauf de la paie, seulement « Lohn: manuell », sans compte.
  - **Ereignis** : les starts déjà lus (`n3_ereignis_starts_lesen`, les 50 derniers), datés à l'heure de Berlin. Une KW plus ancienne que le plus ancien start lu dit « nicht gelesen ». Une KW future dit « noch nicht geschehen ».
  - **Signal** : aucune lecture datée n'existe, donc « Auftreten nicht gelesen ».
- **Poids** : `PlanspielListe.jsx` ne porte que le bandeau et la bascule (`liste/tor.js`, `stadt.js`, `stil.js`). La liste (`liste/ListeInhalt.jsx`) et le lecteur, avec ses catalogues (≈ 2 Mo de JSON), ne se chargent par `import()` qu'au premier clic sur « Liste ».

**Ce que la clé ne fait PAS** :
- aucune écriture et aucun réglage ;
- aucune lecture réseau : le composant ne lit que la ville déjà chargée ;
- aucun nom hors de `namenRegel`, aucun montant, aucun motif ;
- jamais la paie au-delà de « Lohn: manuell » ;
- aucune clé interdite lue ;
- aucun fichier épinglé touché.

**Montage par l'hôte — mode « couche »** (décision COORD 18.12. : `PlanspielTor.jsx` n'est pas modifié, sa garde n'admet que 2 lignes et elles sont prises par le pouls) :
- PLANSPIEL appelle `listeSchichtSetzen(ort, { profil })` (`src/modules/planspiel1215/liste/schicht.js`) depuis `host/appDaten.jsx`, en complétant une ligne existante.
  - `ort` est le conteneur de la ville, `[data-anker="planspiel-1215"]`.
  - La couche, une petite racine React, se pose en PREMIER enfant de `ort` : bandeau + bascule.
  - En « Liste », l'élément de la ville (`.ps1215`, ou `stadt` donné) est caché par `display:none`, jamais démonté ; « Karte » le rend.
  - L'appel est idempotent (même poignée à chaque ouverture de l'onglet). `abbauen()` retire la couche et rend la ville.
  - AUS : `null`, rien n'est créé, le conteneur n'est pas touché.
- Toujours dans `appDaten.jsx`, la ligne `app.lesen = lesen;` reçoit `app.gelesenAm = new Date().toISOString();` : c'est l'heure du bandeau.
- `ListeTor` garde aussi le mode « enveloppe » (enfants), pour un hôte qui la monterait autour de la ville.

**Bancs** :
- `src/modules/planspiel1215/lesen/__tests__/liste.test.js` : le lecteur, les noms, « nur in der Liste », `ablaufInnen`, tri et filtre, le bandeau, la clé, et les trois KW (passée, courante, future), la KW non lue, la paie, la limite des 50 starts ;
- `src/modules/planspiel1215/liste/__tests__/liste-1218.test.jsx` : AUS à l'octet, bandeau, liste, la ville ;
- `src/modules/planspiel1215/liste/__tests__/liste-1218-chromium.test.js` : Chromium 390 / 1280, clair et sombre, gestes réels, KW 50 / 51 / 52 (boutons et curseur de la ville), 0 requête, 0 erreur ;
- les gardes `planspiel-1215-garde/*`.

## Pose N — Empfehlung (DOSSIER, 19.12.2026, ordre COORD 08:38Z)

**Empfehlung: an** — la ville en liste, prise dans ce qu'elle a déjà lu : 0 requête de plus (banc Chromium). Un Ablauf que la ville ne dessine pas dit « nur in der Liste » et une KW non lue « nicht gelesen ». L'état inconnu dit « Echt oder Simulation: nicht gelesen », jamais « Echt » par défaut. Aucune écriture, hors R3.
**À allumer avec** : rien d'obligatoire ; le bouton « Innen » apparaît avec `planspiel:ablauf_innen_1218`, le catalogue 1217 avec `planspiel:katalog_1217_1218`. N'agit que sous `concept:planspiel_1215` (déjà « an » en prod).
**Rückweg** : `update public.app_config set value = value - 'planspiel:liste_1218' where key = 'read_from';`
**Lohn/Projekte : manuell, auf Wunsch des Chefs.** Paie réduite à « Lohn: manuell », sans compte ; projet seulement nommé sur une Baustelle déjà lue.
