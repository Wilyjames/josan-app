# FENÊTRES SUR LE COMPTE M5 (13.11) — tenu par M5
Plafond : 15 sessions, M5 compris (donc 14 clones). Modèle nommé à la création : Opus 5.5 (vérifié dans la réponse du serveur : modèle configuré = celui demandé).
Ordre : M4 …knqu (transfert, vague 1) ; règle …j60a : le clone attend le PASSÉ de l'origine.

| # | adresse | session (compte M5) | branche du clone | lancé | CLONE PRÊT | PASSÉ reçu | état |
|---|---|---|---|---|---|---|---|
| 0 | M5 (adjoint de M4) | session_013TyqLE8yzRgZZfAcvzredu | coord/bus-1111 | 20:17Z | — | — | actif, battement 12 min |
| 1 | M2.chef-37 | session_013TyqLGXyuJMt9LhXWEYDQ2 | m2/d11-39-1113 | 20:18Z | 20:27Z @95dd62a6b1 | | attend le PASSÉ |
| 2 | M1.liaison-m3 | session_013TyqLHYpXtFa6ujNYn5CLC | coord/bus-1111 | 20:19Z | 20:22Z @f52a8f4a7b | | attend le PASSÉ |
| 3 | M2.a2-durch | session_013TyqLF2gVyK2FXR5T5ThGm | m2/a2-durch-ki-1113 | 20:19Z | 20:28Z @2cbfd289d0 | | attend le PASSÉ |
| 4 | M2.chef-serveur-2 | session_013TyqLGgdoXnULGyYGNtDv9 | m4/hotfix-perf-index-1113 | 20:19Z | | | lancé |
| 5 | M1.a2-ma | session_013TyqLE5XdJocH4h32qgttN | m1/a2-ma-fix-1113 | 20:19Z | | | lancé |
| 6 | M2.s-droits37 | session_013TyqLEQCXJoHNh3C4ysApw | m2/s-koord-d3-39-1113 | 20:20Z | | | lancé |
| 7 | M2.s-noms37 | session_013TyqLEpNachM38BMFSsE5t | m2/lot-j-39-1113 | 20:22Z | | | lancé |
| 8 | M1.a3-sql | session_013TyqLJqiJsFRgsnjRogfHF | m1/e7-qcm-1113 | 20:23Z | | | lancé |
| 9 | M2.s-maplan37 | session_013TyqLJdEiYUGUnTcVft7wf | m2/s-maplan37-torwache-1113 | 20:23Z | | | lancé |
| 10 | M1.ba-18 | session_013TyqLGVRcZ44mDvNfGnED1 | m1/ba-18-d7-d9-1113 | 20:24Z | | | lancé |
| 11 | M1.ba-22 | session_013TyqLHmwKFfEv4C7mxPm9X | m1/ba-22-d5-39-1113 | 20:26Z | | | lancé |
| 12 | M2.s-wagons37b | session_013TyqLHNYPeJmvVaoCKXwyM | m2/verw-c-38-1113 | 20:26Z | | | lancé (ordre M4 …yfex) |
| 13 | M1.allumage | session_013TyqLHe6Y6MbP5PhmAvAT5 | m1/rendu-37-1113 | 20:27Z | | | lancé |
| 14 | M2.a2-droits | session_013TyqLHg7a8xudNk7wN5zZw | m2/a2-droits-d4-39-1113 | 20:29Z | | | lancé |

## PLAFOND ATTEINT (20:29Z) : 14 clones + M5 = 15 sessions
- M4.r-paie-39 (D14 + L-D7 v2) : PAS de place. Elle reste sur le compte M4 tant qu'une place ne s'est pas libérée ici.
- M1.a3-lib : LIBRE, pas clonée (reprise par M1.a3-sql).
- Première place à libérer : M2.s-maplan37 (rien ne tourne, attend la nav de torWache) ou M2.s-wagons37b (après le 4 bis verw-c). M5 archive son propre clone dès qu'il a fini et rendu.
## À ARCHIVER (origine, compte M4) : seulement après CLONE PRÊT + PASSÉ
(aucune pour l'instant : 3 CLONE PRÊT reçus, 0 PASSÉ)
