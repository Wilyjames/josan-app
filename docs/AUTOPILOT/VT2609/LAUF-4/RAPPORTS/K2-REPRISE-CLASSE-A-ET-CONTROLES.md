# K2 reprise · ce que la classe A contient vraiment, et les onze familles au complet

Mesuré sur les 28 `BEWEIS-BANC` de MA passe unique (6 783 lignes de preuve),
juge `vergleich.mjs:9f1a88784055`, sources figées entre `eead3b891` et
`d105fba55`. Je mesure et je range ; je ne juge aucun cas.

## ① Les ONZE familles de contrôle sont présentes — aucune n'a disparu

C'est une vérification que je me dois avant tout chiffre : **une famille absente
et une famille à zéro ne se ressemblent que pour un outil négligent**, et c'est
la première loi payée par cette campagne (« un outil qui prend l'absence de SA
FORME pour l'absence de la chose fabrique des faux négatifs »). Les onze de
`KONTROLLEN` (`geste-schema.mjs:63`) sont toutes dans mes preuves.

| famille | PASS | FAIL | NICHT_SPIELBAR | total |
|---|---|---|---|---|
| GOOD ACTOR | 1 196 | 16 | 437 | 1 649 |
| AUDIT | 806 | 234 | 597 | 1 637 |
| DOUBLE CLICK | 657 | 326 | 408 | 1 391 |
| IDEMPOTENCE | 657 | 323 | 408 | 1 388 |
| NOTIFICATION | 717 | 50 | 359 | 1 126 |
| WRONG ACTOR | 670 | 20 | 76 | 766 |
| CLOSED MONTH | 203 | 88 | 168 | 459 |
| MISSING REASON | 160 | 154 | 124 | 438 |
| STALE VERSION/CAS | **0** | **0** | **431** | 431 |
| LIVE RIGHT REMOVED | 389 | 14 | 18 | 421 |
| RÜCKWEG | 1 | 1 | 372 | 374 |
| **TOTAL** | **5 456** | **1 226** | **3 398** | **10 080** |

**UN TIERS DES CONTRÔLES N'A PAS PU ÊTRE ÉPROUVÉ** (3 398 sur 10 080). Ce
n'est pas un défaut : c'est la borne de ce que la campagne a réellement mesuré,
et elle doit voyager avec tout énoncé du genre « les contrôles passent ».

**`STALE VERSION/CAS` est le second cas de « le banc a cessé de mentir ».** La
fenêtre d'origine comptait 218 échecs de cette famille et avait établi que les
218 étaient « la première écriture est refusée », donc zéro défaut de collision.
Ma passe rend **0 PASS, 0 FAIL, 431 NICHT_SPIELBAR** : le contrôle se déclare
désormais incapable de juger au lieu de rougir. Le motif le plus fréquent est
« la seconde écriture passe » (200 cas), c'est-à-dire qu'aucune collision n'a pu
être provoquée. **Comme pour CLOSED MONTH, la chute ne mesure rien de l'app.**

## ② Ce que la classe A contient : 2 579 gestes, quatre causes, aucun reste

La classe A du comparateur égale exactement le FAIL du banc (2 579 = 2 579).
Voici de quoi elle est faite, décomposée sans reste :

| cause | gestes | part |
|---|---|---|
| ① l'issue DIVERGE de l'oracle (ok contre refus) | 1 151 | 44,6 % |
| ② refus obtenu, mais le MOTIF diffère de celui de l'oracle | 393 | 15,2 % |
| ③ la relecture d'une VALEUR échoue | 394 | 15,3 % |
| ④ issue ET valeurs justes : **SEUL un contrôle tombe** | **641** | **24,9 %** |
| **TOTAL** | **2 579** | |

**LA QUESTION DE LA PORTE 1 EST MAINTENANT CHIFFRÉE.** La fenêtre d'origine
l'avait posée sans pouvoir la mesurer : le cinquième sous-motif de la classe A
range TOUT verdict de banc non vert, les échecs de contrôle compris. La mesure :
**641 des 2 579 classe A, soit un quart, sont des gestes dont l'issue et les
valeurs sont CONFORMES à l'oracle**, et qui ne sont A que parce qu'un contrôle
du Gate Sweep est tombé.

Les contrôles qui font basculer à eux seuls : DOUBLE CLICK 326, IDEMPOTENCE 323,
AUDIT 234, NOTIFICATION 49, MISSING REASON 40, WRONG ACTOR 12, CLOSED MONTH 2,
RÜCKWEG 1.

**CONSÉQUENCE, et elle n'est pas de mon ressort** : tant que ces 641 comptent en
A, « aucune classe A » veut dire « aucun défaut d'app », ce qu'aucun lot ne peut
livrer en jouant des gestes. Soit les échecs de contrôle sortent de la classe A,
soit l'énoncé de la porte 1 change. **Je ne tranche pas ; je donne le nombre.**

## ③ Le lien avec le triage M4

Les 1 226 contrôles en échec se partagent en **976 portés par un geste que la
porte a ACCEPTÉ** (les seuls candidats défaut d'app, livrés dans
`K2-REPRISE-TRIAGE-M4.jsonl`) et **250 portés par un geste REFUSÉ**, qui
n'écrivent rien et ne prouvent rien de l'app.
