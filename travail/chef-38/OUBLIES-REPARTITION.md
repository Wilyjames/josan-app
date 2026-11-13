# Oubliés de la campagne → train 38 (réponse à M4 …thjk) — M1.ba-24, 13.11 17:58Z
Base des essais : a/train38-1113 @7b6b62097c. Merge à blanc de chaque tête : travail/chef-38/OUBLIES-merge-tree-7b6b.txt (conflits HORS fichiers de chaîne, migrations ajoutées, nb de fichiers, nb de fichiers protégés App.jsx/styles.js/roles.js/src/lib).
RÈGLE : TOUT va au 38 (ordre du propriétaire). Un wagon qui n'a pas son RENDU vert (4 bis + colonne prod + nav + contrôle visuel des écrans) quand le reste est prêt sort AU 39, motif écrit — on ne retient pas tout le train pour un wagon.
Migrations à anciens numéros : A.mig donne les nouveaux (> 432670) ; git mv corps inchangé, par le porteur.

| # | lot | tête | à blanc sur 38 | migrations | porteur | note |
|---|---|---|---|---|---|---|
| 1 | T48 Bautagebuch v2 | m1/ba-20-t48-v2-1113 @5eb5aae7b2 | ETAT-CIBLE (UNION) | 432260 → neuf | R1 (renfort) | ba-20 archivée |
| 2 | T18 sauvegardes (wagon) | m1/t18-sicherung-1113 @cb8000f4a5 | manifest (UNION) | 401800/810/820 → neufs | M1.ba-24 | orphelin à moi ; heure de Berlin à vérifier |
| 3a+3b | A2' + fileindex Dispo | m1/ba-24-fileindex-dispo-37-1113 @032f92d0c0 (contient A2') | c-eventlog ⑤, w4-reihenfolge, manifest | 431440, 432350 → neufs | M1.ba-24 | c-eventlog : acte de registre au gel |
| 3c | masque Verlauf des sortis | m2/a2-droits-verlauf-1113 @7c8cb15515 | w4-reihenfolge, manifest | 432360 → neuf | M2.a2-droits | RENDU vert …x9sr |
| 4 | R2 purge | m1/ba-19-t38r16-1113 @b909d071fb | manifest | 432380 → neuf | R1 | ba-19 archivée |
| 5a | A2-sql mineures 06-29 | m2/a2-sql-mineurs-1113 @1ca9669763 | ETAT-CIBLE, manifest | 432420…432520 (10) → neufs | R2 (renfort) | a2-sql archivée ; RENDU …x2f1 ; 63 nav |
| 5b | a2-partiels 06 + mineures | m2/a2-partiels-mineures-1113 @12a982274a | 22 CONFLITS de code (LohnBereich, ketten/repository, befehle.metier, abschluss/logic…) ; 2 fichiers src/lib | 432300 → neuf | R3 (renfort) | LOURD : merge 38 + jetons src/lib ; sinon 39 |
| 5c | a2-modules mineures | m2/a2-modules-min-1113 @ebd47be25b | aucun | — | M1.ba-24 | 3 fichiers |
| 6 | L07 Josan G3 | m3/josan-g3-37-1113 @d631e38201 | AssistentFrage.jsx, handeln.js ; 5 fichiers protégés | — | M3.josan37 (ou R3) | jeton App.jsx (2 remplacements) + 2 rouges nav à expliquer |
| 7a | T33-38 | m3/t33-38-1113 @3b47743b84 | aucun | — | M3.tuto37 | |
| 7b | T28 | m3/t28-37-1113 @c8d52e866e | aucun ; 1 protégé | — | M3.css37b | 2 rouges neufs à régler |
| 7c | T10 Kaution | m1/ba-22-T10-37-1113 @15b3c7ea53 | aucun | — | M1.ba-22 | OUI au 38 (réponse attendue par ba-22) |
| 8 | uk-06/07 (b) | m1/ba-13-uk0607-37b-1113 @b7925f6002 | aucun | — | M1.ba-24 | 3 fichiers |
| 9 | ba-05 wagon 2 (K-01, R-02) | @c33b1dec9b (sans branche) | aucun | — | R1 | 27 fichiers ; branche à créer |
| 10 | cloche client / lot j nurLesen / T01 warteschlange / ba07-07 / wocheArchivieren idem | @c5090fbb01 / @a00889dcc4 / @db2c8225ea / @9c03195c94 / @e07f9f82cd | T01 : ArbeitsunfallMelden.jsx ; ba07 : kein-modell-netz-16 ; autres aucun | cloche : 428000/430100 DÉJÀ dans l'arbre | M1.ba-24 | petits ; lot j touche 1 protégé |
| 11a | l-audit-mix | @2c0d64cc2 (sans branche) | dates.js, echtzeitKarte.js ; 15 fichiers protégés | — | R4 (renfort) | LOURD src/lib : jetons + s-lib37 ; sinon 39 |
| 11b+c | ba-06 (aup-uk-01/02, dt-01) + B3 | m1/ba-06-verwaltung-1111 @5ca5f3908c ; @30acf0350d | ba-06 : 3 conflits (BaustellenPostfach.jsx, sim5-t6u…, rapport) | — | R1 | |
| 12 | A2-ma-19 | m1/a2-ma-fix-1113 @c246ac39fc | aucun | — | M1.a2-ma | 2 épingles OUI M4 si état prod 37 |
| 13-15 | PAIE : Lohn A–G, l-audit-lohn 1/2/3, s-lohn04 (ba-03 lot 1, paie, paie-rouges, C6, É1, fzteam2, lohn-04, Q6, ba-03/03b) | voir OUBLIES-merge-tree | backendFlag.js, vertrag.js, dates.js, echtzeitKarte.js, rechte.js, LohnBereich.jsx ×3, LnDossier… ; jusqu'à 15 fichiers protégés | 420700, 431250/431260 → neufs | R4 + R5 (renforts) | sensible : chaque clé AUS, jetons src/lib un par un (s-lib37), aucune correction par SQL ; ordre : ba-03 lot1 → paie → paie-rouges → C6 → Lohn A–G → l-audit-lohn ; sinon 39 en bloc |
| 16 | AV-02 / AD-2 / AD-3 | m2/zero-verwaltung-av-1111 @85772f5042 | logic.js, repository.js | — | R2 | décision propriétaire 11.11 21:47 |

RENFORTS demandés (fenêtres neuves, Opus 5.5 nommé) :
- R1 : petits orphelins sans porteur vivant (T48, R2 purge, ba-05 w2, ba-06 + B3).
- R2 : A2-sql mineures (10 migrations) + AV-02.
- R3 : a2-partiels 06 + mineures (merge lourd) ; L07 si M3.josan37 n'est pas là.
- R4 + R5 : paie (13-15) et l-audit-mix (src/lib, jetons).
- R6 : bancs — parts gp-04..07 de la suite @9075 et, au gel, la suite entière de la tête finale.
Moi : T18, fileindex+A2', a2-modules, uk-06/07, groupe 10, et le montage de tout.

## COMPLÉMENT …m94z (réponse M1.ba-24, 18:3xZ, avis A.mig …7kon)
- A 432650 : FAIT @0e3606b312.
- B : austritt → 38, 432780, M2.a2-droits ; notiz → 38, 432910, M1.ba-24 ; maregel → 38, garde 432530, = torWache s-maplan37 ; a2-plan-14 : non montée (432200 = ancien nom t03) ; FAUTE-14 par le jeton App.jsx ; T45 e7ad8b75dc : ABANDON (NE PAS LIVRER, c87c1ca2e8 déjà en prod) ; T05 → 39 (App.jsx), M1.ba-21 ; T50 (i) → 39.
- C abandon déclaré : 429910, 429880, 431500 v3, 431370.
- C → 39 avec numéro neuf > 432910 : 431200 W1 (M3.app37), 422000/422200, 429920, 429943, 428600, 404700 (porteur M4).
- C code → 39, en tri : diff contre la prod d'abord.
- D : absents à la tête @0e3606b312 (431340 et 270900 = fichiers de la prod).
