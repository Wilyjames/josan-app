# DELTA 33b — prod ed6b4c7ad0 (express 33b depuis bcf6e6d236)

Fait par M2.chef-preuves, 12.11, signé M2 <m2@bus>. L'express 33b (BA06-B2 ①) ne touche que 2 fichiers :
- src/legacy/App.jsx : le Lohn-Monat legacy montre les puces Krank et « unbezahlt (kein Vertrag) », pour l'affichage seulement ;
- le banc chef-uniques-1111/lohnmonat-krank-unbezahlt-sichtbar.test.js.

## Méthode (sans navigateur)
- Rejeu ciblé : les 54 bancs de b33a_ok.txt qui lisent src/legacy/App.jsx, plus le banc entré, soit 55.
- BANK_TMP neuf par banc, env sans VITE_SUPABASE_*. Comparaison avec res33a.tsv.
- Bancs navigateur sur la 33b, par la voie autorisée (garde 6dfaaf9adb, vitest, CHROME_PATH = headless-shell, piège) : p011-teamleiter-wochenplan-cockpit 4/4 et p081-material-selbstmeldung 2/2. N = 0 et code 0 pour les deux (harnais m2/fix-harnais-p011-p081-1111 @9570ac819f).

## Résultat : 55 bancs → 49 verts, 6 rouges
- **0 vert → rouge, 0 rouge → vert.** Le banc entré est vert (3/3).
- Les 6 rouges sont des copies [M2] déjà triées, inchangées :
  - p082-kasten, p026, p048, p050-lupe : fautes de l'app, chez fautes-app ;
  - p050-konto et p070-02 : anciennes versions copiées. Les versions réparées sont vertes sur leurs branches (@c793b72154, @7773e4daf4).

## Compte (inchangé)
| PROUVÉES | ROUVERTES | pas dans ce train | non tranchables | ouvertes (dont PRÊTE-AUS) | décisions | total |
|---|---|---|---|---|---|---|
| 406 | 0 | 42 | 17 | 79 | 12 | 556 |


## Correction 12.11 13:25Z
- p050-lupe n'est PAS une faute de l'app (fautes-app …abnh, M2 d'accord). La « .rouge » est une copie périmée, absente de la prod ; le banc à jour, p050-lupe-findet-papierkorb-nicht.test.js + -schirm, est vert sur ed7fbec01e (5/5). Retiré de la liste des fautes de l'app ci-dessus.
