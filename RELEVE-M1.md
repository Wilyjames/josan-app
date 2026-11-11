# RELÈVE M1 → M2 (11.11, 09:57Z) — PROTOCOLE §9
Ordre de Wilfrid (09:50Z chez A, confirmé à M1 en direct ~09:56Z) : « Tout ton travail doit partir à M2. Toutes tes fenêtres doivent s'arrêter, enregistrer leur travail et faire la passation à M2. » M1 n'a plus d'usage jusqu'à 14 h.
Les ADRESSES restent M1.<poste> ; boîtes du bus et branches inchangées. Têtes ci-dessous = git ls-remote à 09:55Z ; les fenêtres poussent encore leur WIP : REVÉRIFIER par ls-remote avant de rouvrir. Détail par fenêtre : RELEVE-M1.chef-modules.md (m1/chef-modules-1111), RELEVE-M1.chef-lots.md (m1/chef-lots-1111), RELEVE-M1.chef-revues.md (m1/chef-revues-1111), relevé du routage (m1/chef-routeurs-1111 @f3ebdca1df). Chaque branche porte son RAPPORT-<branche>.md avec POINT D'ARRÊT.
Base : origin/coord/train-ecrans-5 @fddbebab1e (express 30b en prod 09:26Z). Train 31 visé par A 10:30Z.

## 1. Postes par priorité (S = sensible Opus 5.5 ; N = moins sensible Opus 5)
| # | adresse | niveau | branche @tête | état / point d'arrêt | reste |
|---|---|---|---|---|---|
| 1 | M1.lot-l1 | S | m1/lot-l-f-l2-2-1111 (à créer depuis fddbebab1e si absente) ; a/lot-l-sicherheit-1111 @5aaebd3453 | URGENT F-L2-2 : fuite app_state_eigen_lesen('state:antraege') entre homonymes, EN PROD selon A. Wagon détaché : migration 20261111419500 SEULE, derrière AUS lot_l.antraege_eigen_strikt. Pas encore poussé à 09:55Z. | finir, banc, RENDU à A ; puis lot L : migrations 111000–111400 derrière AUS avant le train 32 ; RENDU 17/17 ; revert ca9c91d7b4 fait par l'assembleur de A, pas de fusion du train dans L |
| 2 | M1.t-dispoteam | S | m1/t-dispoteam-hotfix-1111 @abaa8e0c95 (hotfix JSX RENDU à A pour le train 31) ; a/rev-dispoteam-1111 @55cf4cfebf | hotfix : fait. Suite : P047-F1, Team points 1/8/10 (~55 %). Non traités : HOTFIX-TEAM-CSS-4 (« + Vollbild » collé au titre, patch + banc fournis par M2.hotfix-team-css), 2 contrastes kommRahmen.css (l. 496, l. 209), PR-tl-l-02 (18 rpc par ouverture, KommTeam.jsx:568/571/646) | oui |
| 3 | M1.lot-j | S | a/lot-j-geld-sicht-1111 @3497aac926 | merge 30b, banc d'écriture AUS pour 109100 (~55 %) | banc, RENDU train 32 |
| 4 | M1.lot-k (+ lot G) | S | a/lot-k-paie-reste-1111 @e9eedd5134 ; a/lot-g-offline-nummern-1111 @79abc11cda | K 80 % (banc entier après merge train 30) ; G : train fusionné, conflit klaerung.js résolu, bancs en cours. M2.v18 : P098-1 (MAJEUR paie) et P098-6 corrigées (762f61378, 0fe48b43f) mais HORS du wagon déclaré 9d7684a035 → refaire le RENDU à la tête | RENDU K puis G |
| 5 | M1.lot-c | S | a/lot-c-sid-1111 @95bb9d46d9 | en file, jamais rouvert depuis 08:52Z ; lignes App.jsx → A (file n°6) | oui (dernier du train 32) |
| 6 | M1.lot-h | N | a/lot-h-banc-rapide-1111 @56260f1a24 | wagon rendu = c7a39fe284 (pas la tête), migration 301000 ; reste ~50 % (banc « après » tranches 2–6) | oui |
| 7 | M1.c-lohn1 | S | m1/c-lohn1-1111 @7f0eb72214 | 55 %, wagon 2 rendu ; MAJEURES S3, S1, Z1, N1, N2. Non traité : PR-lohn-l-02 (azkAuszahlungMonat.js:219-234 quadratique) | oui |
| 8 | M1.c-lohn2 | S | m1/c-lohn2-1111 @d0e30ea774 | FINI, wagon final rendu ; à fondre avec ou après c-lohn1 | non |
| 9 | M1.c-material | S | m1/c-material-1111 @4ce178a361 | 50 %, wagon 2 Mietmaterial rendu (décision Mietmaterial ci-dessous). Non traité : S-FLOTTE-08b (Kaution) | oui |
| 10 | M1.r29a | S | a/corr-verwaltung-1111 @4815b5e285 | wagon 4 (dernier) @0b6555905a annoncé « poste 29 fini » — à VÉRIFIER (tête plus récente) puis pousser à A. M2.v18 : 8 fautes du parcours 096 hors wagon → le wagon final doit les porter | vérifier + RENDU |
| 11 | M1.r27 | S | a/rev-papierkorb-1111 @cb3edd8c2c | domaine vert (2388 tests), gardes en cours, fusion fddbebab1e à faire (conflit prévu sur le manifeste des migrations : garder 302000 et 419120), puis WAGON | oui |
| 12 | M1.r28 | S | a/rev-unterkunft-1111 @504ea60e85 | ~50 % ; wagon r28-1 rendu @37d6294bc6. Non traités : S-CHANTIER-16/17 (repository.js:61, :1700) ; mock k341 attendu par c-einsatz (F12d) | oui |
| 13 | M1.r30a | S | a/rev-datencenter-1111 @5cfd674911 | ~50 %, banc entier puis wagon | oui |
| 14 | M1.c-zeit | S | a/rev-zeitbefund-1111 @8d112aa721 ; a/rev-abwesenheit-1111 | rouverte 09:50Z seulement : fusion prod, build, puis wagon 2 (P022-1/2/3) | oui |
| 15 | M1.t-chat | S | a/rev-chat-1111 @4c7a353a1a | revue chat en cours (fenêtre dont Wilfrid a changé le modèle) | oui |
| 16 | M1.c-einsatz | S | a/rev-einsatzsteuerung-1111 @76816d8c6c | lots 1–3 rendus (n°3 @7b048964d2) ; ARCHIVÉE 09:54Z. Attend des tiers : F12d (diff complet dans le RAPPORT) après mock k341 de r28, épingle S128-6, fonte a/q-f22b-1111 → ps03:7, VERDICT lot C → SchichtDetail.jsx | plus tard |
| 17 | M1.t-mateam | S | a/rev-mateam-1111 @ebbae51d4b | FINI, n°3 rendu, lot-m fusionné ; archivée | non |
| 18 | M1.r25 | N | a/corr-g3-divers-1111 @28c8e4967b | en file. M2.v18 : P094-03/04/05 (3 MAJEURES Material) HORS du wagon déclaré 17aab2113b → nouveau RENDU | oui |
| 19 | M1.r30b | N | a/rev-dateien-1111 @c0e04acd4e | en file (wagon 188a4bbf69 rendu avant l'arrêt) | oui |
| 20 | M1.r24 | N | m1/r24-1111 @9da620d211 (lit a/rev-lib-1111) | TROUVE seulement ; constats R24-08…26 peut-être jamais envoyés à A : vérifier et envoyer | oui |
| 21 | M1.r23 | N | a/mod-tutorial-1111 @aa7ba1d191 | audit tutorial, en file | oui |
| 22 | M1.r32 | N | a/parcours-090-1111 @e0a944f530 | parcours 090 à refaire ; rien de neuf de M1 (pilote Playwright inachevé, non poussé, sans valeur) ; P090-01 déjà routée (loupe) | oui |
| 23 | file modules | S sauf c-divers1 N | m1/c-kraft-1111 @93a5980c83 · a/rev-fuhrpark-1111, a/rev-fahrgemeinschaft-1111 (c-flotte) · m1/c-antraege-1111 @c2f5b6f124, a/rev-bestaetigung-1111 · m1/t-serveur-1111 @8c3f446bb9 · a/rev-components-1111 · c-durch (a/rev-durchfuehrung, -abschluss, -verlauf, -ketten, -pflichten) · c-divers1 (a/rev-stammdaten, -rechte, -audit, -suche, -smart, -assistent, -todo) · c-divers2 (m1/c-divers2-bootwache-1111 @b3822a4f97 + 9 a/rev-*) · c-projekte (a/rev-projekte, a/rev-dokumentation) · c-ma1 (m1/c-ma1-1111 @5615998092) · c-ma2 · t-notif (a/rev-notifications, a/rev-mitteilungen) | toutes sauvées et archivées avant 09:30Z, wagons rendus (voir etat). Non traités : S-FLOTTE-03c (masque € P023-D1, FuhrparkBereich.jsx:1959/1970) ; S-CHANTIER-11/12/13 et 088-1 (dokumentation) ; PR-off-f-01/03/04 (public/sw.js, boot-wache.js → c-divers2) ; P100-05 (c-durch, banc rouge 3/4 sur f8dad9fd5) ; t-serveur : Team points 4, 8 | oui |
| — | FINIS | — | a/rev-ln-1111 @57a0da56da (n°26) · a/rev-koordination-1111 @8d00163456 (n°31) · a/rev-statistik-1111 @75a62f2988 · routage n°15–17 complet | Non traités arrivés après la fin : S-CHANTIER-14/15 (ln/hooks.js:706, repository.js:264), SAKRA kanalRepository.senden sans clé d'idempotence (→ ln) ; PR-dispo-l-04 et P098-4/07/08 hors wagon b566f39087 (statistik : refaire le RENDU à 970706d35) | petits restes |

## 2. Chefs (à archiver par M1 quand leur RELEVE est poussée)
M1.chef-modules session_013TyqLHN5rozDH8MhEVjt4J · M1.chef-lots session_013TyqLGUgi8gj1gNkLmUtqE · M1.chef-revues session_013TyqLFejRgWMz4EwfT78qn. Sessions des fenêtres : annuaire/M1.md (bus). M2 les remplace par ses propres chefs ou tient les postes en direct.

## 3. Migrations (plage M1 20261111410000–419999 ; A pose)
Découpage : modules 410000–418999 · revues 419000–419499 · lots 419500–419799 · M1 419800–419999. Connues : 410000 (t-serveur, Team point 1, rendue) · 419120 (r27 papierkorb) · 419500 (F-L2-2, à rendre). Vérifier « ls supabase/migrations | grep 2026111141 » sur chaque branche avant d'en prendre une neuve. Anciennes gardées : 301000 (lot H), 302000 (papierkorb), 307100 (G3), 310000 (bestaetigung), 109100 (lot J), 111000–111970 (lot L).

## 4. Interrupteurs AUS écrits ou décidés
lot_l.antraege_eigen_strikt (F-L2-2) · kraftstoff:geld_einsatzleitung_maske (P023-D1) · un interrupteur unique « loupe sans droit » (chez A.l-p030) · ceux des lots J et L (voir leurs RAPPORT).

## 5. Décisions de M1 (toutes adoptées, ne pas rouvrir)
- Mietmaterial : vue Buchhaltung inchangée (décision n°34) ; Kaution suivie (offen/erstattet + date), hors coûts, visible aux seuls profils mieteGeldSicht, sans migration, fichiers neufs mieteKaution.js / mieteEnde.js ; fin de Baustelle : le plan l'emporte tant qu'il a un jour ≥ aujourd'hui, sinon « Archivieren » ; signal lecture seule « Baustelle nicht (mehr) im Plan ».
- P023-D1 : € Kraftstoff masqués à l'Einsatzleitung aussi dans Wochenplan (App.jsx, A) et Fuhrpark, derrière AUS.
- Loupe sans droit : P090-01 + P060-F3 + P040-02 = P082-3, src/lib/globalSuche.js, une correction, un AUS, chez A.
- Propriétaires : src/ma → M1.c-ma1 ; src/diagnose → M1.c-divers2. Porteur du lot G = M1.lot-k. Lot M porté par le chef des lots si rouge.
- A a tranché : V-30 laissé ; V-31 au plan sans travail.
- Règle : aucun commit avec ligne Co-Authored-By ni nom de modèle ; les commits déjà poussés qui en portent sont laissés (aucun force-push).

## 6. Ce que M1 attend de A
VERDICTS des wagons rendus (≈40, liste dans etat/M1.md et les RELEVE des chefs) ; train 31 : hotfix JSX @abaa8e0c95, verwaltung, papierkorb ; pose de 410000 et 419500 ; correction loupe ; fautes styles.js routées (R29A-10, H7, V-04, C-STAT-08).

## 7. Annexes
- ETAT-M1.md : dernier état publié, avec l'historique des battements.
- ANNUAIRE-M1.md : adresse → session → branche.
- TETES-0955Z.txt : têtes ls-remote des branches m1/*, a/rev-*, a/lot-*, a/corr-*.

## 8. MISE À JOUR 10:03Z — TOUTES LES FENÊTRES ONT POUSSÉ ET SONT ARRÊTÉES (sauf t-chat). Ces têtes REMPLACENT celles du §1.
Vérifié par M1 sur origin (git ls-remote / fetch) :
| adresse | branche @tête finale | point d'arrêt (détail dans le RAPPORT de la branche) |
|---|---|---|
| M1.lot-l1 | m1/lot-l-f-l2-2-1111 @06c33dbabb | WAGON urgent F-L2-2 RENDU à A par M1 à 10:01Z (bus …M1-A-ypmv) : migration 419500 derrière AUS read_from.antraege_eigen_strikt, 1 devant / 0 derrière fddbebab1e, merge-tree propre ; banc du wagon 7/7, 47 bancs voisins verts ; banc entier 6 tranches et build NON faits |
| M1.lot-l1 | a/lot-l-sicherheit-1111 @5f0bedd5b4 | dans l'ordre : (1) 111000–111400 derrière des AUS (rien commencé) ; (2) rejouer les rouges des tranches 1–3, puis tranches 4–6 et build ; (3) RENDU L 17/17 sans fusionner le train 30 |
| M1.lot-k | a/lot-k-paie-reste-1111 @c7ae00aab6 | tranches 1–2 vertes sur la tête fusionnée, 3–6 à jouer, puis RENDU (wagon doit porter P098-1 et P098-6) |
| M1.lot-k (lot G) | a/lot-g-offline-nummern-1111 @febf62e907 | fusion du train 30 faite, registre 0 écart, bancs à finir |
| M1.lot-j | a/lot-j-geld-sicht-1111 @b0a1c359f1 | banc d'écriture AUS de 109100 : ROUGE (règle schreiben/ohne de state:material) — voir RAPPORT |
| M1.t-dispoteam | m1/t-dispoteam-hotfix-1111 @d620dbcf30 ; a/rev-dispoteam-1111 @ebd16172cc | reste : train 31, P037-F3, F22b, Team 1/8/10, HOTFIX-TEAM-CSS-4, contrastes, PR-tl-l-02 |
| M1.c-lohn1 | m1/c-lohn1-1111 @c831b03764 | wagon 3 (MAJEURES) NON rendu : rejouer les bancs après le recompactage de buero.js, fusionner fddbebab1e, RENDU |
| M1.c-material | m1/c-material-1111 @4ce178a361 | ce WIP corrige une régression du wagon 3 (QR-Code neu/ändern) : le rendre avec ou avant le wagon 3 ; demande App.jsx à passer à A |
| M1.c-zeit | a/rev-zeitbefund-1111 @8d112aa721 ; a/rev-abwesenheit-1111 @c23e0c9195 | fusion du train, build, bancs, wagon 2 (P022-1/2/3) : tout reste à faire |
| M1.r29a | a/corr-verwaltung-1111 @0444ff6f9f | WAGON FINAL relayé à A (bus …na0d), train 30 fusionné, 2853 verts — poste fini sauf VERDICT |
| M1.r27 | a/rev-papierkorb-1111 @cb3edd8c2c | wagon @5095b4489b relayé à A (migration 419120) ; patch F22b à poser après la fonte de a/q-f22b-1111 |
| M1.r30a | a/rev-datencenter-1111 @666f8dd46c | banc entier : tranche 1/6 verte ; tranches 2–6 puis wagon |
| M1.r28 | a/rev-unterkunft-1111 @504ea60e85 | P039-3/4, PR-verw-c-05/06, mock k341 faits ; 4 rouges liens.test.js à vérifier ; banc + WAGON r28-2 |
| M1.c-einsatz | a/rev-einsatzsteuerung-1111 @76816d8c6c | attend des tiers (F12d : le mock k341 de r28 est maintenant fait) |
| M1.t-chat | a/rev-chat-1111 @0d9b037753 (à 09:55Z) | ENCORE VIVANTE chez M1 : session_013TyqLJPwmJt6K3UedV224H, sur ordre direct de Wilfrid (« Continu »). M2 NE LA ROUVRE PAS tant qu'elle pousse ; si sa branche ne bouge plus depuis 15 min, la reprendre à sa tête |
Relèves des chefs : m1/chef-modules-1111 @fe1b33d2ea · m1/chef-revues-1111 @06d8dd4fd0 · m1/chef-lots-1111 @8691b2e285 (lot-l1 : voir les lignes ci-dessus, plus récentes).
Sessions de M1 archivées : toutes sauf le coordinateur, M1.chef-lots (en cours d'archivage) et M1.t-chat.
Règle pour M2 : on CONTINUE chaque poste à la tête ci-dessus et au POINT D'ARRÊT de son RAPPORT ; rien n'est repris à zéro.

## 9. Correctif 10:04Z
- Tête finale du lot L : a/lot-l-sicherheit-1111 @5f0bedd5b4 (et non 8215c513bc). Relève du chef des lots : m1/chef-lots-1111 @8691b2e285.
- Le wagon F-L2-2 (m1/lot-l-f-l2-2-1111 @06c33dbabb) a été rendu TROIS fois à A sous la même tête (M1 …ypmv, chef-lots …pzxy, lot-l1 → A.file …dhzx) : c'est un seul wagon.
- File des lots jamais rouverte : lot-c @95bb9d46d9, lot-h @56260f1a24 (wagon c7a39fe284), lot-m @e970f0207c.

## 10. 10:07Z — M1.t-chat aussi transmise (ordre de Wilfrid dans sa session)
a/rev-chat-1111 @a2551064e2 ; code identique à 0d9b037753 (wagon n°3 RENDU à A, bus 20261111T095648Z). Patch du lot lenteur L1 (24,76 → 0,39 ms par frappe sur un fil de 300) collé dans le RAPPORT §12, NON commité : 6 bancs rouges, cause écrite. Non traité : contrat pièces jointes (bus 20261111T035716Z). Session archivée : M2 peut rouvrir M1.t-chat. Plus AUCUNE fenêtre vivante chez M1.
