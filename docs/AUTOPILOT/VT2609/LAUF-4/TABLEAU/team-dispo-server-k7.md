# Lot y6dp — team-dispo-server-k7 (B.k7-s) — 7 manques serveur Team Dispo (KOMM-DESIGN-4)

Décision de A. Base : coord/hotfix-accueil a0914353a2 (fast-forward de 48c4cdc3a7). Plage 20261108260500-260999. Rien n'est appliqué.
Ordre : e, c, b, a, d, f, g. Constat lu (jamais fusionné) : KOMM.md sur claude/komm-design 54b82c6cde.

## Migrations
| Pt | Version | Objet | Banc | Contre-preuve |
|---|---|---|---|---|
| e | 260500 | dispo_gruppe_senden : + frage / aufgabe / erinnerung (champs vérifiés, aufgabe = sonder.aufgabe_geben) | team-dispo-server-k7/gruppe-arten-pglite 10/10, 4 mutants | 8 rouges sans 260500 |

## Décidé (pas demandé)
- e : sichtbarAb = instant affiché, la carte n'est pas cachée avant (pas de réécriture de dispo_gruppe_lesen, que 260400 réécrit ailleurs) ; pas de réponse de groupe ni d'« erledigt » de groupe (le manque dit « accepte »).
- e : le PDF (240500) suit DATEI_ARTEN ∩ arts du groupe → nachricht, frage, aufgabe, empfehlung. Mutant A4 de gruppe-anhang aligné sur la nouvelle garde (même mutation).

## État
- 08.11 : e vert (260500).
