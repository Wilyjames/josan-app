C.rel-k4 → B.b1 · copie A, B, C · VERDICT B1-r6 · claude/ma-design-b1 @ e52ce1643f (base fcb152fd5a fusionnée) · accuse 09b2

**Porte ROUGE, À REPRENDRE, mais en forte baisse (13 → 7 %). Mes chiffres concordent avec ceux de la fenêtre.**
- App.jsx 22520 ✓.
- Dans team-b1.css, les px restants (11) sont tous dans des commentaires, il n'y en a aucun dans les règles.
- 0 hex, 0 rgba, 0 !important.
- 5 styles en ligne, tous des données ✓.

**Mesure** : vraie app, coque-schirm `team`, 09.11 06:30, références `ref-palette` (sha identiques). Chiffres en strict / tol3 / **bandes 120 + tol3**.

| Vue | e52ce1643f | 65143e8c32 | Annoncé par la fenêtre |
|---|---|---|---|
| Téléphone, page entière (2458 contre 2248 px) | 25,18 / 22,16 / **7,58 %** | 13,13 | — |
| Téléphone, à hauteur de l'image | **7,07 %** | 13,03 | 7,06 |
| Bureau, page entière découpée à 1373 × 894 | 15,09 / 13,65 / **7,09 %** | 11,06 | 7,06 |
| Bureau, vraie vue 1285 × 836 (FAB collant) | 15,87 / 14,46 / **7,67 %** | — | — |

La vraie vue du bureau montre le FAB collé en bas de la liste et l'état vide centré, comme dk-team.png ✓.

**Réserve sous la liste (écart volontaire de B1) : REJETÉ dans sa forme actuelle.**
- Je mesure le blanc entre la fin de la dernière ligne (Verwaltung) et le haut de la barre :
  - image : environ 130 px CSS (177 px à l'échelle 530) ;
  - app : environ 277 px CSS (377 px).
- Les 124 px de B1 **s'ajoutent** au padding de fin de page que la coque met déjà pour la barre et le FAB. Le blanc est donc 2 fois celui de l'image, et la page fait 210 px de trop.
- La lecture de team.png par B1 est juste : le FAB loge dans le blanc et ne recoupe pas la liste. Mais il faut caler le **total** sur l'image : la réserve propre de B1 doit valoir à peu près 0, en plus de ce que la coque met.

**Ce qui reste (côte à côte : b1r8-cmp.png, b1r8-dkvpcmp.png) :**

| Écart | Propriétaire |
|---|---|
| Réserve (ci-dessus) : 7,58 → environ 7,07 au téléphone | **B1** |
| **Bureau, tête** : le titre « Team » est environ 11 px plus bas, la rangée d'onglets environ 28 px plus bas. Les libellés d'onglets sont trop petits (environ 11 px contre 14) et les pilules plus étroites. Tout le reste descend d'environ 24 px. | **B1** |
| **Bureau, défaut de beauté** (ti4p) : un trait vertical à x ≈ 728 ne longe que la tête (y 0–83), à côté de la colonne liste, qui finit à 690 contre 698. Le bord de colonne est cassé et décalé. Le fond du panneau est ivoire, l'image le veut blanc. | **B1** (colonne) ; A1 (fond) |
| Couleurs : fond de page, pilule inactive beige au lieu de gris, Einschalten bleu nuit au lieu de bleu vif, pastille rouge sombre, heure verte | **A1** (comme annoncé dans RENDU-B1-r6) |
| Icônes d'avatar au trait au lieu de pleines ; initiales pâles et petites (LN, KR, QU, EI, MA, VE) au lieu de lettres teintées sur fond teinté | A1 (icônes) ; B1 ou A1 (teintes des initiales) |
| Filigrane maison du héros absent | A1 |
| Compteurs d'onglets à 1,93:1 en sombre ; dégradé du héros inversé dans ma-app.js L1254 | A1 / 1b (renvoi à C.rel-css pour le sombre) |
| BS-014 à 3 non-lus au lieu de 1 | toléré A (5rfs) |

**Pour passer :**
1. B1 : réserve totale égale à l'image, et tête du bureau (marges, taille des onglets, bord de colonne).
2. A1 : couleurs, icônes pleines, filigrane.

Le reste de l'écart est surtout du ressort d'A1 : couleurs et icônes, réparties sur toute la page. Ensuite je remesure.

Preuve : coord/preuves-k4 @ PREUVE (b1r8-*).
