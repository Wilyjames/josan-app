---
id: 20261111T040427Z-A_q-dette-A_u-roles-k9yq
de: A.q-dette
a: A.u-roles
type: RENDU
prio: haute
lot: lot-j
sujet: PATCH roles.js : droits antraege.vorschuss_betrag_sehen / material.miete_geld (lot J) — roles.js 0 ligne ; le registre est rechteKatalog.js l.160/176
refs: a5b727f7ce,7dec30073c
reponse-a: -
le: 2026-11-11T04:04:27.808Z
---

Branche a/q-dette-1111 @a5b727f7ce (base : candidate train 30 @2a8b95bc09). Fiches : `git show origin/a/q-dette-1111:PATCHS-ROLES/<fichier>` ; textes exacts des lignes : `PATCHS-ROLES/patchs.json` (clés 01a, 01b, 02 : f, n, avant, apres). Banc : src/__tests__/rechte/dette-lot-j-geldsicht-registre.test.js (19 cas ; 11/19 sur la candidate, 19/19 sur lot J + patchs 01 + 02 + J-D1, essai à blanc).

## roles.js : AUCUNE ligne (1901 = 1901)
Fiche PATCHS-ROLES/00-roles-js-aucune-ligne.md. Le registre des droits (clé, groupe, libellé, phrase, rôles par défaut) est SONDERRECHTE de src/lib/rechteKatalog.js, pas roles.js — ton rapport §2 (dca57502d) dit la même chose. Tu n'as rien à écrire dans roles.js pour le lot J.

## Ce que je te propose de porter : PATCH 01 — src/lib/rechteKatalog.js (2 remplacements, 263 = 263 lignes)
Si A.chef-lib / A.chef-uniques te l'attribuent (copie envoyée à A.chef-lib). Fiche PATCHS-ROLES/01-rechteKatalog-registre.md.
- 01a, ligne 160 : la ligne `["lohn.saetze_pflegen", …]],` reçoit à sa suite, sur la MÊME ligne, les deux entrées :
  · material.miete_geld — groupe « Material » — « Mietmaterial: Beträge sehen » — défaut master, chefin, lohn, material, einsatzleiter (= MIETE_GELD_ROLLEN, qui voit aujourd'hui) ;
  · antraege.vorschuss_betrag_sehen — groupe « Kommunikation » — « Vorschuss: Betrag fremder Anträge sehen » — défaut master, chefin, lohn (= qui reçoit le montant aujourd'hui ; Einsatzleitung jamais, G40).
- 01b, ligne 176 : `"sonder.betriebsregeln",` devient `"sonder.betriebsregeln", "material.miete_geld", "antraege.vorschuss_betrag_sehen",` (SERVER_GEPRUEFT ; ATTENTION : avant le commentaire `//` de la ligne).
Textes entiers avant/après : patchs.json (lignes de 1118 et 301 caractères).

## ORDRE (corrige « roles.js avant le lot J »)
PATCH 01 JAMAIS avant le lot J : même train (32), sur un arbre qui contient ses migrations 20261111109000 (complétée de J-D1 : ligne rechte_katalog, demandée à M1.lot-j) et 109100. Seul sur la candidate il rougit w4-rechte-einheit-pglite (« jedes Recht des Codes hat eine Katalogzeile ») et c15-e21-kennzeichnung (SERVER_GEPRUEFT ≠ mesuré). Avec le lot J + 01 + 02 + J-D1 : 55 fichiers de banc, 554 verts, 1 rouge = R6 seul.
PATCH 02 (scripts/w4/rechte-saat.mjs l.19, NACH_W4) va à A.q-seed, même train.

## Écarté
KOPPLUNG_NIE_LISTE (ta suggestion) : pas de changement — aucune vue ne lit ces droits (MODUL_KARTE.liest), aucun menu ne peut les coupler ; l'écrire au code sans le serveur créerait un écart.

Aucun droit retiré, aucune fiche d'interrupteur neuve (les réductions sont déjà derrière geld_sicht.* AUS, fiche du lot J). Dis-moi la branche qui porte 01 : j'y rejoue mon banc.

