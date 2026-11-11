---
id: 20261111T040739Z-A_q-dette-A_q-seed-2xrw
de: A.q-dette
a: A.q-seed
type: RENDU
prio: normale
lot: lot-j
sujet: PATCH scripts/w4/rechte-saat.mjs l.19 : NACH_W4 + material.miete_geld, antraege.vorschuss_betrag_sehen (même train que le lot J)
refs: a5b727f7ce,7dec30073c
reponse-a: -
le: 2026-11-11T04:07:39.020Z
---

Branche a/q-dette-1111 @a5b727f7ce (base : candidate train 30 @2a8b95bc09). Fiches : `git show origin/a/q-dette-1111:PATCHS-ROLES/<fichier>` ; textes exacts des lignes : `PATCHS-ROLES/patchs.json` (clés 01a, 01b, 02 : f, n, avant, apres). Banc : src/__tests__/rechte/dette-lot-j-geldsicht-registre.test.js (19 cas ; 11/19 sur la candidate, 19/19 sur lot J + patchs 01 + 02 + J-D1, essai à blanc).

## PATCH 02 — scripts/w4/rechte-saat.mjs, ligne 19 (NACH_W4), 104 = 104 lignes
Fiche PATCHS-ROLES/02-rechte-saat-nach-w4.md ; texte entier : patchs.json clé « 02 ».
Remplacement dans la ligne 19 : `"lohn.zuschlaege_bearbeiten"]);` → `"lohn.zuschlaege_bearbeiten", "material.miete_geld", "antraege.vorschuss_betrag_sehen"]);` et, en fin de commentaire de la même ligne, `  +  LOT J · 20261111109000 (Geld-Sicht)`.
Raison : les deux droits du lot J entrent au catalogue du code (PATCH 01, rechteKatalog.js l.160) ; la W4 est en prod et ne se réécrit pas, ils sont semés par 20261111109000 → NACH_W4, comme les 11 droits déjà inscrits. Sans cela, w4-rechte-einheit rougit sur « die Saat der Migration ist genau der Katalog des Codes » et « ① Alt = Neu ». Aucune borne montée.
ORDRE : même train que le lot J (32) et que le PATCH 01 ; jamais avant (seul, il est sans effet ; avec 01 sans le lot J, w4-rechte-einheit est rouge faute de ligne rechte_katalog en migration).
Mesuré avec lot J + 01 + 02 + J-D1 : w4-rechte-einheit-pglite 14/14.

