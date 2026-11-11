# DELTA 32k — prod cb69b5f7e8 (express 32k depuis ba579f7185)

Fait par M2.chef-preuves, 11.11, fini 22:36Z. Express 32k : HOTFIX Kraftstoff › Adressen. Sans le droit baustellen.adresse_bearbeiten, le champ est verrouillé avec son motif (plus de 42501). Code : src/legacy/App.jsx (8 lignes). Banc entré : hotfix-kraftstoff-adr-1111/kraftstoff-adresse-nur-mit-recht.test.js.

## Méthode
Rejeu ciblé sur un worktree détaché @cb69b5f7e8, en 2 voies, BANK_TMP neuf par banc. Il couvre :
- les bancs de la liste complète (b32j_full) qui lisent src/legacy/App, kraftstoff, Adresse ou baustellen ;
- le banc entré ;
soit 148 bancs. Comparaison avec les derniers résultats (32h, 32i, 32j).

## Résultat : 148 bancs → 111 verts, 37 rouges
- **0 vert → rouge, 0 rouge → vert.** Les 37 rouges l'étaient déjà.
- Banc entré : kraftstoff-adresse-nur-mit-recht 5/5 vert. Le banc du parcours P100-11 reste vert (2/2).
- 0 régression. Aucune faute du compte ne change d'état (le hotfix corrige une FAUTE de M2.chef-serveur-2 qui n'est pas dans les 554).

## Compte (inchangé)
| PROUVÉES | ROUVERTES | pas dans ce train | non tranchables | ouvertes (dont PRÊTE-AUS) | décisions | total |
|---|---|---|---|---|---|---|
| 320 | 0 | 108 | 17 | 93 | 16 | 554 |
