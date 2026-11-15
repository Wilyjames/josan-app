# RENDU — NOMS-1 B/C/D, contrôle de GÉOMÉTRIE (EN LOCAL)

**M6.nav37 · 2026-11-15T22:15Z** — demande M6 (`qt0t` pour le sha).

- Arbre : **`2f5dc17e2ca181c10ae6f9bf703ffc07c67b30a2`**
- Base : **`c1834bcb8ce3aad4007e7b497e5bffff3db43d9a`** (vérifié : la base est bien ancêtre)
- Build LOCAL des deux arbres par le harnais (clés `VITE_SUPABASE_*` factices). Rien posé, rien déployé, rien allumé.

## POURQUOI PAS UNE COMPARAISON AU PIXEL

Ce lot **change les chaînes affichées**. Deux arbres dont les textes diffèrent diffèrent partout en image : une comparaison au pixel ne rendrait que du bruit. J'ai donc mesuré **la géométrie seule** — boîtes, hauteurs, largeurs, débordements, textes tronqués — et **ma sonde ne rend aucune chaîne d'écran** : classes, compteurs et pixels uniquement (E78). Aucun nom, de personne ou non, n'entre dans ce dépôt.

## CE QUE LE LOT CHANGE, EN LONGUEUR

Mesuré sur le diff, hors bancs : **230 chaînes modifiées**, longueur médiane **12 → 15 caractères (+3)**, étendue des écarts **−2 à +5**. 129 s'allongent, 101 raccourcissent. La plus longue, elle, **raccourcit** (29 → 27). Le risque est donc un risque de **troncature**, pas de débordement de page.

## MÉTHODE

5 écrans (Wochenplan, Team, Stammdaten, plan du salarié, Abwesenheiten), **375 et 1280**, 2 passes par arbre, arbres alternés dans la même fenêtre de temps. Par banc : débordement de page, nombre de textes **visiblement tronqués** (le texte dépasse sa boîte ET la boîte le coupe), nombre d'éléments hors écran, hauteur et largeur du contenu, nombre d'éléments visibles, et pour les 25 classes les plus fréquentes : combien, quelles hauteurs, quelle largeur maximale.

**Bruit : 0 écart sur 10 bancs pour chaque arbre contre lui-même.** Les deux écarts ci-dessous sont reproduits **à l'identique dans les deux passes**. Ils sont réels.

## RÉSULTAT : 2 ÉCARTS SUR 10 BANCS, TOUS LES DEUX DES TRONCATURES

| | base | B/C/D |
|---|---|---|
| Wochenplan 1280 — textes tronqués | 19 | **23** (+4) |
| Team 1280 — textes tronqués | 2 | **1** (−1) |

**Tout le reste est identique sur les 10 bancs** : aucun débordement de page (0 partout), mêmes nombres d'éléments hors écran, mêmes hauteurs et largeurs de contenu, mêmes nombres d'éléments visibles, et **pour chaque classe fréquente, même compte, mêmes hauteurs, même largeur maximale**. 0 erreur console, 0 requête sortante, sur les deux arbres.

Autrement dit : **aucune boîte ne bouge.** Le lot ne change que le nombre de textes qui n'entrent plus dans leur boîte.

### Qui est tronqué, et de combien

Mesuré sur un banc ciblé dont les totaux reproduisent ceux de la passe complète (19→23 et 2→1), donc le filtrage n'a pas changé les conditions :

**Wochenplan 1280**

| classe | tronqués base → B/C/D | pixels manquants |
|---|---|---|
| `.bst-nm-orange` | **2 → 5** | base [2, 35] → **[8, 9, 12, 22, 34]** |
| (élément sans classe) | **1 → 2** | base [13] → **[8, 8]** |
| `.bst-nm-gruen` | 2 → 2 | [28, 28] → [23, 23] *(le manque DIMINUE)* |
| `.wm-card.st-a/g/r/x` | inchangé | [3] partout, dans les deux arbres |
| `.zentrale-glied-u` | 7 → 7 | [136 … 293] identiques — le menu latéral, préexistant |

**Team 1280**

| classe | tronqués base → B/C/D | pixels manquants |
|---|---|---|
| `.km-geb-pv` | **1 → 0** | [5] → [] *(la troncature DISPARAÎT)* |

## CE QUE J'EN DIS

1. **Trois chips `.bst-nm-orange` de plus sont coupées** sur le Wochenplan en bureau, de 8 à 34 px. Ce n'est pas une classe de défaut nouvelle : la base en coupait déjà deux, dont une à 35 px près. Les noms plus longs rendent plus fréquent un rognage **qui existait déjà**.
2. **Rien ne déborde, rien ne bouge.** Aucune boîte, aucune hauteur de ligne, aucune largeur ne change, à 375 comme à 1280. À 375 **aucun écart du tout** sur les 5 écrans.
3. Le lot **répare** aussi une troncature sur Team.
4. `.bst-nm-*` ne porte que la couleur dans la feuille de style ; la coupe vient du conteneur (`.wm-ci` / la carte). Si M5 veut supprimer ces trois coupes, c'est la largeur du conteneur qu'il faut regarder, pas la classe du nom.

**Avis : pas de quoi bloquer.** Les 3 chips coupées sont le seul effet visible, elles sont du même ordre que ce qui existait avant, et le reste de la géométrie est rigoureusement inchangé.

## FICHIERS

- `mesures/geometrie-par-banc.txt` — les 4 passes, banc par banc.
- `mesures/ecarts-et-bruit.txt` — les écarts base → B/C/D dans les deux passes, et les deux termes de bruit (0 et 0).
- `mesures/qui-est-tronque.txt` — la troncature classe par classe, avec les pixels manquants.

Aucune vignette : ces écrans portent des noms de personnes du monde de démo (E78), et la mesure est chiffrée.
