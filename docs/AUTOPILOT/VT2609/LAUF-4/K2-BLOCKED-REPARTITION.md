# Les BLOCKED du registre · répartition par motif, AVANT toute correction

> Mesuré sur les preuves livrées, socle `12d5b06e7` — **10 227 cellules de
> contrôle, dont 3 163 `NICHT_SPIELBAR`**. Ce sont elles que le registre de K12
> transcrit en BLOCKED, et elle a raison de ne pas y toucher : un BLOCKED
> « corrigé » chez elle serait un vert fabriqué.

**Un écart de chiffre, dit avant le reste** : la coordination parle de 2 971
BLOCKED et de « 3 118 cellules sur 9 886 ». Je mesure **3 163 sur 10 227**. Je ne
sais pas d'où vient l'écart — jeu de fichiers différent, ou mesure prise avant un
rejeu — et je ne prétends pas que mon chiffre remplace le sien. **Je donne le
mien avec sa tête et son dénominateur**, pour qu'on puisse les réconcilier au
lieu de choisir.

## La répartition

| | cellules | |
|---|---:|---|
| **A** | 1 963 | le geste A ÉTÉ REFUSÉ — rien à rejouer, doubler ou défaire |
| **E** | 413 | l'essai exige une donnée que le geste ne porte pas |
| **B** | 273 | le geste N'ÉCRIT RIEN — pas d'acte à tracer |
| **C** | 266 | le monde MEM n'a pas la mécanique (version/CAS inerte, `storage.js:691`) |
| **D** | 108 | aucun champ de motif dans l'eingabe du geste |
| **F** | 80 | la matrice ne donne pas de faux profil, ou le droit est inaliénable |
| **Z** | 60 | reste à classer un par un |

## La réponse à la question posée : combien sont JUSTES ?

```
JUSTES — aucune correction due (A + B + F)   2 316   73 %
MANQUE DU DREHBUCH (D + E)                     521   16 %
LIMITE DU MONDE MEM (C)                        266    8 %
À CLASSER (Z)                                   60    2 %
```

**Près de trois sur quatre sont des non-jouabilités justes.** Un geste refusé n'a
pas d'écriture à doubler ; un geste qui n'écrit rien n'a pas d'acte à tracer ;
une matrice où tous les profils écrivent n'a pas de faux acteur à essayer. Ces
2 316 ne demandent **aucun correctif** : ils demandent une **exclusion signée**.
C'est le chiffre que la coordination attendait, et il va dans le sens qu'elle
espérait.

## LA RÉSERVE QUI REND CE 73 % HONNÊTE

Compter A comme juste ne vaut **que si le refus lui-même est légitime**. Un refus
causé par mon propre outil n'est pas un refus de l'app, et le compter juste
serait blanchir une faute d'instrument. J'ai donc séparé, dans les 1 963, les
motifs qui parlent la langue de la maison de ceux qui portent une erreur JS :

```
refus de l'APP (motif de la maison, « Bericht nicht gefunden », …)   1 949
refus d'OUTIL (une erreur JS dans le motif)                             14
```

**Quatorze sur 1 963.** Les voici, et trois formes suffisent à les décrire :

```
(mitarbeiter || []).map is not a function          4   ← fermé par mon adaptateur du 15.10
(weeks || []).flatMap is not a function            4
jetzt.toISOString is not a function                2
Cannot destructure property 'schreiben' of undef.  2
(autres)                                           2
```

Les trois formes sont **la même cause que celle que je viens de fermer deux fois
aujourd'hui** : une porte qui reçoit l'enveloppe, ou le mauvais type, là où elle
attend sa valeur. `weeks` attend un tableau de semaines, `jetzt` attend une
Date. **Ce sont quatre à huit cellules à moi**, pas un chantier — mais elles sont
à moi, et elles sont nommées plutôt que fondues dans un 73 %.

## Ce que je ne fais pas, et pourquoi

Je ne corrige rien ici. La coordination a demandé **la répartition avant toute
correction**, et elle a raison : si 2 316 sont justes, le travail n'est pas de
les corriger mais de les **signer**, et signer 2 316 exclusions sur la foi d'un
classement par expression régulière serait exactement le genre de vert fabriqué
que ce lot refuse depuis le début. Les familles sont des **familles de motif**,
pas des verdicts ; chacune demande une relecture de son échantillon avant d'être
signée. Ce document dit où regarder, pas ce qu'il faut conclure.

---

# ⚠ RECTIFICATION — « 2 316 JUSTES, AUCUNE CORRECTION DUE » EST FAUX

**Cette section prévaut sur tout ce qui précède.** Écrite une heure après, après
avoir fait ce que la coordination demandait : tirer un échantillon et lire les
motifs un par un au lieu de m'arrêter au classement.

## Ce que l'échantillon a montré

Trente lignes de la famille A, tirage systématique (un pas de 65 dans la
population de 1 949). **Les trente portaient `geste : ok → refus`.** Pas une
exception. Le geste lui-même avait été refusé alors que son oracle attendait
« ok ».

Mesuré ensuite sur toute la famille, et non sur l'échantillon :

```
cellules A (refus de l'APP)                               1 949
   dont le GESTE qui les porte est lui-même FAIL          1 889   (97 %)
   dont le GESTE qui les porte est PASS                      60   ( 3 %)
```

## Pourquoi ma conclusion était fausse

Le raisonnement de la cellule est juste : **un acte refusé n'a pas d'écriture à
doubler.** Je l'ai vérifié et je le maintiens. Mais j'en ai tiré « aucune
correction due », et c'est un saut que rien ne portait.

**La cellule est justement NON JOUABLE ; le geste qui la porte, lui, est en
échec.** Corriger ce geste fait disparaître la cellule. Donc ces 1 889 ne sont
pas un reliquat à signer : ce sont **1 889 cellules qui tomberont toutes seules
quand les FAIL qui les portent seront corrigés**, et les classer « justes »
reviendrait à signer une exclusion pour un travail qui reste entièrement à
faire.

C'est exactement la forme que la coordination m'avait décrite ce matin : *une
file juste sur ce qu'elle a mesuré peut être fausse sur ce qu'elle en conclut.*
Mon classement était juste. Ma conclusion ne l'était pas.

## Le chiffre corrigé

```
JUSTES, exclusion signable                  60 + 273 (B) + 80 (F)  =   413   13 %
EN AVAL D'UN FAIL — tombent avec lui                               = 1 889   60 %
MANQUE DU DREHBUCH (D + E)                                         =   521   16 %
LIMITE DU MONDE MEM (C)                                            =   266    8 %
À CLASSER (Z)                                                      =    60    2 %
```

**413 et non 2 316.** Je n'ai pas 73 % de justes, j'en ai 13 %.

## Et pourquoi ces 1 889 gestes sont refusés

Lu sur le motif de la porte, pour toute la famille :

```
 929   ② L'OBJET N'EXISTE PAS dans le monde  (« Bericht nicht gefunden », …)
 431   ⑤ autre
 316   ① UN CHAMP OBLIGATOIRE MANQUE à la porte  (« Titel ist Pflicht », « Kategorie fehlt », …)
 165   ③ le mois est clos
  48   ④ un droit refuse
```

Les **316 de la famille ①** sont ceux que je regarde en premier, et je le dis
sans l'avoir encore prouvé : « Titel ist Pflicht » sur un geste qui porte un
titre est la signature de **la même faute d'argument que j'ai fermée quatre fois
aujourd'hui** — une porte qui reçoit l'enveloppe, ou le mauvais champ, là où
elle attend sa valeur. Si c'est bien ça, ce ne sont pas 316 défauts d'app : c'en
est un, chez moi. **C'est une hypothèse et je vais la mesurer** ; elle est écrite
ici comme une hypothèse.
