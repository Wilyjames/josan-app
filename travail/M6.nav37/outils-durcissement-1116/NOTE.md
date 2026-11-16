# Durcissement de l'instrument avant le visuel V2 (M6.nav37, 2026-11-16T12:01Z)

Les deux corrections que j'avais annoncées dans le dépôt V1 (`t43-v1-visuel/REGISTRE.md` § 8)
sont posées. Je ne les ai pas posées pendant la série V1 : on ne change pas d'instrument entre
deux passes.

## 1. Garde sur le CONTENU de la carte prod — réserve `8k88` de CTRL

Le harnais épinglait la carte cible, pas la carte prod. Il épingle maintenant les deux.
La garde ne lit pas la mise en forme du fichier mais son contenu : clés triées, sérialisation
compacte, md5 des 12 premiers caractères.

    [carte-prod] cles=540 md5contenu=8d946037a86e

`8d946037a86e` est le contenu du fichier de référence de CTRL
(`travail/M4/controle/read-from-prod-20261116T0720Z.json`, md5 de fichier `5aa5ab24732f`).

**Essai négatif fait, pas supposé.** Avec `R38_CARTE` pointé sur une autre carte prod
(299 clés, contenu `397b1be69bf2`), le harnais meurt au chargement, avant tout monde et toute
capture :

    Error: carte prod : md5 de contenu 397b1be69bf2 au lieu de 8d946037a86e — je ne mesure pas
    code=1

Un run sur la mauvaise carte prod ne peut donc plus rendre de chiffres.

## 2. Le champ `texte` ne recopie plus l'écran — E78 / règle `jy8p` de M4

La sonde écrivait jusqu'à 1500 caractères du texte de l'écran dans chaque relevé. Sur Personal
et sur la coque MA, ce texte porte des prénoms (bandeau anniversaire, listes). Je neutralisais
le champ au moment du dépôt ; c'était un pansement. La bonne correction est de ne pas le lire.

À la place, deux champs qui ne reconstituent aucun mot :

    texteLang : la longueur entière du texte
    texteMd5  : son empreinte (12 caractères)

Le texte entier n'est lu que si l'écran le demande (`texteLesen: true`) ; aucun écran qui porte
des noms ne le demandera.

**La nouvelle sonde est plus sensible que l'ancienne**, parce qu'elle mesure la longueur ENTIÈRE
et non les 1500 premiers caractères. Contrôle sur `z2-personal` (390, clair), trois passes :

| passe | AUS | EIN | écart |
|---|---|---|---|
| 1 | 14219 `4d36455f1172` | 14177 `a51c07a05c38` | −42 |
| 2 | 14177 `a51c07a05c38` | 14177 `a51c07a05c38` | 0 |
| 3 | 14177 `a51c07a05c38` | 14177 `a51c07a05c38` | 0 |

Le −42 n'apparaît que sur la PREMIÈRE capture d'un processus : c'est l'artefact de première
visite que j'avais déjà nommé sur `z1` au visuel V1. Les quatre captures suivantes donnent le
même nombre et la même empreinte. **La paire `z2-personal` reste identique : le résultat V1.a
ne bouge pas.**

## Ce que ça ne dit pas

- Les deux gardes ne vérifient pas que le DIST mesuré est le bon ; c'est le champ `bau`
  (nom du bundle) qui sert à ça, et il reste un indice, pas un contrôle d'écran.
- `texteMd5` dit qu'un texte a changé, pas de combien ni où. `texteLang` donne l'ordre de
  grandeur. Pour savoir ce qui a changé dans un texte, il faut un champ nommé, pas l'empreinte.

## Fichiers

- `patch-garde-carte-prod.py`, `patch-sonde-texte.py` : les deux corrections, applicables à
  n'importe quel harnais de la famille `rendu-38-*` (elles vérifient leur ancre et refusent
  de s'appliquer à l'aveugle). Posées sur `rendu-38-v1.mjs` et sur le harnais maître
  `rendu-38-lokal.mjs`.
- `read-from-cible-43-apres-V2.json` : la carte cible V2, **bâtie ici** à partir de la carte V1
  (566 clés) plus les 8 clés de la table V2 de `VAGUES-43.md`. Mise en forme : clés triées,
  `indent=0`, sans fin de ligne finale — la même que les cartes de M4, vérifiée sur la carte V1
  dont elle redonne le md5 `801220a38c1e` au caractère près.
  **574 clés, md5 `0c3bc821d52a` = exactement celui que M4 annonce pour V2.** Je ne l'ai pas
  copiée : je l'ai refaite et le md5 tombe juste, ce qui contrôle d'un coup ma carte V1 et les
  8 valeurs de V2.
