# `plan:wochenplan_ohne_griff` — la poignée du Wochenplan disparaît

- **Livrée ÉTEINTE** (la clé n'est pas dans la carte prod). AUS = l'écran d'aujourd'hui : la poignée `.wm-resize` est rendue sous le Kasten ouvert et se déplace à la souris, au doigt et au clavier.
- **« an »** = la poignée n'est plus rendue. La mosaïque garde la hauteur courante (`mosaicH`) ; `startResize` et `resizeTaste` ne sont plus atteignables.
- Lue par `src/modules/einsatzsteuerung/wmGriffSchalter.js`, appelée au rendu dans `src/legacy/App.jsx` (condition du `<div className="wm-resize no-print">`).
- **La règle CSS reste** (`src/styles.js:559-561`, plus le thème sombre l.7061-7063 et les deux media l.7122 et l.14989) : elle ne peint rien quand l'élément n'est pas rendu. Son retrait est un second geste, à faire quand la clé est allumée et la ligne close — on ne retire pas du style que le retour arrière redemanderait.
- Retour arrière : remettre la clé à autre chose que « an » dans la carte. Aucun déploiement.
