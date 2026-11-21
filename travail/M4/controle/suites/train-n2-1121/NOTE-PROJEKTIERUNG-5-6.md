# Train d'app N2 — tranches 5 et 6 (M6.projektierung)

- Tête : m6/train-n2-1121 @7bb3913653 — tree 16a95f5bee045111d7b8864c6163104fc0be4aff (1re ligne de mes deux journaux). Écart avec N1 8986bb8c7f : 147 fichiers, +9365 / −2262 ; src/modules/projektierung et package.json intacts.
- Script passe-finale.sh du dossier, dist bâti aux adresses fausses, --maxWorkers=2, une tranche à la fois. 21.11.2026, 03:52Z → 04:40Z environ.
- Journaux : gardés en local (règle M6 du 21.11 02:55Z), disponibles sur demande de CTRL.

## Totaux
- Tranche 5 : 9789 tests verts, 1 ROUGE, 1 échec attendu, 14 sautés (9805) ; fichiers : 1116 verts, 2 en échec, 3 sautés (1121).
- Tranche 6 : 10179 tests verts, 0 rouge, 1 échec attendu, 9 sautés (10189) ; fichiers : 1117 verts, 0 en échec, 4 sautés (1121).

## Rouges classés
1. DÉFAUT DU TRAIN — src/__tests__/rechte/rollen-inventar-wache.test.js « Rollen-Inventar · ① keine neue Stelle > jede gefundene Stelle steht in der datierten Liste ».
   Stelle neuve : `src/modules/ln/glockenNachEntscheidung.js:31 ESK_PROFILE = ["einsatzleiter", "projektmanager"]` — un droit accroché à des noms de rôle.
   Origine : lot n°35 @2e9d13e3ec (lnw-glocken, clé ln:glocken_nach_entscheidung_1121) et son commit ec0f681f69.
   Contre-épreuve, rejoué seul : ROUGE sur 7bb3913653 (1 / 13), VERT sur N1 8986bb8c7f (13 / 13). Ni hérité ni charge.
   Remède dit par le banc : prendre un droit de role_permissions (`rechtOderStandard("<recht>", drole, <Standardliste>)`) ; si ce n'est pas une permission, inscrire la Stelle avec son classement dans scripts/rechte/rollen-inventar-bestand.json (Koordinator). Le commentaire du fichier dit que la liste reprend LN_ABLEHNUNG_EMPFAENGER : à juger entre réemploi de cette constante déjà inventoriée et inscription.
2. GARDE ATTENDUE — src/__tests__/profils-1111/verw-c-sondes.rouge.test.js : refuse hors piège (bruit connu).

Aucun autre bruit connu (f1 ⑥, n486, p084-05, t36/e2-stammdaten) n'est apparu dans mes deux tranches ; be-2309 n'y figure pas en rouge.
Bilan : 1 défaut du train, 0 hérité, 0 rouge de charge.
