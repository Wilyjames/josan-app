# C2-ZUGANG-C1 (lot F41) — accessibilité des écrans du compte 1, pose m

19.12.2026 · COORDINATION 2. Base : origin/reprise/pose-1218-m @ 2a5c88e806. Branche : reprise/c2-zugang-c1-1219.
Méthode : celle de C2-ZUGANG F12 (d5ad28b54b) — outils `_c2-maquette-gemeinsam.js` et `_c2-zugang-gemeinsam.js` repris
à l'identique : contrastes AA, noms accessibles, groupes, pas de `<select>`, pas de px sauf 1px, cibles ≥ 2.75rem au téléphone
(390), champs nommés, svg, tabindex, références aria, ids uniques, titre de zone, bascules, clavier seul + focus visible,
0 requête, 0 erreur ; 390 et 1440, clair et sombre. Données inventées.

## Écrans V2 (banc `src/modules/v2/ansicht/zugangc1/__tests__/zugang-c1-1219-chromium.test.js`)

| Écran | Défauts trouvés (clé AUS) | Sort |
|---|---|---|
| Lage voll | segments Festgestellt/Prognose/Simulation et « Umfang » à 40 ; « Quellen prüfen » à 36 ; `padding: 0px` en ligne sur la Kette | corrigés sous clé |
| Warum (Lage, Dossier) | aucun | — |
| Dossier | scénarios, Baustelle A/B, 5 liens « … öffnen », personnes R-A/R-B/X à 36 | corrigés sous clé |
| Dossier « 6 · Warum? » | mêmes cibles à 36 ; `padding-left: 0px` en ligne (DossierWarum.jsx:18) | cibles corrigées ; px **listé** |
| Ausführung | aucun | — |
| Krise (P) | P0–P2, V-A/V-B/V-R/V-L, « Suchfiche kopieren » à 36 | corrigés sous clé |
| Krise 16:40 (P) | Storno ×3, chronologie ×8, Belastungsprobe ×5 à 36 | corrigés sous clé |

Correctif : feuille voisine `zugangc1/ZugangC1Stil.jsx` (posée par `V2Stil`, Teile.jsx) et `lageKetteStil()` (V2LageVoll.jsx),
clé `concept:v2_zugang_c1_1219` AUS par défaut. AUS = octet : `zugang-c1-aus-1219.test.jsx` (empreintes sha256 des rendus
Lage voll, Lage, Dossier, Krise P clé AUS = celles de la pose m).

## Planspiel (planspiel1215/** : LISTÉ seulement — banc `zugang-c1-planspiel-1219-chromium.test.js`)

| Écran | Défaut | Fichier:ligne (compte 1) | Ce qu'il faut |
|---|---|---|---|
| Pupitre (Steuerpult) | aucun | — | — |
| Intérieurs (Baustelle, Büro, Quartiere) | `margin/padding: 0px` en style en ligne sur le fil « Stadt › … » | `planspiel1215/lesen/innen/ansicht/InnenAnsicht.jsx:374`, `QuartiereAnsicht.jsx:75`, `ZentraleAnsicht.jsx:91` | reset dans la feuille (`.pi-pfad{list-style:none;margin:0;padding:0}`), retirer le style en ligne |
| Einstellen (Probe → Ja) | petits textes gris `#9a9183` sur `#f4ecd8` : contraste 2.64:1 (AA : 4.5:1) — « in der App », « nicht gelesen », « Stufe 2 · … », « 88 % » | `planspiel1215/host/einstellen/Einstellen.jsx:19` (`S.klein`) | une teinte ≥ 4.5:1 (ex. `F.goldTief` #8a6a22 ou plus sombre) |
| Einstellen (Probe → Ja) | `margin: 0` en style en ligne (titre, « Hier gestellt … ») | `Einstellen.jsx:14-15` (`S.titel`, `S.hinweis`) | marge dans une classe |
| Fiche de la ville | bouton « × » 2.25rem (36 CSS-px) au téléphone | `planspiel1215/host/planspiel.gen.js` (`.ps1215 .pl-zu`), généré par `scripts/planspiel-1215/app-bauen.mjs` | 2.75rem au téléphone, par le script |

Aucun fichier épinglé touché. Paie : jamais ouverte.

## C2-ZUGANG-ROUGES (lot interne I49, 19.12.2026)
- Fusion de la pose m @ e1543740a3 dans la branche.
- Rouge `warum-1218` ⑥ (« Teile.jsx : aucune ligne ajoutée ») : Teile.jsx revient à l'octet de la pose ; `<ZugangC1Stil />` est
  posé après `<V2Stil />` dans V2LageVoll.jsx et V2Dossier.jsx (lignes complétées). Krise : BESOIN COMPTE 1, patch
  `docs/plan-1217/compte2/besoins/zugang-rouges/01-V2Krise-ZugangC1Stil.patch` ; d'ici là, LISTÉE dans le banc chromium
  (`GEMELDET_KRISE`, hauteur 36 seulement, Krise seulement).
- Rouge `zugang-c1-aus-1219` ① : l'empreinte unique (2a5c88e806) tombait dès que la pose avançait (ansicht/stil.js). Le json
  garde une entrée par pose pure (m @ e1543740a3, n @ d740a110be), écrite sur la pose seule ; le banc exige l'égalité avec l'une.
