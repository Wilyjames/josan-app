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
