# Besoins I165 (C2-PROD-R0-CONTROLE) — patchs pour le compte 1

Tous les défauts trouvés sont sur des lignes du compte 1 (REPRISE) ou en zone interdite : rien n'est appliqué sur la branche,
tout est ici. Base : tête d'essai `reprise/pose-1218-n-essai` @ 3681fcd12c (01 et 02 s'appliquent aussi sur la prod 1ec2cda549).

| Ordre | Dossier | Fichiers | Clé (AUS = octet) | Urgence |
|---|---|---|---|---|
| 1 | `01-namen-kaputt/` | src/modules/v2/anschluss/namenSicht.js (+3 −1) | fix:v2_namen_kaputt_1219 (neuve, fiche jointe) | **prod** : plantage de l'Ausführung (R1) sur lecture en échec |
| 2 | `02-ueberwachung-datum/` | ueberwachung/{modell.js, schalter.js, V2Ueberwachung.jsx} | fix:datum_anzeige_1219 (nom COORD, fiche jointe) | dates TT.MM.JJJJ (règle du Chef) |
| 3 | `03-ma-nicht-buero/` | ansicht/ausfuehrung/V2Ausfuehrung.jsx (+2) | fix:ausfuehrung_anzeige_1219 (existante, RACCORD I158c) | essai seulement |
| 4 | `04-c2-cles-liste.patch` | c2-cles-2bis-1219.test.js (+2 clés, 66→68), docs/schalter/fix-v2-namen-kaputt-1219.md, docs/schalter/fix-datum-anzeige-1219.md, fichenIndex.json et schalterManifest.json régénérés | — | à poser AVEC 01 et 02 (inventaire fermé des clés c2) |

`git apply` dans cet ordre, puis commit. Contrôles faits sur un arbre jetable (essai + 01..04, commité localement, non poussé),
UTC et Europe/Berlin : banc `src/__tests__/c2-prod-r0-1219` défaut et `PROD_R0_STRENG=1` 7/7 ; c2-cles-2bis 152/152 ;
les 18 bancs qui lisent fiches/index/manifeste verts ; 74 bancs voisins (ausfuehrung, ueberwachung, anschluss, kern, i18n,
registre, fichen) verts sauf c2-cles-2bis (réglé par 04) et `lot-c-app-1111/f4-bearbeitet-gerade-fichen` — déjà rouge sur la tête d'essai propre (App.jsx : 2
`<BearbeitetGerade art="mitarbeiter">`), sans lien avec I165.
Aucun fichier de paie ouvert, lu ni modifié ; les deux générateurs (fichen-index, schalter-manifest) gardent leur garde de paie.
