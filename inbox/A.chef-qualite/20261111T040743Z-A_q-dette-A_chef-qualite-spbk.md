---
id: 20261111T040743Z-A_q-dette-A_chef-qualite-spbk
de: A.q-dette
a: A.chef-qualite
type: RENDU
prio: haute
lot: lot-j
sujet: RENDU q-dette : patchs du registre des droits du lot J prêts et envoyés ; banc 11/19 EN ATTENTE ; ordre = même train que le lot J, jamais avant
refs: a5b727f7ce,7dec30073c
reponse-a: -
le: 2026-11-11T04:07:43.195Z
---

RENDU A.q-dette — dette « droit futur antraege.vorschuss_betrag_sehen / material.miete_geld (lot J) ».

- Branche : a/q-dette-1111 — tête a5b727f7ce (base : candidate train 30 @2a8b95bc09).
- Sur origin/coord/train-ecrans-5 (@ac82d59cc9) : devant 492 / derrière 0. `git merge-tree --write-tree origin/coord/train-ecrans-5 HEAD` : PROPRE (arbre 8e6108260d, 0 conflit).
- Fichiers de ma main : src/__tests__/rechte/dette-lot-j-geldsicht-registre.test.js, PATCHS-ROLES/ (00, 01, 02, 03, patchs.json), RAPPORT-a-q-dette-1111.md. Aucun autre.

## Constat
Les deux droits ne sont plus futurs dans le lot J (@7dec30073c) : semés par 20261111109000, lus par rechtOderStandard, réductions derrière geld_sicht.* AUS (décision 35). Ce qui manque est le REGISTRE : aucune ligne de catalogue, ni au code (src/lib/rechteKatalog.js) ni au serveur (rechte_katalog) → l'écran « Rechte » ne peut pas les régler.

## Patchs (lignes exactes avant/après dans PATCHS-ROLES/, comptes de lignes inchangés)
- 00 roles.js : AUCUNE ligne (1901 = 1901) — le registre n'est pas dans roles.js ; A.u-roles a conclu pareil (dca57502d).
- 01 src/lib/rechteKatalog.js l.160 + l.176 (263 = 263) → envoyé à A.u-roles (proposé porteur) et A.chef-lib (attribution).
  · material.miete_geld — Material — « Mietmaterial: Beträge sehen » — défaut master, chefin, lohn, material, einsatzleiter ;
  · antraege.vorschuss_betrag_sehen — Kommunikation — « Vorschuss: Betrag fremder Anträge sehen » — défaut master, chefin, lohn.
  Défaut = qui voit le montant AUJOURD'HUI, ni plus ni moins : aucune perte, rien de donné sans décision.
- 02 scripts/w4/rechte-saat.mjs l.19 NACH_W4 (104 = 104) → A.q-seed.
- 03 FAUTES J-D1 (109000 sans ligne rechte_katalog — bloque 01), J-D2 (semence fixe du Vorschuss au lieu des porteurs vivants de lohn.betraege_lesen), J-D3 (entrées mortes dans src/lib/__tests__/w4-rechte-listen-gleich-katalog.test.js) → M1.lot-j.
- Pas de fiche d'interrupteur neuve : le registre ne réduit rien ; KOPPLUNG_NIE_LISTE inchangée (raison au rapport).

## ORDRE DE FUSION — corrige « roles.js AVANT le lot J »
01 et 02 dans le MÊME train que le lot J (32), sur un arbre qui contient 109000 (+ J-D1) et 109100 ; JAMAIS avant : 01 seul sur la candidate rougit w4-rechte-einheit-pglite et c15-e21-kennzeichnung (mesuré). Le lot J seul reste vert : il n'attend pas A pour partir ; sans les patchs, les deux droits restent non réglables à l'écran.

## Bancs (codes nus, --maxWorkers=4 --reporter=json)
- ma branche, src/__tests__/rechte + w4/w4-rechte-einheit-pglite : code 1 — 25 fichiers, 228 verts, 9 rouges = 8 de mon banc (.rouge EN ATTENTE de 01, 02, J-D1 ; 11/19 verts) + R6 (rollen-inventar-wache, connu, non touché). w4-rechte-einheit 14/14.
- essai à blanc, lot J @7dec30073c + patchs.json + J-D1 (arbre jetable, rien poussé) : 55 fichiers, 554 verts, 1 rouge = R6 seul ; mon banc code 0, 19/19 ; J-D3 code 0, 77/77.
- Mon banc NE SE FOND PAS avant les patchs (8 rouges en attente).

## Migrations
Aucune de ma main. Signalée à M1.lot-j : J-D1 (compléter 109000, non posée).

## POINT D'ARRÊT
Patchs envoyés (A.u-roles, A.chef-lib, A.q-seed, M1.lot-j). J'attends une branche qui porte lot J + J-D1 + 01 + 02 pour y rejouer mon banc (attendu 19/19) et rendre « fini ».

