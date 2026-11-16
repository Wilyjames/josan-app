# RAPPORT — a/l-refus-6-1111 (A.l-refus, lot 6, express)
Branche partie de la prod 32j (coord/train-ecrans-5 @ba579f7185). Un commit par faute, chacune avec un banc rouge → vert. Aucune migration.
Toutes les modifications se font sur des lignes existantes ou en fin de module : les lignes citées ne bougent pas.

## 1. W4 (préalable à l'EIN de 428800) — src/lib/baustelleCascade.js
La cascade de suppression ne retire l'adresse du carnet que si le profil a `baustellen.adresse_bearbeiten`.
- Interrupteur : `read_from["stammdaten.adresse_nur_recht"] === "ein"`, le même que la migration 428800. Sous AUS, ou avec le droit : mot pour mot comme avant.
- Sous EIN sans le droit : l'adresse reste, le rendu porte `adresseBehalten: true`, le reste de la cascade passe.
- Banc `src/__tests__/l-refus-6/w4-kaskade-adresse-ohne-recht.test.js` : 3 rouges avant, 4/4 verts après. Bancs voisins : 93 fichiers, 1362 tests verts.
- Les ancres de la preuve gf-c-12 (lignes 794, 2012, 2026, 2406) sont vérifiées.

## 2. T-03 — src/data/backendFlag.js:69
Une relecture d'app_config tombée (réseau, 5xx) garde la carte read_from déjà lue.
- Banc T-03 (m2/audit-transverse-1111), repris tel quel : 1 rouge avant, 1/1 vert après. Bancs voisins : 151 fichiers, 1551 tests verts.

## 3. F-PLAN-06 et F-PLAN-07 — src/lib/dokument/planFolger.js
- F-PLAN-06 : une naissance refusée, ensuite retenue par la marque d'onglet, ne range plus la signature appareil. Le rechargement la retente ; einmalJeTab.js n'est pas touché.
- F-PLAN-07 : la signature appareil porte `anlass`.
- Banc planfolger-geraet (m2/audit-plan-1111), repris tel quel : 2 rouges avant, 2/2 verts après. Bancs voisins : 60 fichiers, 500 tests verts.

## 4. F-PLAN-03 — src/lib/dokument/original/checkliste.js:199
- Un article coché qui part en annexe `material_ohne_zeile` garde son visa (champ `ok`, colonne « OK » ajoutée seulement si un article de l'annexe est coché).
- Le texte du visa est celui de la case OK : « OK · Name · Rolle · Zeit », ou « zurückgen. · Name · Zeit ».
- Banc checkliste-annexe-visa (m2/audit-plan-1111), repris tel quel : 1 rouge avant, 1/1 vert après. Bancs voisins (Checkliste et src/lib/dokument) : 60 fichiers, 502 tests verts.

## Communs
- Build : 0.
- liens ⑦ : aucun écart neuf ; les 20 anciens portent sur rechte.js:133/177, à régénérer au train.

## POINT D'ARRÊT
Lot 6 fini : 4 fautes vertes, 4 RENDU envoyés.
