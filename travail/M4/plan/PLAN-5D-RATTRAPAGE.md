# PLAN-5D — rattrapage (liste reste106-00, 36 branches)

Références : PROD = origin/coord/train-ecrans-5 ; 39 = origin/a/train39b-1113.
Méthode : pour chaque branche, base commune avec le 39, `git cherry` contre le 39 et contre la prod, puis chaque ligne AJOUTÉE par la branche (hors tests) cherchée dans le fichier du 39 et de la prod. Une ligne « absente » a été recherchée par son mot-clé (fonction, ancre, code d'audit) : presque toutes sont au 39 sous une forme plus récente (souvent derrière un interrupteur ou réécrite).
Les nombres « App.jsx 3400 lignes changées » du contrôle viennent de l'écart de base, pas de la branche : la branche n'y change que 1 à 6 lignes.

## 1. Tableau

| branche | verdict | preuve courte |
|---|---|---|
| a/chef-uniques-fonte33-1111 | DÉJÀ EN PROD | fusion de résolution ; la seule ligne utile (GlobalSearch `papierkorbLesbar`) est en prod App.jsx (1 occurrence) et au 39 App.jsx:5602 ; le banc p050 est identique en prod |
| a/l-p083-1111 | DÉJÀ EN PROD | P083-F1/F2 et wagon 2 : `view: zielVon(l)` auftragKatalog.js:206 et `tankbeleg: "fuel", urlaub: …` :223 (39 et prod) ; refus `nicht_gemessen` fachfragen.js:214/304 (fichier identique en prod) |
| a/lot-h-banc-rapide-1111 | SANS CODE D'APP | 2 commits WIP, 1 banc (s1-waechter-uhr-ticken, déjà identique au 39) |
| a/mod-lib-1111 | DÉJÀ EN PROD | corrections mod-lib présentes, réécrites derrière interrupteurs : lohn.js:1248 (G1), lohn.js:173 (G6), vertrag.js:57/123/278 (K7), woche.js:1173 (F1), :1328 (M1), konsequenzen.js:48 (K3), globalSuche.js:187 (T12), maSuche.js:19 (T7, forme plus large), treffpunkt.js:47 (T10) ; mêmes commentaires « mod-lib » en prod (vertrag 3, woche 4) |
| a/mod-ma-profil-1111 | DÉJÀ EN PROD | `nwSendetRef` ProfilMaquette.jsx:132, Notfall-Tel `formatTel` :571, « läuft heute ab » :466, banc audit-1111 A5/A8 ; tout présent en prod |
| a/rev-anforderungen-1111 | DÉJÀ EN PROD | `git cherry` contre prod et 39 : 0 commit nouveau (ancre `fuer-dich-gesehen` au 39, banc rev-tranche-1111) |
| a/rev-dateien-1111 | DÉJÀ AU 39 | P023-F4 `hinzufuegenSatz` dateien/logic.js:550 (39, absent de la prod) ; P016-F5 traité autrement : `if (lnPruefer) lnPlanMarkeSetzen` BaustellenPostfach.jsx (39 et prod) ; ses 6 bancs sont au 39 |
| a/rev-dispoteam-1111 | DÉJÀ EN PROD | P057-5 KommRubriken.jsx, P097-1 brouillon `ENTWURF` KommTeam.jsx:72-76, P047-F2 maFaeden.js, `maAnhaengen`/`maGelesenAuf` MaFaden.jsx, PR-tl-c-04, `schreiben.chat_anheften`, `brettProps`, `maFuer`, `nachtGnade` : tous en prod ; migration 208000 version rev-chat interdite (PLAN-3 l.221) |
| a/rev-ma-profil-1111 | DÉJÀ EN PROD | P010-3 téléphone refusé ProfilMaquette.jsx:181-183, « Datei nicht mehr vorhanden » :425, « Datum wählen » profilStil.js (prod) ; mod-ma-profil 1-8 idem ci-dessus |
| a/rev-matabbar-1111 | DÉJÀ EN PROD | règle tactile/souris (hover:hover) déjà en prod maquette-tabbar.css:46 sous une forme plus récente ; MaNav.jsx et maNavLogik.js identiques |
| a/train38-1113 | SANS CODE D'APP | 2 actes de registre (bancs), identiques en prod |
| a/u-app1-ba02-26-1111 | **À AJOUTER → D1** | `startSuche` / `stammSuche` absents de la prod et du 39 (`git grep` : 0) ; aucun plan ne cite VT2609 #26 |
| a/u-app1-ba07-f9-1111 | **À AJOUTER → D2** | `istStunden.js` est au 39 et en prod (commit 533bbdbe54) mais n'est appelé nulle part : MonatView n'affiche pas l'Ist (`git grep istVonQuelle` hors tests : seulement istStunden.js) ; aucun plan ne cite BA07-F9 |
| a/u-app1-i-1111 | DÉJÀ EN PROD | champ d'adresse fermé sans le droit : App.jsx:15324-15329 (39) avec `darfBaustellenAdresseBearbeiten` et l'ancre `kraftstoff-adressen.nur-lesen` ; 5 occurrences aussi en prod |
| a/u-app3-archiv-1112 | DÉPASSÉE | archivage de semaine refait par T21 : src/lib/planWocheArchiv.js:18 (`planung:woche_archivieren`) + migrations 20261112402100 et 20261112431170 (39) ; la migration 20261111429970 de la branche est « à ne JAMAIS fusionner » (PLAN-3 l.221) ; la partie client est PLAN-3 P41 / PLAN-2 F6 ; elle touche aussi echtzeitKarte.js (interdit) |
| a/u-app3-t34t45-1112 | DÉJÀ EN PROD | modules cockpitMetier et kennzahlenSchirm identiques en prod ; branchement App.jsx:5697 et :5712 en prod (T45 de toute façon refusé) |
| a/wagon-3-1-1111 | DÉJÀ EN PROD | rev-ma-design (P002-9 Plan.jsx:536, P002-2 Stunden `wirdGeprueft`, `mappeSchichtVon` MaHeute), rev-mitteilungen (`artenVorab`), rev-navigation (`nav-faden-ahn`), rev-notation, rev-notifications : présents en prod ; les 14 commits « nouveaux » au cherry sont mod/rev-ma-profil (voir plus haut) |
| coord/admin-a5 | DÉJÀ EN PROD | `git cherry` prod : 0 ; migrations 135000/135100 identiques en prod ; admin-accounts plus récent en prod (PLAN-2 l.320, v17) |
| coord/css-mobile | DÉJÀ EN PROD | `git cherry` prod : 0 ; règles en prod mobilFein.js (`-webkit-line-clamp:2`, `.mz-name`) |
| coord/css-mobile-a929 | DÉJÀ AU 39 | 1 seul commit hors prod (eec7b1f002, « Abmelden » par l'ancre) : au 39 mobilFein.js:69/83 `schale-abmelden` ; banc css-mobile-m2-abmelden-anker au 39 |
| coord/css-mobile-hf | DÉJÀ EN PROD | `git cherry` prod : 0 |
| coord/css-mobile-t23 | DÉJÀ EN PROD | `git cherry` prod : 0 |
| coord/dispoteam-mineurs-kl | DÉJÀ AU 39 | m-k « la marque réaction vue sans e-mail » : 39 dispoteam/modern.js:251 (`kennungsId`) + banc dispoteam-reaktionsmarke-ohne-email au 39 |
| coord/doku-d123 | DÉJÀ EN PROD | `git cherry` prod : 0 ; migrations 115000/115100 identiques en prod |
| coord/dokumente-tetes | DÉJÀ EN PROD | `git cherry` prod : 0 ; einDokument.js, listenLeser.js identiques en prod |
| coord/droits-fuites-pose | SANS CODE D'APP | kit de pose (scripts, md5, 1 banc) ; PLAN-2 l.320 « ne pas reprendre » |
| coord/essai-train-ma-4 | COPIE de PLAN-3 P61 | 3 commits hors 39 : 161674a17d + 90bf09cc52 (icônes 18 px k5) = PLAN-5C D15 / PLAN-3 P61 (coord/ma-heute-srv-k5) ; 809a9c4462 = artefacts d'essai. Le reste (469 commits) est de l'historique déjà fusionné ; `TeamAppRoh.jsx` est une maquette de démo, sans écran branché |
| coord/h2-bis-t8m | DÉJÀ EN PROD | `git cherry` prod : 0 (`GESICHERT_NICHTS_VERWORFEN` dans ausstandDatei.js) |
| coord/h2-ter | DÉJÀ EN PROD | 8a « Prüfen & senden » : prod App.jsx:3947 (`fuss-pruefen`) et ausstandDatei.js:9 ; `kontoRueckkehrParken` storage.js:1056/3379 |
| coord/h3-backup | DÉPASSÉE | prod/39 backup.js:406-443 : `RUECKWEG_VERLOREN_KEY` / `rueckwegVerloren` dit la perte du chemin de retour (H3 t6 bis) ; PLAN-2 l.307 « coord/h3* ne pas reprendre » |
| coord/h3-chat | DÉJÀ EN PROD | `bloeckeVerschieben` gardé : prod chat/repository.js (`h3VerschiebenAbgebrochen`, 39 l.1472 et l.1490) ; PLAN-2 l.307 |
| coord/h3-gate-gf2 | COPIE de PLAN-5C D16 | contient h3-backup + h3-chat (`is-ancestor` oui) ; vs gf1 un seul commit en plus (93da7819c2, backup.js seul, même H3 dépassé) ; le reste = F10 (PLAN-2) = P97 (PLAN-3), R3 et R4 (PLAN-5C) ; fahrgemeinschaft/verwaltung H3 en prod (PLAN-4 l.362) |
| coord/hotfix-kaskade-ca85 | DÉPASSÉE | ancien tour ; remplacé par le tour 6 en prod (baustelleCascade.js : 24 lignes d'avant le tour 6) ; PLAN-2 l.307 |
| coord/hotfix-kaskade-ca85-t3 | DÉPASSÉE | idem, tour 3 |
| coord/hotfix-kaskade-ca85-t6 | DÉJÀ EN PROD | kaskadeNachholen.js identique en prod, OfflineLeiste.jsx:164 ; bancs du tour 6 identiques en prod ; seule différence : 1 ligne de commentaire |
| coord/hotfix-kaskade-prod | DÉPASSÉE | même patch que ca85 (tour 1) ; remplacé par le tour 6 en prod |

## 2. À AJOUTER

| n° | ce que ça fait | source | train | fichiers en conflit | taille | migration |
|---|---|---|---|---|---|---|
| D1 | Zahlen-Cockpit : cliquer sur la ligne d'une personne ouvre les Stammdaten déjà filtrées sur cette personne (VT2609 #26) | a/u-app1-ba02-26-1111 @9b305af964 (2 commits : 2c59a72338 + 9b305af964, + banc vt26-cockpit-zeile-oeffnet-person) | 41, file des jetons (App.jsx) | src/legacy/App.jsx (5 lignes : Dispo, Stammdaten, goto du Cockpit) | P | non |
| D2 | Monat & Statistik : une colonne « Ist h » à côté des heures du plan, par Mitarbeiter (heures seules, aucun montant) (BA07-F9) | a/u-app1-ba07-f9-1111 @3634b62af1 (bcd5b4a6d1 + 3634b62af1, + banc f9-monat-ist-neben-plan) ; la logique `istStunden.js` est déjà en prod | 41, file des jetons (App.jsx) ; ou couloir statistik si PLAN-5C R2 (MonatView sorti d'App.jsx) passe avant | src/legacy/App.jsx (6 lignes dans MonatView) | P | non |

Remarques :
- D2 dépend de PLAN-5C R2 : si l'écran Monat sort d'App.jsx d'abord, réécrire les 6 lignes dans src/modules/statistik/MonatView.jsx (plus de jeton).
- Doute sur D2 : rien d'interdit (pas de montant, pas de prorata). À contrôler à l'écran : largeur du tableau au téléphone.
- Doute sur D1 : le commit dit que la signature de Stammdaten est épinglée par des bancs (l16-x11, k4, sim5, r22) ; rejouer ces bancs.

## 3. Compte par verdict

| verdict | nombre |
|---|---|
| DÉJÀ EN PROD | 21 |
| DÉJÀ AU 39 | 3 |
| COPIE / ANCIENNE VERSION d'un item planifié | 2 |
| SANS CODE D'APP | 3 |
| DÉPASSÉE | 5 |
| À AJOUTER | 2 |
| **total** | **36** |
