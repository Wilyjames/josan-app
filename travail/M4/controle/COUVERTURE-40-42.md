# COUVERTURE DU REGISTRE 40-42 — passe 1 (16:20Z)

Source : travail/M4/plan/registre/TRAIN-40/41/42.txt (56 + 198 + 112 = 366 lignes). Script : croisement par ID (« P# ID » ou ID) avec (a) les messages de commit des candidats 40 @52a0ddf0a8, 41 @ef7531a740, 42 @62841b3bc4 depuis e0744362ca, (b) les commits des branches origin actives depuis 06:00Z, (c) les fichiers du bus touchés depuis 06:00Z (hors plan/, controle/, ETAT, SUIVI, fichiers > 30 Ko).
LIMITE DE LA PASSE 1 : une ligne posée par cherry-pick sans son ID dans le message n'est pas vue « dans le candidat » ; l'état « SANS ÉTAT » est donc un état NON PROUVÉ, à vérifier à la main (patch-id) aux passes suivantes. Aucune ligne n'est dite FINIE de mémoire.

## Chiffres
- Orphelines strictes (aucun porteur au registre, aucune branche, aucune trace bus depuis 06:00Z) : **3** — T42 l.16 P2 A9, T42 l.21 P2 A18, T42 l.75 P3 P107
- Sans aucune trace depuis 06:00Z (porteur nommé mais ni branche ni bus) : **93**
- État non prouvé ET aucune activité depuis 60 min : **148** (40 : 27, 41 : 68, 42 : 53)
- Les 8 de M3 (P89–P92, P98, P93, P94, P76) : portés par M3 (m3/t42b-plan-b-1114, m3/t42b-ln-a-1114).

## Tableau

| Train | l. | Ligne | Porteur | État | Dernière activité | Alerte |
|---|---|---|---|---|---|---|
| 40 | 1 | P1 P04 | m4/t40-ld-P04-1114 | EN COURS m4/t40-ld-P04-1114@692b665d01 | 12:12Z | SANS ACTIVITÉ 60 min |
| 40 | 2 | P1 P05 | m4/t40-ld-P05-1114 | EN COURS m4/t40-ld-P05-1114@0519ec8548 | 12:13Z | SANS ACTIVITÉ 60 min |
| 40 | 3 | P1 P06 | m4/t40-ld-P06-1114 | EN COURS m4/t40-ld-P06-1114@683d82f4e5 | 12:15Z | SANS ACTIVITÉ 60 min |
| 40 | 4 | P1 P07 | m4/t40-ld-P07-1114 | EN COURS m4/t40-ld-P07-1114@66086bbe8a | 12:23Z | SANS ACTIVITÉ 60 min |
| 40 | 5 | P1 P08 | m3/t40-lm-1114 | EN COURS m3/t40-lm-1114@ba26bed5a1 | 12:37Z | SANS ACTIVITÉ 60 min |
| 40 | 6 | P1 P09 | m3/t40-lm-1114 | EN COURS m3/t40-lm-1114@49af104ef5 | 12:37Z | SANS ACTIVITÉ 60 min |
| 40 | 7 | P1 P10 | m3/t40-lm-1114 | EN COURS m3/t40-lm-1114@247d2e4f32 | 12:37Z | SANS ACTIVITÉ 60 min |
| 40 | 8 | P1 P11 | m4/train40-cand-1114 | EN COURS m4/train40-cand-1114@4d6fb12fe5 | 12:17Z | SANS ACTIVITÉ 60 min |
| 40 | 9 | P1 P12 | — | — | 13:47Z | SANS PORTEUR / SANS ÉTAT / SANS ACTIVITÉ 60 min |
| 40 | 10 | P1 P13 | — | — | 12:37Z | SANS PORTEUR / SANS ÉTAT / SANS ACTIVITÉ 60 min |
| 40 | 11 | P1 P14 | m3/t40-lm-1114 | EN COURS m3/t40-lm-1114@f778f22528 | 12:37Z | SANS ACTIVITÉ 60 min |
| 40 | 12 | P1 P15 | m3/t40-lz-1114 | EN COURS m3/t40-lz-1114@d7fc200ed8 | 13:47Z | SANS ACTIVITÉ 60 min |
| 40 | 13 | P1 P16 | — | — | 13:47Z | SANS PORTEUR / SANS ÉTAT / SANS ACTIVITÉ 60 min |
| 40 | 14 | P2 B8 | (doublon possi | — | — | SANS ÉTAT / SANS ACTIVITÉ 60 min |
| 40 | 15 | P2 C1 | AUTH | — | — | SANS ÉTAT / SANS ACTIVITÉ 60 min |
| 40 | 16 | P2 C3 | AUTH | — | — | SANS ÉTAT / SANS ACTIVITÉ 60 min |
| 40 | 17 | P2 C7 | AUTH | — | — | SANS ÉTAT / SANS ACTIVITÉ 60 min |
| 40 | 18 | P2 E1 | SQL | — | — | SANS ÉTAT / SANS ACTIVITÉ 60 min |
| 40 | 19 | P2 F2 | SQL | — | — | SANS ÉTAT / SANS ACTIVITÉ 60 min |
| 40 | 20 | P2 F6 | VERLAUF | — | 17:05Z | SANS ÉTAT |
| 40 | 21 | P2 F10 | VERLAUF | — | — | SANS ÉTAT / SANS ACTIVITÉ 60 min |
| 40 | 22 | P2 G1 | HORS-LIGNE | — | — | SANS ÉTAT / SANS ACTIVITÉ 60 min |
| 40 | 23 | P2 G2 | HORS-LIGNE | — | — | SANS ÉTAT / SANS ACTIVITÉ 60 min |
| 40 | 24 | P2 G3 | HORS-LIGNE | — | — | SANS ÉTAT / SANS ACTIVITÉ 60 min |
| 40 | 25 | P2 G4 | HORS-LIGNE | — | — | SANS ÉTAT / SANS ACTIVITÉ 60 min |
| 40 | 26 | P2 H2 | VERLAUF | — | 10:40Z | SANS ÉTAT / SANS ACTIVITÉ 60 min |
| 40 | 27 | P2 H3 | SOCLE-RESEAU | — | — | SANS ÉTAT / SANS ACTIVITÉ 60 min |
| 40 | 28 | P2 H10 | PERF | — | — | SANS ÉTAT / SANS ACTIVITÉ 60 min |
| 40 | 29 | P2 E52 | PERF | — | — | SANS ÉTAT / SANS ACTIVITÉ 60 min |
| 40 | 30 | P2 J2 | A11Y | — | — | SANS ÉTAT / SANS ACTIVITÉ 60 min |
| 40 | 31 | P2 J3 | A11Y (doublon | — | — | SANS ÉTAT / SANS ACTIVITÉ 60 min |
| 40 | 32 | P2 J5 | TUTO | — | — | SANS ÉTAT / SANS ACTIVITÉ 60 min |
| 40 | 33 | P2 L6 | RAPPELS | — | — | SANS ÉTAT / SANS ACTIVITÉ 60 min |
| 40 | 34 | P3 P18 | m5/t40-e1-1114 | DANS LE CANDIDAT 40 (ceb8b7fa64) | 14:26Z | — |
| 40 | 35 | P3 P19 | m3/t40-p19-cma-1114 | EN COURS m3/t40-p19-cma-1114@52e0589ba4 | 13:09Z | SANS ACTIVITÉ 60 min |
| 40 | 36 | P3 P20 | m3/t40-lz-1114 | EN COURS m3/t40-lz-1114@f9f36f0374 | 12:55Z | SANS ACTIVITÉ 60 min |
| 40 | 37 | P3 P21 | m3/t42-f3-plan-a-1114 | DANS LE CANDIDAT 40 (ee9d2e026d) | 17:05Z | — |
| 40 | 38 | P3 P22 | m4/t40-a11y-ziele44-111 | DANS LE CANDIDAT 40 (434fb353dd) | 13:47Z | — |
| 40 | 39 | P3 P23 | m3/t40-p18-cma-1114 | EN COURS m3/t40-p18-cma-1114@dd0892dac1 | 12:03Z | SANS ACTIVITÉ 60 min |
| 40 | 40 | P3 P24 | — | — | 12:41Z | SANS PORTEUR / SANS ÉTAT / SANS ACTIVITÉ 60 min |
| 40 | 41 | P3 P25 | m3/t40-p25-cma-1114 | EN COURS m3/t40-p25-cma-1114@acd3fd9fea | 13:09Z | SANS ACTIVITÉ 60 min |
| 40 | 42 | P3 P26 | m4/t40-a11y-1114 | EN COURS m4/t40-a11y-1114@21876073a5 | 12:35Z | SANS ACTIVITÉ 60 min |
| 40 | 43 | P3 P27 | — | — | 10:41Z | SANS PORTEUR / SANS ÉTAT / SANS ACTIVITÉ 60 min |
| 40 | 44 | P3 P28 | m3/t42-f3-plan-a-1114 | DANS LE CANDIDAT 40 (ee9d2e026d) | 13:47Z | — |
| 40 | 45 | P3 P29 | m3/t40-ma-a-1114 | EN COURS m3/t40-ma-a-1114@31e8c4f9f2 | 13:13Z | SANS ACTIVITÉ 60 min |
| 40 | 46 | P3 P30 | — | — | 11:02Z | SANS PORTEUR / SANS ÉTAT / SANS ACTIVITÉ 60 min |
| 40 | 47 | P3 P31 | — | — | 11:02Z | SANS PORTEUR / SANS ÉTAT / SANS ACTIVITÉ 60 min |
| 40 | 48 | P3 P32 | — | — | 12:07Z | SANS PORTEUR / SANS ÉTAT / SANS ACTIVITÉ 60 min |
| 40 | 49 | P3 P33 | m3/t40b-ma-b-1114 | DANS LE CANDIDAT 40 (d032799888) | 15:24Z | — |
| 40 | 50 | P3 P34 | m4/t40-rappels-1114 | EN COURS m4/t40-rappels-1114@bc54f5b02c | 12:00Z | SANS ACTIVITÉ 60 min |
| 40 | 51 | P3 P35 | m4/t40-a11y-1114 | EN COURS m4/t40-a11y-1114@21876073a5 | 12:01Z | SANS ACTIVITÉ 60 min |
| 40 | 52 | P3 P36 | m3/t42-f3-plan-a-1114 | DANS LE CANDIDAT 40 (6e5d0f32a5) | 13:47Z | — |
| 40 | 53 | P4 PN-14 | jeton | DANS LE CANDIDAT 40 (434fb353dd) | 16:54Z | — |
| 40 | 54 | P4 KS-09 | jeton | DANS LE CANDIDAT 40 (d032799888) | 16:54Z | — |
| 40 | 55 | P4 FZ-06 | jeton | DANS LE CANDIDAT 40 (a4a90bc902) | 17:08Z | — |
| 40 | 56 | P4 UK-01 | jeton | DANS LE CANDIDAT 40 (75de1338db) | 17:09Z | — |
| 41 | 1 | P1 P17 | LZ | EN COURS m5/t41-lz-1114-r@dd094ca351 | 14:01Z | SANS ACTIVITÉ 60 min |
| 41 | 2 | P1 P18 | LZ | DANS LE CANDIDAT 41 (ceb8b7fa64) | 14:26Z | — |
| 41 | 3 | P1 P19 | LZ | EN COURS m3/t41-lz-1114@33fc32fb3e | 17:06Z | — |
| 41 | 4 | P1 P20 | LZ | EN COURS m5/t42-lz-1114-r@d75162b3d7 | 17:08Z | — |
| 41 | 5 | P1 P21 | LM | DANS LE CANDIDAT 41 (ee9d2e026d) | 17:05Z | — |
| 41 | 6 | P1 P22 | LM | DANS LE CANDIDAT 41 (434fb353dd) | 13:47Z | — |
| 41 | 7 | P1 P23 | LM | EN COURS m3/t41-LE-a-1114@0c68ba0d96 | 12:37Z | SANS ACTIVITÉ 60 min |
| 41 | 8 | P1 P24 | LE | — | 12:41Z | SANS ÉTAT / SANS ACTIVITÉ 60 min |
| 41 | 9 | P1 P25 | LM | EN COURS m4/t41-a11y-p87-schalter-1114@5b72662b70 | 16:16Z | SANS ACTIVITÉ 60 min |
| 41 | 10 | P1 P26 | LM | EN COURS m3/t41-LE-a-1114@8247149324 | 12:37Z | SANS ACTIVITÉ 60 min |
| 41 | 11 | P1 P27 | LE | EN COURS m3/t41-LE-a-1114@8531252824 | 12:41Z | SANS ACTIVITÉ 60 min |
| 41 | 12 | P1 P28 | LE | DANS LE CANDIDAT 41 (ee9d2e026d) | 13:47Z | — |
| 41 | 13 | P1 P29 | LE | EN COURS m3/t40-ma-a-1114@31e8c4f9f2 | 13:13Z | SANS ACTIVITÉ 60 min |
| 41 | 14 | P1 P30 | LE | — | 11:02Z | SANS ÉTAT / SANS ACTIVITÉ 60 min |
| 41 | 15 | P1 P31 | LE | — | 11:02Z | SANS ÉTAT / SANS ACTIVITÉ 60 min |
| 41 | 16 | P1 P32 | LE | — | 12:23Z | SANS ÉTAT / SANS ACTIVITÉ 60 min |
| 41 | 17 | P1 P33 | LE | DANS LE CANDIDAT 41 (d032799888) | 15:24Z | — |
| 41 | 18 | P1 P34 | LE | EN COURS m4/t40-rappels-1114@bc54f5b02c | 13:02Z | SANS ACTIVITÉ 60 min |
| 41 | 19 | P1 P35 | LE | EN COURS m4/t40-a11y-1114@21876073a5 | 12:01Z | SANS ACTIVITÉ 60 min |
| 41 | 20 | P1 P36 | LE | DANS LE CANDIDAT 41 (a94f80a3c8) | 16:53Z | — |
| 41 | 21 | P1 P37 | LU | EN COURS m5/t41-rech-schirm-1114@77956ae7c8 | 17:09Z | — |
| 41 | 22 | P1 P38 | LU | EN COURS m3/t41-lu-1114@abae76226a | 13:16Z | SANS ACTIVITÉ 60 min |
| 41 | 23 | P1 P39 | LU | DANS LE CANDIDAT 41 (487e4dc281) | 16:43Z | — |
| 41 | 24 | P1 P40 | LU | EN COURS m5/t41-lz-1114-r@dd094ca351 | 17:08Z | — |
| 41 | 25 | P1 P41 | LU | EN COURS m3/t41-ma-a-1114@8c5c121b50 | 17:05Z | — |
| 41 | 26 | P1 P42 | LU | EN COURS m3/t41-ma-a-1114@91c0980065 | 17:05Z | — |
| 41 | 27 | P1 P43 | LU | EN COURS m3/t41-lu-1114@d48538813a | 17:05Z | — |
| 41 | 28 | P1 P44 | LU | — | 17:06Z | SANS ÉTAT |
| 41 | 29 | P1 P45 | LU | DANS LE CANDIDAT 41 (16ced4dc58) | 14:31Z | — |
| 41 | 30 | P1 P46 | LU | EN COURS m3/t41-lz-1114@33fc32fb3e | 13:47Z | SANS ACTIVITÉ 60 min |
| 41 | 31 | P2 A5 | SQL | — | — | SANS ÉTAT / SANS ACTIVITÉ 60 min |
| 41 | 32 | P2 A6 | DROITS-LIB | — | — | SANS ÉTAT / SANS ACTIVITÉ 60 min |
| 41 | 33 | P2 A7 | SQL | — | — | SANS ÉTAT / SANS ACTIVITÉ 60 min |
| 41 | 34 | P2 A8 | SQL + DROITS-L | — | — | SANS ÉTAT / SANS ACTIVITÉ 60 min |
| 41 | 35 | P2 A14 | SQL | — | — | SANS ÉTAT / SANS ACTIVITÉ 60 min |
| 41 | 36 | P2 A15 | DROITS-LIB | — | — | SANS ÉTAT / SANS ACTIVITÉ 60 min |
| 41 | 37 | P2 B1 | SQL | — | — | SANS ÉTAT / SANS ACTIVITÉ 60 min |
| 41 | 38 | P2 B3 | DATENCENTER | — | — | SANS ÉTAT / SANS ACTIVITÉ 60 min |
| 41 | 39 | P2 B11 | DATENCENTER | — | — | SANS ÉTAT / SANS ACTIVITÉ 60 min |
| 41 | 40 | P2 B12 | DIAG | — | — | SANS ÉTAT / SANS ACTIVITÉ 60 min |
| 41 | 41 | P2 B15 | SQL | — | — | SANS ÉTAT / SANS ACTIVITÉ 60 min |
| 41 | 42 | P2 B16 | SQL | — | — | SANS ÉTAT / SANS ACTIVITÉ 60 min |
| 41 | 43 | P2 C2 | SQL | — | — | SANS ÉTAT / SANS ACTIVITÉ 60 min |
| 41 | 44 | P2 C5 | SOCLE-RESEAU | — | — | SANS ÉTAT / SANS ACTIVITÉ 60 min |
| 41 | 45 | P2 C6 | jeton | — | — | SANS ÉTAT / SANS ACTIVITÉ 60 min |
| 41 | 46 | P2 C8 | jeton | — | — | SANS ÉTAT / SANS ACTIVITÉ 60 min |
| 41 | 47 | P2 C9 | jeton | — | — | SANS ÉTAT / SANS ACTIVITÉ 60 min |
| 41 | 48 | P2 D5 | SQL | — | — | SANS ÉTAT / SANS ACTIVITÉ 60 min |
| 41 | 49 | P2 D6 | SQL | — | — | SANS ÉTAT / SANS ACTIVITÉ 60 min |
| 41 | 50 | P2 D7 | SQL | — | — | SANS ÉTAT / SANS ACTIVITÉ 60 min |
| 41 | 51 | P2 D8 | SQL | — | — | SANS ÉTAT / SANS ACTIVITÉ 60 min |
| 41 | 52 | P2 E5 | LIGNES + jeton | — | 12:41Z | SANS ÉTAT / SANS ACTIVITÉ 60 min |
| 41 | 53 | P2 F3 | VERLAUF | — | — | SANS ÉTAT / SANS ACTIVITÉ 60 min |
| 41 | 54 | P2 F5 | jeton | — | — | SANS ÉTAT / SANS ACTIVITÉ 60 min |
| 41 | 55 | P2 F9 | jeton | — | — | SANS ÉTAT / SANS ACTIVITÉ 60 min |
| 41 | 56 | P2 G5 | SOCLE-RESEAU + | — | — | SANS ÉTAT / SANS ACTIVITÉ 60 min |
| 41 | 57 | P2 G7 | SOCLE-RESEAU | — | — | SANS ÉTAT / SANS ACTIVITÉ 60 min |
| 41 | 58 | P2 H1 | VERLAUF | — | 17:05Z | SANS ÉTAT |
| 41 | 59 | P2 H4 | PERF | — | — | SANS ÉTAT / SANS ACTIVITÉ 60 min |
| 41 | 60 | P2 H5 | jeton | — | — | SANS ÉTAT / SANS ACTIVITÉ 60 min |
| 41 | 61 | P2 H6 | PERF | — | 13:30Z | SANS ÉTAT / SANS ACTIVITÉ 60 min |
| 41 | 62 | P2 H8 | DIAG | — | — | SANS ÉTAT / SANS ACTIVITÉ 60 min |
| 41 | 63 | P2 I3 | SOCLE-RESEAU | — | — | SANS ÉTAT / SANS ACTIVITÉ 60 min |
| 41 | 64 | P2 J1 | jeton | — | — | SANS ÉTAT / SANS ACTIVITÉ 60 min |
| 41 | 65 | P2 K1 | DIAG | — | — | SANS ÉTAT / SANS ACTIVITÉ 60 min |
| 41 | 66 | P2 L4 | RAPPELS | — | — | SANS ÉTAT / SANS ACTIVITÉ 60 min |
| 41 | 67 | P3 P37 | C-PLAN (+ jeto | — | 17:09Z | SANS ÉTAT |
| 41 | 68 | P3 P38 | C-PLAN | — | — | SANS ÉTAT / SANS ACTIVITÉ 60 min |
| 41 | 69 | P3 P39 | C-PLAN (+ jeto | — | 13:47Z | SANS ÉTAT / SANS ACTIVITÉ 60 min |
| 41 | 70 | P3 P40 | C-PLAN | EN COURS m3/t41-ln-a-1114@bff80fea3a | 17:08Z | — |
| 41 | 71 | P3 P41 | C-PLAN | — | 17:05Z | SANS ÉTAT |
| 41 | 72 | P3 P42 | C-PLAN | EN COURS m3/t41-plan-a-1114@fd8530cb8c | 17:05Z | — |
| 41 | 73 | P3 P43 | C-PLAN | — | 17:05Z | SANS ÉTAT |
| 41 | 74 | P3 P44 | C-PLAN (+ jeto | — | 13:47Z | SANS ÉTAT / SANS ACTIVITÉ 60 min |
| 41 | 75 | P3 P45 | jeton seul | DANS LE CANDIDAT 41 (16ced4dc58) | 14:31Z | — |
| 41 | 76 | P3 P46 | C-PLAN (+ jeto | EN COURS m3/t41-lz-1114@33fc32fb3e | 13:47Z | SANS ACTIVITÉ 60 min |
| 41 | 77 | P3 P47 | C-PLAN (+ jeto | EN COURS m3/t41-plan-b-1114@13606b12da | 13:47Z | SANS ACTIVITÉ 60 min |
| 41 | 78 | P3 P48 | C-PLAN | EN COURS m3/t41-ma-a-1114@ed78714ca5 | 13:47Z | SANS ACTIVITÉ 60 min |
| 41 | 79 | P3 P49 | C-KOMM | EN COURS m4/t41-rappels-1114@3ef80649f1 | 12:09Z | SANS ACTIVITÉ 60 min |
| 41 | 80 | P3 P50 | C-PLAN | EN COURS m3/t41-plan-a-1114@1c3ad23d94 | 17:05Z | — |
| 41 | 81 | P3 P51 | C-PLAN | EN COURS m3/t41-plan-a-1114@b27b6a3744 | 17:05Z | — |
| 41 | 82 | P3 P52 | C-PLAN puis C- | EN COURS m3/t41-plan-b-1114@18b8996387 | 17:03Z | — |
| 41 | 83 | P3 P53 | jeton seul (+ | — | 11:03Z | SANS ÉTAT / SANS ACTIVITÉ 60 min |
| 41 | 84 | P3 P54 | jeton seul | DANS LE CANDIDAT 41 (d9c0e7cda9) | 12:42Z | — |
| 41 | 85 | P3 P55 | C-MA (+ jeton) | DANS LE CANDIDAT 41 (d9c0e7cda9) | 15:24Z | — |
| 41 | 86 | P3 P56 | C-MA (+ jeton) | DANS LE CANDIDAT 41 (d9c0e7cda9) | 13:47Z | — |
| 41 | 87 | P3 P57 | C-MA (+ jeton) | DANS LE CANDIDAT 41 (d9c0e7cda9) | 16:17Z | — |
| 41 | 88 | P3 P58 | C-MA | EN COURS m3/t41-ma-a-1114@6f89525a68 | 13:30Z | SANS ACTIVITÉ 60 min |
| 41 | 89 | P3 P59 | C-MA (+ jeton) | DANS LE CANDIDAT 41 (ad71e0d932) | 14:08Z | — |
| 41 | 90 | P3 P60 | C-MA (+ jeton) | DANS LE CANDIDAT 41 (59ee3030b6) | 13:47Z | — |
| 41 | 91 | P3 P61 | C-MA (+ jeton) | EN COURS m3/t41-ma-a-1114@18de31b430 | 13:13Z | SANS ACTIVITÉ 60 min |
| 41 | 92 | P3 P62 | C-MA | EN COURS m3/t41-ma-b-1114@083907393c | 13:09Z | SANS ACTIVITÉ 60 min |
| 41 | 93 | P3 P63 | C-MA | EN COURS m3/t41-ma-b-1114@bfd5ef24db | 13:09Z | SANS ACTIVITÉ 60 min |
| 41 | 94 | P3 P64 | C-MA (+ jeton) | DANS LE CANDIDAT 41 (f62eaafd35) | 14:14Z | — |
| 41 | 95 | P3 P65 | C-QM | — | 12:41Z | SANS ÉTAT / SANS ACTIVITÉ 60 min |
| 41 | 96 | P3 P66 | C-MA | EN COURS m3/t41-ma-b-1114@792084bef9 | 13:16Z | SANS ACTIVITÉ 60 min |
| 41 | 97 | P3 P67 | jeton seul | EN COURS m3/t41-ma-a-1114@59740e37d5 | 16:54Z | — |
| 41 | 98 | P3 P68 | jeton seul | DANS LE CANDIDAT 41 (d9c0e7cda9) | 16:38Z | — |
| 41 | 99 | P3 P69 | C-KOMM | DANS LE CANDIDAT 41 (5e43c8a77b) | 13:47Z | — |
| 41 | 100 | P3 P70 | C-KOMM | EN COURS m4/t41-rappels-1114@98af411c07 | 12:38Z | SANS ACTIVITÉ 60 min |
| 41 | 101 | P3 P71 | C-KOMM | — | 11:02Z | SANS ÉTAT / SANS ACTIVITÉ 60 min |
| 41 | 102 | P3 P72 | C-KOMM | EN COURS m4/t41-rappels-1114@71eba1f579 | 12:17Z | SANS ACTIVITÉ 60 min |
| 41 | 103 | P3 P73 | jeton seul | — | 11:02Z | SANS ÉTAT / SANS ACTIVITÉ 60 min |
| 41 | 104 | P3 P74 | C-LN | EN COURS m3/t41-ln-a-1114@089c6e26ca | 17:03Z | — |
| 41 | 105 | P3 P75 | C-LN (+ jeton) | EN COURS m3/t41-p75-cma-1114@ab135aa19d | 17:03Z | — |
| 41 | 106 | P3 P76 | C-LN | — | 17:03Z | SANS ÉTAT |
| 41 | 107 | P3 P77 | C-LN | EN COURS m3/t41-ln-a-1114@d36263e1c6 | 17:03Z | — |
| 41 | 108 | P3 P78 | C-LN (+ jeton) | — | 17:03Z | SANS ÉTAT |
| 41 | 109 | P3 P79 | C-LN | — | 17:03Z | SANS ÉTAT |
| 41 | 110 | P3 P80 | C-LN | — | 11:02Z | SANS ÉTAT / SANS ACTIVITÉ 60 min |
| 41 | 111 | P3 P81 | C-LN | — | — | SANS ÉTAT / SANS ACTIVITÉ 60 min |
| 41 | 112 | P3 P82 | C-LN | — | 15:24Z | SANS ÉTAT / SANS ACTIVITÉ 60 min |
| 41 | 113 | P3 P83 | C-LN | — | — | SANS ÉTAT / SANS ACTIVITÉ 60 min |
| 41 | 114 | P3 P84 | C-QM | — | 12:41Z | SANS ÉTAT / SANS ACTIVITÉ 60 min |
| 41 | 115 | P3 P85 | C-QM | — | 11:03Z | SANS ÉTAT / SANS ACTIVITÉ 60 min |
| 41 | 116 | P3 P86 | C-QM | — | 11:03Z | SANS ÉTAT / SANS ACTIVITÉ 60 min |
| 41 | 117 | P3 P87 | C-CSS (+ jeton | DANS LE CANDIDAT 41 (845d5629fa) | 16:55Z | — |
| 41 | 118 | P3 P88 | jeton seul | — | 11:02Z | SANS ÉTAT / SANS ACTIVITÉ 60 min |
| 41 | 119 | P4 GF-04 | jeton | DANS LE CANDIDAT 41 (0c36344ee6) | 17:08Z | — |
| 41 | 120 | P4 GF-06 | C1 (+J) | DANS LE CANDIDAT 41 (bfe4035928) | 17:10Z | — |
| 41 | 121 | P4 GF-07 | C1 | DANS LE CANDIDAT 41 (00b8e7dcf8) | 16:54Z | — |
| 41 | 122 | P4 GF-08 | C1 | DANS LE CANDIDAT 41 (f82de27a28) | 16:54Z | — |
| 41 | 123 | P4 GF-10 | C2 (part GfCoc | DANS LE CANDIDAT 41 (9b602a3815) | 17:08Z | — |
| 41 | 124 | P4 GF-11 | C6 + SQL | EN COURS m5/t41-sql-1114@6353a3d439 | 16:54Z | — |
| 41 | 125 | P4 GF-12 | C1 | — | 14:48Z | SANS ÉTAT / SANS ACTIVITÉ 60 min |
| 41 | 126 | P4 GF-13 | C4 | — | 16:54Z | SANS ÉTAT |
| 41 | 127 | P4 GF-14 | C2 | — | 16:25Z | SANS ÉTAT |
| 41 | 128 | P4 GF-19 | C1 | DANS LE CANDIDAT 41 (f82de27a28) | 16:54Z | — |
| 41 | 129 | P4 GF-20 | C1 (+J) | EN COURS m5/t41-c1b-1114@4306d45ca8 | 16:54Z | — |
| 41 | 130 | P4 GF-21 | C1 | EN COURS m5/t41-c1b-1114@68e0663c67 | 16:54Z | — |
| 41 | 131 | P4 GF-22 | C1 | — | 12:35Z | SANS ÉTAT / SANS ACTIVITÉ 60 min |
| 41 | 132 | P4 SM-04 | C4 | — | 16:54Z | SANS ÉTAT |
| 41 | 133 | P4 SM-11 | C4 | DANS LE CANDIDAT 41 (ed93fd001f) | 17:04Z | — |
| 41 | 134 | P4 SM-12 | C4 (+J) | DANS LE CANDIDAT 41 (7de5d2e549) | 17:04Z | — |
| 41 | 135 | P4 SM-15 | jeton | — | 17:04Z | SANS ÉTAT |
| 41 | 136 | P4 PN-01 | C3 | EN COURS m5/t41-pn-01-05-1114@17e5fd7db2 | 13:47Z | SANS ACTIVITÉ 60 min |
| 41 | 137 | P4 PN-02 | C3 | — | 12:57Z | SANS ÉTAT / SANS ACTIVITÉ 60 min |
| 41 | 138 | P4 PN-03 | C3 | — | 12:57Z | SANS ÉTAT / SANS ACTIVITÉ 60 min |
| 41 | 139 | P4 PN-04 | C3 | — | 12:57Z | SANS ÉTAT / SANS ACTIVITÉ 60 min |
| 41 | 140 | P4 PN-05 | C3 | EN COURS m5/t41-pn-01-05-1114@17e5fd7db2 | 13:47Z | SANS ACTIVITÉ 60 min |
| 41 | 141 | P4 PN-06 | zone paie (cou | EN COURS m5/t41-pn-01-05-1114@17e5fd7db2 | 14:16Z | SANS ACTIVITÉ 60 min |
| 41 | 142 | P4 PN-07 | C3 | DANS LE CANDIDAT 41 (2b204b130e) | 17:10Z | — |
| 41 | 143 | P4 PN-08 | C3 | EN COURS m5/t41-c3b-1114@2649bd3b6d | 17:10Z | — |
| 41 | 144 | P4 PN-09 | C3 | DANS LE CANDIDAT 41 (e3570a558d) | 17:10Z | — |
| 41 | 145 | P4 PN-10 | C3 | DANS LE CANDIDAT 41 (e3570a558d) | 17:10Z | — |
| 41 | 146 | P4 PN-11 | C3 | DANS LE CANDIDAT 41 (f64e0b917c) | 17:10Z | — |
| 41 | 147 | P4 ST-02 | C2 | DANS LE CANDIDAT 41 (226fb93a45) | 16:54Z | — |
| 41 | 148 | P4 ST-03 | C2 (+ zone pai | EN COURS m5/t41-LE-a-1114-r@f18fc3631e | 16:25Z | — |
| 41 | 149 | P4 ST-04 | zone paie | — | 13:02Z | SANS ÉTAT / SANS ACTIVITÉ 60 min |
| 41 | 150 | P4 ST-05 | C2 | — | 16:25Z | SANS ÉTAT |
| 41 | 151 | P4 ST-06 | C2 | DANS LE CANDIDAT 41 (989c5be6ef) | 16:54Z | — |
| 41 | 152 | P4 ST-07 | C2 (part GfCoc | — | 16:15Z | SANS ÉTAT / SANS ACTIVITÉ 60 min |
| 41 | 153 | P4 ST-08 | C2 | EN COURS m5/t41-c2b-statistik-1114@31fb2aed2d | 16:54Z | — |
| 41 | 154 | P4 ST-10 | C2 | DANS LE CANDIDAT 41 (469a676b1c) | 17:08Z | — |
| 41 | 155 | P4 ST-11 | C2 | DANS LE CANDIDAT 41 (0bd516cd34) | 16:54Z | — |
| 41 | 156 | P4 ST-12 | C2 + SQL | DANS LE CANDIDAT 41 (bf0931748f) | 17:08Z | — |
| 41 | 157 | P4 ST-24 | C2 (+J) | DANS LE CANDIDAT 41 (0bd516cd34) | 16:54Z | — |
| 41 | 158 | P4 MT-01 | C7 | DANS LE CANDIDAT 41 (b258b766c0) | 17:08Z | — |
| 41 | 159 | P4 MT-02 | C7 | DANS LE CANDIDAT 41 (b258b766c0) | 16:56Z | — |
| 41 | 160 | P4 MT-03 | C7 | DANS LE CANDIDAT 41 (64bed1b133) | 16:56Z | — |
| 41 | 161 | P4 MT-04 | C7 (+J) | DANS LE CANDIDAT 41 (64bed1b133) | 16:56Z | — |
| 41 | 162 | P4 MT-05 | C7 | DANS LE CANDIDAT 41 (b258b766c0) | 17:08Z | — |
| 41 | 163 | P4 MT-06 | C7 (+J) | — | 16:56Z | SANS ÉTAT |
| 41 | 164 | P4 MT-07 | jeton | — | 16:56Z | SANS ÉTAT |
| 41 | 165 | P4 MT-08 | C7 | DANS LE CANDIDAT 41 (b258b766c0) | 16:56Z | — |
| 41 | 166 | P4 MT-09 | jeton | DANS LE CANDIDAT 41 (bcad2a4d30) | 17:08Z | — |
| 41 | 167 | P4 KS-04 | C5 (+J) | EN COURS m5/t41-c5-1114@d3ad7a0627 | 16:54Z | — |
| 41 | 168 | P4 KS-07 | jeton | DANS LE CANDIDAT 41 (4ee2b54fc7) | 16:54Z | — |
| 41 | 169 | P4 KS-08 | C5 | DANS LE CANDIDAT 41 (ff5215fc3c) | 16:54Z | — |
| 41 | 170 | P4 KS-10 | C5 | DANS LE CANDIDAT 41 (ff5215fc3c) | 16:56Z | — |
| 41 | 171 | P4 KS-11 | C5 | DANS LE CANDIDAT 41 (ff5215fc3c) | 16:54Z | — |
| 41 | 172 | P4 KS-12 | C5 | EN COURS m5/t41-c5-1114@1e17269527 | 16:54Z | — |
| 41 | 173 | P4 KS-15 | lib (plan perf | EN COURS m4/t41-perf-1114@941b24ba55 | 12:08Z | SANS ACTIVITÉ 60 min |
| 41 | 174 | P4 FZ-01 | C6 | — | 13:43Z | SANS ÉTAT / SANS ACTIVITÉ 60 min |
| 41 | 175 | P4 FZ-02 | C6 | DANS LE CANDIDAT 41 (62f5a88bbe) | 16:54Z | — |
| 41 | 176 | P4 FZ-03 | SQL | EN COURS m5/t41-sql-1114@d46d14c0c5 | 16:54Z | — |
| 41 | 177 | P4 FZ-04 | C6 | EN COURS m5/t41-c6a-1114@95d627bde6 | 13:47Z | SANS ACTIVITÉ 60 min |
| 41 | 178 | P4 FZ-07 | C6 | DANS LE CANDIDAT 41 (62f5a88bbe) | 16:35Z | — |
| 41 | 179 | P4 FZ-08 | C6 (+J) | DANS LE CANDIDAT 41 (f62eaafd35) | 16:56Z | — |
| 41 | 180 | P4 FZ-09 | C6 (+J) | DANS LE CANDIDAT 41 (f62eaafd35) | 16:54Z | — |
| 41 | 181 | P4 FZ-10 | C6 | — | 16:54Z | SANS ÉTAT |
| 41 | 182 | P4 FZ-11 | C6 | DANS LE CANDIDAT 41 (7de5d2e549) | 14:06Z | — |
| 41 | 183 | P4 FZ-12 | C6 | — | 16:54Z | SANS ÉTAT |
| 41 | 184 | P4 UK-05 | C8 | EN COURS m5/t41-c8-unterkunft-1114@fe04f7df21 | 17:09Z | — |
| 41 | 185 | P4 UK-06 | C8 | DANS LE CANDIDAT 41 (0806d98f5f) | 17:09Z | — |
| 41 | 186 | P4 UK-07 | C8 (+J) | EN COURS m5/t41-c8-unterkunft-1114@fe04f7df21 | 17:09Z | — |
| 41 | 187 | P4 UK-08 | C8 | DANS LE CANDIDAT 41 (43dcda6438) | 17:09Z | — |
| 41 | 188 | P4 UK-09 | SQL | EN COURS m5/t41-sql-1114@6353a3d439 | 16:54Z | — |
| 41 | 189 | P4 UK-10 | C8 | EN COURS m5/t41-c8-unterkunft-1114@fe04f7df21 | 17:09Z | — |
| 41 | 190 | P4 UK-12 | C8 | — | 17:09Z | SANS ÉTAT |
| 41 | 191 | P4 UK-13 | C8 | — | 17:09Z | SANS ÉTAT |
| 41 | 192 | P4 VW-02 | C9 | — | 13:30Z | SANS ÉTAT / SANS ACTIVITÉ 60 min |
| 41 | 193 | P4 VW-03 | C9 | — | 13:12Z | SANS ÉTAT / SANS ACTIVITÉ 60 min |
| 41 | 194 | P4 VW-04 | C9 (+J) | — | 13:12Z | SANS ÉTAT / SANS ACTIVITÉ 60 min |
| 41 | 195 | P4 VW-05 | C9 | — | 13:47Z | SANS ÉTAT / SANS ACTIVITÉ 60 min |
| 41 | 196 | P4 VW-06 | C9 | — | 13:12Z | SANS ÉTAT / SANS ACTIVITÉ 60 min |
| 41 | 197 | P4 VW-18 | C9 (+J) | — | 13:12Z | SANS ÉTAT / SANS ACTIVITÉ 60 min |
| 41 | 198 | P4 UK-11 | C8 | DANS LE CANDIDAT 41 (0806d98f5f) | 17:09Z | — |
| 42 | 1 | P1 P47 | LD | EN COURS m3/t41-plan-b-1114@13606b12da | 13:47Z | SANS ACTIVITÉ 60 min |
| 42 | 2 | P1 P48 | LD | EN COURS m3/t41-ma-a-1114@ed78714ca5 | 13:47Z | SANS ACTIVITÉ 60 min |
| 42 | 3 | P1 P49 | LE | DANS LE CANDIDAT 42 (4ab5c8ae4d) | 13:47Z | — |
| 42 | 4 | P1 P50 | m3/t41-plan-a-1114 | EN COURS m3/t41-plan-a-1114@1c3ad23d94 | 17:05Z | — |
| 42 | 5 | P1 P51 | m3/t41-plan-a-1114 | EN COURS m3/t41-plan-a-1114@b27b6a3744 | 17:05Z | — |
| 42 | 6 | P1 P52 | m3/t41-plan-b-1114 | EN COURS m3/t41-plan-b-1114@18b8996387 | 17:03Z | — |
| 42 | 7 | P1 P53 | — | — | 11:03Z | SANS PORTEUR / SANS ÉTAT / SANS ACTIVITÉ 60 min |
| 42 | 8 | P1 P54 | LM | DANS LE CANDIDAT 42 (4ab5c8ae4d) | 15:22Z | — |
| 42 | 9 | P1 P55 | LZ | DANS LE CANDIDAT 42 (d9c0e7cda9) | 15:24Z | — |
| 42 | 10 | P1 P56 | LZ | DANS LE CANDIDAT 42 (d9c0e7cda9) | 13:47Z | — |
| 42 | 11 | P1 P57 | LZ | DANS LE CANDIDAT 42 (d9c0e7cda9) | 16:17Z | — |
| 42 | 12 | P1 P58 | LU | EN COURS m3/t42-lu-1114@8cef996d81 | 13:30Z | SANS ACTIVITÉ 60 min |
| 42 | 13 | P1 P59 | LZ | DANS LE CANDIDAT 42 (ad71e0d932) | 16:54Z | — |
| 42 | 14 | P1 P60 | LM | DANS LE CANDIDAT 42 (59ee3030b6) | 13:47Z | — |
| 42 | 15 | P1 P61 | LU | EN COURS m3/t41-ma-a-1114@18de31b430 | 13:31Z | SANS ACTIVITÉ 60 min |
| 42 | 16 | P2 A9 | — | — | — | SANS PORTEUR / SANS ÉTAT / SANS ACTIVITÉ 60 min |
| 42 | 17 | P2 A11 | jeton | — | — | SANS ÉTAT / SANS ACTIVITÉ 60 min |
| 42 | 18 | P2 A12 | jeton | — | — | SANS ÉTAT / SANS ACTIVITÉ 60 min |
| 42 | 19 | P2 A16 | SQL | — | — | SANS ÉTAT / SANS ACTIVITÉ 60 min |
| 42 | 20 | P2 A17 | SQL | — | — | SANS ÉTAT / SANS ACTIVITÉ 60 min |
| 42 | 21 | P2 A18 | — | — | — | SANS PORTEUR / SANS ÉTAT / SANS ACTIVITÉ 60 min |
| 42 | 22 | P2 A19 | SQL | — | — | SANS ÉTAT / SANS ACTIVITÉ 60 min |
| 42 | 23 | P2 A20 | SQL | — | — | SANS ÉTAT / SANS ACTIVITÉ 60 min |
| 42 | 24 | P2 A21 | SQL | — | 17:11Z | SANS ÉTAT |
| 42 | 25 | P2 A22 | SQL | — | 17:06Z | SANS ÉTAT |
| 42 | 26 | P2 A23 | BANCS | — | — | SANS ÉTAT / SANS ACTIVITÉ 60 min |
| 42 | 27 | P2 A24 | BANCS | — | — | SANS ÉTAT / SANS ACTIVITÉ 60 min |
| 42 | 28 | P2 B2 | BANCS | — | — | SANS ÉTAT / SANS ACTIVITÉ 60 min |
| 42 | 29 | P2 B4 | DATENCENTER | — | — | SANS ÉTAT / SANS ACTIVITÉ 60 min |
| 42 | 30 | P2 B5 | DATENCENTER | — | — | SANS ÉTAT / SANS ACTIVITÉ 60 min |
| 42 | 31 | P2 B6 | SQL | — | — | SANS ÉTAT / SANS ACTIVITÉ 60 min |
| 42 | 32 | P2 B7 | SQL | — | — | SANS ÉTAT / SANS ACTIVITÉ 60 min |
| 42 | 33 | P2 B9 | DIAG | — | — | SANS ÉTAT / SANS ACTIVITÉ 60 min |
| 42 | 34 | P2 B10 | jeton | — | — | SANS ÉTAT / SANS ACTIVITÉ 60 min |
| 42 | 35 | P2 B13 | jeton | — | 12:12Z | SANS ÉTAT / SANS ACTIVITÉ 60 min |
| 42 | 36 | P2 B14 | — | — | 12:12Z | SANS PORTEUR / SANS ÉTAT / SANS ACTIVITÉ 60 min |
| 42 | 37 | P2 B17 | m4/t42-rappels-1114 | EN COURS m4/t42-rappels-1114@d5656a3b46 | 13:51Z | SANS ACTIVITÉ 60 min |
| 42 | 38 | P2 C10 | AUTH | — | — | SANS ÉTAT / SANS ACTIVITÉ 60 min |
| 42 | 39 | P2 C11 | AUTH | — | — | SANS ÉTAT / SANS ACTIVITÉ 60 min |
| 42 | 40 | P2 D11 | SQL | — | — | SANS ÉTAT / SANS ACTIVITÉ 60 min |
| 42 | 41 | P2 E3 | LIGNES | — | — | SANS ÉTAT / SANS ACTIVITÉ 60 min |
| 42 | 42 | P2 E4 | LIGNES | — | — | SANS ÉTAT / SANS ACTIVITÉ 60 min |
| 42 | 43 | P2 F4 | VERLAUF | — | — | SANS ÉTAT / SANS ACTIVITÉ 60 min |
| 42 | 44 | P2 F8 | VERLAUF | — | — | SANS ÉTAT / SANS ACTIVITÉ 60 min |
| 42 | 45 | P2 G6 | HORS-LIGNE | — | — | SANS ÉTAT / SANS ACTIVITÉ 60 min |
| 42 | 46 | P2 H7 | PERF | — | — | SANS ÉTAT / SANS ACTIVITÉ 60 min |
| 42 | 47 | P2 H9 | PERF | — | — | SANS ÉTAT / SANS ACTIVITÉ 60 min |
| 42 | 48 | P2 I1 | FEHLER | — | — | SANS ÉTAT / SANS ACTIVITÉ 60 min |
| 42 | 49 | P2 I2 | FEHLER | — | — | SANS ÉTAT / SANS ACTIVITÉ 60 min |
| 42 | 50 | P2 I4 | FEHLER + jeton | — | — | SANS ÉTAT / SANS ACTIVITÉ 60 min |
| 42 | 51 | P2 I5 | AUTH | — | — | SANS ÉTAT / SANS ACTIVITÉ 60 min |
| 42 | 52 | P2 J4 | A11Y | — | — | SANS ÉTAT / SANS ACTIVITÉ 60 min |
| 42 | 53 | P2 K2 | DIAG | — | — | SANS ÉTAT / SANS ACTIVITÉ 60 min |
| 42 | 54 | P2 K3 | DIAG | — | — | SANS ÉTAT / SANS ACTIVITÉ 60 min |
| 42 | 55 | P2 L3 | SQL | — | — | SANS ÉTAT / SANS ACTIVITÉ 60 min |
| 42 | 56 | P2 L5 | RAPPELS | — | — | SANS ÉTAT / SANS ACTIVITÉ 60 min |
| 42 | 57 | P3 P89 | C-PLAN | — | 17:09Z | SANS ÉTAT |
| 42 | 58 | P3 P90 | C-PLAN (+ jeto | — | 17:06Z | SANS ÉTAT |
| 42 | 59 | P3 P91 | C-PLAN | — | 17:06Z | SANS ÉTAT |
| 42 | 60 | P3 P92 | C-PLAN | — | 17:06Z | SANS ÉTAT |
| 42 | 61 | P3 P93 | C-LN | — | 17:08Z | SANS ÉTAT |
| 42 | 62 | P3 P94 | C-LN | — | 17:03Z | SANS ÉTAT |
| 42 | 63 | P3 P95 | C-PLAN | — | 17:05Z | SANS ÉTAT |
| 42 | 64 | P3 P96 | C-PLAN | EN COURS m3/t42-plan-a-1114@978a40f717 | 17:05Z | — |
| 42 | 65 | P3 P97 | C-PLAN | EN COURS m3/t42-plan-a-1114@f338973893 | 17:05Z | — |
| 42 | 66 | P3 P98 | jeton seul | — | 17:06Z | SANS ÉTAT |
| 42 | 67 | P3 P99 | C-CSS (+ jeton | DANS LE CANDIDAT 42 (7f7d3116c7) | 13:58Z | — |
| 42 | 68 | P3 P100 | C-KOMM | EN COURS m4/t42-rappels-1114@6ee7990687 | 15:38Z | SANS ACTIVITÉ 60 min |
| 42 | 69 | P3 P101 | C-KOMM | EN COURS m4/t42-rappels-1114@c4644e01ec | 17:11Z | — |
| 42 | 70 | P3 P102 | C-MA | EN COURS m3/t42-ma-a-1114@3a098f9bf2 | 13:13Z | SANS ACTIVITÉ 60 min |
| 42 | 71 | P3 P103 | C-MA | EN COURS m3/t42-ma-a-1114@4c7e11a715 | 13:02Z | SANS ACTIVITÉ 60 min |
| 42 | 72 | P3 P104 | C-MA | EN COURS m3/t42-ma-b-1114@990a12ce89 | 13:47Z | SANS ACTIVITÉ 60 min |
| 42 | 73 | P3 P105 | C-MA | — | 13:13Z | SANS ÉTAT / SANS ACTIVITÉ 60 min |
| 42 | 74 | P3 P106 | C-KOMM | EN COURS m4/t42-rappels-1114@7467e061d5 | 13:07Z | SANS ACTIVITÉ 60 min |
| 42 | 75 | P3 P107 | — | — | — | SANS PORTEUR / SANS ÉTAT / SANS ACTIVITÉ 60 min |
| 42 | 76 | P3 P108 | C-KOMM | EN COURS m4/t42-rappels-1114@8e705ef3e3 | 13:13Z | SANS ACTIVITÉ 60 min |
| 42 | 77 | P3 P122 | C-PLAN | EN COURS m3/t42-plan-a-1114@45e7501bc3 | 17:05Z | — |
| 42 | 78 | P3 P123 | jeton seul | DANS LE CANDIDAT 42 (9123bbb2f6) | 13:39Z | — |
| 42 | 79 | P4 GF-05 | SQL | EN COURS m5/t42-gf05-preuve-1114@c950878d9b | 17:11Z | — |
| 42 | 80 | P4 GF-15 | jeton | DANS LE CANDIDAT 42 (928cfa1179) | 17:04Z | — |
| 42 | 81 | P4 GF-23 | C1 | — | 16:50Z | SANS ÉTAT |
| 42 | 82 | P4 GF-24 | C1 | — | 14:55Z | SANS ÉTAT / SANS ACTIVITÉ 60 min |
| 42 | 83 | P4 GF-25 | C1 (+J) | DANS LE CANDIDAT 42 (4ab5c8ae4d) | 16:54Z | — |
| 42 | 84 | P4 GF-26 | C1 | DANS LE CANDIDAT 42 (6107a1cabc) | 16:54Z | — |
| 42 | 85 | P4 GF-27 | jeton | DANS LE CANDIDAT 42 (928cfa1179) | 16:54Z | — |
| 42 | 86 | P4 GF-28 | jeton | DANS LE CANDIDAT 42 (928cfa1179) | 14:48Z | — |
| 42 | 87 | P4 SM-09 | C4 | — | 15:30Z | SANS ÉTAT / SANS ACTIVITÉ 60 min |
| 42 | 88 | P4 SM-14 | C4 | EN COURS m5/t42-sm14-1114@300bb54b8d | 17:04Z | — |
| 42 | 89 | P4 PN-18 | C2 | EN COURS m5/t42-pn18-1114@84e110e0e2 | 16:25Z | — |
| 42 | 90 | P4 PN-19 | C3 | DANS LE CANDIDAT 42 (bc7066ccaf) | 16:54Z | — |
| 42 | 91 | P4 PN-20 | C3 | EN COURS m5/t42-pn-20-1114@847582aa08 | 17:10Z | — |
| 42 | 92 | P4 ST-15 | C2 | — | 16:25Z | SANS ÉTAT |
| 42 | 93 | P4 ST-16 | C2 | EN COURS m5/t42-st16-1114@723bb43370 | 16:25Z | — |
| 42 | 94 | P4 ST-17 | C2 | DANS LE CANDIDAT 42 (09da85d3c8) | 16:36Z | — |
| 42 | 95 | P4 ST-18 | C2 | EN COURS m5/t42-c2b-statistik-1114@e70261ff15 | 16:54Z | — |
| 42 | 96 | P4 ST-19 | C2 | — | 15:22Z | SANS ÉTAT / SANS ACTIVITÉ 60 min |
| 42 | 97 | P4 ST-20 | C2 | DANS LE CANDIDAT 42 (9504ddf5ab) | 16:54Z | — |
| 42 | 98 | P4 ST-21 | jeton | DANS LE CANDIDAT 42 (928cfa1179) | 15:02Z | — |
| 42 | 99 | P4 ST-22 | jeton | DANS LE CANDIDAT 42 (928cfa1179) | 15:02Z | — |
| 42 | 100 | P4 ST-23 | C2 | DANS LE CANDIDAT 42 (48eb10105e) | 16:54Z | — |
| 42 | 101 | P4 KS-02 | C5 | EN COURS m4/t42-sql-v2-1114@c81c2ed75c | 16:34Z | — |
| 42 | 102 | P4 KS-03 | C5 | EN COURS m5/t42-ks-03-1114@c9819e0b9a | 15:34Z | SANS ACTIVITÉ 60 min |
| 42 | 103 | P4 KS-06 | C5 | — | 15:24Z | SANS ÉTAT / SANS ACTIVITÉ 60 min |
| 42 | 104 | P4 KS-16 | C5 | EN COURS m5/t42-ks-16-1114@94797430b2 | 16:48Z | — |
| 42 | 105 | P4 FZ-05 | C6 | — | 09:57Z | SANS ÉTAT / SANS ACTIVITÉ 60 min |
| 42 | 106 | P4 FZ-13 | C6 | — | 09:57Z | SANS ÉTAT / SANS ACTIVITÉ 60 min |
| 42 | 107 | P4 FZ-14 | C6 | — | 12:41Z | SANS ÉTAT / SANS ACTIVITÉ 60 min |
| 42 | 108 | P4 VW-13 | jeton | — | 09:57Z | SANS ÉTAT / SANS ACTIVITÉ 60 min |
| 42 | 109 | P4 VW-14 | C9 | — | 12:57Z | SANS ÉTAT / SANS ACTIVITÉ 60 min |
| 42 | 110 | P4 VW-15 | C9 | — | — | SANS ÉTAT / SANS ACTIVITÉ 60 min |
| 42 | 111 | P4 VW-16 | C9 | — | — | SANS ÉTAT / SANS ACTIVITÉ 60 min |
| 42 | 112 | P4 VW-17 | C9 | — | 09:57Z | SANS ÉTAT / SANS ACTIVITÉ 60 min |

## Trous ajoutés (M4 16:15Z, contrôlés 16:26Z)
| Train | Ligne | Porteur | État | Alerte |
|---|---|---|---|---|
| 40 | P3 P18 / D5 (1761c31333) | ASM-40 (JS) + A.mig (SQL jumeau) | RETENU : 37ce6cd308 local, parité SQL = JS rouge sans le jumeau | en cours |
| 41 | C-LN-a P40 ln, P74, P75 | M5 (m5/t41-ln-a-1114-r) | pas au 41 @ef7531a740 | RENDU attendu |
| 41 | plan-b P46, P48 | M5 (m5/t41-plan-b-1114-r) | pas au 41 | RENDU attendu |
| 41 | l.82 P3 P52 part 2 | VERLAUF (selon M3.lnp3) | dernière branche 13:46Z | ALERTE > 60 min, état demandé |
| 41 | P55 ligne styles.js l.2991 | ASM-41-42 | feu 16:24Z | — |

## Porteurs donnés par M4 (16:22Z) — réservations exigées avant 16:40Z, vérifiées à la passe 2
| Train | Ligne | Porteur | Réservation |
|---|---|---|---|
| 42 | l.16 P2 A9 | M5 / C6 | à vérifier 16:40Z |
| 42 | l.21 P2 A18 | VERLAUF si trace (avec P52 part 2), sinon M5 couloir SQL à 16:40Z | à vérifier 16:40Z |
| 42 | l.110 P4 VW-15, l.111 VW-16 | M5 / C9, sommé de lancer ou montrer la trace | à vérifier 16:40Z |
| 42 | l.75 P3 P107 | M3 (plan-b, sinon plan-a) ; donnée prod → M4 par l'app | à vérifier 16:40Z |

## Passe 2 (16:30Z, date -u) — corrections par commande
| Train | Ligne | Porteur | État | Note |
|---|---|---|---|---|
| 41 | l.82 P3 P52 part 2 | VERLAUF | EN COURS : fahrzeug_dokument_angelegt + kanal senden à refaire sur 41 @7b3ddd1fdf ; adresseGeaendert déjà au 41 | « feld » : attend M4 (A)/(B) |
| 42 | l.21 P2 A18 | VERLAUF | = P52(2) au 41 (même porte, même art, même droit) | ne s'écrit pas au 42 |
| 41 | l.96 P3 P66 | — | CORRIGÉ M4 16:41Z : PAS un doublon — P1 P40 = le code au 41 (23c0ec49d5), P66 = son allumage au 43 (TRAIN-43, CORRECTIONS n°28–29) | — |
| 42 | l.79 P4 GF-05 | SQL / A.mig | 433790 dans m4/t42-sql-v2-1114 @89d92b94da (pas encore au 42) | entre avec le SQL 42 |
| 43 | P2 A13 (433340), P2 E2 (433450) | — | ABSENTS du SQL 42 et du 42 : conforme (items du 43) | rien ne doit avancer |
| 42 | l.8 P1 P54 b | M5 / LM | absent de cand42-v2 | RENDU M5 attendu |
| 40 | AKTIONEN-DEMANDES (k1676 ② ferme 40 n°16) | VERLAUF | 0 ligne posée au 40 et au 41 | 40 d'abord, puis 41 |
| 41 | P40 part supabase.js nicht_planbar | SOCLE-RESEAU | constat demandé 16:36Z | banc kv-nicht-planbar-bout-en-bout-pglite |
| 41 | e2-stammdaten ×4 (= A8 voulu) | a2-droits | recapture DROITS-LIB demandée | — |
| 41 | codeWiderspruch urlaubKuerzung.entscheiden | DIAG | à trancher au 41 | fiche écrite par M5 |
| 40 | sim5-t6u (UK-01 8c110bc72a, épingle 2532) | M5 C8 (via M4) | rouge déclaré | ACTE avec ancres |

## Passe 2 bis (16:40Z) — plan 2 par patch-id puis contenu (src hors bancs/docs/json)
| Train | l. | Ligne | Mesure | Source |
|---|---|---|---|---|
| 40 | 14 | P2 B8 | contenu 34/37 = 92% | 6578e2aa0a |
| 40 | 15 | P2 C1 | contenu 0/2 = 0% | 0b8a48f337 |
| 40 | 16 | P2 C3 | DANS (ancêtre) bf1a0b78dc  | bf1a0b78dc |
| 40 | 17 | P2 C7 | contenu 313/366 = 86% | 4751b27e6e |
| 40 | 18 | P2 E1 | contenu 340/340 = 100% | 0c43792ded |
| 40 | 19 | P2 F2 | contenu 123/123 = 100% | e29b453286 |
| 40 | 20 | P2 F6 | contenu 7/174 = 4% | efc1a78605 |
| 40 | 21 | P2 F10 | contenu 24/24 = 100% | a745016055 |
| 40 | 22 | P2 G1 | contenu 7/7 = 100% | 00a585bd33 |
| 40 | 23 | P2 G2 | contenu 19/19 = 100% | b22b51b7d7 |
| 40 | 24 | P2 G3 | contenu 39/39 = 100% | dd2a7b93e8 |
| 40 | 25 | P2 G4 | contenu 47/47 = 100% | 1bf1659c11 |
| 40 | 26 | P2 H2 | contenu 3/13 = 23% | 78bc3693bc |
| 40 | 27 | P2 H3 | contenu 1/1 = 100% | 6e249137a0 |
| 40 | 28 | P2 H10 | contenu 0/188 = 0% | 01f3bce167 |
| 40 | 30 | P2 J2 | DANS (ancêtre) 133a11abf9  | 133a11abf9 |
| 40 | 31 | P2 J3 | contenu 46/46 = 100% | f14222bbc0 |
| 40 | 32 | P2 J5 | DANS (ancêtre) 58fdd91534  | 58fdd91534 |
| 40 | 33 | P2 L6 | contenu 2/2 = 100% | 60693b6cce |
| 41 | 31 | P2 A5 | contenu 421/465 = 91% | b6f33ab042 |
| 41 | 32 | P2 A6 | contenu 9/504 = 2% | fbbecbd607 |
| 41 | 33 | P2 A7 | contenu 421/465 = 91% | b6f33ab042 |
| 41 | 34 | P2 A8 | contenu 0/25 = 0% | a2559725b7 |
| 41 | 36 | P2 A15 | contenu 7/17 = 41% | fa20006073 |
| 41 | 37 | P2 B1 | contenu 55/55 = 100% | 7c8cb15515 |
| 41 | 38 | P2 B3 | contenu 27/54 = 50% | 49eef180a9 |
| 41 | 39 | P2 B11 | contenu 80/113 = 71% | 1af4f418fd |
| 41 | 40 | P2 B12 | contenu 2/135 = 1% | 6666e2e6e3 |
| 41 | 41 | P2 B15 | contenu 0/54 = 0% | eea145405b |
| 41 | 42 | P2 B16 | contenu 254/348 = 73% | d8c5d1274d |
| 41 | 43 | P2 C2 | contenu 0/97 = 0% | aa0d06acb9 |
| 41 | 44 | P2 C5 | contenu 68/76 = 89% | c61cf83a8c |
| 41 | 45 | P2 C6 | contenu 3/15 = 20% | 204b040fc4 |
| 41 | 46 | P2 C8 | contenu 6/8 = 75% | 41c9d8a499 |
| 41 | 47 | P2 C9 | contenu 6/8 = 75% | 41c9d8a499 |
| 41 | 48 | P2 D5 | contenu 0/117 = 0% | 0e8d0888bb |
| 41 | 49 | P2 D6 | contenu 0/112 = 0% | a000822ffa |
| 41 | 50 | P2 D7 | contenu 46/49 = 94% | 2f371a28de |
| 41 | 52 | P2 E5 | contenu 937/1003 = 93% | 5a6fe4a7e4 |
| 41 | 53 | P2 F3 | contenu 3/34 = 9% | 0871a980d9 |
| 41 | 54 | P2 F5 | contenu 3/15 = 20% | 204b040fc4 |
| 41 | 56 | P2 G5 | contenu 150/185 = 81% | f7c48f8e4c |
| 41 | 57 | P2 G7 | contenu 574/580 = 99% | e4668b7f92 |
| 41 | 58 | P2 H1 | contenu 53/86 = 62% | 3600fbe41b |
| 41 | 59 | P2 H4 | contenu 53/2745 = 2% | 3fadf21efd |
| 41 | 60 | P2 H5 | contenu 0/12 = 0% | 806a725da7 |
| 41 | 61 | P2 H6 | contenu 34/92 = 37% | 6aa4d886b1 |
| 41 | 62 | P2 H8 | contenu 599/835 = 72% | 49cd96feaf |
| 41 | 64 | P2 J1 | contenu 75/83 = 90% | 1a31f73280 |
| 41 | 65 | P2 K1 | contenu 92/92 = 100% | 2351187d47 |
| 41 | 66 | P2 L4 | contenu 127/338 = 38% | 5154555a8a |
| 42 | 16 | P2 A9 | contenu 212/318 = 67% | adbc7bd386 |
| 42 | 17 | P2 A11 | contenu 0/19 = 0% | 0ba36ee6e8 |
| 42 | 19 | P2 A16 | contenu 0/291 = 0% | 332ce27609 |
| 42 | 20 | P2 A17 | contenu 43/167 = 26% | a1bd382c70 |
| 42 | 21 | P2 A18 | contenu 43/234 = 18% | 6ec122993c |
| 42 | 28 | P2 B2 | contenu 0/126 = 0% | 02e5d83bde |
| 42 | 35 | P2 B13 | contenu 2/282 = 1% | 9642d99804 |
| 42 | 36 | P2 B14 | contenu 2/282 = 1% | 9642d99804 |
| 42 | 38 | P2 C10 | contenu 94/331 = 28% | c0c59ef82c |
| 42 | 39 | P2 C11 | contenu 0/177 = 0% | 80fbf9a7f5 |
| 42 | 40 | P2 D11 | contenu 711/892 = 80% | acb7f21446 |
| 42 | 41 | P2 E3 | contenu 458/967 = 47% | e66c82e88d |
| 42 | 42 | P2 E4 | contenu 459/1093 = 42% | ae0d95d5e5 |
| 42 | 43 | P2 F4 | contenu 43/234 = 18% | 6ec122993c |
| 42 | 45 | P2 G6 | contenu 251/261 = 96% | e986559c88 |
| 42 | 46 | P2 H7 | contenu 94/331 = 28% | c0c59ef82c |
| 42 | 48 | P2 I1 | contenu 4/158 = 3% | e033ecc896 |
| 42 | 49 | P2 I2 | contenu 9/478 = 2% | 12e5634f06 |
Vérifiés à la main au 40 : C1 réécrit (AuthGate.jsx l.604), F6 renuméroté (402100), H2 (f820bc97a4). ALERTE : T40 l.28 H10 absent → PERF. 41/42 < 50 % : à vérifier à la main (SQL renuméroté/réécrit possible), passe 3.
| 40 | l.28 P2 H10 | PERF | DANS LE CANDIDAT 40 pour la part mesure (scripts/perf/hygiene-lecture/ ×5 + banc kit-lecture-seule) ; part pose (pose-hygiene.mjs, coordinateur seulement) → décision M4 | — |
| 41 | P3 P76 | M3.lnp3 | RENDU ceea07c9c5 contrôlé → ASM (push après OUI a2-droits) | 3 rouges de base → diag A11Y |
| 42 | n°55 P101 client (8720ebe878) | RAPPELS | contenu 68/68 au 42 ; 433740 dans t42-sql-v2 | — |
| 40/41 | GF-21, PN-08, KS-04 (libellés aktionen) | VERLAUF | à poser avec leur émetteur, même train | — |
| 40 | l.28 P2 H10 (part kit) | PERF | FAIT — DÉCIDÉ M4 16:44Z (kit au 40 ; 4 migrations hygiene déjà en prod/staging) | — |
| 42 | P2 H10 (part correctifs, 433760 réservée) | PERF + A.mig (SQL) | SANS TRACE : 433760 absente de t42-sql-v2 et de toute branche | ALERTE — liste demandée à PERF 16:45Z ; 0 DELETE, marquer sans purger |
