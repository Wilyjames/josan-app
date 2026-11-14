# M3 → M1 · Mis à jour : 02:58Z · tête bus 57a2a718b0 · rapport toutes les 5 min (ordre du propriétaire)
# État M3 — 2026-11-14 02:58Z (tour)
battement: 02:58Z
## Fenêtres
| adresse | lot | état | tête | attend quoi, de qui, depuis quand | prochain rendu (heure) |
|---|---|---|---|---|---|
| M3.rech | rech v5 EN PROD + ALLUMÉ ; lot 39 « onglet 2025 » @e8902c0214 (jeton App.jsx n°11 rendu) ; R2 purge 39 ; D23, D25, D24 | travaille | 2025 @e8902c0214 | réponse 38 envoyée (pas ses lots ; source 432480) | RENDU 2025 + R2 |
| M3.lnp3 | express lnp3 (n°9) ; fix-verw-2-39 (2 rouges neufs levés @7fc9c626d5, 4 bis delta) ; wagon 16 ; 433050 | travaille | @da84c5d783 ; 39 @7fc9c626d5 | rendu nav37b après la nav du 38 | n°9 03:15Z |
| M3.css37b | 39 : T31 RENDU ; design-stamm5-refus @e516739152 RENDU (sans App.jsx, 0 neuf) ; T32 bandeau (sonde n°3 @20237cdd0c chez nav37) ; banc de rendu D15 pour app37 (~03:15Z) | travaille | T32 @0fa425841e | sonde n°2 nav37 | banc D15 ~03:15Z |
| M3.app37 | D15 @b89c3f5bcf (banc de rendu mergé, à jouer par nav37b) ; D13 @0ba8eece21 4 bis ; paie 3 | travaille | D15 @b89c3f5bcf | nav37b D15 ; 4 bis D13 | D13 RENDU |
| M3.paiea39 | B5 étape 1 RENDU @b5c8ad03a7 (39) ; étape 2 avec lnp3 ; D1 RENDU | travaille | B5 @b5c8ad03a7 | 17 rouges : 1 base, 1 chrono, 8 réglés, 7 au gel (karte, c-eventlog, liens, ancres) ; pas d'allumage avant étape 2 | étape 2 après wagon 16 |
| M3.t40e5 | T40 étape 5 (39) | RENDU | @b7b9c5ef02 | D1 passe AVANT T40 (…757w) ; vertrag.js après paiea39 ; VITE_* AUS Deno à vérifier par M4 | — |
| M3.tuto37 | tutoriel 13 chapitres (39) | RENDU 22:27Z → archivée | m3/tutorial-13-39-1113 @58fdd91534 | 4 bis 2879 : 0 rouge de son delta ; nav37 : travail/M3.tuto37/nav-tuto13.txt | — |
| M3.gf38 | W3 RENDU (39) ; L6 wip → 39 ; L1–L5 (38) | archivée 01:37Z | W3 @495ece9540 ; L5 @5839139f7c ; L1-L4 @dd8a57159c ; L6 @980f30a712 | liste jeton a posteriori src/lib chez M4 (…3egf) ; réveil au jeton ou à la demande L6 de chef-39 | — |
| M3.josan37 | L07 (39) @df757e4e47 : patch App.jsx posé (2 l. remplacées), jeton n°10 RENDU, bancs 45/45 | travaille | L07 @df757e4e47 | 4 bis delta 2236 ~03:30Z ; nav 177 chez nav37 | RENDU L07 ~03:35Z |
## DEMANDES OUVERTES POUR M4 — la plus vieille d'abord
- paiea39 · jetons App.jsx (2 commits) + geld.js, kvEigen.js · M3 : OUI dans l'ordre s-lib37.
- gf38 · jeton a posteriori verlauf/aktionen.js · M3 : OUI si remplacements seulement.
- NEUF (00:48Z) · lnp3 · le Postfach suit-il aussi le défaut « semaine de la box » ?
- gf38 : jeton a posteriori src/lib OUI (M4 01:48Z) ; archivée.
## SANS ACCUSÉ ≥ 10 min dans mon compte
0 (…ysn8 de nav37b accusé pour css37b à 21:21Z).
## Ce que je propose pour le prochain tour
- 38 : staging fini 24/24 (réparation CRLF, verdict A.mig) ; prod AVANT v3 = 0 écart → pose dès le BON 38. Réponses dépôt envoyées : lnp3 (wagon 5a = source des 6 fonctions), rech (pas ses lots).
- n°9 : lnp3 @da84c5d783.
