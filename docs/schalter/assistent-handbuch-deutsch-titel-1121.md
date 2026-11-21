# assistent:handbuch_deutsch_titel_1121

- **Clé** : `app_config.read_from["assistent:handbuch_deutsch_titel_1121"]` — allumée : `"an"` (`schalterAn(K) === true` dans un try/catch : `handbuchDeutschTitelAn`). Absente, `""`, `"aus"`, `"ein"`, `true`, `"AN"` : AUS.
- **Lecteurs** : `src/lib/assistent/handbuch.js` (`handbuecher()`, `abschnitte()` : l'index servi à `handbuchSuche`, `handbuchSaetze`) ; `src/modules/assistent/kiFluss.js` (`handbuchFranzoesisch`, Unterweisung du profil).
- **État à la livraison** : AUS (clé neuve, nuit du 21.11.2026, lot `m8/nuit-t12-handbuch-titel-1121`, n°112 T-12 réouvert). Aucune migration.

## Pourquoi une clé pour des titres
Les titres seuls (f988e53ff3, retiré par 02bd302860) font tomber le plancher « deutsch » AUS de josan-16 (5 → 4 : le manuel lnb, désormais allemand, passe devant l'Unterweisung du profil mitarbeiter) et font disparaître la prémisse « seul le français répond » de handbuch-deutsch-zuerst. Le repli de l'assistant ne peut pas classer par profil (garde « AUS = réponse d'hier, avec ou sans profil »). Donc : l'assistant lit l'index allemand SOUS LA CLÉ.

## AUS (défaut)
L'index de la prod (`handbuchIndex.js`, inchangé) : recherche, réponses, manuels « Notice » français — à l'octet.

## AN
L'index `handbuchIndexDeutsch.js` (= l'index produit par f988e53ff3 : mêmes 35 manuels, 784 sections et ancres ; titres et mots allemands). Plus aucun manuel français : le chemin « Deutsch zuerst » ne les écarte plus et ne dit plus « Nur auf Französisch ».

## Textes sans clé
Les 17 manuels `docs/handbuch/*.html` passent en allemand (h1 « Handbuch », titres de section) : texte seul.
Note : le générateur `scripts/assistent/handbuch-index-bauen.mjs` donne 34 manuels (unterweisung-mitarbeiter.html est hors de l'arbre depuis NOMS-3g) ; les deux index gardent les 35 — ni l'un ni l'autre n'est régénéré ici.

## Avant d'allumer
Rejouer josan-16 et handbuch-deutsch-zuerst avec la clé allumée ; décider du sort du chemin « Nur auf Französisch » (sans objet sous AN).

## Preuve
`src/__tests__/audit-transverse-1111/T-12-handbuch-titres-francais.rouge.test.js` (banc de f988e53ff3 mot pour mot, clé armée) ; `T-12-handbuch-titel-aus.test.js` (témoin des cartes, AUS = index prod, index allemand de même forme).

## Retour arrière
Retirer la valeur.
