# Z4-ABLAEUFE (ordre 1, partie 4)

**Lot 1, à réunir et à essayer dans l'app montée** · `c4/zwilling-neu-ablaeufe-1223` @ 655ebd9e8723c22da4025dbdd0629e29fa03305b · base c8df5beecde · clé `zwilling:nach_planspiel_1223` (créée par Z0, lue ici, éteinte)

- **Écran « Abläufe »** (onglet de la Leitung dans « Tagesberichte · Team ») : par Ablauf, l'étape de maintenant, chez qui, depuis quand, ce qui le bloque ; filtres « Es hängt » et « Bei dir » ; le détail étape par étape avec « Weitergeben » et « Abbrechen » (gestes d'aujourd'hui) ; le catalogue par domaine et par recherche.
- **Même calcul que le Planspiel** (`ablaeufeLesen`). Un test compare nombre, étape « jetzt », titres et état avec ce que la page reçoit.
- **Les noms** : `direkt/ablaufNamen.js`, une table lue par le catalogue, les cas, les signaux et cet écran. **Cette partie n'a pas de clé** : le Planspiel change de titres dès la pose. Ids, étapes et ordre ne bougent pas.
- **L'écran d'hier** (propositions, modèles, réglages) est entier sous « Vorschläge », chargé au clic.
- **En direct** : state:ketten et state:koordination réveillent l'écran. « Heute niemand da » (lecture lente) arrive après, sans retarder la liste.
- **Tests joués** : 18 fichiers, 215 verts, avant une dernière retouche des titres ; ensuite les 10 de l'écran et des noms, verts. Banc navigateur, données inventées : 360, 768, 1440, rien en travers, boutons d'au moins 44 px, « Weitergeben » et « Abbrechen » cliqués.
- **Mesuré** sur le banc, processeur ×4 plus lent : 95 ms de calcul pour 122 dossiers ; plus long blocage 129 ms, à l'ouverture du catalogue.
- **Pas essayé** : l'app montée, la vraie base, les 15 profils, les 2 s après le clic, le Planspiel dans le navigateur avec les nouveaux titres. Grande série non jouée.
- **Pour Z5-SERVER** : `ablaeufe/laden.js` est le seul endroit qui lit ; garder la forme `{ dossiers, kettenDossiers }` puis `{ modelle, netzVerlauf }`. Ce n'est pas encore UNE lecture.
- **Captures** : `compte4/captures/zwilling-1223/z4-ablaeufe-*.png` (prises juste avant la dernière retouche des titres).
