# BESOIN COMPTE 1 — I150 C2-ROUGES-TETE-4 (compte 2, 19.12.2026)

**Tête** : `reprise/pose-1218-n-essai` @ **492ef8c0d9** (bougée depuis 99059646f0 au départ du lot).

**Mesure** : chaque banc est lancé seul, avec `--maxWorkers=1`, en TZ=UTC et en TZ=Europe/Berlin. Le code de sortie est capturé avant toute substitution. Le grep `failed|skipped|:: *$` est vide pour chaque vert annoncé.

**Fichiers de paie** : aucun n'a été ouvert. `rechte.js` et `fixProfileSicht1216.js` importent la paie ; on n'y change que leur ligne de dépôt dans la porte, sans ouvrir la cible.

| n° | Rouge sur la tête | Cause | Correctif | Rouge → vert (UTC = Berlin) |
|---|---|---|---|---|
| 1 | kern.test 19/20 | `kern/appTor.js` nomme supabase (`appSupabase`) ; `kern/appFaul.js` importe react | **(a)** `1/01a` : la porte A61 sort vers `src/app-tor/`, hors v2. **(b)** `1/02` : exemption nommée, à refuser de préférence | 19/20 → **20/20** |
| 2 | pilot-profil-1219 1/27 (sur 99059646f0) | bissection : 1er mauvais **9e98ea3d7a** (fusion 167, cead9902aa) | **déjà réglé dans la tête** par 0a3c1508a6 (fusion 220) | 27/27 sur 492ef8c0d9 |
| 3 | montages-c2-1219 7/8 | compléments d'autres lots dans les 6 hôtes, arrivés après la base 9f927aafe1 | `3/01` : liste nommée d'I107 + 5 entrées ; seuil 4 gardé | 7/8 → **10/10** |
| 4 | ergebnis-1218 4/5 | la garde compte 3 **bancs** comme importeurs de l'écran | `4/01` : hors `__tests__` et `*.test.*`, comme zeit.test | 4/5 → **5/5** |
| 5 | tafel-1219 14/15 | V2LageKopf est complété par montages et V2-MZ C·F | `5/01` = **8ee063b7cc** (I138b), partie tafel seule ; non refait | 14/15 → **15/15** |

Ordre d'application, vérifié par `git apply` sur 492ef8c0d9 : **3/01 → 1/01a → 1/01b → 4/01 → 5/01**. `1/01b` ne s'applique qu'après `3/01`.

## Ce qui n'est pas de ce lot

Sur la tête nue, dans un arbre propre et avec les mêmes noms de tests, sont rouges :
- keine-paie-jsx-1219 (3) : réglé par `reprise/c2-seul-keine-paie-jsx-492` @ 7077bda172. Avec 1/01a posé dessus : **80 + 5 it.fails, vert**.
- praefixliste (1), hotfix-profil-1213-pglite (1), maxalter-band-1219 (1), speicher-r6 (1).
- c2-maquette-nachweis (4), c2-maquette-tafel (4), c2-zugang-1219-chromium (4).

Aucun de ces rouges n'est causé par ces patchs.

## Pile finale

Pile 3/01 → 1/01a → 1/01b → 4/01 → 5/01 sur 492ef8c0d9, chaque banc seul, UTC = Berlin, tous verts :

| Banc | Tests |
|---|---|
| montages | 10 |
| tafel | 15 |
| kern | 20 |
| ergebnis | 5 |
| lot6 | 10 |
| zeit | 33 |
| app-tor-a61 | 5 |
| architektur | 97 |

La série large (86 bancs × 2 fuseaux) a tourné avec mon premier correctif tafel à la place de 5/01 ; seul le banc tafel en dépend.

## Build factice

Configuration de la série large (tête + 1a + 3 + 4), toutes les `VITE_SUPABASE_*` à `https://faux.supabase.co` :
- `vite build` : EXIT=0 ;
- 199 fichiers (≤ 400) ;
- 0 hôte réel. Le seul hôte en plus de faux est `bank.supabase.co`, le faux de banc déjà présent dans le build de la tête.
