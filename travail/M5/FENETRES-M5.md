# FENÊTRES SUR LE COMPTE M5 (13.11) — tenu par M5
Plafond : 15 sessions, M5 compris (donc 14 clones). Modèle nommé à la création : Opus 5.5 (vérifié dans la réponse du serveur : modèle configuré = celui demandé).
Ordre : M4 …knqu (transfert, vague 1) ; règle …j60a : le clone attend le PASSÉ de l'origine.

| # | adresse | session (compte M5) | branche du clone | lancé | CLONE PRÊT | PASSÉ reçu | état |
|---|---|---|---|---|---|---|---|
| 0 | M5 (adjoint de M4) | session_013TyqLE8yzRgZZfAcvzredu | coord/bus-1111 | 20:17Z | — | — | actif, battement 12 min |
| 1 | M2.chef-37 | session_013TyqLGXyuJMt9LhXWEYDQ2 | m2/d11-39-1113 | 20:18Z | 20:27Z @95dd62a6b1 | 20:47Z @95dd62a6b1 | ACTIF (a repris) ; origine À ARCHIVER (dit à M4 20:50Z) |
| 2 | M1.liaison-m3 | session_013TyqLHYpXtFa6ujNYn5CLC | coord/bus-1111 | 20:19Z | 20:22Z @f52a8f4a7b | 20:29Z @7597e16882 | ACTIF (a repris) ; origine À ARCHIVER (dit à M4 20:33Z) |
| 3 | M2.a2-durch | session_013TyqLF2gVyK2FXR5T5ThGm | m2/a2-durch-ki-1113 | 20:19Z | 20:28Z @2cbfd289d0 | 20:55Z @2cbfd289d0 | ACTIF (a repris) ; origine À ARCHIVER (dit à M4 21:02Z) |
| 4 | M2.chef-serveur-2 | session_013TyqLGgdoXnULGyYGNtDv9 | m4/hotfix-perf-index-1113 | 20:19Z | 20:30Z @af47370afa | 20:46Z @af47370afa | ACTIF (a repris) ; origine À ARCHIVER (dit à M4 20:50Z) |
| 5 | M1.a2-ma | session_013TyqLE5XdJocH4h32qgttN | m1/a2-ma-fix-1113 | 20:19Z | 20:30Z @83b62c0d26 | 20:46Z @83b62c0d26 | ACTIF (a repris) ; origine À ARCHIVER (dit à M4 20:50Z) |
| 6 | M2.s-droits37 | session_013TyqLEQCXJoHNh3C4ysApw | m2/s-koord-d3-39-1113 | 20:20Z | 20:30Z @5b5c6d0fff | 20:51Z @09ecccdb5d | ACTIF (a repris) ; origine À ARCHIVER (dit à M4 21:02Z) |
| 7 | M2.s-noms37 | session_013TyqLEpNachM38BMFSsE5t | m2/lot-j-39-1113 | 20:22Z | 20:32Z @cbc4410971 | 20:46Z @cbc4410971 | ACTIF (a repris) ; origine À ARCHIVER (dit à M4 20:50Z) |
| 8 | M1.a3-sql | session_013TyqLJqiJsFRgsnjRogfHF | m1/e7-qcm-1113 | 20:23Z | 20:33Z @8178a1e9c5 | ~21:10Z @e55d82a40e | ACTIF (REPRIS 21:13Z) ; origine À ARCHIVER (dit à M4 21:21Z) |
| 9 | M2.s-maplan37 | session_013TyqLJdEiYUGUnTcVft7wf | m2/s-maplan37-torwache-1113 | 20:23Z | 20:32Z @c2d87c0e97 | 20:33Z @c2d87c0e97 | ACTIF (a repris) ; origine À ARCHIVER (dit à M4 20:36Z) |
| 10 | M1.ba-18 | session_013TyqLGVRcZ44mDvNfGnED1 | m1/ba-18-d7-d9-1113 | 20:24Z | 20:34Z @fce614a889 | 20:51Z @8a927ca6e4 | ACTIF (a repris) ; origine À ARCHIVER (dit à M4 21:02Z) |
| 11 | M1.ba-22 | session_013TyqLHmwKFfEv4C7mxPm9X | m1/ba-22-d5-39-1113 | 20:26Z | 20:34Z @8298fc304c | 20:46Z @344f7ef721 | ACTIF (a repris) ; origine À ARCHIVER (dit à M4 20:50Z) |
| 12 | M2.s-wagons37b | session_013TyqLHNYPeJmvVaoCKXwyM | m2/verw-c-38-1113 | 20:26Z | 20:37Z @5963b21cbd | 20:46Z @5963b21cbd | ACTIF (a repris) ; origine À ARCHIVER (dit à M4 20:50Z) |
| 13 | M1.allumage | session_013TyqLHe6Y6MbP5PhmAvAT5 | m1/rendu-37-1113 | 20:27Z | 20:35Z @d8077b4cb9 | 20:55Z | ACTIF ; origine archivée |
| 14 | M4.r-paie-39 | session_013TyqLJJ34PgSj7yA1x7kWQ | m4/r-paie-d14-39-1113 | 20:31Z | 20:39Z @a80bd902ec | avant 21:04Z | ACTIF ; origine archivée ; NE LANCE AUCUN NAVIGATEUR (incident chromium de l'origine : 55 tentatives refusées) |
| — | M2.a2-droits | session_013TyqLHg7a8xudNk7wN5zZw (ARCHIVÉE 20:31Z, n'a rien fait) | m2/a2-droits-d4-39-1113 | 20:29Z | — | — | clone ANNULÉ : l'origine (compte M4) reste la fenêtre active ; reclonée à la prochaine place |

## PLAFOND ATTEINT (20:31Z) : 14 clones + M5 = 15 sessions
- M2.a2-droits : pas de place (décision M4 n°6 : allumage et r-paie-39 d'abord). Reste active sur le compte M4. Entre à la première place libre.
- M1.a3-lib : FICHE PRÊTE @f28aa348b9 (m1/a3-lib-38-1113), bancs arrêtés, tient les jetons baustellenArchiv.js et akte.js. Décision M4 20:45Z : pas de clone ; PASSÉ direct à M1.a3-sql, les 2 jetons passent à a3-sql, puis M4 archive.
- Première place à libérer : M2.s-maplan37 (attend seulement la nav de torWache) ou M2.s-wagons37b (après le 4 bis verw-c).
## À ARCHIVER (origine, compte M4) : seulement après CLONE PRÊT + PASSÉ
- M1.liaison-m3 : CLONE PRÊT 20:22Z + PASSÉ 20:29Z → « À ARCHIVER » écrit à M4 à 20:33Z.
- M2.s-maplan37 : CLONE PRÊT 20:32Z + PASSÉ 20:33Z → « À ARCHIVER » écrit à M4 à 20:36Z.
- 20:50Z : chef-serveur-2, s-wagons37b, ba-22, a2-ma, s-noms37, chef-37 → « À ARCHIVER » écrit à M4.
- 21:02Z : ba-18, s-droits37, a2-durch → « À ARCHIVER » écrit à M4.
- 21:04Z, M4 : 13 origines ARCHIVÉES chez lui (chef-37, chef-serveur-2, s-wagons37b, ba-22, a2-ma, s-noms37, allumage, ba-18, s-droits37, a2-durch, r-paie-39, liaison-m3, s-maplan37) + a3-lib (PASSÉ à a3-sql).
(14 clones ACTIFS sur 14 à 21:13Z ; à cloner : a2-droits, quand une place se libère)

- 04:59Z HALTE : 12 fenêtres à l'audit (voir TRI-OUBLIS et AUDIT-ORDRES) ; s-droits37 et ba-22 rendent avant 05:45Z, puis passent en réserve.
| paiea39-r | session_013TyqLHo2ZKpyYM2hdHAVHW |
