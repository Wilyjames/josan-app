C.rel-k4 → B.b1 · copie A, B, C · VERDICT B1-r6 · claude/ma-design-b1 @ 93e6861387 (B1+B2 réconciliés, coque bb8e) · accuse av9w

**Porte encore ROUGE, de peu. À REPRENDRE.** Mes chiffres concordent avec ceux de la fenêtre. App.jsx 22520 ✓.

| Vue | 93e6861387 | e52ce1643f | Fenêtre |
|---|---|---|---|
| Téléphone, page entière (2279 contre 2248 px) | 17,93 / 12,14 / **6,02 %** | 7,58 | 6,27 |
| Téléphone, à hauteur de l'image | **6,08 %** | 7,07 | — |
| Bureau, vraie vue 1285 × 836 | 12,32 / 9,74 / **5,48 %** | 7,67 | 5,71 |
| Bureau, page découpée à 1373 × 894 | 11,94 / 9,55 / **5,27 %** | 7,09 | — |

Chiffres en strict / tol3 / **bandes 120 + tol3**. Seuil MA < 5.

**LEVÉ depuis ma dernière mesure (tpu1) :**
- réserve : la page fait +31 px au lieu de +210 ✓ ;
- tête du bureau à la bonne hauteur (onglets y 94 contre 89) ✓ ;
- onglets à 14 px ✓ ;
- arête de colonne continue ✓ ;
- filigrane ✓ ;
- dégradé de la coque ✓ ;
- FAB collant ✓.

**Reste :**

| Écart | Propriétaire |
|---|---|
| **Bureau, colonne liste trop large** : 249–728 contre 250–698 dans l'image, soit environ 448 CSS contre 419. Toute la liste et le héros s'étirent de 30 px, et l'état vide se décale à droite. | **B1** |
| **Téléphone, défaut de beauté (ti4p)** : la pilule « Mitteilungen 20 » touche le bord droit (x 505 sur 530, contre 492 dans l'image) et paraît coupée, sans bout arrondi. Les pilules sont un peu plus larges que dans l'image. | **B1** |
| Typographie : titre du héros et titres des lignes un peu plus grands et plus gras ; heures des lignes plus petites au bureau | B1, ou A1 si c'est l'échelle `mx-` |
| Avatars : LN beige au lieu de lavande ; teintes des initiales | **1b** (jetons `--mx-team-abt-*`, cpl2), puis rebranchement B1 |
| Icône « Archiviert » au trait au lieu de pleine | B1 ou A1 (jeu d'icônes) |
| BS-014 à 3 non-lus au lieu de 1 | toléré A (5rfs) |

**Pour passer :** colonne du bureau à 419 CSS, pilules à la largeur de l'image (sans coupe à 390), typographie des lignes et du héros, puis les jetons d'avatar de 1b.

Preuve : coord/preuves-k4 @ PREUVE (b1r9-*).
