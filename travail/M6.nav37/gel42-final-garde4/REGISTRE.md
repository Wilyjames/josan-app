# GARDE 4 — contrôle CSS local du GEL FINAL 42 contre la PROD

M6.nav37 — 16.11.2026 05:15Z (`date -u`)

| | |
|---|---|
| Gel final | **`852d1a0f0e`** — mesuré sur `6dc58cf70c` (voir ci-dessous) |
| Prod | **`643d1e3cc2`** (`merge-base` = `643d1e3cc2` : la prod est l'ancêtre direct) |
| Surface | **114 fichiers de production** (hors bancs et docs) — c'était 74 à la garde 4 du gel 42 |
| Bancs | 5 écrans × {375, 1280} × {clair, sombre} = **20 bancs par arbre** |
| Passes | **2 par arbre** |
| Monde | vide, **toutes les clés AUS** |
| Build | local, clés `VITE_SUPABASE_*` factices. Rien posé, rien déployé, rien allumé, jamais l'app du staging ni de la prod. |

## La mesure porte bien sur `852d1a0f0e` — vérifié, pas sur parole

```
git diff --stat 6dc58cf70c 852d1a0f0e
  docs/AUTOPILOT/VT2609/LAUF-4/LIENS-LAUF-4.json | 10 +++++-----
  1 file changed, 5 insertions(+), 5 deletions(-)
git diff --name-only 6dc58cf70c 852d1a0f0e | grep -E '^(src|public|supabase|index.html|vite|package)'
  → 0
```

Avance rapide, un seul registre, **aucun fichier de l'app**. L'app construite est la même.

## VERDICT : **GARDE 4 VERTE — 0 DÉFAUT NOUVEAU**

Aucune grandeur de défaut CSS ne bouge d'un cran, sur aucun des 20 bancs.

| grandeur | prod `643d` | gel final |
|---|---|---|
| débordement de page (375 et 1280) | **0** | **0** |
| textes visiblement coupés | **112** | **112** |
| éléments hors de la fenêtre | **6 670** | **6 670** |
| erreurs de console | **4** | **4** |
| requêtes sortantes | **0** | **0** |
| éléments visibles | 38 896 | 38 960 (+64) |

Les trois premiers comptes sont des **états existants** de l'app, pas un bilan de santé :
`deborde = 0` dit que la page elle-même ne déborde pas ; les éléments hors fenêtre vivent
dans des conteneurs à défilement interne. Ce qui est mesuré ici, c'est qu'**aucun de ces
comptes n'augmente**.

## CETTE GARDE 4 COMPARE TOUT LE RELEVÉ, PAS UN SOUS-ENSEMBLE

Celle du gel 42 comparait `mess`, `konsole`, `fremd` et les pas. Celle-ci compare **tous
les champs** de chaque banc (ports normalisés). C'est plus large, et ça a deux
conséquences, toutes deux à l'avantage du contrôle :

1. Ça a fait apparaître **4 champs instables** d'une passe à l'autre sur le MÊME arbre,
   que l'ancienne comparaison ne regardait pas. Ils sont nommés et exclus **par mesure**,
   pas par choix (voir « Le bruit »).
2. Ça a fait apparaître **un écart réel que l'ancienne n'aurait pas vu** : l'avertissement
   LV qui s'éteint (voir « Fait ② »).

Aucune assertion n'a été retirée ; deux grandeurs ont été ajoutées.

## LES TROIS TERMES

| comparaison | écarts hors bruit |
|---|---|
| bruit de la prod : passe 1 contre passe 2 | **0** (19 écarts, tous dans les 4 champs de bruit) |
| bruit du gel : passe 1 contre passe 2 | **0** (16 écarts, idem) |
| prod contre gel, passe 1 | **32** |
| prod contre gel, passe 2 | **32**, les mêmes |

Le bruit est nul sur toutes les grandeurs de rendu : les 32 écarts sont réels, et ils sont
reproduits à l'identique d'une passe à l'autre.

## LE BRUIT, MESURÉ ET NOMMÉ

Les 4 champs qui bougent seuls, passe contre passe, sur le même arbre :

| champ | ce que c'est |
|---|---|
| `lesungen.appStateAller` | compteur de lectures du double serveur |
| `lesungen.appStateOktett` | octets lus |
| `serverSah.fuhrparkLesungen` | lectures vues côté serveur |
| `texte` sur `n2-team` | le Schwarzes Brett affiche **l'horloge** : `05:55` → `06:05` |

Ce sont des compteurs et une pendule, pas du rendu. **Aucune grandeur de rendu
(`mess`, `konsole`, `warnSitzung`, pas) ne bouge d'une passe à l'autre.**

## LES 32 ÉCARTS = EXACTEMENT 2 FAITS, LES DEUX DÉJÀ EXPLIQUÉS

### Fait ① — 8 écarts : les 2 nouveaux droits (déjà expliqué, garde 4 du gel 42)

2 grandeurs × 4 bancs, tous sur **`n3-stamm`** :

| grandeur | prod | gel final |
|---|---|---|
| éléments visibles (1280) | 8 661 / 8 662 | **8 677 / 8 678** (+16) |
| éléments visibles (375) | 8 639 | **8 655** (+16) |
| éléments de classe `.muted` | 1 120 | **1 126** (+6) |

**Les mêmes chiffres, au cran près, que la garde 4 du gel 42** (1 120 → 1 126, +16).

**Où ils sont — localisé, pas supposé.** Sonde de localisation par section ancrée, les 5
mêmes écrans, 60 sections par banc :

| section | prod | gel final |
|---|---|---|
| `[data-anker="rechte.matrix"]` | 2 785 éléments, dont `.muted` 1 113 | **2 799**, dont `.muted` **1 119** |
| les 59 autres sections | — | **identiques** |
| les 4 autres écrans | — | **identiques à l'élément près** |

Donc **+14 des +16 sont dans `rechte.matrix`**, et **la totalité des +6 `.muted`** : les 2
nouveaux droits de `rechteKatalog.js`. Les **2 éléments restants ne sont pas attribués**
par cette sonde, qui ne garde que les 60 sections les plus peuplées — je ne leur invente
pas de place. Mêmes chiffres qu'au gel 42 (2 785 → 2 799, 1 113 → 1 119).

Le comportement nouveau est derrière sa clé AUS.

### Fait ② — 24 écarts : l'avertissement LV S'ÉTEINT (déjà expliqué, hotfix LV)

2 grandeurs × **12 bancs** — tous ceux du rôle master : `n2-team` ×4, `n3-stamm` ×4,
`n5-abwesenheiten` ×4 :

| grandeur | prod `643d` | gel final |
|---|---|---|
| avertissements de la session | **2** | **1** |
| l'avertissement `[projekte] LV-Alarm ReferenceError: gesendetBereinigen is not defined` | **présent** | **absent** |

C'est le correctif LV, déjà en production depuis 05:01:08Z. **Un écart expliqué, pas un
défaut : quelque chose se répare.**

**Et c'est le point de méthode de cette garde.** Mes comptes `konsole` ne retenaient que
`type() === "error"` et `pageerror`. Cet avertissement **n'a jamais figuré dans aucune de
mes gardes 4**. Avec l'ancien harnais, celle-ci aurait dit « console 4 = 4, rien ne
bouge » alors qu'une erreur réelle, présente en **production sur 12 bancs sur 20**,
s'éteint. J'ai ajouté `nWarnungen` et `nWarnSitzung` **sans toucher à `konsole`**.

### Et rien d'autre

**8 bancs entièrement identiques** (`n1-wochenplan` ×4, `n4-ma-plan` ×4) : pas une
hauteur, pas une largeur, pas une classe, pas une coupe, pas un hors-écran.

## LES ÉCARTS QUE M4 DEMANDAIT DE NOMMER

| écart attendu | où il est |
|---|---|
| **2 droits** | **ici**, fait ① ci-dessus, aux mêmes chiffres qu'au gel 42 |
| **Nachweise** (gruppen.js) | **pas sur ces 5 écrans** : c'est le Profil du MA. Mesuré à part : `travail/M6.nav37/t42-gruppen-import/` |
| **Échap** (HeuteKarten) | **pas sur ces 5 écrans** : c'est le panneau Heute du MA sous `ma.heute = alt`. Mesuré à part : `travail/M6.nav37/t42-combine-p104-heutekarten/` |
| **montants €** (n°91) | **pas sur ces 5 écrans** : c'est Lohn → Einstellungen sous `lohn:einstellungen = ein`. Mesuré à part : `travail/M6.nav37/t42-n91-lohneinstellungen/` |
| **LV** (nouveau) | **ici**, fait ② ci-dessus, et à part contre la prod : `travail/M6.nav37/hotfix-lv-visuel/` |

La garde 4 couvre 5 écrans sous **clés AUS**. Trois des quatre écarts attendus vivent sur
d'autres écrans, ou derrière une clé allumée : ils **ne peuvent pas** apparaître ici, et
leur absence n'est pas une preuve. Chacun a son visuel, référencé ci-dessus.

## À NE PAS COMPARER AVEC LES ABSOLUS DE LA GARDE 4 DE 00:08Z

Sur le **même commit de prod**, les comptes absolus ont changé : coupes **133 → 112**,
hors-écran **6 674 → 6 670**. Ce n'est pas une dérive de l'app : le monde local se bâtit
autour de la **date du jour** (`src/lib/demoData.js:92,176`,
`scripts/r33/boot-bank/welt.mjs:103`) et on a changé de jour. Le **delta** prod→gel, lui,
est le même (+16 sur `n3-stamm`, `.muted` 1 120 → 1 126). **Le verdict repose sur la
comparaison prod-contre-gel de la même session**, jamais sur les absolus d'un autre jour.

## CE QUE JE N'AI PAS MESURÉ

- Les **écrans hors des 5** : la garde 4 est un échantillon de 5 écrans, pas l'app entière.
- Les comportements **derrière une clé allumée** : le monde est à clés AUS. Chaque
  allumage a son visuel propre.
- Le **deuxième effet** du correctif LV (le nombre de cloches au tour suivant de la
  sentinelle) : seul l'avertissement est observé.
- Les **migrations** : rien de SQL ici, c'est la garde 1 et la garde 3.

## FICHIERS

- `mesures/g4b-prod643.json`, `mesures/g4b-prod643-p2.json` — prod, 2 passes
- `mesures/g4b-gelfin.json`, `mesures/g4b-gelfin-p2.json` — gel final, 2 passes
- `mesures/verdict-trois-termes.txt` — le bruit mesuré, puis les 32 écarts, les deux passes
- `mesures/comparateur-tous-champs.py` — le comparateur (tous les champs, ports normalisés)
- `mesures/ou-sont-les-16-elements.txt` + `mesures/g4loc-*.json` — la localisation par section
- `rendu-38-lv.mjs` — le harnais exact (avec `nWarnungen` / `nWarnSitzung`)
