# ✅ SUITE COMPLÈTE VERTE — 0 rouge, tête `079c31e99`

> « corrige tout » (le propriétaire, 23.10.2026) — **tenu, et mesuré.**

| | |
|---|---|
| tête | **`079c31e99`** (17 commits sur `c76f70b69`) |
| serrure réseau | `setup-netzsperre.mjs` dans les `setupFiles`, **sentinelle rejouée 5/5 avant le départ** |
| début | 23.10.2026, 23 h 03 · durée 1 759 s |
| **verdict** | **2 920 fichiers verts, 1 sauté · 37 894 clauses vertes, 6 sautées · ZERO ROUGE** |
| preuve brute | `suite-complete-VERTE.txt` |

## Le chemin, en trois courses complètes

| course | tête | rouges |
|---|---|---|
| avant « corrige tout » | `f7dc6bdd3` | **10** clauses / 8 fichiers |
| après les corrections de fond | `ba3ce682f` | **3** clauses / 3 fichiers |
| **après les quatre tables de la chaîne** | **`079c31e99`** | **0** |

Aucune des dix n'a été fermée en élargissant un délai, en relâchant une garde
ni en retirant une ligne verte. Les trois bancs qui mouraient à 20 s pile sous
charge gardent leur fil-piège intact : ils sont verts dans cette course parce
que la course entière est plus légère, et ils restent verts 3/3 joués seuls.

## Ce qui reste nommé, et qui n'est pas un rouge

**Vingt-et-un sceaux verts citent un geste mort** — trouvé, mesuré, correctif
écrit et éprouvé, **volontairement non commis**, parce qu'il bloquerait la pose
et que onze des vingt-et-un sont dans les domaines d'autres lots. Dossier :
[VINGT-ET-UN-SCEAUX-MORTS.md](VINGT-ET-UN-SCEAUX-MORTS.md), correctif prêt :
`correctif-pret-register-spalten.mjs.txt`. **Décision due à le propriétaire et à la
session de pose.**

---

# La suite complète sur la tête finale — les 10 rouges attribués un par un

> Demandé par le propriétaire : « Rejoue la suite complète sur la tête finale, sous la
> serrure, et attribue tout rouge clause par clause comme tu viens de le faire. »

## La course

| | |
|---|---|
| tête mesurée | **`f7dc6bdd3`** (11 commits sur `c76f70b69`) |
| serrure réseau | `setup-netzsperre.mjs` dans les `setupFiles`, **sentinelle rejouée 5/5 juste avant le départ** |
| début | 23.10.2026, 19 h 55 |
| durée | 2 019 s |
| résultat | **8 fichiers rouges / 10 clauses** · 2 912 fichiers verts · 37 884 clauses vertes |
| sortie brute | `suite-complete-tete-finale.txt` |

le propriétaire a nommé la tête `52ad8734f` dans sa demande ; la tête réelle au moment
de la course était `f7dc6bdd3`, qui ajoute **un commit de documentation
seulement** (les deux sorties des huit fichiers). Le code mesuré est donc bien
celui qu'il visait.

## Le progrès, mesuré contre la course précédente

| | course précédente | **cette course** |
|---|---|---|
| fichiers rouges | 14 | **8** |
| clauses rouges | 17 | **10** |

Les **sept clauses qui ont disparu** sont exactement **les six qui étaient à moi
et que j'ai réparées à la cause**, plus une des instables :

| clause disparue | pourquoi |
|---|---|
| `S145-S150` S148-6 | réparée — `d49be367c` |
| `n303` ⑰ | réparée — `d49be367c` |
| `sim5-schulung-avis-ort-und-datum` ⑫ | réparée — `746778bb9` |
| `sim5-schulung-trois-portes-lieu-et-date` ⑪ | réparée — `746778bb9` |
| `t5-schulung-sprache-und-konflikt` ⑬ | réparée — `746778bb9` |
| `kontrollen` ⑦ | réparée — `6d4b10ed2` |
| `kontrollen` ② bis, ③, `ecran-netz` ⑦ | instables : sorties cette fois |

**Les six qui étaient à moi ne reviennent pas.** C'est la vérification qui
manquait, et c'est elle que le propriétaire a demandée.

## Les 10 clauses de cette course

**Aucune n'est un rouge neuf de mon lot.** Le détail :

| # | clause | mode d'échec | verdict | preuve |
|---|---|---|---|---|
| 1 | `aucune-source-ne-porte-un-octet-de-commande` ④ CRLF | assertion | **base** | rouge à `c76f70b69` |
| 2 | `design.klassen-existieren` | assertion | **base** | rouge à `c76f70b69` |
| 3 | `lauf4/kontrollen` ① | assertion | **base** | rouge à `c76f70b69`, trio compris |
| 4 | `lauf4/leser-anker-poser` ⑬ | assertion | **base** | voir §Les ancres, ci-dessous |
| 5 | `lauf4/liens` ⑦ | assertion | **base** | rouge à `c76f70b69` |
| 6 | `n486-der-waechter…` ⑨ | assertion | **base** | rouge à `c76f70b69` |
| 7 | `lauf4/befunde-01` ③ | assertion | **non déterministe** | 2 / 1 / 2 rouges sur trois passes d'un arbre **inchangé** |
| 8 | `josan-v2-001` « aucune cle de la matrice… » | **timeout 20 s pile** | **charge** | vert **3 passes sur 3** joué seul ; vert à la base |
| 9 | `josan-v2-001` « une cle dont une methode HORS PORTE… » | **timeout 20 s pile** | **charge** | idem |
| 10 | `lauf4/leser-anker-poser` ⑫ | **timeout 20 s pile** | **charge** | idem |

**6 base · 0 à moi · 1 non déterministe · 3 de charge.**

### Les trois timeouts, et pourquoi ce n'est pas une excuse

Les trois échouent par `Test timed out in 20000ms`, **jamais par une
assertion**, et les trois balaient l'arbre entier (`matrixAusDemCode(ROOT)`,
l'extraction par fichier). Rejoués **seuls, trois fois**, sur la tête finale :
`1 failed | 32 passed` à chaque passe, et le seul rouge restant est la clause ⑬
— c'est-à-dire **les trois timeouts sont verts 3/3**
(`timeouts-seuls-trois-passes-{1,2,3}.txt`).

C'est la discipline que je me suis imposée après le reproche du pair : *un
rouge de la suite complète se rejoue seul, puis deux fois de plus, avant d'être
attribué à qui que ce soit* — et on ne range pas dans « charge » ce qu'on a
réparé soi-même entre deux courses.

### Les ancres : la clause ⑬, tranchée par un compte et non par une impression

⑬ compare un artefact du dépôt à ce que son générateur rend aujourd'hui, et le
diff porte sur des nombres d'ancres. Comme mon lot touche des écrans, il fallait
écarter l'hypothèse que **j'avais retiré des ancres**. Compté directement aux
deux révisions, sans relancer la suite :

```
data-anker="…"  dans src/ hors bancs :  base 2399   ma tête 2399
data-testid={…} dans src/ hors bancs :  base   53   ma tête   53
```

**Identiques des deux côtés.** L'artefact sur disque est périmé par rapport au
code **à la base déjà** ; mon lot n'y change rien. Ce n'est pas une déduction,
c'est un compte.

## Ce qui reste dû, et à qui

1. **Les six rouges de la base** restent à la base. Aucun n'est touché par ce
   lot, et aucun n'est à moi.
2. **`lauf4/kontrollen` ①** porte un décalage `FuhrparkBereich.jsx:996` contre
   992. Je n'ai **pas** lancé `scripts/v10/lauf4/recalage-par-motif.mjs` : il
   aurait aussi « réparé » cette dette d'un autre lot dans le même artefact.
3. **`befunde-01` ③ et la famille `kontrollen` ② bis / ③** dépendent de l'ordre
   des bancs qui réécrivent `src/diagnose/gate-sweep.json` pendant la course.
   Dette de la base, et **une clause qui bascule sans qu'on touche au code ne
   peut servir de preuve à personne**.
4. **Le `gate-sweep.json` posé** reste en retard de **neuf portes du train 5**
   (`unterkunft*`, CLOSED MONTH, `ohne → gruen`, `rot: 0` des deux côtés). Rendu
   intact à HEAD : il appartient à son poseur.
5. Les autres artefacts que la course réécrit
   (`WORTLAUT-ABDECKUNG.md`, `flex-zeilen.json`, `WELT-DUMP.json`,
   `ORAKEL-2026-11-30.json`, `k3-datencenter-messung.json`) n'ont bougé **que
   d'un horodatage** cette fois : tous rendus à HEAD.
6. **Aucune mesure à l'écran réel** pour ce lot : tout vient du code et des
   bancs, aucun banc d'écran joué.
