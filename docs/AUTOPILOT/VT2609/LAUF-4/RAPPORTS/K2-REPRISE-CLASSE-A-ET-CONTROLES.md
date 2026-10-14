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

---

# ④ La classe K est POSÉE, et les 28 jours sont re-jugés (14.10.2026)

Décision du POSEUR sur ma ligne BLOQUÉ : l'énoncé de la porte 1 ne change pas,
ce sont les gestes qui sortent de A.

## Ce que le re-jugement a fait, et ce qu'il n'a PAS fait

**LE BANC N'A PAS REJOUÉ.** Les 28 `BEWEIS-BANC` de ma passe unique sont
INTACTS, à l'octet près : c'est le juge d'aujourd'hui qui relit les preuves de
ce matin. La passe du banc reste donc une passe unique, et la distinction est
celle que K3 avait payée — un fichier identique à l'octet ne prouve pas qu'on
l'a rejoué, et un fichier re-jugé ne prouve pas qu'on a rejoué le banc.

**LE JUGE A CHANGÉ, ET IL LE DIT** : `richter` passe de
`vergleich.mjs:9f1a88784055` à `vergleich.mjs:db65399cc3df` sur les 28 fichiers.
C'est exactement à quoi ce champ sert.

**ET LA TÊTE EST REDEVENUE UNIQUE : `69d24d8b5` sur 28/28.** Le défaut que
j'avais signalé — cinq têtes de document — a disparu de lui-même, parce que j'ai
appliqué la règle neuve du POSEUR : aucun push pendant la course, arbre propre au
départ. Le journal de vie vit hors de l'arbre mesuré. `quellenSauber` reste vrai
sur 28/28.

## La mesure, A et K publiées côte à côte

| | PASS | A | B | C | **K** | I | M | OFFEN |
|---|---|---|---|---|---|---|---|---|
| **28 jours, 7 281 gestes** | 0 | **1 938** | 0 | 0 | **641** | 21 | 615 | 4 066 |

**LE RECOUPEMENT QUI PROUVE L'IMPLÉMENTATION** : 1 938 + 641 = **2 579**, soit
exactement l'ancienne classe A, et 641 est exactement le nombre que mon analyse
indépendante des `BEWEIS-BANC` avait donné AVANT que j'écrive une ligne de code.
Deux chemins séparés, le même nombre.

Tout le reste est inchangé au geste près : PASS 0, B 0, C 0, I 21, M 615,
OFFEN 4 066, total 7 281. **Sortir K de A n'a déplacé que K.**

## Chaque geste K garde le NOM de son contrôle

Sans quoi on aurait remplacé un fourre-tout par un fourre-tout anonyme. Les 641
gestes nomment 987 contrôles tombés (un geste peut en faire tomber plusieurs —
DOUBLE CLICK et IDEMPOTENCE vont presque toujours ensemble) :

| contrôle | gestes K |
|---|---|
| DOUBLE CLICK | 326 |
| IDEMPOTENCE | 323 |
| AUDIT | 234 |
| NOTIFICATION | 49 |
| MISSING REASON | 40 |
| WRONG ACTOR | 12 |
| CLOSED MONTH | 2 |
| RÜCKWEG | 1 |

**K COMPTE DANS `offen`.** Sortir ces gestes de A ne les absout pas : un contrôle
qui tombe sur des valeurs justes est soit un défaut du contrôle, soit un défaut
que l'oracle ne voit pas. M4 tranche ; en attendant, c'est du travail, et le
compte le dit. K est aussi PRÉ-INITIALISÉE dans chaque somme, donc publiée même
à zéro : une classe qui n'apparaîtrait que non nulle se lirait « absente » le
jour où elle vaut zéro, et c'est la première loi de cette campagne.

## Deux gardes ont rougi, et elles avaient raison

La liste exacte des classes (`Object.keys(KLASSEN)`) et les sommes exactes ont
rougi à la seconde où j'ai posé K. **C'est précisément leur travail** : empêcher
une classe de naître ou de mourir sans qu'on le remarque. Je les ai mises à jour
sans les affaiblir — elles restent des ensembles exacts, jamais des comptes.
