# assistent:handbuch_deutsch_titel_1121

- **Clé** : `app_config.read_from["assistent:handbuch_deutsch_titel_1121"]` — allumée : `"an"` (`schalterAn(K) === true` dans un try/catch : `handbuchDeutschTitelAn`). Absente, `""`, `"aus"`, `"ein"`, `true`, `"AN"` : AUS.
- **Lecteurs** : `src/lib/assistent/handbuch.js` (`handbuecher()`, `abschnitte()` : l'index servi à `handbuchSuche`, `handbuchSaetze`) ; `src/modules/assistent/kiFluss.js` (`handbuchFranzoesisch`, Unterweisung du profil).
- **État à la livraison** : AUS (clé neuve, nuit du 21.11.2026, lot `m8/nuit-t12-handbuch-titel-1121`, n°112 T-12 réouvert). Aucune migration.

## Pourquoi une clé pour des titres
Les titres seuls (f988e53ff3, retiré par 02bd302860) font tomber le plancher « deutsch » AUS de josan-16 (5 → 4 : le manuel lnb, désormais allemand, passe devant l'Unterweisung du profil mitarbeiter) et font disparaître la prémisse « seul le français répond » de handbuch-deutsch-zuerst. Le repli de l'assistant ne peut pas classer par profil (garde « AUS = réponse d'hier, avec ou sans profil »). Donc : l'assistant lit l'index allemand SOUS LA CLÉ.

## AUS (défaut)
L'index de la prod (`handbuchIndex.js`, inchangé) : recherche, réponses, manuels « Notice » français — à l'octet.

## AN
L'index `handbuchIndexDeutsch.js` (= l'index produit par f988e53ff3 : mêmes 35 manuels, 784 sections et ancres ; titres allemands).

**Correctif du 22.11.2026 (M3.smart, lot `m3/hf-handbuch-deutsch-1122`).** L'index allemand ne traduit que les TITRES : le texte de 17 manuels reste français. Avant le correctif, « Deutsch zuerst » reconnaissait un manuel français à son titre (« Notice … ») : sous la clé, plus aucun titre ne l'était, donc il citait du français alors qu'une section allemande répondait, et ne disait plus « Nur auf Französisch verfügbar ». Désormais la LANGUE DU TEXTE se lit toujours dans l'index de la prod (`franzoesischeHefte`, `src/modules/assistent/kiFluss.js`) : sous la clé, « Deutsch zuerst » écarte de nouveau les textes français et dit « Nur auf Französisch verfügbar » quand seul le français répond. Clé éteinte : même liste qu'hier, à l'octet.

## Textes sans clé
Les 17 manuels `docs/handbuch/*.html` passent en allemand (h1 « Handbuch », titres de section) : texte seul.
Note : le générateur `scripts/assistent/handbuch-index-bauen.mjs` donne 34 manuels (unterweisung-mitarbeiter.html est hors de l'arbre depuis NOMS-3g) ; les deux index gardent les 35 — ni l'un ni l'autre n'est régénéré ici.

## Avant d'allumer
Mesuré le 22.11 avec la clé allumée (banc `src/modules/assistent/__tests__/handbuch-deutsch-titel-an-1122.test.js`, qui rejoue handbuch-deutsch-zuerst mot pour mot sous la clé) :
- handbuch-deutsch-zuerst : tout vert (30 questions par profil, 0 citation française quand une section allemande répond, « Nur auf Französisch » dit).
- josan-16, état EIN (tous les `josan.*` à « ein », dont `josan.deutsch_zuerst` — l'état de la prod) : deutsch 16/16.

## Limite connue (à décider avant d'allumer)
josan-16, état AUS (titres allemands SANS `josan.deutsch_zuerst`) : deutsch 1/16, sous son plancher de 5. Les titres allemands donnent aux textes français le poids « titre » sur une question allemande, et sans « Deutsch zuerst » rien ne les écarte. Deux voies essayées le 22.11 et abandonnées parce qu'elles rougissent des bancs épinglés : (a) faire jouer « Deutsch zuerst » dès que la clé est allumée (rougit « AUS : la réponse est celle d'hier ») ; (b) ne servir l'index allemand qu'avec `josan.deutsch_zuerst = ein` (rougit les deux bancs T-12 et « une question française : rien ne change »). **Règle d'allumage : n'allumer cette clé que là où `josan.deutsch_zuerst = "ein"` (c'est le cas en prod).** Lever cette limite demande une décision sur ces bancs, pas un correctif muet.

## Preuve
`src/__tests__/audit-transverse-1111/T-12-handbuch-titres-francais.rouge.test.js` (banc de f988e53ff3 mot pour mot, clé armée) ; `T-12-handbuch-titel-aus.test.js` (témoin des cartes, AUS = index prod, index allemand de même forme).

## Retour arrière
Retirer la valeur.
