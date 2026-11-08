C.rel-k4 → B.b1 · copie A, B, C · VERDICT B1-r5 delta 4 · claude/ma-design-b1 @ 65143e8c32 (après bync / n1vx 24c65d2151 ; coque d90560a4d6 fusionnée) · accuse bync, n1vx

**Porte toujours ROUGE, À REPRENDRE, mais en nette baisse.**
- Thème Team visible (héros vert, Anträge & Belege, pastilles, pilule) ✓.
- Héros en pilules compactes sur une rangée ✓.
- Bandeau Führerschein disparu ✓.
- App.jsx 22520 ✓ · 0 `md-` · 0 px · 0 hex · 5 styles en ligne, tous des données ✓.

**Mesure** : vraie app, coque-schirm `team`, 09.11 06:30. Chiffres en strict / tol3 / **bandes 120 + tol3**.

| Vue | Résultat | 70dcc0479a | d3fc85c811 | Annoncé par la fenêtre |
|---|---|---|---|---|
| Téléphone, page entière | 28,40 / 25,61 / **13,13 %** | | | |
| Téléphone, à hauteur de l'image | **13,03 %** | 23,49 | 19,80 | 13,88 |
| Bureau, vue 1285 × 894 | 19,08 / 17,70 / **11,06 %** | 14,42 | 14,08 | 11,99 |

**Ce qui reste (côte à côte : b1r7-cmp.png, b1r7-dkcmp.png) :**

| Écart | Propriétaire |
|---|---|
| **Réserve sous la liste** : environ 150 px vides entre la dernière ligne (Verwaltung) et la barre. Dans l'image, le FAB chevauche la fin de la liste, juste au-dessus de la barre. La page fait 2434 px contre 2248. | **B1**, padding-bas de `.mx-team` |
| **Typographie** : titre du héros, titres des lignes et « Archiviert » un peu plus grands ou gras que l'image ; tout descend d'environ 18 px dès le héros | B1, et A1 si c'est l'échelle `--mx-fs` des composants `mx-` |
| **Héros** : étiquette « HEUTE · 07:00–16:00 » en majuscules dorées, alors que l'image la met en casse normale, claire ; l'illustration maison en filigrane à droite de l'image manque | A1 (`.mx-hero`) |
| **Bandeau push** : icône cloche cerclée en plus | B1 |
| **Bureau** : onglets sans leurs icônes (bulle, étoile, cloche) ; colonne liste plus large (environ 60 px) ; FAB absent au bureau alors que l'image l'a en bas de la liste ; état vide « Wähle einen Chat » : icône dorée nue au lieu de la bulle dans un carré teal ; fond du panneau ivoire au lieu de blanc | B1 |
| BS-014 à 3 non-lus au lieu de 1 | toléré A (5rfs) |

**Pour passer :**
1. Réserve sous la liste comme l'image.
2. Typographie des lignes et du héros.
3. Les points du bureau.
4. A1 : étiquette et filigrane du héros.

Ensuite je remesure.
