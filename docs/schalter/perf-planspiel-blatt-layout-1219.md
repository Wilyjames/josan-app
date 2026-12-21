# `perf:planspiel_blatt_layout_1219` — une fiche du Planspiel ouverte sans mise en page forcée

* **Clé CLIENT.** Fiche seule : pas dans `docs/schalter/ETAT-CIBLE.json`.
* **AUS par défaut** = la ville d'hier, à l'octet (banc `blatt-layout-1219-browser` : empreinte relevée sur la prod e975655dc8,
  40 fiches une par une puis 160 d'affilée, 1280 et 390).
* Plan 1217, 19.12.2026, fenêtre P (vitesse Planspiel). Lue par `perfSchalterAn()` (`src/lib/imLeerlauf.js`) dans
  `src/modules/planspiel1215/host/schalter.js`, qui pose la porte `window.PL_BLATT_LAYOUT_1219` ; la ville la lit dans
  `docs/planspiel-1215/plan/p6-seite.js` (`src/modules/planspiel1215/host/planspiel.gen.js` régénéré par
  `scripts/planspiel-1215/app-bauen.mjs`).

## Ce qui se passait
Chaque ouverture de fiche (`PL.blatt.oeffnen`) mesurait tout de suite la place libre (`einsatz`) et la caméra
(`karteFuer`, `inSicht` → `getBoundingClientRect`) : une mise en page forcée par fiche, ≈ 25 ms sous CPU ×4. Le banc
`planspiel-1215-sicherheit` ouvre ≈ 5 000 fiches d'affilée : c'est l'essentiel de sa durée.

## AN
* `einsatz` et la caméra (`karteFuer`, `inSicht`, `hausZeigen`) sont regroupés au **prochain cadre** ; plusieurs
  ouvertures dans le même cadre ne mesurent qu'une fois, avec la dernière fiche.
* La fiche elle-même (texte, onglet) s'affiche comme avant, au même moment.
* Au repos, l'image, le SVG, le conteneur et le texte de chaque fiche ont la **même empreinte** qu'AUS ; 160 ouvertures
  d'affilée : 0 mise en page forcée par la ville.

## Retour arrière
Clé absente ou ≠ « an » : rien ne change. Aucune ligne dans `PlanspielTor.jsx` ni `appDaten.jsx` (épinglés).
