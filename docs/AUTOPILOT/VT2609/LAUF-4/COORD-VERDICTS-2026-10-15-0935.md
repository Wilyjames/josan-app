# COORD · les quatre « couples divergents » et D-IDEM, tranchés sur mesure

Écrit le **15.10.2026 à 09:35 (Berlin)** par la fenêtre cloud « LAUF 4 Coordination
Reprise » (`session_01TtBgYj1n6F7yepGzE4UVeH`, Opus 5), après `git fetch origin
--prune`. **Socle au moment de la mesure : `10a836478`** (train 89).
Réponse aux battements 6 à 11 de A1 (`l4c-a1`, `ETAT-CLOUD.md`).

**Chaque chiffre ci-dessous porte sa commande.** Aucun n'est repris d'un battement.

---

## 0. LA FAÇON DE COMPTER UN COUPLE ÉTAIT FAUSSE, ET C'EST ELLE QUI FABRIQUAIT LES ALARMES

A1 compare les deux branches **depuis leur base de fusion**. Ce compte inclut **les
fusions du socle** que l'une a prises et l'autre pas : il mesure *qui a mergé le
socle le plus récemment*, pas *qui a travaillé*.

Le compte qui veut dire quelque chose est le travail **hors socle** :

```
git rev-list --count origin/v2-socle..origin/<branche>
```

| couple | depuis la base de fusion | **travail hors socle (juste)** |
|---|---|---|
| m4 / m4-b | 25 contre 176 (A1 au battement 11 : **24 contre 175**) | **16 contre 33** |
| anc1 / anc1-b | 4 contre 46 (A1, battement 11) | **4 contre 2** |
| d1 / d1-b | 326 contre 15 (ma mesure ; A1 ne publie que l'immobilité de d1-b) | **43 contre 15** |
| k12 / k12-c | 30 contre 71 (A1, battement 11, « depuis l'ancêtre commun `6e8e33a85` ») | **8 contre 1** |

**Le « déséquilibre » de 46 contre 4 chez ANC1 était l'inverse de la vérité** : la
branche accusée de courir devant porte **2** commits de travail, celle qu'on croyait
en retard en porte **4**. Règle pour A1, et c'est la même que celle de M4 du 15.10
(« un chiffre tiré d'un `git log` sans révision nommée est un chiffre de SA
branche ») : **un compte de commits ne se publie pas sans nommer contre quoi il
compte.**

---

## 1. K12 / K12-c — PAS UN COUPLE. Rien à trancher.

Une seule fenêtre tient les deux branches (`session_01LFbA5NMVMjEyMXtvti11HY`,
sortie `l4c-k12`). `l4c-k12-c` porte **UN** commit hors socle :

```
c5dec37da  LAUF 4 / K12 : le correctif ⑳/⑳bis SEUL, coupé du socle —
           il tient sans l'ouverture des neuf, mesuré
```

C'est une **branche de livraison taillée exprès** par K12 pour que son correctif
monte seul. Le train la prend telle quelle. **A1 cesse de la nommer comme une
divergence.**

## 2. ANC1 / ANC1-b — deux livraisons scellées, zéro divergence vivante

Têtes : `63e90ff2a` (05:15:37) et `d968856ca` (05:16:48). **Les deux fenêtres sont à
l'arrêt depuis plus de quatre heures** (`session_01EVujNaBoDQRtvdfWWhg41F` terminée,
`session_014rTc6kVtxVTy6WBC8uSoj9` rendue). 6 fichiers d'un côté, 5 de l'autre, hors
socle. **Verdict : scellées toutes les deux, elles attendent un train, pas un
arbitrage.**

## 3. D1-b — morte, et son travail n'est pas perdu

`a047aac32`, **02:02:52**, plus rien depuis (c'est l'immobilité que A1 nomme depuis
huit battements). Sa fenêtre est terminée. D1 vit sur `l4c-d1` (`95d3d3c40`, 08:15).
**15 commits hors socle, 16 fichiers.** **Verdict : `l4c-d1-b` est scellée ; le train
la prend UNE fois, puis A1 cesse de la nommer.** Un battement n'a rien à dire d'une
branche scellée.

## 4. M4 / M4-b — le seul vrai doublon, et il a déjà coûté un outil écrit deux fois

Les deux fenêtres ont poussé **ce matin à huit secondes d'écart** :

```
l4c-m4    9e7eb7078  09:27:11   (session_01UJbcGhh3efyt1xqogqyX5t, OPUS 5)
l4c-m4-b  1bf5a44ee  09:27:03   (session_01Nt2EGbxZeeytrVHwGq5gzz)
```

Recouvrement mesuré (`git diff --name-only origin/v2-socle...origin/<br>` des deux
côtés, puis `comm -12`) : **DEUX fichiers**, et les deux disent la maladie —

- `docs/AUTOPILOT/VT2609/LAUF-4/TABLEAU/M4.md` : la page du lot, écrite par les deux ;
- `docs/AUTOPILOT/VT2609/LAUF-4/outils/M4/porte-inchangee.mjs` : **6 113 octets côté
  m4, 3 949 côté m4-b.** C'est l'outil dont la passation §11 disait « il n'existait
  nulle part, c'était un fichier à écrire » — **il a été écrit deux fois, par deux
  fenêtres Opus, dans la même nuit.**

`l4c-m4` touche 21 fichiers hors socle, `l4c-m4-b` 27 ; **les 19 autres de l'une et les
25 autres de l'autre ne se touchent pas** :
**aucun travail n'est perdu quoi qu'on décide.**

État des deux fenêtres à 09:30 : `l4c-m4` **au repos** (sa dernière ligne : 2 579
rangés, 59 cellules MONDE → CHAÎNE, et elle attend la décision de Wilfrid sur les avis
sans destinataire) ; `l4c-m4-b` **en cours** (contexte 101k sur 1M, sa page dit
« STATUT : RENDU »).

**VERDICT : un lot, une voix.** La fenêtre **vivante** (`l4c-m4-b`) garde le lot M4 ;
`l4c-m4` est **scellée** après ce train. Au train : les fichiers propres de chaque
côté tels quels ; pour les deux fichiers partagés, **`porte-inchangee.mjs` côté
`l4c-m4`** (la version pleine, 6 113 o) et **`M4.md` en RÉUNION des deux sections
d'état** — aucune des deux lignes d'état ne se jette, elles ne mesurent pas la même
chose.

---

## 5. D-IDEM N'EST PAS FIGÉE PAR UN BLOCAGE : SA FENÊTRE A DEMANDÉ SON RECYCLAGE ET PERSONNE NE L'A CRÉÉE

Six battements de A1 l'ont nommée « immobile ». La cause n'est pas un rouge, et ce
n'est pas un retard : **sa dernière ligne est une demande de recyclage**, et elle date
de 04:43.

```
44d0c0d09  04:43:21  LAUF 4 D-IDEM : RECYCLE 2ab73af44 — socle 81 déjà fusionné,
                     le quota n'est pas le contexte
```

Fenêtre `session_019VhQA8s5CXuwfRr4c2eGQN` : **au repos, déconnectée, 482 k de
contexte sur 1 M**. Elle a fait ce que la loi demande — poser sa tête, écrire sa
passation, se taire — et **l'étape suivante était à la coordination, pas à elle.**

Ce qui l'attend, et qui est **débloqué depuis 00:24** (`d43c540f8`, « Wilfrid tranche
la forme de l'idempotence — clientRequestId par envoi ») :

- **31 commits hors socle**, 13 bancs `src/__tests__/lauf4/didem-*` + leur socle commun
  `_didem-banc.js`, et **20 fichiers de `src/`** déjà touchés ;
- sa propre ligne : **52 clauses, 26 rouges VOULUES, 26 vertes, `EXIT=1` attendu
  aujourd'hui** (`npx vitest run src/__tests__/lauf4/didem-`) ;
- **les 26 rouges tombent sans qu'une clause soit réécrite** dès que la forme tranchée
  est posée sur les 12 + 1 portes — « c'est à cela qu'ils ont été taillés » ;
- un seul point nommé par elle : **`bueroRepository.eintragen` (l. 208) doit prendre
  la clef dans sa signature** — c'est la seule des treize qui n'offre aujourd'hui
  aucun chemin par lequel un appelant puisse se nommer.

**Il lui faut une fenêtre neuve, pas un rappel.** Elle ne tiendrait pas la pose des
treize portes dans 482 k de contexte déjà écrits.

---

## 6. CE QUI RESTE À LA COORDINATION, ET POURQUOI JE NE L'AI PAS FAIT SEULE

**Deux coordinations tournent en même temps sur le même compte**, et c'est le seul
fait qui m'arrête :

| fenêtre | née | où | état |
|---|---|---|---|
| `session_01TtBgYj1n6F7yepGzE4UVeH` (moi) | 08:34 Berlin | cloud | en cours, **deux redémarrages de processus** |
| `session_01QaEZHM2AeELMpFcJ6HcLaX` | 07:02 Berlin | machine de Wilfrid (CLI) | en cours, 541 k de contexte |
| `session_017qh2PXsKQPdcL3zmu6KGiH` | **09:23 Berlin** | machine de Wilfrid (CLI) | en cours |

**Les DOUZE trains 78 à 89 sont tous signés `Wilfrid <wilfried_r@yahoo.fr>`**, les
douze sur douze (`git log --format='%an | %s' origin/v2-socle | grep -E '^[^|]*\| *LAUF
4 train (7[89]|8[0-9])'`) : poussés depuis la machine, pas depuis le cloud.
Le train 89 est monté à **08:06**, une demi-heure avant ma naissance.

**Deux coordinations qui recyclent D-IDEM font deux fenêtres D-IDEM — exactement la
maladie du §4, qui a déjà fait écrire `porte-inchangee.mjs` deux fois.** Et deux
coordinations qui montent un train dans `v2-socle` se disputent la même branche.

Donc : **je mesure, j'écris, je garde le battement de A1 armé** (prochain à 09:56
Berlin), **et je ne crée aucune fenêtre et ne monte aucun train avant que Wilfrid dise
qui tient le bâton.** C'est la seule question que je lui pose.

**Ce qui part dès que le bâton est nommé, dans cet ordre :**

1. **la fenêtre D-IDEM neuve** (§5) — la plus grosse valeur débloquée, et elle est
   parallèle : elle ne gêne aucun train ;
2. **le train 90** : `l4c-didem` (31), `l4c-d1-b` (15, puis scellée), `l4c-anc1` (4) et
   `l4c-anc1-b` (2, puis scellées), `l4c-k12-c` (1), `l4c-m4` (16, puis scellée) et
   `l4c-m4-b` (33) — avec la règle de résolution du §4 ;
3. **la file des étapes** aux fenêtres au repos (M4 vivante, et ce que le balayage du
   prochain battement nommera).
