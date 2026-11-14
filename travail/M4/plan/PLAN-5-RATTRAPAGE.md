# PLAN 5 — RATTRAPAGE des trous du contrôle de couverture (TROUS.md)

Lecture seule, 14.11. PROD = origin/coord/train-ecrans-5 @86cba9abef. 39 = origin/a/train39b-1113 @536a7f2678.
Périmètre (ordre du coordinateur) : sections **A**, **C**, **E** de TROUS.md, et dans **B** les branches de `a/chef-uniques-t38-klassen-1112` à `m1/ba-11-fz-1112` incluses (17 branches dans la liste réelle, + le patch R24-01). Le reste de B et la section D sont traités par d'autres agents.

## Méthode (outils, tous en lecture seule)
- `git rev-parse origin/<b>` (existence) ; `git merge-base --is-ancestor` (ancêtre de la prod / du 39 / d'une branche planifiée).
- `git merge-tree --write-tree --name-only <base> <b>` contre la PROD et contre le 39, puis `git diff --stat <base> <arbre>` sur les fichiers d'app (src hors bancs, supabase, public, workers). « ajoute 0 » = la fusion ne change rien = contenu déjà là.
- patch-id : chaque commit d'app de la branche (absent de la prod et du 39) comparé aux 1598 patch-id des 255 branches citées dans PLAN-1..4. Puis `git for-each-ref --contains` pour nommer la branche planifiée.
- Contenu : la ligne ajoutée la plus longue de chaque fichier cherchée par `git grep -F` dans la prod, le 39 et les 255 branches planifiées.
- Patch R24 : `git apply --cached --check` sur un index temporaire (dans le scratchpad) lu depuis la prod et le 39 : s'applique.

## Verdicts

### A. Branches finies absentes des plans (19)

| # | branche @sha | verdict | preuve |
|---|---|---|---|
| A1 | a/chef-uniques-magold-1111 @7bbb5a99e1 | **À AJOUTER** → R1 | 1 commit (styles/ma-app.js:738) ; ligne absente de la prod, du 39 et des 255 branches ; merge-tree : 0 conflit P et 39 |
| A2 | a/g13-demo-1112 @9a69fcc873 | **À AJOUTER** → R2 | 1 commit (planung.js, demo/global.js) ; lignes absentes partout ; 0 conflit P et 39 |
| A3 | a/l-audit-lohn-2-1111 @22c04da55e | COPIE de m4/r-paie-d14-39-1113 (PLAN-1 P03d) | 5/6 commits d'app : même patch-id dans D14 ; le 6e (⑦ minutes Berlin, 9100236391) : même code dans D14 `src/lib/dates.js:683` + `MINUTEN_BERLIN` dates.js:739 |
| A4 | a/l-audit-lohn-3-1111 @1128782475 | COPIE de m4/r-paie-d14-39-1113 (PLAN-1 P03d) | 3/3 commits d'app : même patch-id dans D14 |
| A5 | a/l-refus-7-1111 @2232965db2 | **À AJOUTER** (fusionnée dans R3, version 9 retenue ; la 7 ne se pose pas) | ba04-7 SANS interrupteur ; la 9 refait le même geste derrière une clé (décision écrite dans le message de 4ed5efa71b). Absente de prod/39 (`direkt_part`, `ba04-7` : 0 occurrence) |
| A6 | a/l-refus-9-1111 @4ed5efa71b | **À AJOUTER** → R3 | src/supabase.js fin de fichier ; absent de prod/39/plans ; conflit src/supabase.js (P et 39) |
| A7 | a/u-app1-lotc-fusion-1111 @08540317c0 | COPIE de a/lot-c-sid-1111 (PLAN-2 E5) et m2/train33-candidat-1111 (PLAN-3 P15/P71) | 113/113 commits d'app : même patch-id dans ces branches ; ses migrations 20261111107000/107100 sont déjà en prod (`git ls-tree`) |
| A8 | a/u-app3-fzteam-1112 @4568b863f0 | DÉJÀ AU 39 | refaite par a/u-app3-fzteam2-1112 (b691f1e98d : « reprise de a/u-app3-fzteam-1112 @4568b863f0 ») posée au 39 via D15 ; `git diff` 431250 ↔ 39:20261113432730_m2_fzteam_ansicht.sql : vide |
| A9 | m1/ba-01-eslint-profil-1112 @7c75c0bd7e | **À AJOUTER** → R4 | `nwSendetRef` encore déclaré et jamais lu en prod et au 39 (ProfilMaquette.jsx:132, 1 occurrence) ; conflit 1 fichier (P et 39) |
| A10 | m2/a2-partiels-mineures-1113 @12a982274a | **À AJOUTER** → R5 | 19 commits d'app, 0 patch-id connu ; marqueurs `abschluss:grund_pflicht`, `offenFrueher`, `festhaltenFehlt`, `nichtsGegebenText`, `fristKorrigiert` : 0 en prod, 0 au 39, 0 dans les 255 branches ; 21 fichiers en conflit (P et 39) |
| A11 | m2/audit-parcours-1111 @76f59c4e63 | COPIE de m2/audit-parcours-2-1111 (PLAN-3 P82) | 4/4 commits : même patch-id (ré-signés) |
| A12 | m2/design-stamm5-refus-1112 @743ee530fd | COPIE de m3/design-stamm5-39-1113 (PLAN-3 P16, PLAN-4 VW-09) | ancêtre (`merge-base --is-ancestor` vrai) |
| A13 | m2/fautes-app-nw-1112 @f8b8e63c4b | COPIE de m2/fautes-app-1112 (PLAN-2 G4) | 2 commits (netzTot) : même patch-id (706c86fd22, af8b2cc582) ; le 3e (nachweis.js) : ligne déjà en prod et au 39 |
| A14 | m2/filtre-nav-1112 @f020af9521 | SANS CODE D'APP | branche du bus, sans ancêtre commun avec la prod (`git merge-base` vide) ; son commit ne touche que travail/outils/filtre-transitif*.mjs |
| A15 | m2/fix-plansperre-client-1111 @52fd805ddb | COPIE de m2/fix-plansperre-client-2-1111 (PLAN-3 P40) | ancêtre |
| A16 | m2/koepfe-schluessel-1112 @5d4a47e3d6 | DÉJÀ EN PROD | 431380 = prod 20261113432390_m2_dokumente_kopf_beteiligt_spalte.sql (`git diff` vide) ; 431390 → v2 posée en prod 20261113432400_m3_koepfe_p1_schluessel_lesen_v2.sql (en-tête : « v2 de 20261112431390 ») |
| A17 | m2/preuve-34-ensemble-1112 @0c3793fefb | COPIE de m2/fautes-app-1112 (PLAN-2 G4) | 2/2 commits : même patch-id ; sa migration 20261112431150 est déjà en prod |
| A18 | m2/zero-lohn-lib-1111 @38ee7bc655 | COPIE de m2/lohn-entscheide-1111 / m4/r-paie-d14-39-1113 (PLAN-1 P03a) | ancêtre des deux |
| A19 | m4/r-paie-a7-39-1114 @ae9ae0e96b | **À AJOUTER** → R6 | 1 commit propre (25fe736a79, styles/refonte/assistenz.js +8) absent partout ; 0 conflit contre le 39 (base = 39) |

### B. Branches citées par des ordres (part de ce plan : 17 + le patch)

| # | branche @sha | verdict | preuve |
|---|---|---|---|
| B1 | a/chef-uniques-t38-klassen-1112 @2b557e28f1 | DÉJÀ EN PROD | classes de audit_kette et pruefer_zugang posées par `supabase/migrations/20261113432340_t38r16_klassen_system_und_reprise.sql:7` ; le numéro 431340 est pris en prod par une autre migration (ne jamais poser) |
| B2 | a/chef-uniques-t38r16-36-1112 @28b7c74965 | SANS CODE D'APP | `git diff --stat` base..branche : 1 fichier docs/t38-1112, +38 |
| B3 | a/l-revue-a-1111 @b1fdf6de5f | SANS CODE D'APP (le patch qu'elle porte → B+) | 2 fichiers : patches-l-revue-a/*.patch + RAPPORT ; 0 fichier d'app |
| B4 | a/u-app1-material46-1111 | branche absente | `git rev-parse` échoue |
| B5 | a/zero-rouge-1112 @33f0f6ea57 | SANS CODE D'APP | 1 fichier docs/ZERO-ROUGE-1112.md (+615) |
| B6 | m1/a2-gestes-drehbuch-38-1113 | branche absente | `git rev-parse` échoue |
| B7 | m1/a3-lib-38-1113 @e1d37722ca | DÉJÀ AU 39 | `git rev-list ^origin/a/train39b-1113` sur les fichiers d'app : 0 commit ; merge-tree contre le 39 : 0 conflit, ajoute 0 |
| B8 | m1/audit-ba14-1112 @f7407d6fba | SANS CODE D'APP | 4 fichiers, tous src/__tests__ |
| B9 | m1/ba-01-edge-version-1112 @4344852522 | DÉJÀ EN PROD | prod porte déjà les montées : admin-accounts v17, notify v13, backfill 2026-11-12.1 (`FUNKTION_VERSION`) ; le reste = registre FUNKTION_VERSIONEN.json + banc (outil) |
| B10 | m1/ba-01-ma-1111 @4847158c6a | DÉJÀ AU 39 | les 2 conflits contre le 39 (MaterialMa.jsx, TeamMaB1.jsx) : côté branche = lignes plus anciennes ; le 39 porte la même ligne V-17 réécrite depuis (A2-ma-07, `nurLesen`) ; rien d'autre n'est ajouté |
| B11 | m1/ba-01-ma-browser-1112 @6274b96da3 | SANS CODE D'APP | 1 banc src/__tests__ |
| B12 | m1/ba-01-ma-propre-1112 @d6037fbe43 | DÉJÀ AU 39 | même preuve que B10 (version « propre » des mêmes correctifs) |
| B13 | m1/ba-02-t06-train35-1112 @97525b8d2e | DÉJÀ EN PROD | merge-tree contre la prod : 0 conflit, ajoute 0 fichier d'app |
| B14 | m1/ba-04-arbeitsunfall-36-1112 @e2b4227f67 | DÉJÀ EN PROD | `git rev-list ^prod` sur les fichiers d'app : 0 commit ; seul conflit = supabase/baseline/manifest-abweichungen.json (registre) |
| B15 | m1/ba-08-admin-1111 @8ade29d59e | DÉJÀ EN PROD | DivergenzAufheben.jsx, divergenzAufheben.js, lesequelle.js, neuesPasswort.js présents en prod ; « Passwort wiederholen » AuthGate.jsx:1072 ; `kvKopieAus`/`np2` en prod ; les 2 conflits = lignes repliées autrement par la prod |
| B16 | m1/ba-09-komm-1111 @0790a53245 | DÉJÀ EN PROD | migration 418800 posée sous `20261112418520_ba09_umbenennen_warueck_verwaltung.sql` ; `komm:tl_ohne_dispo_faden` en prod (warteschlange.js:67, chat/schalter.js:4) ; seul conflit = ligne plus récente en prod |
| B17 | m1/ba-11-fz-1112 @7b286c7904 | SANS CODE D'APP | 1 banc src/modules/lohn/__tests__ |
| B+ | patch a/R24-01-baustelleCascade-attend-a-l-f12.patch (commit b1fdf6de5f sur a/l-revue-a-1111) | **À AJOUTER** → R7 | la porte `sammleBackupSicher` est en prod (backup.js:2272, a/l-f12 ancêtre de la prod) mais l'appel n'est pas fait : baustelleCascade.js:3077 garde `await sammleBackup()` en prod et au 39 ; le patch s'applique sur les deux |

### C. M4 (2)

| # | branche @sha | verdict | preuve |
|---|---|---|---|
| C1 | fix/cockpit-k10-kompass-name-lnf @5598a160c1 | COPIE de fix/cockpit-k10-kompass-name @1ff24099c1 (PLAN-3 P77) | ses 2 commits ont le même patch-id que 1ff24099c1 et e0a2da6685 |
| C2 | sim5/essai-cloud-sonnet5 @547c06b835 | **À AJOUTER** → R8 | kontakt.js `telHref` : prod et 39 gardent l'ancien ordre (kontakt.js:22) ; ligne absente des 255 branches ; 0 conflit P et 39 |

### E. Interrupteurs (section F de l'audit)

| # | clé | verdict | preuve (code de la prod) |
|---|---|---|---|
| E1 | `anschlaege:nur_besetzte_rollen` | **À AJOUTER** (allumage) → R9 | le code EST en prod (TROUS disait « sans code ») : logic.js:676, lu par SchwarzesBrett.jsx:32 via `schalterAn` ; `schalterAn` = vrai seulement si la valeur vaut "an" (backendFlag.js:169) → AUS aujourd'hui, à allumer. Fiche docs/schalter/anschlaege-nur-besetzte-rollen.md |
| E2 | `e42_40` (porte C15) | **À AJOUTER** (allumage) → R10 | insérée `('e42_40', false, …)` dans 20261111424000_m2_droits_konto_gueltig.sql:30 ; aucune migration ne la met à true → AUS, à allumer |
| E3 | `ln:unterschrift_server` | DÉJÀ EN PROD (défaut an) | `coalesce(…, 'an') = 'aus'` : 20261105040200…sql:57 et 050100:60 → actif tant que personne n'écrit "aus" |
| E4 | `push:abo_erinnerung` | DÉJÀ EN PROD (défaut an) | `coalesce(…, 'an') = 'aus'` : 20261106150350…sql:119 et 150351:121 |
| E5 | `bestaetigung:erinnerung_ep_server` | DÉJÀ EN PROD (défaut an) | `coalesce(…, 'an') = 'aus'` : 20261107180100…sql:56 |
| E6 | `app_state_ma_schalter` | DÉJÀ EN PROD (défaut an) | table créée `scharf default true`, ligne `(true, true, true)` (20261027035900…sql:74-80) ; `teil_scharf`, `feld_scharf` default true ; `lesen_scharf = true` posé par 20261103180290_s1_schalter_ein.sql:17 ; aucune mise à false hors commentaires |
| E7 | `app_state_matrix_schalter` | DÉJÀ EN PROD (défaut an) | ligne `(true, true)` (20261016090000…sql:192) ; `schreiben_scharf = true` par 20261103180290…sql:22 |

## Lignes à ajouter au programme (format de la consigne)

| n° | item | sources | conflit avec la prod | fichiers (zone) | jeton ? | migration ? | interrupteur | écran à fabriquer / contrôler (CSS) | dépend de | TRAIN | couloir | taille |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| R1 | Bouton or « QR-Code scannen » du MA : sous-titre sans opacité, contraste de jour suffisant | a/chef-uniques-magold-1111 @7bbb5a99e1 | non (P et 39 : 0 conflit) | src/styles/ma-app.js:738 (+ outil scripts/maquette) | non | non | — | MA › bouton QR (clair et sombre, 390 px) | — | 40 | — (zone C-MA de PLAN-3) | P |
| R2 | Globale Demo : la garde compte le défaut d'équipe du plan (tables) ; le plan de la démo reste au KV sous clé | a/g13-demo-1112 @9a69fcc873 | non (P et 39) | src/data/repositories/planung.js, src/modules/demo/global.js | non | non | `planung:globale_demo_kv` AUS (la partie garde est sans clé) | Diagnose › Globale Demo (activation) | — | 40 | — (zone VERLAUF de PLAN-2 / C-PLAN de PLAN-3 : un seul écrivain de planung.js) | P |
| R3 | ba04-7 : plus de 403 attendu à la 1re écriture d'une clé « à part » neuve (le client demande `app_state_lesbar` d'abord) — version l-refus-9 ; l-refus-7 (sans clé) ne se pose pas | a/l-refus-9-1111 @4ed5efa71b (remplace a/l-refus-7-1111 @2232965db2) | oui : src/supabase.js (P et 39) | src/supabase.js (fin de fichier) | non | non | `ecrire:direkt_part` AUS — attention : valeur d'allumage « ein », pas « an » | aucun écran ; console sans 403 au 1er enregistrement | — | 41 (allumage 43) | SOCLE-RESEAU (PLAN-2) | P |
| R4 | Zéro rouge eslint : retirer `nwSendetRef`, déclaré et jamais lu | m1/ba-01-eslint-profil-1112 @7c75c0bd7e | oui : ProfilMaquette.jsx:132 (ligne réécrite depuis ; 1 ligne remplacée) | src/modules/ma-profil/ProfilMaquette.jsx | non | non | — | — | — | 41 | AUTH (PLAN-2, porteur de ma-profil) | P |
| R5 | A2-partiels mineures (19 correctifs 12–36) : clôture forcée sans motif refusée ; mois en cours refusé ; constat de Durchführung ouvert bloque ; « noch nicht zurück » complet (+ « davon N aus früheren KW ») ; Kette : abbrechen sans oui, oui effacés au changement de remplaçant, pastille en mots, refus dits ; Suche « gestört » ; Checkliste et « Lehre festhalten » disent pourquoi ; Frist corrigée ; « LN fehlt » vise la bonne Schicht ; Anforderung jamais à un sorti ; Postfach au mois de Berlin ; toast d'archivage juste ; droit de clôture Durchführung avec la matrice | m2/a2-partiels-mineures-1113 @12a982274a | oui : 21 fichiers (P et 39) | abschluss (MonatsAbschluss, logic, repository, grundPflicht, konstatSperre, monatEnde), ketten (+ lib/ketten/repository, befehle.metier.js), mitteilungen, gemeinsam (AusgabeRueckgabe, ModulSuche, ordnung, postfachLogik), anforderungen, erfahrung, phasec, ln/logic.js, ma/lnZiel.js, lohn/components/LohnBereich.jsx | non | non | `abschluss:grund_pflicht`, `abschluss:nach_monatsende`, `abschluss:durchfuehrung_sperre` AUS | Monatsabschluss, Ersatz-Kette, Mitteilungen (archive), Suche, Ausgabe/Rückgabe, Phase C, Erfahrung, Anforderungen (contrôle CSS) | — | 41 (allumages 43) | à découper : LE (PLAN-1 : abschluss, LohnBereich), C-KOMM (ketten, mitteilungen), C-LN (ln/logic), C-QM (phasec, durchfuehrung), C-PLAN (anforderungen, gemeinsam) | G |
| R6 | A7 : le bloc « Entwurf — so nicht möglich » d'AuftragKarte reçoit ses règles .jab dl/dt/dd (libellé · valeur, sans retrait de 40 px) | m4/r-paie-a7-39-1114 @ae9ae0e96b (commit 25fe736a79) | non contre le 39 ; contre la prod seulement par la base 39 | src/styles/refonte/assistenz.js (+8 en fin de bloc) | non | non | — | Assistenz › AuftragKarte (Entwurf), contrôle CSS | 39 | 39 (ajout) | — | P |
| R7 | R24-01 : la photo d'avant suppression des chantiers orphelins passe par la porte jugée ; une lecture tombée arrête le geste avant toute écriture | patch R24-01 sur a/l-revue-a-1111 @b1fdf6de5f (banc fourni) | non (`git apply --check` passe sur P et 39) | src/lib/baustelleCascade.js:16 et :3077 | non (lit backup.js, ne le change pas) | non | — | Admin › chantiers orphelins (refus lisible) | a/l-f12 (déjà en prod) | 40 | — (zone VERLAUF de PLAN-2) | P |
| R8 | Lien téléphone : le « + » international gardé derrière une parenthèse ou « Tel. » | sim5/essai-cloud-sonnet5 @547c06b835 (banc fourni) | non (P et 39) | src/lib/kontakt.js (`telHref`) | non | non | — | lien tel: d'une fiche | — | 40 | — | P |
| R9 | Allumer « le Brett ne vise que les rôles occupés » | code en prod (anschlaege/logic.js:676) | — | app_config.read_from | non | non | `anschlaege:nur_besetzte_rollen` AUS → AN | Schwarzes Brett (compteur « x/y », Erinnern) | — | 43 | — | P |
| R10 | Allumer la porte e42_40 : compte désactivé ou sans ligne profiles = plus rien au serveur | code en prod (424000, 424010, 424100) | — | app_state_c15_schalter | non | non | `e42_40` AUS → AN | Diagnose (comptes), connexion d'un compte désactivé | vérifier avant : tout compte actif a sa ligne profiles avec aktiv = true | 43 | — | P |

## 1. Couloirs
Aucun couloir neuf. R3 → SOCLE-RESEAU, R4 → AUTH (PLAN-2) ; R5 se coupe en 5 morceaux remis à LE (PLAN-1), C-KOMM, C-LN, C-QM, C-PLAN (PLAN-3). R2/R7 : un seul écrivain pour planung.js et baustelleCascade.js (VERLAUF).

## 2. File des jetons
Aucun item de ce plan ne touche App.jsx, styles.js, roles.js ou backup.js.

## 3. Migrations
Aucune. Ne jamais poser : 20261112431340 (t38-klassen, numéro pris en prod), 431380/431390 (posées sous 432390/432400), 418800 (posée sous 418520).

## 4. Allumages
1. R9 `anschlaege:nur_besetzte_rollen` (fiche prête ; contrôle Brett).
2. R3 `ecrire:direkt_part` (valeur « ein ») après R3 posé.
3. R5 : les 3 clés `abschluss:*` après R5, avec le plan paie.
4. R10 `e42_40` en dernier (verrou de compte : vérifier les lignes profiles avant).
Déjà actifs par défaut (rien à faire) : `ln:unterschrift_server`, `push:abo_erinnerung`, `bestaetigung:erinnerung_ep_server`, app_state_ma_schalter, app_state_matrix_schalter.

## 5. Risques
- R3 : la clé s'allume avec « ein » et non « an » : l'écrire juste.
- R5 : 21 fichiers en conflit, 5 couloirs : réécrire morceau par morceau, ne pas fusionner la branche.
- R10 : allumer e42_40 coupe tout compte sans ligne profiles.
