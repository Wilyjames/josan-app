# Train HN3 — tranches 5 et 6 (M6.projektierung)

- Tête : m8/nuit-hotfix-n3-1121 @69022d344d — tree 3d3f2d7976d42b6fefeb52d704e08f36625fa812 (1re ligne de mes deux journaux). Posé sur N2 2fa30c8c64. Écart : 92 fichiers, +4527 / −1182 ; src/modules/projektierung et package.json intacts.
- Script passe-finale.sh du dossier, dist bâti aux adresses fausses, --maxWorkers=2, une tranche à la fois. 21.11.2026, 05:18Z → 06:08Z environ.
- Journaux : gardés en local, disponibles sur demande de CTRL.

## Totaux
- Tranche 5 : 9824 tests verts, 2 ROUGES, 1 échec attendu, 14 sautés (9841) ; fichiers : 1119 verts, 3 en échec, 3 sautés (1125).
- Tranche 6 : 10187 tests verts, 1 ROUGE, 1 échec attendu, 9 sautés (10198) ; fichiers : 1120 verts, 1 en échec, 4 sautés (1125).

## Rouges classés
Contre-épreuve des trois, rejoués seuls : sur 69022d344d → 1 et 2 ROUGES, 3 VERT ; sur N2 2fa30c8c64 → 1 et 2 VERTS (29 / 29), 3 n'existe pas (banc neuf du train).

1. DÉFAUT DU TRAIN — src/__tests__/w2-datenschicht.test.js « P04 … la carte générée est identique au relevé du code d'aujourd'hui ».
   La carte committée ne porte pas la clé `ln:entfernen_reihenfolge_1121`, que le code lit (src/modules/maDesign2/plan/planGesten.js:135, lot n°74).
   `node scripts/echtzeit-karte.mjs --check` répond « echtzeitKarte.js ist veraltet ».
   Remède : `node scripts/echtzeit-karte.mjs`, committer la carte.

2. DÉFAUT DU TRAIN — src/__tests__/v10.loi.test.js « v10 · C1 ③c le document COMMITTE n'a pas derive de sa source ».
   WORTLAUT-ABDECKUNG a dérivé : ligne 270 « LES QUATRE DÉCISIONS DE LA REVUE PREMIUM DU 30.09 » attend 29, le calcul donne 30.
   Remède dit par le banc : `node scripts/v10/loi/wortlaut-abdeckung.mjs`, committer le document.

3. CHARGE — src/__tests__/m8-nuit-css-d-1121/plan-kopie-kontrast-1280.test.js « sombre : états des jours … ≥ 4,5:1 » (banc navigateur NEUF du train).
   Délai dépassé : `waitForSelector(".k2-detail .k2-dayh", 60000)` sous suite entière. Rejoué seul sur 69022d344d : VERT. Pas un défaut de contraste mesuré ; à surveiller, le banc est fragile sous charge.

4. GARDE ATTENDUE — src/__tests__/profils-1111/verw-c-sondes.rouge.test.js (hors piège).

## Bruit connu
- p084-05 : aucun rouge à ce nom dans mes deux tranches (ni en 5 ni en 6).
- f1 ⑥, n486, t36/e2-stammdaten, liens.test.js ④ : non apparus chez moi.

Bilan : 2 défauts du train (deux documents générés à régénérer), 0 hérité, 1 rouge de charge (vert seul), 1 garde attendue.
