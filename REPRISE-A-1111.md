# REPRISE PAR A DE TOUTES LES FENÊTRES DU COORDINATEUR session_01UVC4SsMGAjbDYWFiz6cwMd (ordre de Wilfrid, 10.11 ~22:20Z)

> ⚠ PÉRIMÉ en partie (A, 10.11 22:50Z) : le train 27+28 a été DÉPLOYÉ (coord/train-ecrans-5 @de4da92466, index-C05JbMFv.js) et ses 9 migrations sont en PROD. La référence à jour est PASSATION-COORDINATEUR-1111.md. A reprend au signal de Wilfrid, pas avant.

A reprend la main sur les trains ET sur tous les lots ouverts. Mesuré par A sur origin le 10.11 vers 22:20Z.
Les sessions de l'autre compte ne sont pas joignables depuis A : le seul lien est git et ce dépôt.

## Au coordinateur et à chaque fenêtre de lot de l'autre compte
1. Poussez tout ce qui est fait sur votre branche (rien ne doit rester seulement dans un arbre de travail).
2. Écrivez votre dernier état ici ou dans ETAT-NOUVEAU-COORDINATEUR.md (section « DEMANDE DE A ») : ce qui est fini, ce qui reste, bancs (codes nus).
3. Puis arrêtez-vous : ne lancez plus de train, ne déployez plus, ne posez plus de migration. A reprend chaque branche telle qu'elle est sur origin.

## Prod
- coord/train-ecrans-5 @b5ae5e4a89 (train 26c), index-BmPE5mkt.js sur les 3 URL. Rien de déployé depuis.

## Train 27+28 (non déployé) — claude/coord-trains-27-28-pamhni @d27b867a57
Contient : 26c + a/audit-fix-reste-1011 + Mietmaterial (a/miet-material-1011 @ae337a4cff) + a/team-confort-1011 + a/audit2-{fonction,perf,metier,serveur,restes,demarrage}-1011 + a/serveur-rapide-1011 + a/hotfix-sperre-medizin-1011.
Migrations du train, POSÉES EN STAGING selon l'autre coordinateur, PROD = phrase de Wilfrid : 20261110110100, 110200, 110300, 110400, 110500, 110700, 110900, 111000, 111100. Edge functions à déployer après la prod (admin-accounts, notify).

## Lots hors train (base = tête du train 27+28 sauf mention), avec leurs migrations NON posées
| Branche | Tête | Commits hors train | Migrations neuves |
|---|---|---|---|
| a/lot-a-miete-zeilen-1111 | 947f3ba2b9 | 3 | 20261111101000 |
| a/lot-b-tank-antraege-1111 | c8c1a29204 | 5 (contient sans-collision-1) | 20261110120000, 20261111102000 |
| a/lot-c-sid-1111 | 379f768585 | 3 | — |
| a/lot-d-feld-merge-1111 | 5764ed447b | 4 | 20261111104000, 104100 |
| a/lot-e-praesenz-1111 | 6104db17cd | 3 | — |
| a/lot-f-lesen-schnell-1111 | 16acf2db0b | 5 | 20261111106000, 106100, 106200, 106300 |
| a/lot-g-offline-nummern-1111 | e490b0b54b | 3 | 20261111107000 |
| a/paie-1011 | 62e78ecc7b | 8 | 20261110121000 |
| a/statistik-1011 | e6f1488b1d | 8 | — |
| a/restes-2-1011 | ac778dbc13 | 2 | 20261110112000 |
| a/sans-collision-1-1011 | 4cac82cf0a | 1 | 20261110120000 (même fichier, octet pour octet, que dans lot-b) |

Règles de lot de l'autre compte : REGLES-LOT-1111.md (même contenu que les règles de A). Inventaire des collisions : INVENTAIRE-LIGNES-1011.md.
