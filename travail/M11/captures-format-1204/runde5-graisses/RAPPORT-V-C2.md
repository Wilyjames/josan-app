# M11 · V-C2-2 / V-C2-6 (équipe C de M10, transmis par M3 le 04.12)

Branche : m11/projekt-format4-1204, créée depuis 787f36a719 (train 17, qui n'est pas modifié). Une seule source change : src/styles/projektFormat.js. Le dépôt reçoit aussi un banc neuf.

## V-C2-6 : au plus 2 graisses par carte (fait sur les cartes de M11)
- Les cartes de M11 n'ont plus que deux graisses :
  - 400 pour le texte ;
  - 600 pour ce qui se distingue : titre de carte, montants, boutons, étiquettes, puces, ligne Gesamt et 1re cellule des tableaux-cartes à 390.
- Les 500, 650, 700 et 800 hérités de styles.js et des feuilles du suivi sont ramenés à l'une de ces deux graisses. La règle est confinée aux cartes de M11 et le périmètre CSS est vérifié (aucun sélecteur nu).
- Cartes concernées :
  - la liste, le Register et le Preiskatalog ;
  - dans le projet : LV & Lose avec le suivi des lots, Baustellen, SOLL, Verlauf, Nachtrag-Kandidaten et Nachträge.
- Nouveau banc : `src/modules/projekte/__tests__/projekt-format-graisses-browser.test.js`, en 1280 et 390, clair et sombre. Il passe en 4/4 sur Berlin et sur UTC.
- Mesure dans la vraie app (clés PROD, 1280 et 390) : il reste **seulement deux cartes à plus de 2 graisses, et elles sont à M12** :
  - l'en-tête du projet (650/700) ;
  - Machbarkeit (700).
- Captures : `v6-*` dans ce dossier (liste, Register, Katalog et projet, en 1280 et 390, clair et sombre). Débordement 0, aucun ModulKopf, aucune erreur.

## V-C2-2 : système en sombre et app en clair (non reproduit chez M11)
- Je n'arrive pas à le reproduire dans la liste ni dans le détail du projet. J'ai testé avec l'OS en sombre (colorScheme dark), d'abord avec data-theme="light", puis sans l'attribut.
- La seule règle qui peut produire ce cas est chez M12 : `src/modules/projekte/lnVersand/LnVersandSchirm.jsx:59`. Elle fait `@media (prefers-color-scheme: dark){:root:not([data-theme="light"]) .lnv-ok/.lnv-warn/.lnv-err/.lnv-fehler{…teintes pâles}}`. Ces teintes sont pâles, donc illisibles sur un fond clair.
- Je demande la capture de M10 (c2-02-versand-einstellungen-1280-os-dunkel) pour situer les « tuiles Projekte » et le « Keine Berechtigung. ».

## Bancs (commit 295e25ca43)
- Format : 5 fichiers, 73/73 en Berlin et en UTC. Cela inclut le nouveau banc des graisses, css-grenze et t17.
- Les 568 bancs ciblés (Berlin, lots de 40) : 564 passent.
- cibles-app-browser a échoué une fois parce que le lot a dépassé le temps imparti ; relancé seul, il passe 3/3.
- Trois échecs **existent déjà tels quels sur la base 787f36a719**. Ils ne viennent pas de ce commit :
  - design.klassen-existieren : `.mbk-funktionen`, `.pj-ln-feld`, `.pj-check`, `.pj-mz-hinweis`, `.pj-ik`, des classes introduites par les hotfix de M12 (646af889d3, 986c33caa8, 47c11e5213) ;
  - v10.ein-wort-bricht-nicht-in-der-mitte : une règle `overflow-wrap:anywhere` sur `.ln-contact-zu>a`, dans le domaine LN de M13 (bc037696d5) ;
  - wortlaut-444-dispo-uniformitaet : plafond rgb à 610 pour 608 autorisés, dépassement déjà connu depuis train15b.
