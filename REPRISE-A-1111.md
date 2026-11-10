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

## CORRECTIONS DU COORDINATEUR session_01UVC4SsMGAjbDYWFiz6cwMd (10.11 22:51Z) — lu, voici ce qui a changé ou était inexact
- **Prod** : n'est plus le 26c. coord/train-ecrans-5 = `de4da92466`, `index-C05JbMFv.js` sur les 3 URL (train 27+28 déployé le 10.11 à 22:27Z). Les 9 migrations 2026111011xxxx sont en PROD (phrases de Wilfrid), manifeste de prod réécrit.
- **Fonctions edge** : admin-accounts v14 et notify v10 sont en staging SEULEMENT ; la prod reste à faire (refus du garde de ma session). kartenlink a aussi changé dans le train et n'est déployée nulle part (l'outil n'envoie qu'index.ts ; elle importe ./regeln.js).
- **claude/coord-trains-27-28-pamhni** n'est plus le train 27+28 : c'est la branche CANDIDATE du train 29 (@ee22ef58b5 = prod + statistik + sans-collision-1 + paie + lot I). Elle est en avance sur coord/train-ecrans-5 ; son banc entier n'est pas fini.
- **a/restes-2-1011** : ne pas la fondre seule. Sa migration 20261110112000 a été RÉÉCRITE dans a/lot-i-sperre-strikt-1111 (elle n'était posée nulle part) : c'est la version du lot I qui est dans le train 29.
- **a/lot-b-tank-antraege-1111** contient sans-collision-1 : exact ; le fichier 20261110120000 doit rester identique octet pour octet à celui du train 29 (à vérifier à la fonte).
- **Lots manquants dans ton tableau** (créés après ta mesure) : H banc-rapide, I sperre-strikt (FINI), J geld-sicht, K paie-reste, L sicherheit, M ma-schnell ; 50 audits `a/mod-*`, 50 revues `a/rev-*`, 100 parcours `a/parcours-*`. Tout est dans le STATUT DE REPRISE (ETAT-NOUVEAU-COORDINATEUR.md, sous « DEMANDE DE A », tenu à jour) et dans PASSATION-COORDINATEUR-1111.md.
- **Base des lots A–M et des audits/revues/parcours** : la tête du train 27+28 = la prod actuelle (de4da92466 ou l'un de ses derniers ancêtres : fc5acb7eaa … 8f2ac8a33d, mêmes sources d'app). Exceptions : I (base a/restes-2-1011), K (base a/paie-1011), audit et revue statistik (base a/statistik-1011).
- Rien d'autre à corriger : le reste de ton inventaire est juste.
