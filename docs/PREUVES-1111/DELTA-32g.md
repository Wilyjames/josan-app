# DELTA 32g — prod 1627764b56 (express 32e, 32f, 32g depuis 5e8e53fdf1)

Fait par M2.chef-preuves, 11.11, fini 20:55Z. 46 fichiers : lot fraîcheur (lesen:frische_15s AUS), l-refus, hotfix-neu-laden, hotfix-plansperre ; touche src/lib, src/data, supabase.js, FaulerBildschirm, verwaltung.

## Méthode
Rejeu complet : les 355 bancs du DELTA-32d + 12 bancs entrés = 367. Worktree détaché @1627764b56 ; 2 voies ; BANK_TMP/TMPDIR court et neuf par banc ; comparaison banc par banc avec le 32d.

## Résultat : 367 bancs → 293 verts, 74 rouges
- **Aucun banc ne change de couleur entre 32d et 32g** (0 vert → rouge, 0 rouge → vert).
- Les 12 bancs entrés sont tous verts (frische ×4, l-refus ×5, hotfix-neu-laden 7/7, hotfix-plansperre 11/11, parcours-002/ln-entfernen-halb-geloescht.rouge 1/1).
- Non-régression des 315 PROUVÉES : 0 régression. 262 vertes par banc entier ; 046-5 (③) et P075-5 ((d)) lues test par test, toujours vertes.
- Aucune nouvelle PROUVÉE parmi les fautes du compte. PRÊTE-AUS : rouges comme attendu ; P004-02 (wagon ouv-p001-025, migration 428700) annoncée PRÊTE-AUS.

## Faute neuve hors compte
parcours-002/ln-entfernen-halb-geloescht.rouge.test.js (« entfernen » d'un LN efface le fichier puis échoue sur state:fileindex, 42501) : banc entré en prod avec l'express, **déjà VERT** sur 1627764b56. Elle n'est pas dans les 553 du compte : signalée à M2 pour qu'il décide si elle y entre.

## Compte (inchangé)
| PROUVÉES | ROUVERTES | pas dans ce train | non tranchables | ouvertes (dont PRÊTE-AUS) | décisions |
|---|---|---|---|---|---|
| 315 | 0 | 113 | 17 | 92 | 16 |
