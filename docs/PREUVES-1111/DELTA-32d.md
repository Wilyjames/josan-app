# DELTA 32d — prod 5e8e53fdf1 (22 fontes depuis 145305cc56)

Fait par M2.chef-preuves, 11.11, fini 20:22Z. 116 fichiers changés.

## Méthode
- 355 bancs : les 331 du DELTA-32c, plus les 24 fichiers de banc entrés au 32d (lot-c-app, u-app1-d/e, corr-g3 P034-02, zero-p051-075 P068-F3, preuves P073-F4, parcours-100 P100-06/10 sans .rouge, …).
- Worktree détaché @5e8e53fdf1 ; 2 voies ; BANK_TMP/TMPDIR court et neuf par banc ; TZ=Europe/Berlin.
- Quand une faute a un banc neuf sans « .rouge » entré en prod, ce banc fait foi. Un banc rouge à plusieurs fautes est lu test par test.

## Résultat : 355 bancs → 281 verts, 74 rouges. Aucun banc vert au 32c n'est rouge au 32d ; 13 bancs passent du rouge au vert.

### Non-régression des 291 PROUVÉES : 0 régression
- 238 vertes par banc entier ; 42 sans banc localisé chez le chef.
- 046-5 : son test ③ reste VERT (rouges ① ②, autres fautes, comme à la preuve).
- P075-5 : sa clause (d) reste VERTE (seul rouge : (b), autre faute ; (a) et (c) sont passés au vert).
- P073-F4 : le banc au contrat décidé est entré en prod (preuves-1111/p073-4-qm-beleg-erinnern-inert.test.jsx, 2/2 ; corr-g3 2/2).

### Nouvelles PROUVÉES (+24)
- Depuis les ROUVERTES (2) : P100-06 (part chunkFehler, a/l-zero ; banc parcours-100 sans .rouge 3/3) et P100-10 (loupe : Papierkorb / Profil / Einstellungen ; banc 4/4). **Il ne reste aucune ROUVERTE.**
- Depuis « pas dans ce train » (17) : P002-4, P035-1, 050-F2, 055-F3, 055-F6, 056-1, 056-3, 056-4, 056-5, P059-3, P059-4, P070-08, P070-10, P077-1, P094-02, P095-F3, P098-3.
- Depuis « ouvertes » (5) : 026-4, P034-02 (wagon ouv-p026-050 ; bancs 4/4, 7/7, .rouge 4/4), 049-F2, 068-F3 (wagon ouv-p051-075 ; 3/3), P075-2.

### Restent mixtes : P008-1, P030-3 (P030-3 derrière l'interrupteur AUS selon M2.ouv-p026-050).
### PRÊTE-AUS : 5 bancs joués, tous rouges comme attendu ; ces fautes restent ouvertes.

## Compte (par delta depuis 291/2/130/17/97/16)
| PROUVÉES | ROUVERTES | pas dans ce train | non tranchables | ouvertes (dont 7 PRÊTE-AUS) | décisions |
|---|---|---|---|---|---|
| 315 (+24) | 0 (−2) | 113 (−17) | 17 | 92 (−5) | 16 |
