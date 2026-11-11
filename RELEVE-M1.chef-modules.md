# RELÈVE M1.chef-modules → M2 (PROTOCOLE §9, ordre de Wilfrid 09:50Z) — 11.11 10:0xZ
Chef : session_013TyqLHN5rozDH8MhEVjt4J (Opus 5.5), relève (§8) de session_013TyqLJGuMDLy2HRZYdCnDe.
Prod à l'écriture : origin/coord/train-ecrans-5 @fddbebab1e (train 30 + express 30b, hotfix styles Team). Train 31 visé 10:30Z (A.chef-train).
Têtes ci-dessous lues par `git ls-remote origin` à ~10:00Z (les fenêtres vivantes poussent leur WIP final : la tête « sauvé » est dans la colonne état, sinon relire ls-remote).
Niveau : SENSIBLE = claude-opus-5-5 ; MOINS SENSIBLE = claude-opus-5. Plages de migrations par poste dans la colonne mig.

## 0. SAUVEGARDES REÇUES (09:55–09:57Z ; têtes vérifiées par git ls-remote 09:57Z)
| adresse | session | sauvé |
|---|---|---|
| M1.t-dispoteam | session_013TyqLESZR3YmNmdTD6kKdK | m1/t-dispoteam-hotfix-1111 @d620dbcf30 · a/rev-dispoteam-1111 @ebd16172cc (POINTS D'ARRÊT seuls depuis abaa8e0c9 / 55cf4cfeb ; P037-F3 avec son remplacement exact au RAPPORT ; bus non traités xk2d, 6jiz, iqho, e8tj, 5xhj, 3r0q) |
| M1.c-lohn1 | session_013TyqLF2ZZMu7qiYqP9W44p | m1/c-lohn1-1111 @c831b03764 — wagon 3 (MAJEURES S1, S3, Z1, N1, N2, chacune derrière un interrupteur AUS) NON rendu : buero.js recompacté sur place, module et bancs hors module NON rejoués (dernier jeu complet 305 / 2911 verts, avant recompactage). À faire d'abord : banc-doublon + sim5-verlauf-spanne-appelants, puis merge fddbebab1e. 7 interrupteurs AUS listés au RAPPORT. P052-4 ouverte |
| M1.c-material | session_013TyqLEBmRPwdfHkhDpcVj3 | m1/c-material-1111 @4ce178a361 — le WIP CORRIGE une régression du wagon 3 (repository.js:804 : la garde PR-verw-c-01 court-circuitait « QR-Code neu/ändern ») ; banc manquant décrit au RAPPORT ; à rendre AVEC ou AVANT le wagon 3 (9146b55df2) |
| M1.c-zeit | session_013TyqLGPa8x7ySKVomygU88 | a/rev-zeitbefund-1111 @8d112aa721 · a/rev-abwesenheit-1111 @c23e0c9195 — aucun code changé par la relève ; merge prod NON fait, build NON rejoué ; section « TRANSMISSION §9 » de chaque RAPPORT |
| M1.t-chat | session_013TyqLJPwmJt6K3UedV224H | a/rev-chat-1111 @0d9b037753 — puis Wilfrid a écrit « Contimu » dans la session : ELLE CONTINUE (ne pas rouvrir t-chat chez M2 tant qu'elle tourne ; collision sinon). À faire d'abord : RENDU n°3 (rev-chat 24-28 + assemblage 31 @32ea67301a, migration 208000 seule) ; contrat pièces jointes de t-serveur non traité |
| M1.c-einsatz | session_013TyqLGFSUprZvSiM1SjyMZ | sauvegarde demandée par M1 09:56Z ; tête origin a/rev-einsatzsteuerung-1111 @76816d8c6c |

## 1. Fenêtres VIVANTES à 10:00Z (ordre de sauvegarde envoyé 10:00Z ; délai 10:10Z)
| adresse | session | branche @tête | point d'arrêt / reste | encore du travail | niveau | bus non traité |
|---|---|---|---|---|---|---|
| M1.t-dispoteam | session_013TyqLESZR3YmNmdTD6kKdK | m1/t-dispoteam-hotfix-1111 @abaa8e0c95 ; a/rev-dispoteam-1111 @55cf4cfebf | HOTFIX JSX rendu à A pour le TRAIN 31 (g42f, ios3 + complément, prod fusionnée, sans doublon avec team.js:1161). rev-dispoteam : P037-F2/F4/F5, PR-dispo-c-07 (part dispoteam ; part App.jsx → A.u-app2 wpgr), PR-tl-c-04, P047-F2 VERTS (1287 verts ; seul rouge komm-12-team-zitate:43 → t-chat f0fy) — wagon pour le TRAIN 33 après fusion du train 31 contre lot-m (décision A 1ha0). Reste : Team 1/8/10 (contrat t-serveur e8tj, migration 410000), P037-F3 (après train 31, DispoTeamKopf.jsx aussi au lot C), F22b (après fonte q-f22b). mig 411000–411399 | OUI | SENSIBLE | voir RAPPORT des deux branches |
| M1.c-lohn1 | session_013TyqLF2ZZMu7qiYqP9W44p | m1/c-lohn1-1111 @7f0eb72214 | wagons 1 (77e5ff822a, …zr0c) et 2 (c0761bbedc, …1nok) rendus. Reste : MAJEURES S3, S1, Z1, N1, N2 (repository.js:748 VMA mois clos ; useAzkAuszahlung DATEV-Sperre ; nachweis.js:1219/1277 ; azkVormonatGrund.js:42) ; P052-4 laissé ouvert (casserait sim5 ⑩ / e2b-octets : seulement si on remplace sans changer le nombre de lignes). Gels K et C. mig 411400–411799 | OUI | SENSIBLE (paie) | RAPPORT |
| M1.c-material | session_013TyqLEBmRPwdfHkhDpcVj3 | m1/c-material-1111 @9146b55df2 | wagons 1 (156b79e9c8, lqfv), 2 Mietmaterial (de0e213479, jzpf) et 3 fautes (9146b55df2, q8uo) rendus. FAUTE App.jsx stammdaten → A.u-app2 (ud83). Reste : revue en profondeur (logique, composants), écrans 390/820, vidéo 14–17, autres type="number" (MaterialBaustellen/Verfolgung) après VERDICT corr-g3. Gel miete.js (J, C). mig 412600–412999 | OUI | SENSIBLE | RAPPORT |
| M1.c-zeit | session_013TyqLGPa8x7ySKVomygU88 (ouverte 09:50Z) | a/rev-zeitbefund-1111 @8d112aa721 ; a/rev-abwesenheit-1111 @c62a4b5a2a | wagon 2 zeitbefund (P022-1/2/3) : merge prod + build à rejouer, puis RENDU ; fautes repx PR-gf-c-15 (MAJEUR), 19f0, tgvr P025-F7 (+ o6tj), wbvj, dfa4, byf8, 56to ; à router : P021-F6 → M2.s-paie, P052-1/3 → c-lohn1, P052-2 → c-durch. kontrollen.test.js épingle Zeiterfassung.jsx 1759 / repository.js 1467 lignes. mig 413000–413399 | OUI | SENSIBLE (paie) | 7 (inbox/M1.c-zeit) |
| M1.t-chat | session_013TyqLJPwmJt6K3UedV224H (fenêtre de Wilfrid, modèle changé par lui) | a/rev-chat-1111 @4c7a353a1a | wagon 164fb234c4 rendu (ancien). Reçu : f0fy (ancre komm-12-team-zitate:43). Aucun lot annoncé au chef depuis la relève. mig 417800–418199 | OUI | MOINS SENSIBLE | RAPPORT |
| M1.c-einsatz | session_013TyqLGFSUprZvSiM1SjyMZ (fenêtre de Wilfrid ; sauvegarde demandée par M1 09:56Z) | a/rev-einsatzsteuerung-1111 @76816d8c6c | n°3 rendu (7b048964d2, rqvn) : lenteur NamensWahl, collision Disponenten, P026-1 derrière AUS tuer_nachtschicht_ende, double tap Planungsassistent. Reste : F12d (mock geo k341 → M1.r28), ps03:7 (après F22b). Gels SchichtDetail.jsx (C), 2 bancs (H). mig 415400–415799 | OUI | MOINS SENSIBLE | RAPPORT |

## 2. Postes FINIS (archivés)
| adresse | branche @tête | wagons rendus |
|---|---|---|
| M1.c-lohn2 | m1/c-lohn2-1111 @d0e30ea774 | lot 1 (lkq4), 2 (wj6v), 3 final (ntzh + rectificatif ug9v : train 30 non fusionné, merge-tree propre) — à fondre AVEC/APRÈS c-lohn1 |
| M1.c-stat | a/rev-statistik-1111 @75a62f2988 | n°5 à A, 2232 verts ; FAUTE C-STAT-08 styles.js chez A ; si VERDICT rouge → rouvrir |
| M1.t-mateam | a/rev-mateam-1111 @ebbae51d4b | n°3 à A (bus 20261111T094500Z) ; lot-m déjà fusionné, TeamMaB1.jsx résolu |

## 3. Postes EN FILE (sauvegardés, archivés, jamais rouverts) — dans l'ordre de priorité
| adresse | branche @tête | point d'arrêt / reste | niveau | mig |
|---|---|---|---|---|
| M1.c-kraft | m1/c-kraft-1111 @93a5980c83 | lot 1 rendu (vvqs, 70847ab99). Lots 2 (écrans) + 3 (magasin, « mit Lohn » → lohnabzugZielMonat, S-INDEX-12) verts 1355 : 0 MAIS eslint 1 erreur LeitstandBelege.jsx:239 → corriger puis RENDU ; rejuger les fichiers « tenus » ; lot 4 ; écrans. Bus : r25 n°15, F22b, P063-F5, P053-2/4, P033-F3/F4/F6 | SENSIBLE | 412200–412599 |
| M1.c-flotte | a/rev-fuhrpark-1111 @56830d528d ; a/rev-fahrgemeinschaft-1111 @916a0cf8b3 | 2 wagons rendus (0d1e9b4dda, 0fad43a98e), sans VERDICT. 15 fautes : 3 MAJEURES fahrgemeinschaft PR-dispo-c-01/02/03 (même véhicule/conducteur dans deux Fahrten, écrasement entre Disponenten), PR-dispo-c-04, P099-01/07, audit-knopf-ohne-grund, P069-05, PR-verw-c-09/10, P039 ; fuhrpark : PR-verw-c-08, P023-D1 (FuhrparkBereich.jsx:1959/1970/1992/2035 derrière AUS kraftstoff:geld_einsatzleitung_maske, décision adoptée). Migration 20261111308000 non posée | SENSIBLE | 415000–415399 |
| M1.c-antraege | m1/c-antraege-1111 @c2f5b6f124 ; a/rev-bestaetigung-1111 @931156d66d | wagons 1 (1a7c31dcf5) + 2 (zkjp) rendus ; bestaetigung rendu (migration 20261111310000 à poser). Fautes : 2w1s P051-F1, dfai PR-gf-c-14, 6fwb PR-gf-c-10, mpu5 PR-gf-c-16, rnxe F22b ; rwpd/9hnl/f98w (antraege/logic.js gelé lot J). Puis timeline.js, composants, CSS | SENSIBLE | 413400–413799 |
| M1.t-serveur | m1/t-serveur-1111 @8c3f446bb9 | point 1 rendu (vt9m, migration 20261111410000 à poser). Reste : point 4 anniversaires (20261111410100 prévu ; question : refus pour un Mitarbeiter sans compte), point 2 (FAUTE src/lib/files.js:18 → A.l-revue-a, banc .rouge à écrire) | SENSIBLE | 410000–410999 |
| M1.c-components | a/rev-components-1111 @0e38ae6966 | wagon b7218f2917 rendu (81u2) sans VERDICT ; P060-F1 part composant faite (effet attend src/lib/startWache.js → A.l-horsligne) ; banc navigateur lecteur/pad .wip.js jamais passé ; revue ~28 fichiers. Gels GeduldigesFeld (K), DateiVorschau (L) | SENSIBLE | 416600–416999 |
| M1.c-durch | a/rev-{durchfuehrung bca4c7ca2e, abschluss be812ca0f5, verlauf f8dad9fd57, ketten 8a7c859063, pflichten 3457393dda}-1111 | 5 wagons rendus, sans VERDICT ; verlauf : 3 bancs pglite rouges (h2 ×2, w4-reihenfolge) — correctif 2 lignes hors poste demandé à A ; migrations verlauf 304000–304300 non posées ; P021-F6 (b) PraesenzKontrolle.jsx:683-687 derrière AUS, (c) kontrolle.js:54-56 | SENSIBLE | 413800–414199 |
| M1.c-divers1 | a/rev-{stammdaten c200ebaad7, rechte 54ff9a3473, audit 714333d07f, suche 78992bd016, smart 7aeaf56ad8, assistent 7e81955648, todo fa4864f306}-1111 | 6 wagons rendus (odyt) ; todo RETENU (TeamAufgaben.jsx, hotfix) ; fautes PR-gf-l-01, audit-knopf (assistent), F22b smart 13, S-INDEX-17 rechte_katalog, PR-gf-c-01/02 à revérifier ; migration rechte 20261111303000 non posée | MOINS SENSIBLE (claude-opus-5 décidé par M1) ; rechte sensible | 417000–417399 |
| M1.c-divers2 | a/rev-{pwa 6c8e691c95, diagnose-demo 898c1bb529, phasec 607cc04e65, navigation 69359e10e1, gemeinsam 0512914331, erfahrung 89779c0193, anforderungen 64038d59f5, anschlaege 65507666d2, notation e178855386}-1111 ; m1/c-divers2-bootwache-1111 @b3822a4f97 | tout rendu (13 wagons + boot-wache r0ae + anforderungen n°3 1n7k). Reste : revue en profondeur pwa, navigation, schale (m1/c-divers2-1111 à créer), tutorial-integriert, demo, erfahrung, notation ; umstellungsNacht sur fuseau de l'appareil. Migration notation 20261111309000 non posée | SENSIBLE (pwa) | 417400–417799 |
| M1.c-projekte | a/rev-projekte-1111 @32d822ed1c ; a/rev-dokumentation-1111 @d96f9d5907 | lot 2 rendu par la fenêtre (9245263aa3, 0c9a1c5ecc) ; archivée par M1. Reste : revue en profondeur (Akte, Checkliste, Kontrolle ; livres, archive) | MOINS SENSIBLE | 414600–414999 |
| M1.c-ma1 | a/rev-maheute 0a18ef60fb, matabbar 70b0c741bd, mab3 9921755b78 ; m1/c-ma1-1111 @5615998092 | 3 wagons rendus ; fautes PR-ma-f-02, V-14, V-17, V-18, V-19 | MOINS SENSIBLE | 415800–416199 |
| M1.c-ma2 | a/rev-ma-design c013749f68, ma-profil 3ccfa85b97, ma-einreichen 0084c171c8 | 3 wagons rendus ; constats dans RAPPORT-a-rev-ma-design-1111.md ; FAUTE V-18/V-20 part App.jsx → A.u-app2 À ENVOYER ; V-25, V-12, V-20, V-26, PR-ma-f-03 MAJEUR, F22b ; jk1o, 452b, a1wa ; Team point 4 (attend 410100) | MOINS SENSIBLE | 416200–416599 |
| M1.t-notif | a/rev-notifications-1111 @b380568c79 ; a/rev-mitteilungen-1111 @c91a770bfa | 2 wagons rendus sans VERDICT ; 6 FAUTES dont S-KOMM-21 HAUTE (RAPPORT notifications). Gel mitteilungen/warteschlange.js (J) | MOINS SENSIBLE | 418200–418599 |

## 4. Wagons rendus à A par ce chef (08:56Z–09:54Z, bus)
9 c-divers2 (wrwk) · c-lohn2 lot 1 e82186615f (lkq4) · c-antraege 2 c2f5b6f124 (zkjp) · c-divers2 boot-wache 80d913c1b4 (r0ae, par la fenêtre) · t-serveur point 1 8c3f446bb9 (vt9m) · anforderungen n°2 41b1ab62ce (piou) → VERDICT lzex → n°3 64038d59f5 (1n7k, fait par le chef : merge train 30, MaFuerDich côté wagon) · phasec n°2 607cc04e65 (6mvb) · 6 c-divers1 (odyt) · diagnose-demo n°2 5cecdfcdba (r0od) puis n°3 898c1bb529 · c-lohn1 1 77e5ff822a (zr0c) · anschlaege n°2 65507666d2 + gemeinsam n°2 0512914331 (bclp) · c-lohn1 2 c0761bbedc (1nok) · c-lohn2 2 727a17d071 (wj6v) · c-material 2 de0e213479 (jzpf) + FAUTE App.jsx (ud83) · c-lohn2 final d0e30ea774 (ntzh, ug9v) · einsatzsteuerung n°3 7b048964d2 (rqvn) · c-material 3 9146b55df2 (q8uo).
Avant la relève (ancien chef) : a/rev-zeitbefund 87a72c5384 · a/rev-abwesenheit a9e0905ca9 · a/rev-projekte 9f392592fa · a/rev-dokumentation c4415be2c0 · a/rev-statistik 347b40470 · m1/c-kraft 70847ab99 · m1/c-antraege 1a7c31dcf5 · a/rev-bestaetigung 931156d66d.

## 5. Migrations prises (aucune posée par M1)
20261111410000 (t-serveur, rendue) · 410100 prévue (t-serveur, non écrite) · 20261111308000 (fuhrpark) · 20261111309000 (notation) · 20261111310000 (bestaetigung) · 20261111303000 (rechte) · 20261111304000–304300 (verlauf) · 20261111208000 (chat, sur rev-dispoteam). Plages libres par poste : colonne mig.

## 6. Interrupteurs AUS écrits (A bascule après preuve)
lohn:buero_freigabe_tueren · lohn:buero_korrektur_uhr (c-lohn1) · tuer_nachtschicht_ende (c-einsatz, P026-1) · kraftstoff:geld_einsatzleitung_maske (P023-D1, à écrire par c-flotte) · 2 interrupteurs pflichten (c-durch, rev-pflichten) · W1 notation (309000).

## 7. Décisions en cours / acquises
- Mietmaterial (sisj + qs4m) adoptée, codée (c-material wagon 2) ; dépend de la FAUTE App.jsx ud83.
- P023-D1 adoptée (masque € Kraftstoff Einsatzleitung, AUS) — non codée (c-flotte).
- public/boot-wache.js confié à M1.c-divers2 (fait).
- rev-dispoteam et rev-mateam : lot-m d'abord (A) ; mateam déjà résolu ; dispoteam au train 33.
- a/rev-todo-1111 retenu jusqu'au VERDICT du hotfix (TeamAufgaben.jsx).
- c-divers1 se rouvre en claude-opus-5 (M1) ; le reste en claude-opus-5-5.
- Règle : avant de rouvrir une adresse, get_session de l'ancienne ; si user_switched_model et au travail → ne pas rouvrir.
- Rouges de base levés au train 30, à ne plus signaler : k1676 « erneut_abgelehnt », v10.be-recettes-310, r34-kraftstoff ×2, josan-v2-001 ⑥, sceaux-morts ②, s01-quellen-register.

## 8. Note §7
Commits déjà poussés portant Co-Authored-By (avant la consigne), laissés sans force-push : c-lohn1 997d5846be, 83cdc879c2 ; c-lohn2 2 commits du lot 1 ; c-kraft 70847ab99 + lot 2 ; c-zeit 87a72c5384, 609b7bfd6, a9e0905ca9 ; t-dispoteam 16ee59ade, 4a4332ba0 ; t-serveur ada23df29e ; c-material jusqu'à 548453920d ; c-components d5960d3be, 3a6ab7a8e ; c-flotte fa9756f67, 0d1e9b4dda, 0fad43a98e.
