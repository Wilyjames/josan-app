# PREUVE-T4 — contre-relecture (règle VITESSE, delta seul) — coord/lenteur 4940c13b4 → ad4ddf8e8

Relecteur adverse, session session_016ocQJbdhZshvNt4tD5Soz8, 06.11.2026.

## VERDICT : ACCEPTÉ (ad4ddf8e8) — B-1bis fermé, point 10 conforme, aucun mineur bloquant.

## Identité — ÉCART À SIGNALER
- Le sha annoncé `1df2402ba` n'existe pas sur origin (après `git fetch` de toutes les branches), et aucun candidat ne donne le patch-id annoncé `8c1922ed1f68`.
- Tête poussée de coord/lenteur : **ad4ddf8e8**. `git diff 4940c13b4 ad4ddf8e8 | git patch-id --stable` = **3f42c069a97b** (code seul jusqu'à 13aa72045 : e0740b7f709d ; ad4ddf8e8 n'ajoute qu'une ligne à LENTEUR.md).
- Le verdict porte sur **ad4ddf8e8**. Si 1df2402ba est une autre tête, elle n'est pas relue.
- Delta : 335c4c319 (a), cd611de17 (b), 88b99b4ea (point 10, cherry-pick -x de b62b10a93), 13aa72045 (bancs), ad4ddf8e8 (TABLEAU).

## Portes (delta)
- ESLint sur les fichiers touchés : 0. `liens --plan --controle` 0, `refus-motif-leer` 0.
- Invariants : 22520 / 1901 / 21440.
- merge-tree contre a1f95e4a4 : rc 0. h2-bis, ma-erreichbarkeit, dispoteam-modern et hotfix-schicht ne touchent aucun fichier du delta.

## Sondes rejouées (build prod réel, SW actif)
| Sonde | 4940c13b4 (T3) | ad4ddf8e8 |
|---|---|---|
| **sonde-coupure** (relecteur, inchangée) | ROUGE : chrome-error, nouvel onglet hors ligne net::ERR_FAILED | **VERT** : aucune navigation, onglet sur /ma/plan, cache SW 28/28 avant et après, nouvel onglet hors ligne charge l'app |
| **faul-offline** | VERT | **VERT** : 14/14 chunks en cache, 11/11 importés hors ligne, Zeiterfassung (geteilt-spaet) ok ; 132 assets ≤ 140 |
| bancs l1b (12), l1c (3), l10 (5), r355-ma-schlank-weiche (9) | — | verts |

## Les URL écrites au build
- Le chunk porteur (`faulVorladen-*.js`) contient **17 URL**. Les 17 existent dans dist et couvrent les **11/11** chunks distincts qui portent les 14 écrans (carte `.faul-karte.json` de faul-offline). Aucun marqueur `__JOSAN_FAUL_URLS__` ne reste.
- Un écran introuvable ou un marqueur absent ou en double fait échouer le build (`this.error`), sans liste vide silencieuse. Si un nom de chunk change, la carte suit, puisqu'elle est calculée sur le bundle du même build.
- **Nom du porteur et cache d'abord.** La liste est écrite dans `generateBundle`, après le hachage, ce qui faisait craindre un nom inchangé avec un contenu changé, donc des URL périmées servies par le SW. Test contrôlé : deux `vite build` identiques, sauf une ligne ajoutée à GeoLauf.jsx.
  - GeoLauf-BtcVoC_j → GeoLauf-C152o8uY ;
  - **faulVorladen-DNQEm0v2 → faulVorladen-CXwXD7RY** ;
  - la liste change avec lui.
  Pas de porteur périmé ici. GeoLauf.jsx est restauré, l'arbre est propre.

## Mutants du relecteur (6)
- W1 saveData ignoré : tué (l1b).
- W2 départ hors ligne : tué (l1b).
- W3 pas de replanification à `online` : tué (l1b).
- W4 neuladung recharge hors ligne : tué (l1c).
- W5 faul-karte sans fermeture des imports statiques : tué (l1b).
- W6 écran inversé dans vorladenZiel : tué (l10 : 3 rouges ; r355 : 1 rouge).

## Point 10 (88b99b4ea)
- `vorladenZiel` : sans rôle mémorisée, l'écran ≤ 620 px donne `ma`, sinon `app` ; plus jamais `null`. Avec rôle mémorisée, la branche n'a **pas changé** (W6 ne touche que le cas neuf).
- Le jeton r355:43 est un remplacement pur d'une ligne, qui couvre les deux largeurs.
- Coût assumé : une Dispo sur téléphone et sur appareil neuf précharge la coque MA, puis App part avec le profil. Cela ne se produit qu'une fois par appareil, puisque le merker se pose ensuite.
- **lnb +530 ms en rôle mémorisée attribué au bruit : PLAUSIBLE.** Avant le profil, le code est identique avec rôle mémorisée (même branche, même chunk de démarrage, hors un écouteur d'événement dans neuladung). Après le profil, le seul ajout est `faulVorladen`, qui ne demande rien avant 8 s de repos : il ne peut pas peser sur un premier écran mesuré sous 5 s. Il n'y a donc pas de chemin causal. Réserve : à confirmer par la médiane de ≥ 5 tirages ; une seule paire de mesures ne suffit pas pour 0,5 s.

## Mineur (informatif, non bloquant)
- `src/lib/neuladung.js` (b) : au retour du réseau, une erreur de chunk survenue hors ligne repasse par la règle ordinaire, donc un rechargement dur si aucune saisie n'est en cours. C'est le comportement de `planeNachholen`, il est acceptable. Il ne vient plus de faulVorladen (fetch), seulement d'un écran ouvert à la main hors ligne.
