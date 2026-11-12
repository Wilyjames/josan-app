# REV-PHASEC (11.11.2026) — fautes vues HORS du périmètre `src/modules/phasec`

Décrites seulement (règle des 50 fenêtres) : chacune appartient à une autre fenêtre.

## H1 · moyen · `src/styles.js:16416` — à 360 px, la Checkliste glisse de 900 px vers la droite

- **Mesuré au navigateur** (monde de banc `scripts/r33/boot-bank`, chefin, 360×740, Baustellen-Postfach › « Checkliste » de Karlsruhe Gbf) :
  `.phc-voile` scrollWidth = **1261 px** pour un écran de 360 ; la cellule « Einsatzdatum » d'une ligne
  de l'Anlage du personnel (« 16.07., 23.07., 30.07., 06.08., … ») fait 1079 px sur une seule ligne.
  Tout le panneau (titre, bouton ×, « Neue Version … ») défile de côté ; on perd le bouton de fermeture.
- **Cause** : dans `@media (max-width:430px)` (l. 16397), la carte d'une ligne est une grille
  `grid-template-columns: max-content max-content minmax(0,1fr)` avec les aires `"d u a"` : la
  colonne 1 (`d`, la liste des dates) prend la largeur **max-content** de toute la liste.
- **Correction** (ligne 16416 remplacée une pour une, styles.js garde 21440 lignes) :

  ```
   [data-anker="checkliste.personal"] .ckl-tab tr{display:grid;grid-template-columns:minmax(0,1fr) max-content max-content;
  ```

  Essayée au navigateur (feuille injectée) : scrollWidth 1261 → **360**, les dates passent à la ligne,
  « Uhrzeit » et « Anz. » restent en face, fonction et statut sur la première ligne.
- Akte, Kontrolle et Dokument mesurés au même 360 px : aucun débordement, aucun bouton < 32 px dans
  le panneau (hors trois cases à cocher 24×24 de DokumentAnsicht, dans leur libellé).

## H2 · mineur · `scripts/r33/boot-bank/welt.mjs:96` — (déjà décrit par le parcours 089)

Les lundis du monde de banc dérivent d'un jour après le passage à l'heure d'hiver (7×86 400 000 ms
ajoutés à un minuit local). Artefact du banc, pas de l'app.

## Décisions tranchées (ordre de le propriétaire du 11.11 : la recommandation la plus prudente)

- **Double tap sur une coche — TRANCHÉ selon la recommandation : on garde R35 C2** (chaque clic compte,
  le toast dit les deux gestes) ; alternative écartée : un verrou anti-double-tap, qui avalerait un clic
  voulu et défairait une décision du propriétaire. Aucun code changé ; R35 C2 reste épinglé par ses bancs.
- **Pad de signature et Échap** : tranché en rev-phasec 2 (le pad garde la priorité), prouvé par
  `escape-schliesst-das-panel-der-pad-hat-vorrang.test.js`.
- **Ordre de mise en service** : un geste de le propriétaire, écrit au rapport (la branche porte déjà
  a/corr-lib-sous-dossiers-1111 ; aucune migration).

## Rappel

- **Double tap sur une coche** (parcours 089) : le second tap reprend la coche. C'est la décision
  R35 C2 du propriétaire (`punktFolge` : « aucun clic n'est avalé — chaque coche attend son tour ») ;
  le toast dit les deux gestes. Un verrou anti-double-tap serait un changement de cette décision.
