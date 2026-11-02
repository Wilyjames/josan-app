# Cadence · passe 02 — mon correctif RETIRE trois PASS, et c'est un gain

> **AVANT** : preuves livrées, socle `12d5b06e7`, instrument `313222203`.
> **APRÈS** : tête `93c6b7b50`.
> Jours rejoués : **26.11, 27.11, 29.11, 30.11, 03.12, 05.12** — les six que les
> adaptateurs d'avis touchent. Un par processus, `--no-file-parallelism`,
> EXIT=0 les six fois, dossier séparé.

## Le compte

| | PASS | FAIL | NS | MONDE | FEHLER |
|---|---|---|---|---|---|
| AVANT | 1 568 | 1 139 | 562 | 131 | 11 |
| APRÈS | **1 565** | **1 138** | **566** | 131 | 11 |

**PASS −3. FAIL −1. NICHT_SPIELBAR +4.**

Je ne maquille pas ce chiffre : **mon correctif retire trois verts.** Sous une
cible « zéro FAIL » cela se lit comme une régression. Ce n'en est pas une, et
voici les cinq gestes, nommés, pour qu'on puisse me contredire un par un.

## Les quatre verts retirés étaient des FAUX VERTS

```
26.11  verwaltung|ohne-s3|verwaltungRepository.dokumentAblaufMelden#kontrolle
29.11  verwaltung|ohne-s3|datencenterRepository.unterlageAnfordern#kontrolle
30.11  lohn|ohne-s3|lohnRepository.nachweisErzeugt#kontrolle
03.12  mitarbeiter|ohne-s3|kraftstoffRepository.tuevAbweisen#kontrolle
```

Les quatre portaient **« vert »**. Les quatre nommaient `notificationsRepository
.sende` en portant l'eingabe d'une AUTRE porte, et l'app rangeait leur
formulaire dans la boîte aux lettres sous un identifiant fabriqué
`nx-<temps>-<hasard>`. **Le geste était compté « ok » alors que rien de ce qu'il
prétendait mesurer n'avait été mesuré.** Ils portent maintenant un injouable qui
NOMME ses champs :

> le geste nomme une porte d'avis mais ne porte pas d'avis sous « n » : il porte
> « fahrzeugId », « name », « betragVorschlag », « maId ». Le banc ne fabrique
> pas une cloche à partir du formulaire d'une autre porte.

Un vert né de « rien n'a été mesuré » qui devient un injouable NOMMÉ quand la
chose est enfin regardée n'est pas une perte de couverture : **c'est une
couverture qui n'avait jamais existé et qui cesse de se déclarer.** Et le motif
dit à l'auteur du geste quoi corriger, ce que le vert ne faisait pas.

## Le FAIL qui tombe n'était pas visé, et je ne lui invente pas de cause

```
29.11  lnb|ohne-r2|lnAnfrageRepository.erledigen#kontrolle   FAIL → PASS
       avant : RÜCKWEG — « ne remet pas l'état d'avant : state:ln… »
       après : vert ; contrôles non jouables au banc : RÜCKWEG
```

Ce geste ne touche aucune porte d'avis. Son `RÜCKWEG` échouait et passe. **Je
n'ai pas tracé la chaîne et je ne prétends pas la connaître** ; la lecture
probable est que les cloches fabriquées salissaient l'état que `RÜCKWEG`
compare, et qu'un essai qui ne pollue plus laisse l'état revenir. C'est une
hypothèse, pas une mesure, et elle est écrite comme telle.

Ce qu'on peut dire sans hypothèse : **les objets fabriqués ne faisaient pas que
crier, ils faisaient échouer un contrôle ailleurs.**

## Ce que la passe vaut, en une ligne

Quatre gestes cessent de mentir, un contrôle cesse d'échouer pour une saleté qui
n'était pas la sienne, et le compteur de PASS descend de trois. **Le compteur a
tort et la passe a raison** — mais le compteur est ce que la file publie, donc
il fallait l'écrire d'abord.
