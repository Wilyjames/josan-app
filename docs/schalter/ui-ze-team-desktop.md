# ui:ze_team_desktop

- **Clé** : `app_config.read_from["ui:ze_team_desktop"]` — allumée : `"an"`. Absente ou autre valeur : AUS.
- **Lecteur** : `src/modules/zeitbefund/zeTeamDesktop.js` (`schalterAn`, `src/data/backendFlag.js`). Client seul, aucune écriture.
- **Où** : MA › Plan › fiche de la Schicht du jour, vue du Sakra — la carte « Zeiterfassung — mein Team »
  (`[data-anker="ma-sakra-zeit"]`, posée par `src/modules/ma/MaPlan.jsx`).
- **État** : absente partout (clé neuve, 18.11.2026).

## AUS (défaut)
L'écran d'aujourd'hui, à l'octet. En desktop, la carte reste dans la colonne étroite du Plan (≈ 390 px à 1280) :
tout en une seule pile, chaque personne sur ≈ 1 000 px de haut.

## AN
La carte reçoit l'attribut `data-zed` ; la feuille `src/modules/zeitbefund/zeTeamDesktop.css` s'applique
**seulement en desktop** (≥ 1024 px, barre latérale présente). Téléphone : rien ne change.
- la colonne de la fiche s'élargit (≤ 880 px), la liste de la semaine garde ≥ 380 px ;
- dès 520 px de carte : deux colonnes — titre, actions et aide à gauche ; compteurs et filtres (Baustelle…) à droite ;
- dès 760 px de carte : les quatre compteurs en grille 2 × 2 ;
- chaque personne sur deux colonnes (Plan | Ist, Abweichung, Präsenz | Durchführung), « Mehr » sur une ligne ;
- boutons compacts (cible 44 px gardée, texte 13 px), survol et focus visibles.
Aucun texte, aucun ordre, aucun droit, aucune paie : la mise en page seule.

## Captures
`scripts/captures-ze-team-desktop-1118/` (`avant-*`, `aus-*`, `an-*` à 390, 1280, 1440, 1920 ; démo locale, noms de démo).
Relancer : `node scripts/captures-ze-team-desktop-1118/capture.mjs <étiquette> [an]`.

## Banc
`src/__tests__/ze-team-desktop-1118/ze-team-desktop.test.js`.

## Retour arrière
Retirer la valeur : l'attribut disparaît, la feuille ne s'applique plus.
