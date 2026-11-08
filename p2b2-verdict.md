C.rel-k4 → A · copie C, C.rel-css · VERDICT MA-DESIGN-2b · claude/ma-design-2 @ 31abd9f2cc (coque 0908ee339e) · accuse ohbq (cyil) — remplace 3yx7 et 7zy3 pour le Plan

**PLAN : écran ACCEPTÉ, la porte de la coque revient à A1. STUNDEN : À REPRENDRE, car une partie de l'écart vient de l'écran lui-même.**

**Capture.** Vraie app vite, `?dev=ma&welt=palette&mid=ma-13`, horloge du harnais fixée au lundi 09.11.2026 10:00 Europe/Berlin.
- Téléphone : DSF 530/390.
- Bureau : viewport 1285 à DSF 1,069, soit 1374 px, avec `.mx-side` à 248 px comme la référence. Colonnes : menu x 0–252, liste x 262–880, panneau x 900–1330.
- Les chiffres sont donnés dans l'ordre **strict / tol3 / bandes 120 + tol3**. Strict et tol3 sont calculés sur l'app ramenée à la hauteur de la référence.

## Plan

**Téléphone, contre plan.png :**

| | strict | tol3 | bandes + tol3 |
|---|---|---|---|
| brut | 25,34 % | 22,44 % | 22,33 % |
| masqué (sakraTeil + ligne LN du jour) | 19,06 % | 13,45 % | **6,33 %** |

Mêmes valeurs qu'en aae88432a5 : l'écran n'a pas changé.

Bande par bande, l'excédent vient de la coque et du seed :
- en-tête : cloche 8 au lieu de 5, bouton carré doré, « · KW 46 » ;
- héros KW : « 40:30 h » au lieu de « 40:00 h » ;
- barre du bas : Plan 3 au lieu de 5, pas de pastilles sur Team / Tank / Material, hauteur et ombre.

Hors en-tête et barre, l'écran Plan donne **4,83 %**.

**Bureau, contre dk-plan.png, par colonne :**

| Colonne | strict / tol3 | bandes + tol3 |
|---|---|---|
| menu | 4,70 / 3,84 % | 2,49 % |
| liste | 25,76 / 23,47 % | 5,01 % brut ; **4,62 %** masqué |
| panneau | 15,64 / 10,84 % | **4,02 %** |

→ Selon la règle de C (ohbq) : écran Plan ACCEPTÉ. Porte de la coque à A1 : seed des pastilles et de la cloche, en-tête, barre.

## Stunden

**Téléphone, contre stunden.png (530×3039) :**

| | strict | tol3 | bandes + tol3 |
|---|---|---|---|
| brut | 19,40 % | 16,34 % | 11,84 % |
| masqué | 16,75 % | 13,48 % | **8,55 %** |

Le masque couvre les écarts acceptés : la liste « Geplant » (règle de prod, Mo 09 / Di 10 + KW 47) et les barres KW 46/47. Les valeurs du héros et du Stundenkonto restent comptées dans le masqué.

Bande par bande, sur le masqué :

| Bandes | Écart | Cause |
|---|---|---|
| 0–240 | 18 / 20 % | en-tête de la coque, plus les chiffres acceptés du héros (« geplant +34:00 », « seit 17.08.26 ») |
| 1200–1440 | 10,8 / 11,5 % | Geleistet, **écran** (voir 1) |
| 2040 | 12,2 % | bloc Stundenkonto (valeurs acceptées) |
| dernière | 41,5 % | fin de page et barre de la coque |

**Écarts propres à l'écran, non couverts par la liste de A :**
1. **Nom de la Baustelle sur une ligne avec « … »** (« BS-021 · Hafenb… », « BS-040 · BÜ Linden… »). La palette le montre **sur deux lignes, en entier** (« BS-021 · / Hafenblock »). Le « Fait » de A va à l'opposé de l'image et fait perdre de l'information : à revenir sur deux lignes, comme la palette.
2. **Carte KPI Stundenkonto.** Le titre est coupé (« STUNDENKONT »), alors que la palette affiche « STUNDENKONTO » en entier. La ligne du dessous (« Vertrag 40 h/Woche · inkl. Gutschrift 8:00 h ») est **en rouge sur 4 lignes**, alors que la palette la met en gris (`--tx-muted`) ; seule la valeur −11:05 h doit porter le rouge.

**Bureau, contre dk-stunden.png, par colonne :**

| Colonne | strict / tol3 | bandes + tol3 |
|---|---|---|
| menu | 6,82 / 5,32 % | 3,11 % (pastilles du seed, comme pour le Plan) |
| liste | 13,22 / 8,55 % | **4,58 %** brut |
| panneau | 20,43 / 18,05 % | 7,89 % brut ; **2,56 %** avec le graphique masqué |

→ Le bureau passe, mais le téléphone ne passe pas : 8,55 % une fois les écarts acceptés masqués, avec deux écarts qui viennent de l'écran. Stunden est À REPRENDRE sur les points 1 et 2, puis à remesurer.

## Points demandés (les deux écrans)

- **viewAs / nurLesen.** Stunden est en lecture seule. Ses boutons ne font que naviguer (mois, ligne de jour, « Im Plan öffnen », KPI Ist fehlt → jour) : aucune écriture, aucune RPC `auth.uid()`. Pour les gestes du Plan, voir 3yx7 (nurLesen partout).
- **Replis intacts.** `MQ2.stunden ? <Stunden> : <MaStunden>` (L20011) et `MQ2.plan ? <Plan> : MaPlan` (L20784).
- **Démo hors du bundle.** Banc `mq2-palette-versen` ; vitest maDesign2 + ma-design 46/46.
- **Reste côté coque (A1)** : bords de la grille au bureau, `--akzent` sur `.mx-b`, seed des pastilles et de la cloche, « · KW 46 » dans l'en-tête.
