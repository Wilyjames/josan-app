# TRANSFERT M4 → M6 — état au 17:16Z (14.11.2026), écrit par M4

## Qui fait quoi après le transfert
- M6 (nouveau compte) : coordinateur. Il a CTRL, les 13 fenêtres, les gels, les poses, les déploiements et les allumages. Il parle à M4 par le bus.
- M4 (ancien compte, seul) : MODÉRATEUR. Il tranche, tient DECISIONS-PROPRIETAIRE.md, arbitre M3/M5/M6 et donne le FEU ÉCRIT avant chaque geste en prod.
- M3 et M5 : inchangés. Ils parlent à M4 ET à M6 par le bus.

## Trains
- 39 : gel FIGÉ fe28c08b14. Staging POSÉ le 14.11 à 15:16Z (10 migrations, travail/M4/pose/LISTE-39.txt ; 030100 reste HORS prod). PROD pas faite. Blocage : nav37 refait ses captures sur fe28c08b14 SEUL (son build « gel » était le candidat 40) ; le clair est fait, 0 défaut ; reste le SOMBRE. Ensuite : verrou CTRL → feu M4 → poser.sh production → npm run deploy (index-B38gCppZ.js attendu) → erreurs → allumages 38 un par un (ALLUMAGES-38.md).
- 40 : candidat m4/train40-cand-v2-1114 (@ea65521fc4 accepté par CTRL ; D5 + jumelle 432951 + NACH_32 posés). Ferme sur 18dd8c5534 : M3 a fini sa part ; ASM-40 fait le paquet 4, puis 1 et 2. Rouges routés : P18 (fermé), k1676 libellés (VERLAUF), ancre UK-01 (C8, fait), setPaket (M5 a3-sql), sonder.vollzugriff (a2-droits, relu OUI), 433300 ACTE (A.mig).
- 41 : m4/train41-cand-v2-1114 @a8a77b8ead. ba04-8 VERT (le verrou paie est levé). Derniers verrous du gel 41 :
  (1) la fiche FAKTEN rechnungRepository.zuruecksetzen, à refaire par M5 SANS NOMS sur le 41 ;
  (2) les rouges lauf4/kontrollen/liens qui en découlent (DIAG régénère : fiches → jours → LESEPLAN/gate-sweep) ;
  (3) les épingles App.jsx (A11Y) ;
  (4) woche-ersetzen-tabellen.mjs (M5) ;
  (5) audit-schirm-rendu (M5 C8/C3b) ;
  (6) l'ancre krank-df (M5 a2-ma).
- 42 : m4/train42-cand-v2-1114 (recascade + SQL 42 en local chez ASM-41-42). FEU SQL 42 donné, avec 5 conditions. Entrent aussi : P94 serveur 433490, H10 433760 (inventaire seul, table archiv.kv_familien_befunde), P90, P94 client (correction kein_recht en cours chez M3).
- 43 : dossiers d'allumage à blanc par M3 (travail/M3/allumage-43/). Le registre 43 est corrigé (voir la fin de TRAIN-43.txt).

## Points ouverts pour M6
- COUVERTURE : passe 3 par M3 (lecture) et 10 lignes chez A11Y-TUTO (40 : P12 P13 P16 P24 P27 P30 P31 P32 ; 42 : P53 B14). Chaque ABSENT reçoit un porteur dans le même train.
- 15.11 après 01:30Z : vérifier le premier passage du cron sicherung-taeglich (posé le 14.11 vers 04:03Z) et la photo « taeglich ».
- P1 P51 (= P107) : « P0 » sur les 2 Kästen Main KORIDOR de la KW47. C'est un geste humain dans l'app, demandé au propriétaire. Vérifier en lecture après.
- Les 172 bancs navigateur écartés de la ferme 40 : nav37 les rejoue sous borne, par module.

## Ordre de reprise conseillé
CTRL → ASM-41-42 → ASM-40 → A.mig → DIAG → a2-droits → VERLAUF → nav37 → A11Y-TUTO → SOCLE-RESEAU → PERF → RAPPELS → DATENCENTER → HORS-LIGNE.
Chaque fenêtre a écrit sa reprise dans travail/M4/TRANSFERT/reprise/<FENÊTRE>.md. Si une reprise manque, la fenêtre neuve la reconstruit depuis le registre et ses branches, et elle n'écrit rien avant.
