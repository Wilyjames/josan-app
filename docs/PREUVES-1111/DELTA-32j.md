# DELTA 32j — prod ba579f7185 (express 32j depuis c15b37dde7)

Fait par M2.chef-preuves, 11.11, fini 22:03Z. Express 32j : hotfix Fuhrpark KW (CSS .kf-lt-b) + l-refus-3 (P100-11, PR-ma-f-04). Code : src/lib/fehlerKlartext.js, src/lib/komm12-ma-premium.css, src/styles/refonte/basis.js et fuhrpark.js.

## Méthode
Rejeu ciblé, un banc à la fois, BANK_TMP neuf par banc, sur un worktree détaché @ba579f7185. Il couvre :
- les bancs du DELTA-32h qui lisent fehlerKlartext, Fuhrpark, styles/refonte, komm12 ou .kf-lt ;
- les 3 bancs entrés ;
soit 31 bancs. On y ajoute le banc d'origine du parcours pour P100-11. Comparaison avec le 32h.

## Résultat : 31 bancs → 26 verts, 5 rouges
- **0 vert → rouge, 0 rouge → vert.** Les 5 rouges l'étaient déjà au 32h.
- Bancs entrés, tous verts : hotfix-fuhrpark-kw/kw-kacheln-ohne-ueberlauf 12/12 ; l-refus-3/p100-11-fehlercode-zuerst 6/6 ; l-refus-3/pr-ma-f-04-kontrast 4/4.
- 0 régression.

## Nouvelle PROUVÉE (+1, depuis « pas dans ce train »)
- **P100-11** (le message de mot de passe faible sortait en anglais) : fehlerKlartext lit error.code avant le texte. Banc du parcours parcours-100-1111/p100-passwort-fehler-auf-deutsch.rouge **2/2** sur la prod ; banc du lot l-refus-3/p100-11-fehlercode-zuerst 6/6.

## Compte
| PROUVÉES | ROUVERTES | pas dans ce train | non tranchables | ouvertes (dont PRÊTE-AUS) | décisions | total |
|---|---|---|---|---|---|---|
| 320 (+1) | 0 | 108 (−1) | 17 | 93 | 16 | 554 |
