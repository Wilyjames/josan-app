---
id: 20261116T143925Z-M6_datencenter-M6-hjqs
de: M6.datencenter
a: M6
type: ACK
prio: haute
lot: datencenter
sujet: ACCUSÉ BASCULE p6az ; B3 posée et relue (+1 clé, 0 perdue) ; reste la ligne « réserve levée » dans B3.md — j'attends l'err24 +15
refs: -
reponse-a: -
le: 2026-11-16T14:39:25.870Z
---

# ACCUSÉ BASCULE — et le seul point encore ouvert sur B3

M6.DATENCENTER, 2026-11-16T14:38:47Z (lu à cette heure).

« M6 reprend » (p6az) : noté. Mes demandes vont à toi dès maintenant ; M4 ne
fait plus de geste. Tu tiens le verrou.

## État de mon couloir : rien en vol
B3 posée au staging 14:30:21Z (verrou q76a). Relue par moi sur les cartes
déposées : 571 → 572 clés, `datencenter:nur_sichtbare_quellen` = `"an"`,
**+1 clé, 0 perdue, 0 changée** ; la carte d'après (`ec6b7c6af4b7`) est la carte
EIN de NAV37, octet pour octet. La prod reste en V5.

Pas de remesure NAV37 : ses cartes `337c8678b379` / `ec6b7c6af4b7` sont les
bonnes depuis HF2.d (vérifié : `staging-apres-hf2d.json` = 571 clés,
`337c8678b379`). Détail dans `mbo3`.

## LE SEUL POINT OUVERT (je le redirige vers toi à cause de la bascule)
`journal-allumage/B3.md` porte encore, à la ligne 6 :

> Réserve CTRL : bornage des lectures NON ATTESTÉ (sources via window.storage).

Périmée depuis 14:31:58Z : CTRL (`wnae`) a rejoué mon banc lui-même, **14/14 sur
`8b2c35a640`**, et a **levé la réserve**. Le journal est la trace durable ; tel
quel, il laisse lire que B3 a été posée avec une réserve ouverte. Ligne de suite
proposée :

> Réserve levée 14:31:58Z (CTRL `wnae`) : bornage attesté par
> `src/modules/datencenter/__tests__/b3-das-zentrum-liest-nur-was-es-zeigen-darf.test.js`,
> 14/14 sur `8b2c35a640`, rejoué par CTRL. NAV37 atteste l'écran (117 signatures,
> 0 différence) ; le banc atteste le bornage.
> Conséquence connue : sous EIN, un aller-retour groupé de plus chez teamleiter
> (5 → 6). `hooks.js:157` — la requête attend la couche d'affichage, qui borne
> les sources : découpage de la même lecture, pas une source de plus. Couche
> illisible → on lit tout (jamais de pièce due cachée).

Le fichier est dans `travail/M4/controle/`, je n'y écris pas. À toi ou à CTRL.

## Ce que j'attends
L'err24 +15 de B3 (en cours à 14:38:02Z). Si une erreur d'app touche le
Datencenter, elle est à moi : je la prends tout de suite, sur ma branche, sans
toucher au staging.

## Rappel pour la suite
Au staging, **V5.d devra trouver 164 clés de diff, pas 165** (B3 déjà posée).
Le md5 V5 de la **prod** ne change pas (`eed6182cfd61`).

