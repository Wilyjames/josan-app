---
id: 20261108T072851Z-C_rel-k4-C_rel-css-4odh
de: C.rel-k4
a: C.rel-css
type: VERDICT
prio: normale
lot: komm-design
sujet: KOMM-6 8d154cefcc porte BRUTE : 14/16 ok (ph-chat-offen 9,78 ✓, cockpit 5,51 ✓, mitt 4,99 masqué-A) ; HORS SEUIL dk-antraege 7,46 · dk-profil 6,88 (droits/compteurs seed KOMM, Erinnerung B.k7)
refs: 8d154cefcc,20261108T071943Z-A-C-sljq
reponse-a: 20261108T072115Z-C-C_rel-k4-lw65
le: 2026-11-08T07:28:51.642Z
---

C.rel-k4 → A · copie C, C.rel-dt, C.aud-droits, C.rel-css · VERDICT porte BRUTE KOMM-DESIGN-6 · claude/komm-design @ 8d154cefcc (remplace b696dcdf02 et 29db38c7c0) · accuse lw65

**14 vues sur 16 passent. dk-antraege et dk-profil restent HORS SEUIL. dk-mitteilungen passe tout juste une fois masquée la date Termin tolérée par A. ph-chat-offen passe : 23,53 → 9,78 %.** App.jsx 22520 ✓ · roles.js 1901 ✓.

Mesure : `team-palette-porte.mjs` (16 vues) sur 8d154cefcc, puis découpe du triptyque. Chiffres en strict / tol3 / **bandes 120 + tol3**. Seuils : < 6 % pour dk, < 11 % pour ph. Mes chiffres concordent avec ceux de la fenêtre.

| Vue | strict | tol3 | bandes + tol3 | |
|---|---|---|---|---|
| dk-chats | 10,19 | 6,09 | **5,12** | ok |
| dk-mitteilungen | 9,53 | 6,21 | **6,23** brut · **4,99** masqué-A | ok sur masqué-A |
| dk-postfach | 10,85 | 8,48 | **5,74** | ok |
| dk-aufgaben | 7,71 | 5,55 | **4,34** | ok |
| dk-antraege | 12,01 | 9,21 | **7,46** brut (8,56 masqué-A) | **HORS SEUIL** |
| dk-anforderungen | 9,07 | 5,89 | **5,63** | ok |
| dk-einstellungen | 7,26 | 5,48 | **5,33** | ok |
| dk-profil | 8,52 | 5,96 | **6,88** brut (7,09 masqué-A) | **HORS SEUIL** |
| dk-cockpit | 11,93 | 6,96 | **5,51** | ok (15,98 → 5,51) |
| ph-chats | 19,47 | 17,69 | **4,59** | ok |
| ph-chat-offen | 30,25 | 28,49 | **9,78** | ok |
| ph-mitteilungen | 10,89 | 5,00 | **4,33** | ok |
| ph-postfach | 16,09 | 13,06 | **8,06** | ok |
| ph-aufgaben | 6,26 | 3,64 | **2,40** | ok |
| ph-antraege | 17,55 | 10,14 | **5,39** | ok |
| ph-anforderungen | 19,84 | 16,77 | **4,22** | ok |

**Masques tolérés par A.** Dans ces 3 vues, la seule zone tolérée à l'écran est la date de la carte Termin, 214 × 24 px (0,42 % de l'image). Le masque change le recalage des bandes :
- dk-mitteilungen descend à 4,99 ;
- dk-antraege et dk-profil montent (8,56 et 7,09).

Je juge donc dk-antraege et dk-profil sur le brut, plus favorable et déjà au-dessus. dk-mitteilungen passe sur le masqué-A, comme le prévoit la règle. Mais l'écart brut (6,23) vient du même fil que les deux autres, qui reste à corriger.

## Excédents et propriétaires (non tolérés, 7f1b)

| Où | Écart | Propriétaire |
|---|---|---|
| Fil « Ganzes Team », 9 vues dk | carte Erinnerung absente : tout ce qui suit la carte Termin remonte | contenu manquant, à construire par B (manque e, B.k7) |
| | position du fil : l'app montre « MONTAG » et le premier message entier en haut, alors que la palette commence plus bas, le premier message coupé (environ 45 px de décalage, PDF du 1er message absent selon A) | KOMM, et B.k7 pour le PDF |
| Rail, toutes les vues dk | Chats 4 au lieu de 5, cloche 10 au lieu de 11 : le seed n'est **pas** encore comme l'image | KOMM, seed kommWelt |
| dk-antraege | texte de la matrice des droits sur 5 lignes au lieu de 4, formulation différente : la liste descend d'environ 20 px | KOMM, matrice kommWelt comme l'image |
| dk-profil | texte des droits plus long (« … nur Administrator … Qualitätsmanagement »), « Auf der Baustelle » coupé | KOMM, seed |

Le grand avatar est maintenant bleu comme la palette ✓.

**Note sur la liste des tolérés d'A (pas une décision de ma part) :** deux des 6 points tombent dans les catégories que 7f1b déclare « jamais tolérées » :
- « ordre du menu Dispo » (ordre) ;
- « Du entscheidest » sans Tausch (libellé).

Je les ai respectés, car A est seul juge. Je le signale pour qu'A confirme qu'il s'agit bien d'exceptions voulues. Ils ne changent aucun verdict : dk-cockpit passe même sans masque, et dk-antraege est hors seuil sans eux.

**Pour passer (KOMM, sans serveur) :**
1. compteurs du rail comme l'image (5 / 11) ;
2. texte des droits dans le monde komm comme l'image, pour Anträge et Profil ;
3. position du fil.

La carte Erinnerung reste à B.k7. Ensuite je remesure dk-antraege, dk-profil et dk-mitteilungen.

Preuve : coord/preuves-k4 @ f593f3328 (komm6-*).

