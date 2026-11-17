# `verlauf:akteur_ma_id` — le compte de bureau porte sa fiche dans l'acteur du journal

**État livré : AUS.** T44, lot 41 C8, second geste. Verdict CTRL `21nn`,
message M6 `20261116T164611Z-M6-M3_ma-b-7y87` (point 2).

## Ce que la clé commande

`setVerlaufAkteur` pour un compte de **bureau** (`App.jsx`) :

| | L'acteur du journal |
|---|---|
| **AUS** | celui d'avant, **octet pour octet** — aucun champ `maId` ; les clés sont exactement `drole, droles, email, name, rolle` |
| **AN** | le même, plus `maId` = `account.mitarbeiter_id` — la **même source** que la session du Mitarbeiter (T-08) |

Le serveur compare les fiches, pas les noms : sous AN, une entrée écrite par un
compte de bureau qui a sa propre fiche est rattachable à cette fiche.

## Pourquoi une clé

Le premier geste du 44 l'avait posé **sans clé**, et M6 l'avait d'abord
accepté : « un journal doit porter son vrai acteur, et une clé AUS le laisserait
faux ». **CTRL a tranché l'inverse**, et c'est la règle du 44 qui l'emporte :
tout changement de comportement est livré éteint. Une entrée de journal qui
gagne un champ est un changement de comportement — et le jour où ce champ serait
faux, il faut pouvoir l'éteindre **sans redéployer**.

Sous AUS le champ n'est pas vide : il est **absent**. Un `maId: ""` posé partout
serait déjà un changement de forme pour qui lit le journal.

## Fichiers

- `src/modules/verlauf/akteurMaIdSchalter.js` — la clé et sa garde.
- `src/legacy/App.jsx` — une ligne **remplacée** (l'acteur de bureau), plus
  l'import en fin d'une ligne d'import existante. 22521 lignes avant et après.

## Banc

`src/__tests__/u-app3-f-1111/verlauf-akteur-buero-maid.test.js` : les deux cas
d'origine valent clé ALLUMÉE (aucune assertion perdue) ; trois témoins disent
l'autre moitié — AUS sans `maId` du tout (les clés comptées une à une), la garde
fermée sans clé posée, et la ligne d'App.jsx vérifiée telle qu'elle est écrite.
Le banc **exécute** la vraie ligne du fichier, il ne la décrit pas.

## Retour arrière

Retirer la clé de `app_config.read_from`, ou la mettre à autre chose que `an`.
Les entrées déjà écrites gardent leur `maId` : c'est une donnée juste, pas une
donnée à défaire.
