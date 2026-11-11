# RELÈVE M1.chef-modules (PROTOCOLE §8) — 11.11
Chef : session_013TyqLHN5rozDH8MhEVjt4J (Opus 5.5), remplace session_013TyqLJGuMDLy2HRZYdCnDe (échoué pendant l'arrêt de 03:58–08:30Z, sans relève écrite).
Quota : 3 fenêtres vivantes à la fois (plafond du compte M1 : 15). Battement : send_later 10 min « Bus M1.chef-modules 10 min ».

## Fenêtres (fenêtre → ancienne session → branche(s) → tête origin → point d'arrêt → fautes non traitées → niveau → état)
| fenêtre | ancienne session | branche(s) | tête | point d'arrêt | fautes non traitées | niveau | état |
|---|---|---|---|---|---|---|---|
| M1.t-dispoteam | …LFEWQT8LozSkZhpfF9 (archivée) | m1/t-dispoteam-hotfix-1111 ; a/rev-dispoteam-1111 | b8531bcfd9 ; 9101e07cdc | hotfix : rien corrigé, outil de captures prêt ; suite points 1→4 + TeamAufgaben.jsx:52 | 12 (05oy, 49lr, mcvh, 9yqi, e8tj, 6hw7, 8j8c, ed8j, 5xhj, 3r0q, n2g0, 0bgk) | SENSIBLE | ROUVERTE 08:53Z session_013TyqLESZR3YmNmdTD6kKdK (Opus 5.5) |
| M1.c-divers2 | …LGgLw8ekgXtn6oHh92 (archivée) | a/rev-{pwa 95de7f3adf, diagnose-demo 9a1a029c01, phasec 791699374e, navigation 69359e10e1, gemeinsam d26b065875, erfahrung 89779c0193, anforderungen 642abf7c94, anschlaege 5c00910040, notation e178855386}-1111 | voir colonne branche | 9 branches vertes, 0 derrière le train, aucun RENDU envoyé | 5 (h8gd boot-wache, u62l, dur6, j2yt, x26l) | SENSIBLE (boot-wache hors ligne) | ROUVERTE 08:55Z session_013TyqLHMg47wEo8HEBgGG4s (Opus 5.5) ; 9 wagons rendus par le chef |
| M1.c-lohn1 | …LJb7yJnVdDJBZRzyww (archivée) | m1/c-lohn1-1111 | 00553d4287 | lot 1 Büro WIP : 2 rouges lohn + 2 eslint, interrupteur lohn:buero_freigabe_tueren AUS ; ~20 fautes sondées dont 5 MAJEURES | 7 utiles (4zvd, 8bjw, hqlk, yxti, o4wg ; sans objet 4pi1/n4pe, qw3w/efft) | SENSIBLE | ROUVERTE 08:58Z session_013TyqLF2ZZMu7qiYqP9W44p (Opus 5.5) |
| M1.c-lohn2 | …LFr6npNUWhgw8i72fx (archivée) | m1/c-lohn2-1111 | e82186615f | lot 1 vert (3197 : 0) RENDU par le chef 08:57Z (…lkq4) ; suite P068-F2 | 2 (m7v9 P068-F2, md4q P098-5 à transmettre) | SENSIBLE | ROUVERTE 08:58Z session_013TyqLFDkWDPLj2ZpcaPgMG (Opus 5.5) |
| M1.c-material | …LECAEPKxTdGjJ8udA3 (archivée) | m1/c-material-1111 | 27c628f38c | wagon 1 rendu à A (…lqfv, 156b79e9c8) ; Mietmaterial tranché, RIEN codé (mieteKaution.js, mieteEnde.js neufs + MaterialMiete.jsx) ; relectures profondes coupées ; 390/820 non mesurés | 5 (zey6 part MaterialMaBereich.jsx:259, qdn6 faite à acquitter, xmeb, 0bvp, ap23) + ouvertes P024-05, P024-08 | SENSIBLE | en attente (quota) |
| M1.c-kraft | …LEXECp6tBoPRzm58Ja (archivée) | m1/c-kraft-1111 | 93a5980c83 (wagon 1 70847ab99 rendu) | lots 2 (écrans) + 3 (magasin, « mit Lohn » → lohnabzugZielMonat, S-INDEX-12) verts 1355 : 0, mais eslint 1 erreur LeitstandBelege.jsx:239 → RENDU après eslint 0 ; puis rejuger fichiers tenus, lot 4, écrans | r25 n°15, F22b, P063-F5, P053-2/4, P033-F3/F4/F6 | SENSIBLE | en attente (quota) |
| M1.c-zeit | …LGtVBQGtixVfyJr1sB (archivée) | a/rev-zeitbefund-1111, a/rev-abwesenheit-1111 | 58a8a92199, c62a4b5a2a | wagon 2 zeitbefund (P022-1/2/3, 1925 tests : 0) prêt mais build à rejouer avant RENDU ; kontrollen.test.js épingle les lignes de Zeiterfassung.jsx et repository.js (remplacer, pas insérer) | F22b 19f0, PR-gf-c-15 repx, P025-F7 tgvr+o6tj (déjà dans 2ac103a6e ?), P021-F6 → M2.s-paie, P052-1/2/3 non routées | SENSIBLE | en attente (quota) |
| M1.c-antraege | …LH6zWWRgkeyyMmRiBz (archivée) | m1/c-antraege-1111, a/rev-bestaetigung-1111 | c2f5b6f124, 931156d66d | wagon 2 (L1, F1) vert RENDU par le chef 09:00Z (…zkjp) ; suite : fautes, timeline.js, composants, CSS | 8 (2w1s P051-F1, dfai PR-gf-c-14, 6fwb PR-gf-c-10, mpu5 PR-gf-c-16, rnxe F22b ; rwpd/9hnl/f98w attendent lot J) | SENSIBLE | en attente (quota) |
| M1.t-serveur | …LGpECmg1tYHEjgVguG (archivée) | m1/t-serveur-1111 | 8c3f446bb9 | point 1 (migration 410000) RENDU par le chef 09:01Z (…vt9m) ; reste point 4 (410100 anniversaires) et point 2 (FAUTE files.js:18 → A.l-revue-a) | 0 | SENSIBLE | en attente (quota) |
| M1.c-components | …LEa7qcU2kUgkHBRZPp (archivée) | a/rev-components-1111 | 0e38ae6966 | wagon b7218f2917 rendu à A (…81u2), pas de VERDICT ; P060-F1 partie composant faite (StartWache passe offline ; effet attend src/lib/startWache.js → A.l-horsligne) ; banc navigateur lecteur/pad .wip.js jamais passé ; revue de ~28 fichiers non commencée | 0 | SENSIBLE | en attente (quota) |
| M1.c-flotte | …LENrRGnpGKC6RUisru (archivée) | a/rev-fuhrpark-1111, a/rev-fahrgemeinschaft-1111 | 56830d528d, 916a0cf8b3 | 2 wagons rendus (0d1e9b4dda, 0fad43a98e), pas de VERDICT ; aucune correction écrite depuis ; CSS 10/11 écrans fuhrpark faits | 15 dont 3 MAJEURS fahrgemeinschaft (PR-dispo-c-01/02/03 collisions), P023-D1 derrière AUS, audit-knopf-ohne-grund | SENSIBLE (collisions + masque €) | en attente (quota) |
| M1.c-durch | …LG6m6DoJceZyakxnqQ (archivée) | a/rev-{durchfuehrung bca4c7ca2e, abschluss be812ca0f5, verlauf f8dad9fd57, ketten 8a7c859063, pflichten 3457393dda}-1111 | voir branche | 5 wagons RENDUS à A par la fenêtre (avant l'arrêt), aucun VERDICT ; verlauf : 3 bancs pglite rouges (h2 ×2, w4-reihenfolge) — correction 2 lignes hors poste demandée à A ; revue profonde non commencée | P021-F6 (b) PraesenzKontrolle.jsx:683-687 derrière AUS, (c) kontrolle.js:54-56 | SENSIBLE | en attente (quota) |
| M1.c-stat | …LJ137QCYMVsuU4JoUK | a/rev-statistik-1111 | 347b404703 | — | 5 | MOINS SENSIBLE | à sauvegarder |
| M1.c-projekte | …LExtYE6onUMCi3v7rR | a/rev-projekte-1111, a/rev-dokumentation-1111 | 9f392592fa, c4415be2c0 | — | 8 | MOINS SENSIBLE | à sauvegarder |
| M1.c-einsatz | …LGFSUprZvSiM1SjyMZ | a/rev-einsatzsteuerung-1111 | c517120a08 | — | 3 | MOINS SENSIBLE | à sauvegarder |
| M1.c-ma1 | …LGFQzwH6A4wx744HUD | a/rev-maheute 4f… , matabbar 8ea868ba3b, mab3 4f7e72ad9d | — | — | 1 | MOINS SENSIBLE | à sauvegarder |
| M1.c-ma2 | …LH6k8TgzhDZ7vRk3Uo | a/rev-ma-design a1d601ee4c, ma-profil dee425c598, ma-einreichen e5814ebb6b | — | — | 2 | MOINS SENSIBLE | à sauvegarder |
| M1.c-divers1 | …LG8JNJTAxdG7vVa29e | a/rev-{stammdaten 43246066d8, rechte ca7709ef22, audit 2f5b3a6dcc, suche 8430358de2, smart 3c27200dc3, assistent 2732fc0b2d, todo 25e755ef63}-1111 | — | sauvegarde demandée 09:02Z | 8 | SENSIBLE (rechte) | à sauvegarder |
| M1.t-chat | …LJPwmJt6K3UedV224H | a/rev-chat-1111 | 164fb234c4 | — | 3 | MOINS SENSIBLE | à sauvegarder |
| M1.t-notif | …LJEwGrGxQzx3eXL1Gx | a/rev-notifications-1111, a/rev-mitteilungen-1111 | ae0164ec6a, 787f0a1060 | — | 4 | MOINS SENSIBLE | à sauvegarder |
| M1.t-mateam | …LHHqsbYRdo642V68eX | a/rev-mateam-1111 | c240e93636 | — | 4 | MOINS SENSIBLE | après train 31 (contre lot-m) |

## Décisions du chef
- 08:55Z : public/boot-wache.js (FAUTE h8gd de A.l-horsligne) est confié à M1.c-divers2 (démarrage/pwa ; A l'a adressée là), wagon seul m1/c-divers2-bootwache-1111.
- Les 9 wagons verts de c-divers2 sont rendus à A par le chef (pas par la fenêtre).

## Wagons rendus à A par ce chef
- 08:56Z 9 wagons c-divers2 (…wrwk) · 08:57Z c-lohn2 lot 1 e82186615f (…lkq4) · 09:00Z c-antraege wagon 2 c2f5b6f124 (…zkjp) · 09:00Z c-divers2 (fenêtre) WAGON boot-wache 80d913c1b4 (…r0ae) · 09:01Z t-serveur point 1 8c3f446bb9 (…vt9m) · 09:03Z anforderungen n°2 41b1ab62ce (…piou) · 09:04Z phasec n°2 607cc04e65 (…6mvb).
- 09:05Z : M1 sauvegarde et archive lui-même t-mateam, t-notif, t-chat, c-ma2, c-ma1, c-einsatz, c-stat, c-projekte et me passe les têtes.
- Quota porté à 4 par M1 (08:49Z).

## Wagons rendus à A (avant l'arrêt, par l'ancien chef — suivre leur VERDICT)
a/rev-zeitbefund-1111 87a72c5384 · a/rev-abwesenheit-1111 a9e0905ca9 · a/rev-projekte-1111 9f392592fa · a/rev-dokumentation-1111 c4415be2c0 · a/rev-statistik-1111 347b40470 · m1/c-kraft-1111 70847ab99 · m1/c-antraege-1111 1a7c31dcf5 · a/rev-bestaetigung-1111 931156d66d.
