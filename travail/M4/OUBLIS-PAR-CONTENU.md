# OUBLIS PAR CONTENU — balai M4 COMPLET (04:50Z, 1339 branches non fusionnées lues)

Méthode : fusion à blanc (git merge-tree, lecture seule) de chaque branche dont des commits ne sont ni dans la prod @86cba9abef, ni dans le 38, ni dans le 39 @e62014b12c ; ne restent que celles dont la fusion changerait des fichiers d'app (src hors tests, supabase/migrations, supabase/functions, public). app = fichiers d'app en plus dans la prod ; mig = migrations ; conflits = fichiers en conflit ; hors39 = fichiers d'app en plus dans le 39.
Bilan : 1339 branches lues ; 579 changeraient l'app ; 62 à fusion propre absentes du 39 ; 400 avec conflits absentes du 39 ; 19 déjà couvertes par le 39 ; 98 illisibles (ERR).
DISSECTION (ordre du propriétaire) : une ligne par FONCTION ; DÉJÀ (preuve fichier par fichier) ou À REPRENDRE (réécrite sur la tête du jour). M5 : m1/, m2/, a/. M3 : le reste. Lecture seule. Fichiers : travail/M5/TRI-OUBLIS.md, travail/M3/TRI-OUBLIS.md.

## 1. Fusion propre, absent de la prod et du 39
| date | branche | app | mig | hors39 | dernier commit |
|---|---|---|---|---|---|
| 2026-11-14 | a/d8-1114 | 5 | 5 | 5 | D8 décision 4 : 433100 buero_tag_nicht_doppelt et 433110 ArbZG serveur relus sur schicht_zeilen.gemeldet_mita |
| 2026-11-14 | m3/paie-39-d15-1113 | 147 | 6 | 2 | D15 rendu nav37b : intro « Einzelne Personen » avec la classe sec-sub des textes voisins (1 ligne remplacée |
| 2026-11-14 | m4/hotfix-zentrale-390-1114 | 2 | 0 | 2 | hotfix zentrale-390 : le voile remet à zéro les bagues de la scène (bande démesurée, arcs, nav37b 1cke) ; |
| 2026-11-13 | m2/a2-droits-1113 | 8 | 0 | 8 | FAUTE-A2-droits-04 (mineur) : le menu attend la table des droits, sous interrupteur AUS rechte:menue_erst_nach |
| 2026-11-13 | m2/a2-droits-min37-1113 | 8 | 0 | 8 | Merge commit 'fca815c8fa' into HEAD |
| 2026-11-13 | m2/a2-plan-14-1113 | 4 | 0 | 4 | FAUTE-A2-plan-14 : interrupteur renommé planung:duplikat_neu_zuordnen (le préfixe « plan: » est celui des  |
| 2026-11-13 | m2/s-wagons37b-gemeldet390-38-1113 | 2 | 0 | 2 | train38 wagon 36 (décision M1 13:36Z, ba-24 …e3e6) : jeton styles.js S1 — .nwahl-refus, 1 ligne REMPLACÉ |
| 2026-11-13 | m3/t28-37-1113 | 4 | 0 | 4 | T28 (reste) : 16835 et 17494 restent <Empty> nus (épingles k3-fin-telefon ① et S34) — 23 états vides à  |
| 2026-11-13 | m3/t31-t32-reste-38-1113 | 9 | 0 | 9 | reste-38 : merge de la prod 37 @3bba51ba4b (merge simple, sans conflit) |
| 2026-11-13 | m3/t45-37-1113 | 1 | 0 | 1 | T45 (train 37) : import STATIQUE de KennzahlenSchirm à la l.699 (remplacement, jeton …medl) au lieu de faul |
| 2026-11-13 | m3/wip-b5-kuerzung-1113 | 2 | 0 | 2 | hotfix B5 (préparé, non posé) : lohn:urlaub_kuerzung_ausblenden (AUS) — sous AN, le Lohn-Monat ne montre  |
| 2026-11-12 | a/chef-uniques-magold-1111 | 1 | 0 | 1 | ma-gold (M3.chef-css) : src/styles/ma-app.js:738 sous-titre du bouton or « QR-Code scannen » sans opacity:.7 |
| 2026-11-12 | a/chef-uniques-t38-klassen-1112 | 1 | 1 | 1 | T38 : 20261112431340 trägt die Klassen von audit_kette (system) und pruefer_zugang (betrieb) nach — feld-me |
| 2026-11-12 | a/g13-demo-1112 | 2 | 0 | 2 | G13 (décision M2 12.11 14:30Z) : la garde de la Globale Demo compte le défaut d'équipe du plan (tables), sa |
| 2026-11-12 | a/kennzahlen-vorlauf-1112 | 1 | 0 | 1 | JA7 : kennzahlen vorlauf.schlechtester = le plus petit (vu le plus tard) ; banc ja7 rouge sans / vert avec ; s |
| 2026-11-12 | a/l-audit-lohn-3-1111 | 2 | 0 | 2 | a/l-audit-lohn-3-1111 : rapport — CSV davon VMA |
| 2026-11-12 | a/off-l-03-lib-1112 | 3 | 0 | 3 | off-l-03 part 3 (M2.fautes-app) : storage.js ohneNetzJetzt lit aussi le réseau mort, supabase.js sans reprise |
| 2026-11-12 | a/perf-plan-2-verlauf-1111 | 1 | 0 | 1 | perf-plan-2 · verlaufTabelle.js : une lecture de domaine se sert de la lecture entière déjà en vol (non tr |
| 2026-11-12 | a/tl-l-02-lib-1112 | 1 | 0 | 1 | tl-l-02 : PATCH M2.fautes-app appliqué à src/lib/frische.js l.108 (1 ligne sur place) — 4 portes de lectur |
| 2026-11-12 | a/u-app1-j-1111 | 1 | 0 | 1 | lot j : nurLesen={false} en clair à TeamChat et MitteilungenZentrale (choix a d'A.chef-uniques ; droit chat n |
| 2026-11-12 | a/u-app3-e-1111 | 2 | 0 | 2 | Merge prod ed7fbec01e (express Sipo=>425 + rafale ZF-04) dans a/u-app3-e-1111 (M2.u-app3-a) |
| 2026-11-12 | a/u-app3-f-1111 | 1 | 0 | 1 | Merge prod ed7fbec01e (express Sipo=>425 + rafale ZF-04) dans a/u-app3-f-1111 (M2.u-app3-a) |
| 2026-11-12 | a/u-app3-t51w1-1112 | 1 | 0 | 1 | Merge prod ed7fbec01e (express Sipo=>425 + rafale ZF-04) dans a/u-app3-t51w1-1112 (M2.u-app3-a) |
| 2026-11-12 | m1/ba-02-f6-quelle-1111 | 2 | 0 | 2 | Merge commit 'bcf6e6d236' into m1/ba-02-f6-quelle-1111 |
| 2026-11-12 | m2/design-stamm5-1112 | 1 | 0 | 1 | design-stamm-5 : E1/E2 (preuves T36) ramènent les 5 corrections déclarées à leur forme d'avant (t36/_desig |
| 2026-11-12 | m2/design-stamm5-refus-1112 | 1 | 0 | 1 | merge design-stamm-5 m2/design-stamm5-1112 @79fcbc6bb5 sur c502a3e5b3 + m3t2 @c863bb125b (gel du 35) |
| 2026-11-12 | m2/fautes-app-1112 | 2 | 0 | 2 | Merge m2/off-l-03-p2-isole-1112 (af8b2cc582 isolé sur prod ed7fbec01e) into m2/fautes-app-1112 |
| 2026-11-12 | m2/fautes-app-nw-1112 | 2 | 0 | 2 | fautes-app 9 : P052-4 — nachweis.js garde ses 1374 lignes (sim5 ⑩) : les 3 ajouts sont repliés SUR PLACE |
| 2026-11-12 | m2/fix-lohnexport-typ-1111 | 2 | 0 | 2 | fix-lohnexport-typ 1111 : le fichier Gesamt se range en CSV, un type hors liste ne tombe plus sans message |
| 2026-11-12 | m2/fix-nach-versand-client-1111 | 5 | 0 | 5 | Schicht nach dem Versand : sous "an", le client juge comme le serveur |
| 2026-11-12 | m2/koepfe-direkt-1112 | 1 | 1 | 1 | P2 koepfe (431370, NON PROPOSÉ au montage) : têtes lues dans dokumente_kopf_zeile — égalité vérifiée,  |
| 2026-11-12 | m2/off-l-04-35-1112 | 1 | 0 | 1 | PR-off-l-04 : la garde des 12 s part inline dans dist/index.html (build seulement), empreinte CSP tenue |
| 2026-11-12 | m2/t14-union-archiv-1112 | 2 | 1 | 2 | Merge origin/m2/zero-plan-woche-archiv-1112 (@a3d89a4320) into m2/t14-union-archiv-1112 |
| 2026-11-12 | m2/t25-monat-zu-1112 | 2 | 0 | 2 | T25 v3 · écran : la restauration demande un OUI quand elle changerait les verrous de paie (wiederherstellung |
| 2026-11-12 | m2/zero-lohn-l-01-1112 | 1 | 0 | 1 | PR-lohn-l-01 : le chemin Lohn (lohnEinsaetzeAus) ne redéplie plus le plan à chaque appel — cache par data  |
| 2026-11-12 | m3/css-navfaden-1112 | 2 | 0 | 2 | W8-navfaden : RAPPORT — section 12, reprise par audit-dispo |
| 2026-11-11 | a/hotfix-ecrans-bureau-1111 | 1 | 0 | 1 | HOTFIX-ECRANS bureau : lot 3 rejoué sur la tête fusionnée (e7cd763130 + lot 3), 33 profils verts |
| 2026-11-11 | a/l-revue-b-1111 | 13 | 0 | 13 | P100-11 : la copie passwortFehlerText est retiree de kontenFehler.js |
| 2026-11-11 | a/mod-tutorial-1111 | 11 | 0 | 1 | mod-tutorial 21 : WIP — train et rev-tutorial fusionnés ; causes des 12 chapitres mesurées ; patch d'essai |
| 2026-11-11 | a/rev-koordination-1111 | 5 | 0 | 5 | rev-koordination : RAPPORT lot 2 (PR-gf-c-05, F22b, L2-1, X1–X3 routées, revue des 4 écrans) — POINT D'A |
| 2026-11-11 | a/rev-mateam-1111 | 1 | 0 | 1 | t-mateam 15 : sonde alle-faeden-breiten (15 fils × 390/820/1440, aucun débordement) ; rapport : POINT D'ARR� |
| 2026-11-11 | m1/ba-02-avis-tag-1111 | 1 | 0 | 1 | F-PLAN-11 · zuweisungAvise : l'avis d'affectation pointe sur le premier JOUR de la semaine (puis Kasten, lign |
| 2026-11-11 | m1/ba-05-a7w03r01-abandon-1111 | 26 | 3 | 11 | ba-05 BLOQUANT TERRAIN A7 : le Mitarbeiter signale « Material nicht erhalten » (migration 20261111418420) |
| 2026-11-11 | m1/ba-10-transversal-1111 | 1 | 0 | 1 | Merge remote-tracking branch 'origin/coord/train-ecrans-5' into m1/ba-10-transversal-1111 |
| 2026-11-11 | m1/c-lohn2-1111 | 4 | 0 | 4 | lohn2 · RAPPORT : lot 2 fini (P068-F2, Z-1..Z-5, I-1, S-1, L-1..L-3, Playwright 3 tailles) |
| 2026-11-11 | m1/lohn-algo-okt-1111 | 4 | 0 | 4 | lohn-algo-okt : règle des Stundenzettel réglable (défaut = prod), Prüfung des saisies, 3 bogues du module  |
| 2026-11-11 | m2/zero-authgate-1111 | 1 | 0 | 1 | L-REFUS-2 : AuthGate ne lit plus profiles sans session dans le client (42501 anon en prod) — garde sitzungDa |
| 2026-11-11 | m2/zero-lohn-lib-1111 | 2 | 0 | 2 | m2 zéro lohn-lib : le refus Büro « 07:00–07:00 » nomme sa cause ; Fronleichnam 2026 prouvé par la liste |
| 2026-11-11 | m2/zero-n2-push-1111 | 1 | 0 | 1 | N2 serveur : push-dispatch encode l'id du lien profond (+ & #), banc aller-retour tieflinkLesen |
| 2026-11-11 | m2/zero-p098-3-lohn-gruppe-1111 | 1 | 0 | 1 | P098-3 Lohn : lohnabrechnungenGruppen (module lohn, fonction pure neuve) — groupe par maId, titre et recherc |
| 2026-11-11 | m2/zero-pr-off-f-01-1111 | 1 | 0 | 1 | zero PR-off-f-01 : sw.js ne copie plus une vraie page de public/ (Datenschutz, Impressum, Download) sous /inde |
| 2026-11-11 | m2/zero-pr-off-f-04-1111 | 1 | 0 | 1 | zero PR-off-f-04 : a l'installation, la nouvelle coquille n'entre au cache qu'avec les /assets/ qu'elle nomme |
| 2026-11-07 | coord/koord-garde-t1 | 1 | 1 | 1 | koord-garde-t1 : ligne d'état TABLEAU |
| 2026-11-07 | coord/ma-checkin-ns-t27 | 3 | 0 | 3 | ma-checkin-ns : 208000 remis à l'identique de la version posée (104c87e70b) |
| 2026-11-06 | coord/h3-appjsx-dup | 1 | 0 | 1 | H3 (appjsx-dup) : la réindexation d'un Duplizieren ne réécrit plus une lecture tombée |
| 2026-11-05 | claude/refonte-frontend-2026 | 1 | 0 | 1 | Rendu, lot 1 : en-têtes de module, Wochenplan, Bereiche, barre du téléphone — sans changer le fond |
| 2026-10-31 | fix/d15-testkonten-bezug-null | 1 | 0 | 1 | fix(d15): bezifferteListe ohne kontoBezug = ungeprueft, kein Kandidat (Auflage R8) |
| 2026-10-30 | fix/cockpit-k09-anfordern-name | 1 | 0 | 1 | n483 ⑥: Anker des AnfordernKnopf-Blocks ohne </button> (nach K09.13 reichte der Block bis zum Dateiende) |
| 2026-10-29 | fix/k4-alt-s03 | 1 | 1 | 1 | K4-ALTZWEIGE: s03 auf c845f8548 — ROLLBACK von 20261030400100 nimmt die Klasse von schreib_quittungen mit |
| 2026-10-29 | fix/r355-k3-s03 | 1 | 1 | 1 | fix(r355): schreib_quittungen sagt ihre Klasse (betrieb) — Wache ① grün |
| 2026-10-24 | correctif-rejouabilite-migrations | 1 | 1 | 1 | ABW-MIGRATIONS-REJEU-01 : la série redevient rejouable depuis zéro — tankbeleg_zuordnungen est rendue disp |
| 2026-10-22 | sim5/essai-cloud-sonnet5 | 1 | 0 | 1 | Essai cloud SIM5 : l'Umgebung porte la mesure et la correction |

## 2. Avec conflits, absent du 39
| date | branche | app | mig | conflits | hors39 | dernier commit |
|---|---|---|---|---|---|---|
| 2026-11-14 | m4/r-paie-d14-39-1113 | 213 | 6 | 4 | 60 | Merge commit '3aae78cc97' into m4/r-paie-d14-39-1113 |
| 2026-11-14 | m3/paie-39-d13-1113 | 209 | 6 | 4 | 55 | D13 : merge de la tête du 39 a/train39b-1113 @bfb0ff2e17 (38 posé) |
| 2026-11-14 | m1/ba-22-d5-39-1113 | 171 | 8 | 4 | 26 | merge a/train39b-1113 @bfb0ff2e17 (39 + prod du 38) dans D5 |
| 2026-11-14 | m3/t31-39-1113 | 157 | 6 | 4 | 15 | Merge branch 'a/train39b-1113' of https://github.com/Wilyjames/josan-app into m3/t31-39-1113 |
| 2026-11-14 | m1/ba-18-t03-v2-1113 | 155 | 7 | 4 | 11 | t03 v2 au 39 (verdict M4 tour 03:33Z) : merge de a/train39b-1113 @bfb0ff2e17 (prod d1566eb86a comprise) |
| 2026-11-14 | m3/fix-verw-2-reste-39-1113 | 154 | 6 | 4 | 8 | 39 fix-verw-2 reste : merge de la tête du 39 a/train39b-1113 @bfb0ff2e17 (38 posé, prod d1566eb86a) |
| 2026-11-14 | m2/l-audit-mix-39-1113 | 152 | 6 | 4 | 5 | l-audit-mix v1 : merge de a/train39b-1113 @bfb0ff2e17 (38 posé, prod d1566eb86a) — ordre chef-37 …id3r |
| 2026-11-14 | m4/r-paie-ld7-39-1113 | 149 | 7 | 4 | 2 | L-D7 v2 : merge de a/train39b-1113 @bfb0ff2e17 (39 + 38 posé) |
| 2026-11-14 | m1/a2-ma-anciens-39-1114 | 148 | 6 | 4 | 1 | anciens 39 : merge a/train39b-1113 @bfb0ff2e17 (sans conflit) |
| 2026-11-14 | m2/a2-durch-a1-1114 | 148 | 6 | 4 | 1 | A1 : merge a/train39b-1113 @bfb0ff2e17 (39 + 38 posé) |
| 2026-11-14 | m2/a2-stamm-39-1114 | 148 | 6 | 4 | 1 | Merge commit 'bfb0ff2e17' into m2/a2-stamm-39-1114 |
| 2026-11-14 | m2/a6-erloes-karten-39-1113 | 148 | 6 | 4 | 1 | A6 : merge de a/train39b-1113 @bfb0ff2e17 (38 posé, prod d1566eb86a) — ordre chef-37 …id3r |
| 2026-11-14 | m2/s-koord-d3-39-1113 | 148 | 7 | 4 | 2 | Merge commit 'bfb0ff2e17' into HEAD |
| 2026-11-14 | m3/design-stamm5-39-1113 | 148 | 6 | 4 | 1 | Merge commit 'bfb0ff2e17' into m3/design-stamm5-39-1113 |
| 2026-11-14 | m4/r-paie-a7-39-1114 | 148 | 6 | 4 | 1 | A7 : merge de a/train39b-1113 @bfb0ff2e17 (39 + 38 posé) |
| 2026-11-14 | m2/rouges-p4-39-1114 | 147 | 6 | 4 | 1 | rouges-p4 : merge du 39 @bfb0ff2e17 |
| 2026-11-14 | m3/d15-rendu-39-1113 | 147 | 6 | 4 | 2 | banc D15 : décor fzteam qui agit — après l'allumage (le serveur relit fuhrpark:team_sicht), MA cherché pa |
| 2026-11-14 | m3/r2-purge-38-1113 | 114 | 4 | 10 | 1 | R2 purge (39) : merge a/train39b-1113 @ef9e8c791d ; manifeste en union (clé 20261113432790 gardée à côté  |
| 2026-11-14 | m1/ba-01-ma-39-1113 | 113 | 3 | 10 | 1 | ba-01 · V-19 à 1440 : saut PSA « instant » après la mise en page (page en scroll-behavior:smooth) — ban |
| 2026-11-14 | m3/d13-sim5-39-1114 | 56 | 0 | 15 | 56 | D13 sim5 : les deux gardes beginn_ende de buero.js collées sur la ligne d'avant (lignes remplacées, aucune i |
| 2026-11-14 | m3/d1-lohn-mineurs-39-1113 | 52 | 0 | 11 | 52 | D1 : arêtes T40 a) — urlaubsentgelt.js (L17) et zeitbefund/adapter.js (L25, AB-ZB1) lisent schalterAn de li |
| 2026-11-14 | m2/l-revue-b-39-1113 | 12 | 0 | 11 | 12 | l-revue-b (39) : le commentaire de la clause 301 revient (ablage.js, une ligne pour une) |
| 2026-11-14 | m1/e7-qcm-1113 | 8 | 5 | 7 | 7 | E7 433050 écran : « Meine Dokumente » devient un bloc DANS la carte « Meine Nachweise » (pf-nachw) — pl |
| 2026-11-14 | m3/b5-entscheidung-39-1113 | 8 | 1 | 12 | 8 | B5 4 bis : state:urlaubkuerzung dans la sauvegarde — src/lib/backup.js l.320, clé collée sur la ligne exis |
| 2026-11-13 | m3/paie-39-d13-1113-wip | 56 | 0 | 15 | 56 | D13 : backendFlag.js — la source des Entscheide collée sur la dernière ligne (0 ligne en plus, s-lib37 … |
| 2026-11-13 | m2/s-lohn04-paie-1113 | 39 | 0 | 2 | 39 | C6 #209 : le geste É1 (porte du planning, aktuelleVersion ≠ v) chiffré en euros, données inventées — K |
| 2026-11-13 | m3/paie-38-rouges-1113 | 39 | 0 | 11 | 39 | paie 3 : merge a/train38-1113 @08b744651f (docs générés régénérés) |
| 2026-11-13 | m3/paie-rouges-38-1113 | 39 | 0 | 4 | 39 | Paie 4 bis · n158 ⑦ (rouge neuf contre da87c48200) : abwesenheit.ausDurchfuehrungErledigen déclarée en de |
| 2026-11-13 | m3/t40-e5-39-1113 | 38 | 0 | 8 | 36 | T40 e5 : rechteKatalog.js l.281 (import schalterAn de ./schalterKarte.js) — JETON rendu par M2.s-droits37 (� |
| 2026-11-13 | m2/a2-partiels-mineures-1113 | 28 | 0 | 24 | 28 | régénération officielle (OUI M1 09:39Z) : node scripts/v10/loi/wortlaut-abdeckung.mjs et node scripts/v10/l |
| 2026-11-13 | m3/t31-37-1113 | 14 | 0 | 4 | 14 | T31 : les 2 boutons edp-del épinglés (delP, del(i)) gardent leur source d'avant — rouges neufs agenten-11- |
| 2026-11-13 | m1/a3-lib-fix-1113 | 13 | 0 | 1 | 2 | A3-lib-13 (n°3) : la même correction repliée en remplacements seuls — machbarkeit.js 889 = 889 lignes (NO |
| 2026-11-13 | m3/gf-profil-38-l6-1113-wip | 13 | 2 | 4 | 13 | gf38 L6 : merge de L5 (backup.js replié) |
| 2026-11-13 | m3/gf-profil-38-l5-1113 | 12 | 2 | 4 | 12 | gf38 L5 : backup.js — state:gfleitlinien repliée sur la ligne existante de state:dokumentation_regeln (rele |
| 2026-11-13 | m1/ba-20-t48-v2-1113 | 11 | 1 | 1 | 3 | T48 v2 : le commentaire de l'import JosanWahl ne cite plus « Wortlaut 459 » (v10.loi ③c : la couverture ca |
| 2026-11-13 | m3/sicht-38-ui-1113 | 9 | 0 | 3 | 9 | M3.css37b : banc visuel ui:barrierefrei / ui:zentrale_kopf (copie rendu-37 + écrans bf-*, kopf-*), pour nav37 |
| 2026-11-13 | m2/a2-plan-09-nacht-1113 | 8 | 0 | 5 | 8 | fiche duplikat_neu_zuordnen : consigne d'exploitation après échec partiel (ne relancer que gefallen) |
| 2026-11-13 | m3/t28-38-1113 | 7 | 1 | 8 | 4 | M3.css37b : T28 → train 38, merge a/train38-1113 @f8e84593c7 |
| 2026-11-13 | m2/q6-je-konto-1112 | 6 | 1 | 5 | 1 | Q6 : WORTLAUT-ABDECKUNG régénéré après fusion de a/train36-1112 @b6c5681280 (écarts du 36 : 18, 162, 222 |
| 2026-11-13 | m2/verw-c-38-1113 | 6 | 0 | 2 | 1 | verw-c : merge a/train37-1113 @3bba51ba4b (conflit material/repository.js résolu en UNION : import stueckJuge |
| 2026-11-13 | m1/a2-outils-premier-tour-1113 | 5 | 0 | 5 | 5 | ba-08 : écran manquant « Divergenz aufheben » dans System-Health — une marque ouverte à la fois, motif o |
| 2026-11-13 | m1/ba-23-T51-37-1113 | 5 | 0 | 5 | 5 | T51-37 (URGENT chef-37 …ddr1) : feuilles du Tracker posées dans <head> par ?inline (trackerStil.js, motif s |
| 2026-11-13 | m1/a3-lib-wagon37-1113 | 4 | 0 | 1 | 2 | WORTLAUT-ABDECKUNG recalculé (node scripts/v10/loi/wortlaut-abdeckung.mjs) |
| 2026-11-13 | m3/gf-profil-38-1113 | 4 | 0 | 1 | 4 | gf38 L1-L4 : GfAufgabenblick et GfKontrolle dans .kf-lt.ko-schirm — sans ce conteneur, .kf-item/.gf-kacheln  |
| 2026-11-13 | m3/t36-w2-37-1113-wip | 4 | 0 | 3 | 4 | T36 W2 : LIENS-LAUF-4.json reproduit par son instrument SEUL (node scripts/v10/lauf4/liens.mjs) sur la tête d |
| 2026-11-13 | m3/t36-w2-38-1113-wip | 4 | 0 | 2 | 4 | T36 W2 (train 38) : merge de W1 @709dfbf88f (même arbre, ascendance W1 → W2) ; LIENS/WORTLAUT gardés (ceux |
| 2026-11-13 | m1/ba-18-d5-mig-39-1113 | 3 | 2 | 7 | 2 | D5 (39) serveur : 20261113432940 (= ex-150500, md5 67660d7a, OUI A.mig …fse5) ; 20261113432950 (ex-150700 re |
| 2026-11-13 | m1/ba-21-T05-37-1113 | 3 | 0 | 3 | 3 | T05 (37) : 4 rouges neufs levés — ZeitMeldung.jsx prend DatumFeld (agenten-datumfeld ③, même nombre de l |
| 2026-11-13 | m3/t36-w1-37-1113 | 3 | 0 | 2 | 3 | T36 W1 → train 38 : merge de la PROD du 37 @3bba51ba4b (revert A2-gestes-03, Gate Sweep, kette) ; WORTLAUT-A |
| 2026-11-13 | m3/t50-38-voie-i-1113 | 2 | 0 | 1 | 2 | Merge commit '24e8426128' into HEAD |
| 2026-11-13 | m1/ba-13-36-2-1112 | 1 | 0 | 1 | 1 | retrait déclaré : uk-06 et uk-07 sortent du train 36 (décision M1 23:17Z) |
| 2026-11-13 | m1/ba-13-t06-37-1113 | 1 | 0 | 2 | 1 | t06 : retrait déclaré de la copie p015 (5 fichiers remis à ee18 ; identiques à ee62bdb377, qui la porte au |
| 2026-11-13 | m1/ba-19-t38r16-1113 | 1 | 1 | 1 | 1 | T38/R16 · R2 : la rétention S2 ne casse plus la chaîne — sceau « purge » (migration 20261113432380) |
| 2026-11-13 | m1/rendu-38-austritt-1113 | 1 | 1 | 3 | 1 | allumage : banc austritt v5 — les lignes écrites par l'app pendant la session (Wochenplan automatisch) sort |
| 2026-11-13 | m1/sans-npx-2-1113 | 1 | 0 | 4 | 1 | sans-npx 2 : 54 fichiers (59 lignes) appellent vite/vitest par node node_modules/… au lieu de npx ; commenta |
| 2026-11-13 | m2/a2-droits-verlauf-1113 | 1 | 1 | 2 | 1 | 432360 : ETAT-CIBLE.json + read_from/verlauf:austritt_satz_maske (prod/staging absents) ; w4-reihenfolge NACH_ |
| 2026-11-13 | m2/s-lib37-waise-brouillon-1113 | 1 | 1 | 2 | 1 | BROUILLON train37 — NE PAS PRENDRE : orphelins — bancs baustellenfotos / dokumente / chat + banc de coût  |
| 2026-11-12 | m2/noms-v3-1112 | 653 | 0 | 4326 | 653 | noms v3 : identifiant cassé réparé (s10) ; zone gelée dispoteam/audio et banc cité d'une migration garden |
| 2026-11-12 | m1/ba-05-material-1111 | 42 | 0 | 7 | 28 | BA-05 · MATERIAL A2 ramené à la casse ; témoin L06 ⑦ inversé |
| 2026-11-12 | m1/ba-03-paie-1111 | 38 | 0 | 4 | 38 | ba-03b : POINT D'ARRÊT final du RAPPORT — wagon @c754e9fe9b au TRAIN 34, revue 22-ln P032 déjà couverte ( |
| 2026-11-12 | a/u-app3-h-1111 | 18 | 0 | 4 | 18 | Merge prod ed7fbec01e (express Sipo=>425 + rafale ZF-04) dans a/u-app3-h-1111 (M2.u-app3-a) |
| 2026-11-12 | m2/fix-verw-2-1111 | 18 | 0 | 3 | 12 | AV-23 : priorité J-7 posée au point d'envoi du lot (ablaufPrioritaet.js), pour ne pas heurter les lignes de  |
| 2026-11-12 | a/u-app3-c-1111 | 17 | 0 | 2 | 17 | Merge prod ed7fbec01e (express Sipo=>425 + rafale ZF-04) dans a/u-app3-c-1111 (M2.u-app3-a) |
| 2026-11-12 | m1/ba-05-suite-1111 | 17 | 0 | 5 | 17 | RAPPORT : volet MA pret pour le 35, a l arret (14:27Z) |
| 2026-11-12 | a/l-audit-mix-1111 | 16 | 0 | 1 | 16 | l-audit-mix : fusion du train 33 (coord/train-ecrans-5 @8ccb1e3112) ; dates.js en UNION — datum_streng (prod |
| 2026-11-12 | m1/ba-04-chantier-1111 | 15 | 0 | 3 | 15 | merge train coord/train-ecrans-5 @a2556406b4 dans m1/ba-04-chantier-1111 |
| 2026-11-12 | m1/ba-01-ma-1111 | 14 | 0 | 2 | 2 | RAPPORT ba-01 §29 : A, B, C de l'ordre M1 14:44Z ; point d'arrêt 14:52Z |
| 2026-11-12 | m1/ba-01-ma-propre-1112 | 14 | 0 | 2 | 2 | Merge commit '41e9dfc9f7' into m1/ba-01-ma-propre-1112 |
| 2026-11-12 | a/u-app3-fzteam-1112 | 12 | 2 | 9 | 8 | fzteam : bancs qui figent les vues du Teamleiter réécrits sur place, déclaré (sim5-t11 l.99 et sim5-teamle |
| 2026-11-12 | m1/ba-06-verwaltung-1111 | 11 | 0 | 4 | 3 | ba-06 : fusion de la tête du train |
| 2026-11-12 | a/u-app1-lotc-fusion-1111 | 7 | 0 | 17 | 7 | lotc-fusion : merge prod 32q ; App.jsx l.5602 = candidat 33 (schirme du lot C + papierkorbLesbar sur la balise |
| 2026-11-12 | m2/fix-plan-1111 | 7 | 0 | 3 | 7 | F-PLAN-08 : l'inventaire des appels geschlosseneMonate (befunde-05) nomme la porte neuve |
| 2026-11-12 | m3/css-cibles-modules-1111 | 7 | 0 | 4 | 7 | css-cibles W5b · RAPPORT : contrôles |
| 2026-11-12 | a/l-audit-lohn-2-1111 | 6 | 0 | 4 | 6 | a/l-audit-lohn-2-1111 : rapport lot 2 + patch ⑩ (GF = paie, arrondi statistik, non posé) |
| 2026-11-12 | m1/ba-02-dispo-1111 | 6 | 0 | 6 | 6 | RAPPORT : union p015 train 36, garde NODE_USE_ENV_PROXY, garder-rt |
| 2026-11-12 | a/l-audit-lohn-1111 | 5 | 0 | 2 | 5 | a/l-audit-lohn-1111 : rapport — L20 posé derrière AUS |
| 2026-11-12 | m1/ba-06-buero-1111 | 5 | 0 | 1 | 4 | ba-06 BA06-B4 étape 2 : Nachweis-Paket du mois — « alle Wochen dieser Baustelle im Zeitraum » (Wortlaut l |
| 2026-11-12 | a/u-app3-archiv-1112 | 4 | 1 | 3 | 4 | carte echtzeit régénérée (node scripts/echtzeit-karte.mjs) : P04 w2-datenschicht était rouge sur la prod  |
| 2026-11-12 | m1/ba-01-edge-version-1112 | 4 | 0 | 2 | 4 | ba-01: merge TRAIN 33a en prod (bcf6e6d236) |
| 2026-11-12 | m1/ba-04-t01-ohne-netz-1112 | 4 | 0 | 1 | 1 | merge : fiche ma-arbeitsunfall (m1/ba-04-t01-1112 @8d15ab7aaa) dans ohne-netz |
| 2026-11-12 | m1/ba-14-t07-1112 | 4 | 0 | 6 | 1 | T07 : le conducteur à la date lit l heure déclarée du protocole (zeitpunkt, T08) avant ts ; RAPPORT après  |
| 2026-11-12 | m3/css-cibles-1111 | 4 | 0 | 1 | 4 | css-cibles W5 · RAPPORT : contrôles, sonde 1347 → 909, prod d191601795 fusionnée |
| 2026-11-12 | m1/ba-07-gf-1111 | 3 | 0 | 3 | 3 | ba-07 : RAPPORT — gestes terrain (carburant → coût GF : MARCHE ; Lohn provisoire affiché Grün 100 % : B |
| 2026-11-12 | m1/ba-13-t05-1112 | 3 | 0 | 2 | 3 | T05 : patch App.jsx (cloche au Sakra pour une Ist contestée) + banc compagnon ; fiche et RAPPORT |
| 2026-11-12 | m2/fix-plansperre-client-2-1111 | 3 | 0 | 1 | 3 | Plansperre client 2 : drapeau local sous interrupteur, refus nicht_planbar de la voie KV reconnu |
| 2026-11-12 | m2/josan-ja7-rp-1112 | 3 | 0 | 5 | 3 | JA7 josan.vorwarnen : Vorwarnungen (anomalies, veilles, auditKennzahlen, ArbZG) dans la Lage et la bande du pr |
| 2026-11-12 | m2/t18-worker-1112 | 3 | 3 | 13 | 3 | T18 (C) v3 : verdict chef-serveur-2 hodm — banc ⑬ (statement_timeout au plan → rien d'envoyé ; au milie |
| 2026-11-12 | m2/verw-c-konflikt-1112 | 3 | 0 | 2 | 2 | Merge prod c502a3e5b3 dans m2/verw-c-konflikt-1112 |
| 2026-11-12 | m3/ln-ordre-w3-1112 | 3 | 0 | 3 | 3 | LN-ORDRE W3a sous AN ln:ordre_zutun : « Prüfen » sur chaque ligne de la lecture Eingang du LN-Postfach —  |
| 2026-11-12 | m3/ln-ordre-w3-2-1112 | 3 | 0 | 3 | 3 | LN-ORDRE W3a sous AN ln:ordre_zutun : « Prüfen » sur chaque ligne de la lecture Eingang du LN-Postfach —  |
| 2026-11-12 | m3/ln-ordre-w6-1112 | 3 | 0 | 5 | 3 | LN-ORDRE W6 (EN ATTENTE : zone réservée M2 + jeton src/styles sur les wagons dessous) sous AN ln:ordre_entsc |
| 2026-11-12 | m3/ln-ordre-w6-2-1112 | 3 | 0 | 3 | 3 | ln-ordre W6: l'ecran lit aussi "ein" (meme cle que la porte serveur umlauf-natur 2); fiche |
| 2026-11-12 | m3/t33-1112 | 3 | 0 | 4 | 4 | T33 : le rouge v10.oeil est mesure, et sa cause nommee (NODE_ENV=test double les assets et franchit la borne k |
| 2026-11-12 | a/ba11-e1-1111 | 2 | 0 | 1 | 2 | M1.ba-11 DÉFAUT 1 · É1 (train 34) : torBestaetigt suit statusFuer sur aktuelleVersion ≠ v, derrière AUS  |
| 2026-11-12 | a/w1-verlauf-lib-1112 | 2 | 1 | 2 | 2 | W1 v2 : PATCH M2.t-serveur/M3 appliqué à src/lib/verlaufTabelle.js — l.1-288 sur place (17/17), code neuf  |
| 2026-11-12 | m1/ba-09-komm-1111 | 2 | 1 | 6 | 2 | ba-09 : point d'arrêt final |
| 2026-11-12 | m1/ba-15-t48-train35-1112 | 2 | 0 | 1 | 1 | T48 au train 35 : les 2 rouges (BautagebuchEintrag « weekTag », bautagebuch/repository.js hors ERLAUBTE_PREF |
| 2026-11-12 | m2/fix-plansperre-client-1111 | 2 | 0 | 1 | 2 | Banc nicht_planbar bout en bout : deux mondes selon les migrations, jamais sauté |
| 2026-11-12 | m2/josan-sur34-preuve-1112 | 2 | 0 | 4 | 2 | Merge commit 'c5c55c0fcb' into HEAD |
| 2026-11-12 | m2/koepfe-schluessel-1112 | 2 | 2 | 6 | 2 | m2/koepfe-schluessel : fusion de m2/ketten-500-banc-1112 — clé app:stammdaten dans les bancs du filtre |
| 2026-11-12 | m2/preuve-34-ensemble-1112 | 2 | 0 | 1 | 2 | Merge commit '183fc648ff' into m2/preuve-34-ensemble-1112 |
| 2026-11-12 | m2/zero-plan-woche-archiv-1112 | 2 | 1 | 1 | 2 | réécriture de 429970, non posée : juge = droit plan.archivieren (au lieu du nom de rôle) |
| 2026-11-12 | m3/ln-ordre-w1-1112 | 2 | 0 | 2 | 2 | LN-ORDRE W1 sous AN ln:ordre_kopf : une seule tête — les 4 tuiles et le bandeau « OHNE Leistungsnachweis � |
| 2026-11-12 | m3/ln-ordre-w1-2-1112 | 2 | 0 | 2 | 2 | LN-ORDRE W1 sous AN ln:ordre_kopf : une seule tête — les 4 tuiles et le bandeau « OHNE Leistungsnachweis � |
| 2026-11-12 | m3/ln-ordre-w2-1112 | 2 | 0 | 2 | 2 | LN-ORDRE W2 sous AN ln:ordre_reiter : quatre groupes (Zu tun · Baustellen · Abrechnung · Mehr) au lieu de c |
| 2026-11-12 | m3/ln-ordre-w2-2-1112 | 2 | 0 | 2 | 2 | LN-ORDRE W2 — src/styles/lnModul.js : 4 règles sous data-ln-ordre (JETON A donné à M3.ln-ordre par M2, SY |
| 2026-11-12 | m3/ln-ordre-w4-1112 | 2 | 0 | 3 | 2 | Merge branch 'm3/ln-ordre-w5-1112' into m3/ln-ordre-w4-1112 |
| 2026-11-12 | m3/ln-ordre-w5-1112 | 2 | 0 | 3 | 2 | Merge branch 'm3/ln-ordre-w6-2-1112' into m3/ln-ordre-w5-1112 |
| 2026-11-12 | m3/t46-1112 | 2 | 0 | 3 | 2 | T46 : le rouge v10.oeil est mesure, et sa cause nommee |
| 2026-11-12 | a/chef-uniques-fonte33-1111 | 1 | 0 | 1 | 1 | fonte 33 : banc p050-lupe en union (entrée lot C menueZentrale/zentraleVon + entrée 32m papierkorbLesbar), e |
| 2026-11-12 | a/chef-uniques-smart-1112 | 1 | 0 | 1 | 1 | Merge remote-tracking branches 'origin/m2/smart-ch4-1112' and 'origin/m2/josan-ja8-1112' into a/chef-uniques-s |
| 2026-11-12 | a/kontrollen-wer-purge-1111 | 1 | 0 | 6 | 1 | train 34 · gate-sweep.mjs : le prénom du propriétaire sort des 3 commentaires (l.8, 1843, 2305), remplacé  |
| 2026-11-12 | a/l-refus-10-1111 | 1 | 0 | 1 | 1 | lot 10 : banc H3 seul (fuehrerschein_pflegen, standard avec chefin) |
| 2026-11-12 | a/l-refus-7-1111 | 1 | 0 | 1 | 1 | L-REFUS-7 · ba04-7 : plus de 403 attendu à la 1re écriture d'une clé à part neuve |
| 2026-11-12 | a/l-refus-9-1111 | 1 | 0 | 1 | 1 | L-REFUS-9 · ba04-7 : plus de 403 attendu, derrière l'interrupteur AUS ecrire:direkt_part |
| 2026-11-12 | a/l-refus-9b-1111 | 1 | 0 | 3 | 1 | L-REFUS-9b · BA06-B2 : pas d'Urlaub payé sans Vertragsart, derrière AUS |
| 2026-11-12 | a/l-refus-g13-1111 | 1 | 0 | 1 | 1 | L-REFUS-10 · 3 : G13 — banc rouge voulu, la Globale Demo écrit dans les vraies tables du plan |
| 2026-11-12 | a/t18-1112 | 1 | 1 | 6 | 1 | T18 : aucune fonction qui vide une table dans la migration ; remplacement en pg_temp dans la transaction de re |
| 2026-11-12 | a/u-app1-adrfelder-1111 | 1 | 0 | 1 | 1 | aup-pj-01 : harnais W3 complété (adressSchluessel, la vraie lib) ; aucune assertion touchée |
| 2026-11-12 | a/u-app1-ba02-26-1111 | 1 | 0 | 1 | 1 | VT2609 #26 : startSuche au milieu de la signature de Stammdaten (l16-x11 épingle la fin, k4/sim5/r22 le débu |
| 2026-11-12 | a/u-app1-ba07-f9-1111 | 1 | 0 | 1 | 1 | BA07-F9 : banc — Ist au format du décompte (abrechnung.minuten), compte exact par personne ; rouge 3 → ve |
| 2026-11-12 | a/u-app1-f-1111 | 1 | 0 | 1 | 1 | Merge remote-tracking branch 'origin/coord/train-ecrans-5' into a/u-app1-f-1111 |
| 2026-11-12 | a/u-app1-wochejahr-1111 | 1 | 0 | 1 | 1 | train 34 : harnais k3-w1h complété (kastenKarte AUS, jahrFrei) pour le addWeek pris verbatim ; aucune assert |
| 2026-11-12 | a/u-app3-d-1111 | 1 | 0 | 1 | 1 | Merge prod ed7fbec01e (express Sipo=>425 + rafale ZF-04) dans a/u-app3-d-1111 (M2.u-app3-a) |
| 2026-11-12 | a/u-app3-g-1111 | 1 | 0 | 1 | 1 | Merge prod ed7fbec01e (express Sipo=>425 + rafale ZF-04) dans a/u-app3-g-1111 (M2.u-app3-a) |
| 2026-11-12 | a/u-app3-t34t45-1112 | 1 | 0 | 5 | 1 | Merge prod ed7fbec01e (express Sipo=>425 + rafale ZF-04) dans a/u-app3-t34t45-1112 (M2.u-app3-a) |
| 2026-11-12 | m1/ba-01-eslint-profil-1112 | 1 | 0 | 1 | 1 | Merge commit '41e9dfc9f7' into m1/ba-01-eslint-profil-1112 |
| 2026-11-12 | m1/ba-02-plan-gesendet-1111 | 1 | 0 | 1 | 1 | Merge commit 'bcf6e6d236' into m1/ba-02-plan-gesendet-1111 |
| 2026-11-12 | m2/fuehrerschein-maske-1112 | 1 | 1 | 1 | 1 | Permis étage 1 : 20261112431500 (numéro PROVISOIRE, non posée) — la projection dispo de state:fuhrpark ne |
| 2026-11-12 | m2/ketten-einmal-1112 | 1 | 1 | 2 | 1 | 57014 de rpc/dokumente_ketten_der_ids : dokumente_ma_wurzeln calculé UNE fois (correctif minimal, sans interr |
| 2026-11-12 | m2/rechte-rt-session-1112 | 1 | 0 | 2 | 1 | rechte_rt seulement avec une session (interrupteur rechte_rt_sitzung, VITE_RECHTE_RT_SITZUNG, AUS) : aucun web |
| 2026-11-12 | m2/t18-sicherung-1112 | 1 | 1 | 10 | 1 | T18 v3 : cron 17 1 * * * UTC ; preuve R2 (objet relu, SHA-256) puis sortie des photos archivées par UPDATE (s |
| 2026-11-12 | m2/zero-abschluss-journal-1111 | 1 | 1 | 1 | 1 | Merge origin/coord/train-ecrans-5 (prod 33b @ed6b4c7ad0) into m2/zero-abschluss-journal-1111 — manifeste en  |
| 2026-11-12 | m2/zero-g10-verlauf-maske-1111 | 1 | 1 | 2 | 1 | Merge origin/coord/train-ecrans-5 (prod 33a @ed6b4c7ad0) into m2/zero-g10-verlauf-maske-1111 — manifeste en  |
| 2026-11-12 | m2/zero-g38-pdf-1111 | 1 | 1 | 1 | 1 | G38 : requête de comptage par paire de rôles (lecture seule, comptages seuls) pour A, avec son banc |
| 2026-11-12 | m2/zero-g42-spiegel-alarm-1111 | 1 | 1 | 1 | 1 | Merge origin/coord/train-ecrans-5 (prod 33b @ed6b4c7ad0) into m2/zero-g42-spiegel-alarm-1111 — manifeste en  |
| 2026-11-12 | m3/css-var-1112 | 1 | 0 | 1 | 1 | w12-var suite (M2.fautes-app pour M3, ordre de M2) : verbunden.css.txt suit styles.js — var(--line-soft) → |
| 2026-11-12 | m3/ln-ordre-w7-1112 | 1 | 0 | 2 | 1 | Merge branch 'm3/ln-ordre-w4-1112' into m3/ln-ordre-w7-1112 |
| 2026-11-12 | m3/perf-team-rendu-1112 | 1 | 0 | 1 | 1 | perf-team-rendu : lecteurs 0 rouge (78 fichiers + 9 bancs navigateur sous piège, N=0) ; mesure vite dev : gai |
| 2026-11-12 | m3/perf-w1-verlauf-1112 | 1 | 1 | 1 | 1 | merge prod 5c0d490e0d (hotfix icône) dans m3/perf-w1-verlauf-1112 |
| 2026-11-11 | m2/train33-candidat-1111 | 23 | 0 | 34 | 23 | train33 candidat : fusion de la prod 32d @5e8e53fdf1 — App.jsx : la porte ansichtVerweigertText (lot C, P019 |
| 2026-11-11 | m2/zero-pr-dispo-l-04-1111 | 22 | 0 | 15 | 22 | zero PR-dispo-l-04 recalé sur train33-candidat (avec rev-statistik @75a62f2988) : geld au montage (c-stat 01) |
| 2026-11-11 | m2/zero-pr-tl-c-04-1111 | 21 | 0 | 15 | 21 | zero PR-tl-c-04 recalé sur train33-candidat : tl-c-lib construit dans un dossier NEUF par banc (le dossier pa |
| 2026-11-11 | a/rev-lib-1111 | 16 | 0 | 20 | 17 | rev-lib 29 : rapport de passation à la racine (fini, reste à faire, refus, bancs) |
| 2026-11-11 | m2/verwaltung-ad4-prorata-1111 | 14 | 0 | 5 | 8 | AD-4 : congé au prorata de l'Eintritt et de l'Austritt, derrière verwaltung:ad4_urlaub_anteilig (AUS par dé |
| 2026-11-11 | a/u-app1-1111 | 13 | 1 | 44 | 13 | F-080-6, P049-F2 : Mein Zugang refuse une naissance future et un nom sans borne ; Ziel-Stunden lit la virgule |
| 2026-11-11 | m2/hotfix-ln-zeitraum-1111 | 13 | 0 | 2 | 13 | hotfix ln-zeitraum : signature de nachfuehren et lignes de LnwVorbereitung inchangées (bancs r355, sim5, w2 v |
| 2026-11-11 | a/mod-lib-1111 | 12 | 0 | 14 | 12 | mod-lib 12 : P091-1 et P091-2 décrites (chemin d'écriture, hors périmètre — non vérifiées ni corrigée |
| 2026-11-11 | m2/zero-verwaltung-av-1111 | 11 | 0 | 2 | 4 | AD-3 : le verrou « mois clos » de uebertragVerfallAufheben porte sur le mois de la déchéance |
| 2026-11-11 | a/lot-c-sid-1111 | 9 | 0 | 34 | 9 | Lot C : fusion lot-g @e4668b7f92 ; klaerung : ligne lot G (RPC E3 sûre, puis nummer_ziehen, puis numéro loca |
| 2026-11-11 | m2/lohn-entscheide-1111 | 9 | 0 | 5 | 9 | m2 lohn-entscheide : décisions Lohn du propriétaire (A–G), chacune derrière son interrupteur AUS |
| 2026-11-11 | a/corr-g3-divers-1111 | 8 | 0 | 6 | 8 | rapport corr-g3 : lignes Co-Authored-By d'avant (27, laissées), état du wagon (un conflit : manifest-abweich |
| 2026-11-11 | a/rev-chat-1111 | 8 | 0 | 4 | 8 | rev-chat 33 : RAPPORT §14 — tranche rev-dispoteam pour le 32b (m2/rev-dispoteam-tranche-1111 @a1f60bfb9a),  |
| 2026-11-11 | m2/zero-pr-ma-f-03-1111 | 8 | 0 | 1 | 8 | zero PR-ma-f-03 : le Retour (geste Android, bouton du navigateur) ferme la feuille MA ouverte et laisse l'ongl |
| 2026-11-11 | m2/audit-parcours-1111 | 7 | 0 | 2 | 7 | audit : parcours guidé — modifications neutres en lignes (fichiers cités par numéro) |
| 2026-11-11 | m2/audit-parcours-2-1111 | 7 | 0 | 2 | 7 | audit : parcours guidé — modifications neutres en lignes (fichiers cités par numéro) |
| 2026-11-11 | a/lot-g-offline-nummern-1111 | 6 | 0 | 8 | 6 | LOT G : express 31d fusionné, bancs du lot et anciens rouges de base verts |
| 2026-11-11 | a/rev-unterkunft-1111 | 4 | 0 | 2 | 1 | r28 RAPPORT : PR-dispo-c-09/10/11 rendus, bancs |
| 2026-11-11 | a/l-perf-1111 | 3 | 0 | 1 | 3 | l-perf : decision de A.chef-lib inscrite — on GARDE C1c (pas de revert) ; premier geste au reveil = fusion d |
| 2026-11-11 | a/rev-statistik-1111 | 3 | 0 | 4 | 3 | rev-statistik : POINT D'ARRÊT — poste fini, en attente du VERDICT et de C-STAT-08 |
| 2026-11-11 | a/l-f47-f94-1111 | 2 | 1 | 1 | 2 | F94 (revue fuhrpark H3) : « Führerscheine pflegen » — la Geschäftsführung dans le standard du catalogue |
| 2026-11-11 | a/rev-dateien-1111 | 2 | 0 | 2 | 2 | WIP rev-dateien 13-14 : P023-F4 (la phrase « Dokument hinzufügen » nomme les seules pièces offertes) ; vig |
| 2026-11-11 | a/rev-fahrgemeinschaft-1111 | 2 | 0 | 2 | 2 | rev-fahrgemeinschaft 19 : RAPPORT — train 32a fusionné, P039-6 gelé |
| 2026-11-11 | m1/ba-08-admin-1111 | 2 | 0 | 2 | 2 | ba-08 : RAPPORT — POINT D'ARRÊT fini (train a8a8357607 fusionné, 87 f./839 verts) |
| 2026-11-11 | a/l-p083-1111 | 1 | 0 | 1 | 1 | RAPPORT a/l-p083-1111 : wagon 2 |
| 2026-11-11 | a/rev-anforderungen-1111 | 1 | 0 | 1 | 1 | Merge origin/coord/train-ecrans-5 (train 30 @b8f4157fed) dans a/rev-anforderungen-1111 : MaFuerDich.jsx l.126  |
| 2026-11-11 | a/rev-dispoteam-1111 | 1 | 0 | 7 | 1 | WIP RAPPORT rev-dispoteam : point d'arrêt (transmission à M2) |
| 2026-11-11 | a/rev-ma-profil-1111 | 1 | 0 | 1 | 1 | RAPPORT : fautes reçues non traitées, écart §7, point d'arrêt de 09:10Z |
| 2026-11-11 | a/rev-matabbar-1111 | 1 | 0 | 2 | 1 | rev-matabbar : WIP — sauvegarde §8, point d'arrêt mis à jour |
| 2026-11-11 | a/u-app1-i-1111 | 1 | 0 | 1 | 1 | u-app1-i : Kraftstoff › Adressen (FAUTE M2.chef-serveur-2) — le champ d'adresse d'une Baustelle est fermé |
| 2026-11-11 | a/wagon-3-1-1111 | 1 | 0 | 2 | 1 | wagon 3.1 : fusion de a/rev-ma-profil-1111 @da9581ad90 |
| 2026-11-11 | m1/c-antraege-1111 | 1 | 0 | 1 | 1 | PR-lohn-c-01 : lauf500.familie10 l.312 attend « bereits im Lohn … abgezogen » (tranché A.chef-uniques) � |
| 2026-11-11 | m2/hotfix-team-css-1111 | 1 | 0 | 2 | 1 | VERDICT FINAL : les points de Wilfrid sont verts sur la prod du 31d — FINI |
| 2026-11-11 | m2/zero-ein-fix-stunden-1111 | 1 | 1 | 2 | 1 | zero-preuve EIN : matrice rôle × 4 mondes (AUS/EIN × sans/avec 428600) des gestes client sur les six clés  |
| 2026-11-11 | m2/zero-p077-2-team-retour-1111 | 1 | 0 | 1 | 1 | rev-dispoteam 4 : au téléphone, Retour (geste Android ou bouton du navigateur) ferme le fil ouvert et reste  |
| 2026-11-11 | m2/zero-p078-1111 | 1 | 0 | 1 | 1 | zéro rouge P078-F1 : harnais du banc — le fichier porte son type (compatible 056-4 de u-app1-d) |
| 2026-11-11 | m2/zero-pr-ma-f-05-1111 | 1 | 0 | 2 | 1 | zero PR-ma-f-05 : Team MA, « stellen » du bouton Antrag se retire jusqu'a 389 px (date de la tete plus coupe |
| 2026-11-10 | a/mod-ma-profil-1111 | 1 | 0 | 1 | 1 | mod-ma-profil 8 : Lesebestätigung sans date lisible : plus de « Invalid Date » ni de « 01.01.1970 » |
| 2026-11-08 | claude/ma-design-3 | 8 | 0 | 3 | 8 | MA-DESIGN-3 · passation (RECYCLE) : fait, reste, pièges |
| 2026-11-08 | coord/essai-train-ma-5 | 6 | 0 | 29 | 6 | essai 5 : echtzeitKarte.js refaite par scripts/echtzeit-karte.mjs |
| 2026-11-08 | coord/essai-train-ma | 5 | 0 | 23 | 5 | essai 3 : chaîne LAUF 4 rejouée (kontrollen 2 passages), artefacts refabriqués |
| 2026-11-08 | coord/essai-train-ma-4 | 5 | 0 | 23 | 5 | essai 4 : chaîne LAUF 4 rejouée (kontrollen 2 passages), artefacts refabriqués |
| 2026-11-08 | coord/ma-v22-dispo | 3 | 0 | 18 | 3 | Merge remote-tracking branch 'origin/coord/hotfix-accueil' into coord/ma-v22-dispo |
| 2026-11-08 | coord/dispo-saldo-wochenplan | 2 | 0 | 18 | 2 | docs · note E3 : coin du J libre au bureau seulement, feuille modale en mobile (aucun code) |
| 2026-11-08 | coord/ma-heute-srv-k5 | 2 | 0 | 1 | 2 | ma-heute-srv k5-z · .brk-zeile/.mtk-zeile : gap, padding, rayon par --sp-* (0 px brut), banc + mutant |
| 2026-11-08 | coord/b-rouges-sondes | 1 | 1 | 2 | 1 | B.sondes ⑦ : migration au numéro de A 20261108270900_waechter_uk_bedarf_berlin (jeton udd7), bancs recalés |
| 2026-11-08 | coord/ma-chat-termin | 1 | 0 | 5 | 1 | ma-chat-plus · MJ-S2 : plus de gris .fns sur le doré de la bulle de l'auteur |
| 2026-11-08 | coord/rouges-t4 | 1 | 0 | 4 | 1 | ma-chat-termin-ui ⑤ : garde réécrit — le lot Termin ne référence pas dispoteam (fichiers du lot), plus |
| 2026-11-07 | coord/hotfix-schicht-mi5-t25 | 23 | 2 | 9 | 23 | B.t25 : coord/ma-erreichbarkeit-t25 (épingles) dans coord/hotfix-schicht-mi5-t25 |
| 2026-11-07 | coord/hotfix-schicht-mi5-t25b | 23 | 2 | 9 | 23 | B.t25b : fusion coord/hotfix-schicht-mi5-t25 (07b308b88) dans coord/hotfix-schicht-mi5-t25b, sur coord/ma-erre |
| 2026-11-07 | coord/ma-erreichbarkeit-t25 | 23 | 2 | 9 | 23 | B.t25 : épingles de ma-erreichbarkeit-t25 sur l'union (rouge, puis vert) |
| 2026-11-07 | coord/ma-erreichbarkeit-t25b | 23 | 2 | 9 | 23 | B.t25b : fusion coord/ma-erreichbarkeit-t25 (b3e1f057b) dans coord/ma-erreichbarkeit-t25b, sur k3/deploy-t25 e |
| 2026-11-07 | coord/lohn-mineurs | 21 | 1 | 8 | 21 | lohn-mineurs : VERDICT C.rel-lohn T2 — ESLint no-regex-spaces (eslint --fix, 4) ; e2b : témoin « faux » r |
| 2026-11-07 | coord/lohn-ouverts | 18 | 1 | 12 | 18 | lohn-ouverts : m11 libellé par euro() (n°91) ; bancs de rejeu rangés sous audit/, doublons auditrejeu retir |
| 2026-11-07 | coord/zf-mineurs | 6 | 1 | 3 | 6 | ZF-MINEURS : ligne d'état |
| 2026-11-07 | coord/hotfix-plansenden-copie-r2 | 4 | 0 | 5 | 4 | m1 (C.aud-plan) : lint — statusAusTor sans affectation inutile ; DATUM inutilisé ôté du banc serveur |
| 2026-11-07 | coord/preuves-paie-reelle-a | 4 | 0 | 6 | 4 | preuve A.rel-paie : paie-reelle-t23 2c2507697 ACCEPTÉ (fusion stat-kosten d50e2d1fc verte) |
| 2026-11-07 | coord/css-mobile-a929 | 3 | 0 | 4 | 2 | B.t25 : épingle ui-bilanz-qm-breite suit css-mobile (MOBIL_FEIN_CSS après la refonte) |
| 2026-11-07 | coord/dispoteam-mineurs-kl | 3 | 0 | 1 | 1 | dispoteam m-l : la règle .dt-push ne sert plus (montage Team retiré), supprimée |
| 2026-11-07 | coord/l4-k2-rejeu | 3 | 0 | 45 | 3 | K2 : arrivée du rejeu — chiffre a9rw corrigé (5 écarts rueckzahlungAnfordern, non 3) |
| 2026-11-07 | coord/l4-m4-t24 | 3 | 0 | 45 | 3 | M4 : a9rw rangé nommément — 5 MONDE de rueckzahlungAnfordern au monde (K3), candidat unique consommé et s |
| 2026-11-07 | coord/css-mobile-hf | 2 | 0 | 4 | 2 | docs(css-mobile): delta 230b15964 — portail MA mesuré, tour 294 écrans, planche avant/après |
| 2026-11-07 | coord/gf-projekte-t25b | 2 | 2 | 3 | 2 | gf-projekte t25 : une tâche sans porteur n'est posée chez personne (W4 smoke ⑦) |
| 2026-11-07 | coord/l4-k12-t24 | 2 | 0 | 1 | 2 | LAUF 4 / K12 : verdicts C.rel-k12 — la garde 22 exige la preuve, et le registre suivi EST la derivation |
| 2026-11-07 | coord/ln-ml1 | 2 | 0 | 21 | 2 | m-L1 option (i) : artefacts régénérés (chaîne verte, dossier lauf4 ① hérité) |
| 2026-11-07 | coord/rueckzahlung-garde | 2 | 1 | 1 | 2 | rueckzahlung-garde T2 : une Anfrage, une Rückforderung non storniert (client + trg_12) |
| 2026-11-07 | coord/stat-mineurs | 2 | 0 | 2 | 2 | stat-mineurs : « Kosten/Erlös je Mitarbeiterstunde » divise par les heures du Lohn (Ist), pas du plan |
| 2026-11-07 | k3/deploy-t24-sansdroits | 2 | 0 | 29 | 2 | Train 24 sans droits sur t23 dcccbfb32 : artefacts de la chaîne LAUF 4 refabriqués (point fixe en 2 passages |
| 2026-11-07 | k3/deploy-t24c | 2 | 0 | 28 | 2 | Train 24 complet sur coord/hotfix-accueil e485f97c9 : artefacts de la chaîne LAUF 4 refabriqués (point fixe  |
| 2026-11-07 | coord/l4-anc1-t24 | 1 | 0 | 2 | 1 | ANC1 · m-4 : la garde tient l'id ueberfaellig de TAA_KPIS |
| 2026-11-06 | coord/ma-erreichbarkeit | 24 | 2 | 10 | 24 | ma-erreichbarkeit tour 10 : ligne d'etat RENDU 15 (MJ1-MJ4, mi-1, mi-7 fermes ; 20261106150700) |
| 2026-11-06 | coord/notif-a3 | 24 | 2 | 10 | 24 | notif-a3 : m-A3 (C.aud-notif) — le toast ne promet pas la perte quand la cloche peut encore suivre |
| 2026-11-06 | coord/hotfix-schicht-mi5-t23 | 23 | 2 | 11 | 23 | Merge prod hotfix-accueil (230b15964) dans hotfix-schicht-mi5-t23 |
| 2026-11-06 | coord/hotfix-schicht-mi5 | 22 | 2 | 11 | 22 | Merge coord/hotfix-schicht-rpc (cb6f608ac, ronde K1 + m-1) dans hotfix-schicht-mi5 |
| 2026-11-06 | coord/mae-posenote | 22 | 2 | 11 | 22 | ma-erreichbarkeit : note de pose — tour 10 (tete 077e2e1c5, kit 939ca47df, md5 bestaetigung_offen, 150700) |
| 2026-11-06 | coord/hotfix-schicht-x-mae | 21 | 2 | 10 | 21 | Fusion hotfix Schicht × ma-erreichbarkeit (1d9916f39) : conflit hooks.js résolu |
| 2026-11-06 | coord/mae-pose | 20 | 2 | 8 | 20 | ma-erreichbarkeit : kit de pose tour 10 — k1 (registre : les quatre versions), k2 (source 7e85e647b, arbre A |
| 2026-11-06 | coord/preuves-mae | 13 | 1 | 9 | 13 | preuves de la relecture du tour 3 ma-erreichbarkeit (629864334) : P1-P4 |
| 2026-11-06 | claude/serene-cray-0ys45e | 10 | 0 | 12 | 10 | test(diagnose) : ② de la projection, chaque ligne dans chaque mode, chaque test court même où la machine e |
| 2026-11-06 | coord/refonte-fix-a3 | 7 | 0 | 11 | 7 | refonte (correctif coordinateur a3) : ce qui colle se pose sous l'en-tête, ⧉ ⟳ × dans une ligne réserv� |
| 2026-11-06 | k3/deploy-t24b | 7 | 0 | 42 | 7 | Train 24 sur t23 dcccbfb32 : artefacts de la chaîne LAUF 4 refabriqués (point fixe en 2 passages) |
| 2026-11-06 | coord/zf01-suite | 6 | 0 | 9 | 6 | ZF-04 : LohnBereich neutre en lignes (2807) ; banc R3.3 F5 aligné ; ligne d'état |
| 2026-11-06 | coord/h3 | 5 | 0 | 7 | 5 | fix(backup) H3 : la porte backupWiederherstellen redescend de 17 a 15 fonctions d'appui |
| 2026-11-06 | coord/h3-gate-gf1 | 5 | 0 | 9 | 5 | H3 (fahrgemeinschaft) : les écrivains de fond appellent monatStand eux-mêmes — le verrou du mois clos rede |
| 2026-11-06 | coord/h3-gate-gf2 | 5 | 0 | 9 | 5 | fix(backup) H3 : la porte backupWiederherstellen redescend de 17 a 15 fonctions d'appui |
| 2026-11-06 | coord/notif-a3-t24 | 5 | 0 | 37 | 5 | notif-a3 : m-A3 (C.aud-notif) — le toast ne promet pas la perte quand la cloche peut encore suivre |
| 2026-11-06 | coord/refonte-fix-b3 | 5 | 0 | 10 | 5 | refonte (correctif coordinateur b, tour 3) : le libelle d un Bereich passe a la ligne sans couper un mot |
| 2026-11-06 | coord/train-A | 5 | 0 | 8 | 5 | fix(backup) H3 : la porte backupWiederherstellen redescend de 17 a 15 fonctions d'appui |
| 2026-11-06 | coord/train21-wip | 5 | 0 | 9 | 5 | Merge branch 'coord/refonte-fix-c' into audit/train21 |
| 2026-11-06 | coord/h2-ter | 4 | 0 | 7 | 4 | H2-ter · PHRASES.md : phrase du tour 8 H2-bis (mi-c) et « Nichts wurde verworfen » déclarées |
| 2026-11-06 | coord/paie-reelle | 4 | 0 | 6 | 4 | paie-reelle : constat anonyme des fiches réelles (rapport de A) et banc des 12 cas synthétiques dans le rég |
| 2026-11-06 | k3/deploy-t24 | 4 | 0 | 36 | 4 | Train 24 : nouvelles têtes (hotfix-rpc cb6f608ac, srv 2794d0737, glocke-droits ee09029c3) ; chaîne refabriqu |
| 2026-11-06 | coord/dispomsgs-garde | 3 | 1 | 6 | 3 | dispomsgs-garde : c15-e16 exclut 150400 (même précédent que S1 EIN), commentaire du dépôt corrigé |
| 2026-11-06 | coord/refonte-fix-a | 3 | 0 | 16 | 3 | refonte (correctif coordinateur a, tour 2) : l'en-tête des jours colle sous la barre à 36 px, ⧉ ⟳ × à  |
| 2026-11-06 | coord/css-mobile | 2 | 0 | 3 | 2 | style(mobil): Unterkunft › Bedürfnisse — Tippflächen der Kästchen überlappen nicht mehr ; Sonde : inli |
| 2026-11-06 | coord/css-mobile-t23 | 2 | 0 | 4 | 2 | docs(css-mobile): ligne d'état + captures démo avant/après (Mitteilungen 360, clair/sombre) |
| 2026-11-06 | coord/hotfix-kaskade-ca85 | 2 | 0 | 5 | 2 | hotfix(kaskade) : une cascade ouverte ne repart jamais d'elle-même ; verrou des mois clos et Vorprüfung ferm |
| 2026-11-06 | coord/hotfix-kaskade-ca85-t3 | 2 | 0 | 3 | 2 | hotfix(kaskade) : une cascade ouverte ne repart jamais d'elle-même ; verrou des mois clos et Vorprüfung ferm |
| 2026-11-06 | coord/hotfix-kaskade-ca85-t6 | 2 | 0 | 3 | 2 | hotfix(kaskade) : une cascade ouverte ne repart jamais d'elle-même ; verrou des mois clos et Vorprüfung ferm |
| 2026-11-06 | coord/hotfix-kaskade-prod | 2 | 0 | 5 | 2 | hotfix(kaskade) : une cascade ouverte ne repart jamais d'elle-même ; verrou des mois clos et Vorprüfung ferm |
| 2026-11-06 | coord/kv-droits | 2 | 0 | 11 | 2 | kv-droits : verborgen greffé en tête de liste — le motif de fin reste celui de droits-fuites B1 (banc anru |
| 2026-11-06 | coord/train-notfall | 2 | 0 | 22 | 2 | chaîne LAUF 4 sur le train notfall-sakra (12 commits cherry-pick -x depuis coord/notfall-sakra @ dec308de2) s |
| 2026-11-06 | coord/admin-a1 | 1 | 0 | 2 | 1 | admin-a1 : garde master (rechte.write) pour resetPassword/setActive/delete (audit-droits A1) |
| 2026-11-06 | coord/admin-a5 | 1 | 0 | 3 | 1 | admin-a5 : ligne d'état (reprise) |
| 2026-11-06 | coord/doku-d123 | 1 | 0 | 4 | 1 | doku-d123 : état final (D-1, D-2, D-4 acceptés ; règle droits-fuites vérifiée) |
| 2026-11-06 | coord/dokumente-tetes | 1 | 0 | 3 | 1 | DOKUMENTE-TETES : pas de porte serveur quand state:dokumente est en file (VERDICT C.rel-doktet, Majeur) ; impo |
| 2026-11-06 | coord/faul-hors-ligne-t23 | 1 | 0 | 6 | 1 | faul-hors-ligne-t23 : ligne d'état |
| 2026-11-06 | coord/h2-bis-t8m | 1 | 0 | 2 | 1 | H2-bis · T8 mineurs (mi-T8-1, mi-T8-3, mi-T8-4) — branche annexe au-dessus de 6d095f76b |
| 2026-11-06 | coord/h3-backup | 1 | 0 | 2 | 1 | H3 (backup), tour 2 : lignes citees en place, pas de perte dite sans perte, garde de collision levee |
| 2026-11-06 | coord/h3-chat | 1 | 0 | 1 | 1 | H3 (chat), tour 2 : bloeckeVerschieben juge chaque clé juste après sa lecture (401 compris) |
| 2026-11-06 | coord/h3-fahrgemeinschaft | 1 | 0 | 1 | 1 | H3 (fahrgemeinschaft) : le verrou du mois clos ne s'ouvre plus devant l'inconnu pour les écrivains de fond |
| 2026-11-06 | coord/h3-verwaltung | 1 | 0 | 3 | 1 | H3 (verwaltung), tour 2 : un 401 pendant la Schonfrist n'est plus une Personalakte absente |
| 2026-11-06 | coord/ln-l123 | 1 | 0 | 3 | 1 | ln-l123 : ligne d'état (RENDU) |
| 2026-11-06 | coord/notation-brett-t23 | 1 | 0 | 3 | 1 | notation-brett : ligne d'état (accepté, rebase sur le train 23 dcccbfb32) |
| 2026-11-06 | coord/notif-a3-t23 | 1 | 0 | 1 | 1 | notif-a3 : m-A3 (C.aud-notif) — le toast ne promet pas la perte quand la cloche peut encore suivre |
| 2026-11-06 | coord/preuves-ps03-a | 1 | 0 | 3 | 1 | preuve A.rel-droits : ps01-conf2 16744ac64 (PS-01/02/03/05) ACCEPTÉ ; fixture b1/s1 pour le train, mesurée 2 |
| 2026-11-06 | coord/preuves-unterkunft-f2-a | 1 | 0 | 4 | 1 | preuve A.rel-paie : unterkunft-f2-fiche-t23 777c5e2e2 ACCEPTÉ |
| 2026-11-06 | coord/ps01-conf2-t23 | 1 | 0 | 3 | 1 | PS01-CONF2 : ligne d'état PS-03 + note homonymes |
| 2026-11-06 | coord/refonte-fix-b | 1 | 0 | 15 | 1 | refonte (correctif coordinateur b, tour 2) : etiquette Schriftart sans nouvelle couleur en dur, libelles des B |
| 2026-11-06 | coord/unterkunft-f2 | 1 | 0 | 3 | 1 | Unterkunft K17 : « Storniert » ne passe plus par le crayon, et compte au verrou du mois comme « Beendet » |
| 2026-11-06 | coord/unterkunft-f2-fiche | 1 | 0 | 4 | 1 | unterkunft-f2 : fiche FAKTEN de unterkunftZahlungRepository.planAbgleichen (la chaîne s'arrêtait sur fehlend |
| 2026-11-06 | coord/zf01 | 1 | 0 | 3 | 1 | ZF01 : ligne d'état (règle de recouvrement) |
| 2026-11-05 | audit/train17 | 3 | 0 | 4 | 3 | Dokumentation : la garde de relecture d'archivieren garde la forme que le Gate Sweep reconnaît |
| 2026-11-04 | audit/vorschlag-d16-zuschlag-basis | 4 | 0 | 5 | 4 | vorschlag(lohn): AUD-D16-G5-011 — %-Zuschläge auf den Grundlohn statt auf den Satz mit Funktionszusatz (NIC |
| 2026-11-04 | audit/vorschlag-g4a-leerstand | 3 | 0 | 1 | 3 | proposal(statistik): AUD-D17-009 — VORSCHLAG « Wortlaut 45 vs simulation » : la maison sans occupant est L |
| 2026-11-04 | audit/vorschlag-g4a-tote-tabellen | 1 | 1 | 1 | 1 | proposal(db): AUD-D12-008 — VORSCHLAG : REVOKE anon/authenticated sur les 11 copies relationnelles mortes |
| 2026-11-03 | hotfix/safari-update | 5 | 0 | 7 | 5 | chore: LAUF-4-Liens neu (Zeilen nach dem Safari-Hotfix) |
| 2026-11-02 | fix/rouges-base-fb11ad9 | 1 | 0 | 2 | 1 | n303 ⑲ : le montage se lit hors des accolades (prop JSX imbriquée) |
| 2026-11-01 | feat/r3638-zeile-d | 8 | 3 | 2 | 8 | wip: ZEILE-D — 570200 auf ZEILE-C DELTA abgestimmt (N2 + Reparatur bleiben), Wachen-Tabellen live, Bank auf  |
| 2026-11-01 | feat/r3638-zeile-c | 4 | 2 | 2 | 4 | fix(r3638): ZEILE-C DELTA R72 — Blob aus ohne stillen Verlust (Delta gegen den eingefrorenen Wert) und ohne  |
| 2026-10-31 | wip/k1-u3-prototyp | 3 | 1 | 2 | 3 | wip: umzug-u3 Prototyp Schreib-Tür je Zeile lohnsaetze (Sicherung, Vorlage für den KERN von K1-UMZUG-U1) |
| 2026-10-31 | feat/umzug-u9-rest-r3636 | 2 | 0 | 3 | 2 | merge(umzug-d9): origin/ext/train-r363.6 auf KERN c52db4b7b — Hotfix frische Woche (2af9843589) und D5 (eb1e |
| 2026-10-31 | ext/train-r363.6 | 1 | 0 | 15 | 1 | r363.6 Hotfix: Kette nach 8 Fix-Merges (Register/Anker neu erzeugt) |
| 2026-10-31 | fix/r3636-g | 1 | 0 | 1 | 1 | test(r363.6): f3-die-zeile-schreibt-zuerst — zeilenTuerSetzen im storage.js-Mock ergänzt |
| 2026-10-31 | fix/r3636-lohnkosten | 1 | 0 | 1 | 1 | fix(kern): Lohnkosten-Dépôt fragt beim Öffnen den Host nicht mehr ab (r363.6 FEHLER-1 Nr. 1) |
| 2026-10-31 | wip/k1-train-10 | 1 | 0 | 15 | 1 | r363.6 Hotfix: Kette nach 8 Fix-Merges (Register/Anker neu erzeugt) |
| 2026-10-31 | wip/k1-train-4 | 1 | 0 | 7 | 1 | wip: Montageprobe FEHLER 73 auf dem Zug, Register neu erzeugt (nicht im Zug) |
| 2026-10-30 | fix/luecken-fehlertexte-k1b | 106 | 0 | 68 | 106 | fix(FEHLER 8): liens- und kontroll-Register über die Generatoren neu erzeugt |
| 2026-10-30 | fix/luecken-fehlertexte-k1 | 44 | 0 | 34 | 44 | fix(FEHLER 8): liens- und kontroll-Register über die Generatoren neu erzeugt |
| 2026-10-30 | feat/qcm-g1 | 17 | 0 | 16 | 17 | QCM LOS-G1: die Nachbarn der vollen Suite (40 Tests in 12 Dateien) |
| 2026-10-30 | fix/k3-reparatur-freigabe | 15 | 1 | 7 | 15 | fix(rechte): 20261031120100 schreibt den Katalog vor role_permissions (09-H2, FEHLER 7, K4-PRÜFER-REP ROT) |
| 2026-10-30 | fix/k3-waechter-server | 15 | 1 | 12 | 15 | fix(k3-waechter-server): Generator-Bänke grün — liens (Lesezeilen mit queryKey, fuhrpark/hooks zeilenneutr |
| 2026-10-30 | fix/luecken-statistik | 14 | 0 | 15 | 14 | FEHLER 28 : Register LAUF-4 neu erzeugt, nur ueber die Generatoren |
| 2026-10-30 | fix/k3-ma-dokumente | 12 | 1 | 8 | 12 | K3 Bereich 04 Delta: LIENS-PLAN über liens.mjs --plan, Datei-Merker ans Konto gebunden, eslint (Sprungmarken- |
| 2026-10-30 | fix/cockpit-k23-kachel-luecke | 11 | 0 | 11 | 11 | fix(koordination): GF-Kacheln sagen « nicht gemessen » statt grüner 0, Einsatzleitung zählt geplante Schic |
| 2026-10-30 | fix/k3-sperre-failclosed | 11 | 0 | 5 | 11 | fix(k3): 16-M2 – Export-Hunk lässt die catch-Zeile stehen, kein Nachbar-Konflikt mit W1D |
| 2026-10-30 | fix/luecken-aufgaben | 11 | 2 | 22 | 11 | docs(lauf4): nachtragErfassen — der Rückweg « storniert » ist seit G24 gebaut, Zitate auf die heutigen Ze |
| 2026-10-30 | feat/qcm-los-l1 | 10 | 0 | 6 | 10 | fix(qcm): LOS-L1 D4 — Kettenarchiv schreibt in der Form aller Dokument-Türen (setze(liste, neu), nurDok(neu |
| 2026-10-30 | feat/qcm-los-q1 | 10 | 0 | 1 | 10 | feat(qcm): LOS-Q1 — QM je Besuch, Arbeitsliste und eigene Glocke für neue Abweichungen (D8, E4, E4.b) |
| 2026-10-30 | fix/ma-schutz-mitarbeiter | 10 | 3 | 4 | 10 | K1-MA-SCHUTZ: Folge-Migration 20261031136600 nach Sakra (beide Kontoart-Regeln, Rückweg-Kette), Bank ①–� |
| 2026-10-30 | feat/qcm-los-a2 | 9 | 1 | 13 | 9 | fix(qcm): LOS-A2 zeilenneutral (Register zitieren Zeilen) + Bänke auf sieben Nachtrag-Status |
| 2026-10-30 | feat/qcm-p1 | 9 | 0 | 2 | 9 | QCM PK.1 Delta: ErsatzListe im Inventar der stillen Schirme |
| 2026-10-30 | feat/qcm-pa1 | 8 | 0 | 4 | 8 | QCM LOS-PA1: die zwei ROT-Befunde von K3-PRUEFER-W behoben |
| 2026-10-30 | fix/k3-ma-antraege | 8 | 0 | 5 | 8 | FEHLER 27 : .ma-antrag-aktionen etait ecrite et jamais definie |
| 2026-10-30 | fix/luecken-dokumente | 8 | 1 | 8 | 8 | fix(luecken-dokumente): Register-Anker neutral — AuditMappe, DatencenterNachweisPaket, mappeQuellen zeilengl |
| 2026-10-30 | feat/lohn-einstellungen-panel | 7 | 0 | 5 | 7 | fix(lohn): Panel — data-testid der Wege als Literal (leser-anker-poser ⑬), .zs-lesend definiert (design.kl |
| 2026-10-30 | feat/qcm-los-a1 | 7 | 0 | 7 | 7 | feat(qcm): LOS-A1 Geld/Statistik — A2 Restbudget, A4 Lohnkosten beim Monatsabschluss, A7 Warnung laufender M |
| 2026-10-30 | feat/qcm-los-b2 | 7 | 1 | 5 | 7 | test(qcm): LOS-B2 — didem-13 ⑥ und L12 ② auf nicht überlappende Fenster (QCM W1D.1) |
| 2026-10-30 | feat/qcm-los-l2 | 7 | 1 | 5 | 7 | feat(qcm): LOS-L2 — LN-Postfach nach den Inhaber-Entscheiden (C2, K10.12b, K10.16b, K10.3b, K10.4b, K10.6b) |
| 2026-10-30 | feat/qcm-m2 | 7 | 0 | 4 | 7 | feat(qcm-m2): MSK.A Heute-Karte fuer den schlanken Einstieg, O3 ans Dateiende |
| 2026-10-30 | fix/k1-urlaub-jahreswechsel | 7 | 0 | 6 | 7 | fix(urlaub): Delta zu ROT 6525456155 und QCM U1–U3 — Spur-Literal an der Tür, keine neue Schreibtür, Fak |
| 2026-10-30 | feat/qcm-nb1 | 6 | 3 | 4 | 6 | QCM LOS-NB1: zwei echte Fehler, die Nachbarn und die eigene Bank gefunden haben |
| 2026-10-30 | fix/k3-abwesenheit-rest | 6 | 0 | 2 | 6 | test(abwesenheit): Beleg, dass der Übertragsverfall-Wächter den Cache von Dispo liest (Antwort auf ROT W1A) |
| 2026-10-30 | fix/w1b-ma-projektion | 6 | 1 | 10 | 6 | W1-b Delta 3: AuthGate-Aufrufe hinter cacheIdentitaet (w2 A04), Spec-Bank kennt 099800, Echtzeit-Karte über d |
| 2026-10-30 | feat/qcm-m1 | 5 | 0 | 4 | 5 | fix(qcm-m1): B9 in eigene Datei (ereignisse.js ist zeilenfixiert), N3-Nachbarn nachgezogen |
| 2026-10-30 | feat/sakra-ln-aendern | 5 | 1 | 3 | 5 | K3-SAKRA-LN-AENDERN: fünf Fremd-Bänke an die neue Annahme (MA-Sitzung nach Kontoart, Sakra ändert seinen LN |
| 2026-10-30 | perf/k3-ma-schale | 5 | 0 | 2 | 5 | MERGE-DELTA perf/k3-ma-schale auf e3a055abb + Bank wennMaSteht |
| 2026-10-30 | rettung/k3-ma-schale-merge | 5 | 0 | 2 | 5 | MERGE-DELTA perf/k3-ma-schale auf e3a055abb + Bank wennMaSteht |
| 2026-10-30 | feat/qcm-los-d2 | 4 | 1 | 1 | 4 | fix(qcm-d13): no-regex-spaces in der Bank (eslint) |
| 2026-10-30 | fix/k3-fg-ma | 4 | 0 | 2 | 4 | fix(fahrgemeinschaft): eine Glocke je Geste im Handweg (K3-PRÜFER-H, Hinweis 3) |
| 2026-10-30 | fix/luecken-datencenter | 4 | 0 | 3 | 4 | docs(lauf4): Register über die Generatoren nachgezogen, liens.mjs und --plan (FEHLER 15, K3-PRÜFER-H ROT) |
| 2026-10-30 | fix/ma-au | 4 | 0 | 3 | 4 | K3-FIX-MA-AU: Toast-Übersetzung am Renderpunkt, Schirm-Bank, Liste „leer mit Absicht“ |
| 2026-10-30 | feat/qcm-los-u1 | 3 | 0 | 2 | 3 | feat(qcm): LOS-U1 Abwesenheiten — ABW.1 Spalte Resturlaub (nur mit Ansicht urlaubverw), ABW.3 Krank in Kalen |
| 2026-10-30 | fix/cockpit-k10-kompass-name | 2 | 0 | 1 | 2 | Cockpit-Test K10.3s Delta: gelesene Woche aus weeks, nicht aus Kästen (K3-PRÜFER-L) |
| 2026-10-30 | fix/cockpit-k10-kompass-name-lnf | 2 | 0 | 1 | 2 | Cockpit-Test K10.3s Delta: gelesene Woche aus weeks, nicht aus Kästen (K3-PRÜFER-L) |
| 2026-10-30 | fix/cockpit-k10-korrektur-grund-lnf | 2 | 0 | 3 | 2 | Cockpit-Test K10.14s: Gründe-Liste (ABLEHNUNG_GRUENDE) im Korrektur-Dialog von LN-FILTER |
| 2026-10-30 | fix/koll-rest | 2 | 1 | 1 | 2 | fix(koll-rest): Manifest ausstehend 099650, Bank auch vertraege/zahlungen |
| 2026-10-30 | perf/boot-ladewelle | 2 | 0 | 5 | 2 | NACHZUG 2: perf/boot-ladewelle auf den neuen Train-Kopf e3a055abb |
| 2026-10-30 | fix/cockpit-k11-schichtglocke | 1 | 0 | 1 | 1 | fix(glocke): Schicht-Glocke ohne Schicht-Ziel bietet kein Bestätigen/Ablehnen, nur « Im Plan öffnen » (K11 |
| 2026-10-30 | fix/cockpit-k4-k05-plan-schreiben | 1 | 1 | 5 | 1 | K4 K05.22: Manifest ausstehend 20261031110400; K14-Bank kennt die neue Huelle |
| 2026-10-30 | fix/cockpit-k4-k26-notation-projektion | 1 | 1 | 1 | 1 | test(cockpit-k26): K26.7c-Bank ohne ungenutzte Variablen (eslint 0) |
| 2026-10-29 | fix/r355-k3-ext32 | 3 | 0 | 5 | 3 | K3-FIX-EXT32: Merge fix/r355-p11-tables @ 17a835df3 (EXT-38) |
| 2026-10-28 | ext/kasten-hinweise | 2 | 0 | 2 | 2 | EXT-12: Hinweis-Chip ohne neuen data-anker |
| 2026-10-28 | ext/kasten-hinweise-2 | 2 | 0 | 3 | 2 | EXT-12 · B3: Escape setzt im GeduldigesFeld sichtbar zurück |
| 2026-10-28 | ext/train-r355-gehilfe | 2 | 0 | 4 | 2 | train-r355: Register nachgezogen (Kette) |
| 2026-10-28 | fix/r34-lohn-g1 | 1 | 0 | 2 | 1 | R3.4 G1 · Nachweis : les lignes s'additionnent au total |
| 2026-10-27 | fix/w2-kv3 | 9 | 8 | 8 | 9 | P1: Konto↔Mitarbeiter – Regel profil_mitarbeiter_ziel (id KV → Fiche, eindeutig), Auslöser für neue Ko |
| 2026-10-27 | fix/abwesenheit-wirkung | 4 | 0 | 8 | 4 | Abwesenheit: die Wirkungen einer genehmigten Abwesenheit in einer gemeinsamen Funktion — Telefon-Antrag und  |
| 2026-10-27 | fix/stundenkonto-vertrag | 4 | 1 | 8 | 4 | Stundenkonto: Saat role_permissions lohn.vertragsstunden_pflegen (administrator, geschaeftsfuehrung, lohn —  |
| 2026-10-27 | fix/r31-css-responsive-gesamt | 3 | 0 | 2 | 3 | R3.1.1 (c) Wochenplan am Telefon: Schicht-Tür (＋ Früh/Spät/Nacht/24 h) nicht mehr auf 39 px gequetscht |
| 2026-10-27 | fix/r32-rls-felder | 2 | 1 | 13 | 2 | R3.2 RLS-Felder: LAUF-4-Register nachgezogen (Zeilenverschiebung baustelleCascade.js) |
| 2026-10-27 | fix/w3-menues-taux | 2 | 0 | 5 | 2 | W3f: Konditionen auf dem Handy — Funktionen ohne eigenen Satz ohne Zeile |
| 2026-10-27 | fix/w4-rls-gesundheit | 2 | 2 | 8 | 2 | W4 040600: Verengung über app_state_lohn_enger (T2-Reihenfolge der Branches bleibt); Register neu erzeugt |
| 2026-10-27 | fix/r31-kosten-inventar-backticks | 1 | 0 | 1 | 1 | Kosten-Inventar: Backticks aus CSS-Kommentar entfernt (brach vite build) |
| 2026-10-27 | fix/r32-basis-gruen | 1 | 1 | 11 | 1 | Release 3.2: integration/r32 grün — 3.1-Lesesperre × R3.2-Feldprojektion × W4-Rechte |
| 2026-10-27 | fix/r33-modul-unterkunft-fuhrpark | 1 | 0 | 1 | 1 | R33 Material (Koordinator): ⇄ Transferieren ohne schreiben.material ausgegraut, mit Hinweis |
| 2026-10-27 | fix/r34-material-knopf | 1 | 0 | 1 | 1 | R33 Material (Koordinator): ⇄ Transferieren ohne schreiben.material ausgegraut, mit Hinweis |
| 2026-10-27 | fix/w2-rls-tbz-2 | 1 | 1 | 1 | 1 | W2: state:tankbelegzuordnung – ein Mitarbeiter ordnet nur seine eigenen Belege zu |
| 2026-10-27 | fix/w4-lesen | 1 | 0 | 3 | 1 | W4 Lese-Umstellung: Zeilentest robust gegen verschobene supabase.js-Zitate (r31) |
| 2026-10-25 | lot-n484-paquet | 2 | 0 | 3 | 2 | n484-PAQUET ⑤ : le levier retenu ferme le principal et laisse deux trous |
| 2026-10-25 | lot-corbeille-1424 | 1 | 0 | 4 | 1 | LOT CORBEILLE 1424 · le mot a la coordination, depose sur la branche : send_message est ferme |
| 2026-10-24 | hotfix-plan-senden-ux | 7 | 0 | 9 | 7 | HOTFIX · les corrections post-fusion, restees hors de l'index |
| 2026-10-24 | t10-divergenz-orphelines | 7 | 2 | 11 | 7 | T10 — renommage du lot T11 en T10 : le lot vise le train 10 |
| 2026-10-24 | t10-tank-rueckzahlung | 6 | 0 | 5 | 6 | LOT t10 · TANK-RÜCKZAHLUNG — l'exception du Tankmanager, strictement documentée et vue des quatre |
| 2026-10-24 | t11-tank-rueckzahlung | 6 | 0 | 5 | 6 | LOT t11 · TANK-RÜCKZAHLUNG — l'exception du Tankmanager, strictement documentée et vue des quatre |
| 2026-10-24 | t10-gs-audit | 4 | 0 | 4 | 4 | GS④ · les quatre demandes en attente consignées en section QUESTIONS (règle ③ du PROTOCOLE-CANAL) |
| 2026-10-24 | t9-unterkunft-el-prime | 4 | 0 | 7 | 4 | RENDU t9-unterkunft-el-prime — canal conforme, et la règle ③ de d2 que je ne suis pas |
| 2026-10-24 | t9-postfach-profile | 3 | 0 | 3 | 3 | SIM5 t9-postfach-profile · RENDU.md — CANAL debloque : la boite a sonne |
| 2026-10-24 | d2-uk-typ | 1 | 0 | 1 | 1 | Unterkunft : le menu « Typ » quitte le formulaire et la carte — ordre de Wilfrid, 24.10 (capture) |
| 2026-10-24 | revert-material-teamleiter | 1 | 0 | 7 | 1 | LE MATERIAL AUSSI : LECTURE SEULE — mot de Wilfrid du 24.10, 12b30f83e reverse |
| 2026-10-24 | t10-lohn-miroir-migrationsordnung | 1 | 0 | 3 | 1 | LOT T10 · VOLET C — le contournement VORHER retiré du décor et de ses 21 copies |
| 2026-10-24 | t11-decisions | 1 | 0 | 14 | 1 | RENDU : la premisse perimee de la coordination, dite en TETE — le canal direct est ferme |
| 2026-10-24 | w-kw44-dispo | 1 | 0 | 2 | 1 | RENDU : regle de Wilfrid, toute pose passe d abord par la synchronisation coordination/POSE |
| 2026-10-23 | hotfix-lohn-pruefen | 6 | 0 | 24 | 6 | Hotfix Lohn : preuve de la suite complète sur 3eaf3c4c9 — chaîne verte, shards 37 597 verts / 0 rouge subs |
| 2026-10-23 | hotfix/anmeldung-speicher-voll | 4 | 0 | 2 | 4 | URGENCE : connexion refusée par « Der Dienst ist vorübergehend gesperrt » alors que le service répond |
| 2026-10-23 | sim5/provenance-1a1 | 3 | 0 | 3 | 3 | lot A : le sha du rendu précédent posé dans le marqueur |
| 2026-10-23 | t6-gruppenschulung-sprache | 3 | 0 | 6 | 3 | T6-G rejeu des outils · gate-sweep.json réécrit par gate-sweep.test.js, puis kontrollen.mjs jusqu'au point  |
| 2026-10-23 | t4-corrections | 1 | 0 | 5 | 1 | VT2609 · mise à jour DÉLIBÉRÉE des oracles intermédiaires par leur outil (VT2609_BIS=alle, _orakel-zwisc |
| 2026-10-22 | sim5/korrektur-o5 | 5 | 0 | 2 | 5 | FAMILLE ABW-FUHRPARK-01 (O5) : le rejeu, et l etat de la ligne |
| 2026-10-22 | bugs947/integration | 2 | 0 | 6 | 2 | CPU 2210 : les releves que la suite verte a reecrits par ses propres outils (diagnose, dumps de banc) |
| 2026-10-22 | cpu/plan-woche-schreiben-schneller | 2 | 0 | 6 | 2 | CPU 2210 : les releves que la suite verte a reecrits par ses propres outils (diagnose, dumps de banc) |
| 2026-10-22 | sim5-koordinateur | 1 | 0 | 10 | 1 | SIM5 BESTAETIGUNG-RES-MUET : VERT — les réserves de la revue O4 tenues, sans un faux rouge |
| 2026-10-22 | sim5/integration | 1 | 0 | 2 | 1 | Merge remote-tracking branch 'origin/sim5/korrektur-o1' into sim5-integ-local |
| 2026-10-15 | l4c-d1 | 19 | 0 | 17 | 19 | LAUF 4 · D1 : la reponse a COORD deposee sur ma page — l'adresse est morte, et cette fois ce n'est plus le  |
| 2026-10-15 | l4c-d3 | 17 | 0 | 16 | 17 | D3 · RENDU : l eveil, le defaut rendu qui n en est plus un, et six phrases reparees en invariants |
| 2026-10-15 | l4c-d1-b | 7 | 0 | 3 | 7 | LAUF 4 D1-B - la contre-mesure des quatre autres verdicts, et deux faits neufs |
| 2026-10-15 | mises-a-jour-374-379 | 7 | 0 | 11 | 7 | Wortlaut 374, 375 et 379 : la Schicht incomplete se nomme, le jour se duplique, et les noms d equipe parlent c |
| 2026-10-15 | l4c-anc1 | 6 | 0 | 6 | 6 | ANC1 · le dossier apres fonte : 12 rouges, et le douzieme est celui du socle |
| 2026-10-15 | l4c-d2 | 5 | 0 | 3 | 5 | LAUF 4 D2 : la procedure du train dit par ecrit ce que j'ai deduit, mon artefact n'est pas de moi, et mon trou |
| 2026-10-15 | l4c-anc1-b | 3 | 0 | 2 | 3 | LAUF 4 ANC1-B : la carte du Papierkorb recoit son ancre, et je corrige ma fausse alarme sur k7 |
| 2026-10-15 | app-coord | 2 | 0 | 2 | 2 | La naissance d un Aushang parle au journal - le seul chemin muet du module |
| 2026-10-15 | l4c-anc2 | 1 | 0 | 2 | 1 | LAUF 4 ANC2 push 19 : je corrige ma regle du code de sortie, et le vrai defaut etait ma lecture |
| 2026-10-15 | l4c-anc3 | 1 | 0 | 1 | 1 | LAUF 4 ANC3 : le dossier entier couru, et son seul rouge est du socle -- avec les deux nombres faux |
| 2026-10-15 | l4c-d2-b | 1 | 0 | 2 | 1 | LAUF 4 · D2 : le mois clos de neuZuordnen, la garde n attend plus son mois |
| 2026-10-15 | l4c-k1 | 1 | 0 | 2 | 1 | LAUF 4 K1 : ligne d etat -- tete 8b1367b09, fusion propre sur le socle, banc 16 sur 16 |
| 2026-10-15 | l4c-k12 | 1 | 0 | 3 | 1 | LAUF 4 / K12 : les 19 transitions CLASSEES avant d'etre chiffrees — 16 sont de la JOUABILITE (ecrite par le  |
| 2026-10-14 | w477-kontoid-wert | 3 | 0 | 8 | 3 | Le libelle du journal reprend la cle que le lot porte deja |
| 2026-10-13 | lot10-prod | 15 | 0 | 27 | 15 | WhatsApp : la photo devient premium — une colonne par journee, et on lit |
| 2026-10-12 | wa-emoji-link | 10 | 0 | 15 | 10 | WhatsApp : le lien va droit a api.whatsapp.com/send, la redirection wa.me cassait les emoticones |
| 2026-10-12 | wa-premium | 10 | 0 | 17 | 10 | WhatsApp : le plan en pages au format du telephone, une carte jamais coupee |
| 2026-10-12 | wa-plan-als-bild | 9 | 0 | 13 | 9 | Plan als Bild : l'agenda ne montre que les jours travailles |
| 2026-10-12 | wa-teilen | 9 | 0 | 13 | 9 | WhatsApp au PC : le bon chat s'ouvre sans texte, l'image ou le texte formate est copie, Strg+V |
| 2026-10-12 | hotfix-prod-bestaetigung-2 | 6 | 0 | 8 | 6 | Bestaetigungen : ce que l Einsatzleitung decide quitte la liste, se lit dans Entschieden et se reprend |
| 2026-10-12 | hotfix-prod-bestaetigung-3 | 6 | 0 | 8 | 6 | Bestaetigungen : le panneau de saisie dit l etat de chaque Schicht, et ne propose plus de confirmer ce qui est |
| 2026-10-12 | hotfix-prod-bestaetigung-4 | 6 | 0 | 9 | 6 | Bestaetigungen : la reponse inscrite par l Einsatzleitung solde la cloche Bitte bestaetigen du Mitarbeiter |
| 2026-10-12 | hotfix-prod-bestaetigung-5 | 6 | 0 | 9 | 6 | Bestaetigungen : les trois listes du board defilent quand elles deviennent longues |
| 2026-10-12 | hotfix-prod-bestaetigung | 2 | 0 | 3 | 2 | Wochenplan : le nom confirme redevient vert dans la carte de la mosaique |
| 2026-10-08 | l3-statistiker | 4 | 1 | 3 | 4 | Merge remote-tracking branch 'origin/v2-socle' into l3-statistiker |
| 2026-10-07 | smart-ketten-hosts | 7 | 0 | 8 | 7 | La table des gestes des chaines a taches passe dans wortlaut.js : le fichier du composant n exporte plus que d |
| 2026-10-07 | smart-ketten | 5 | 0 | 6 | 5 | SMART lot J, partie 2 : les trois chaines qui manquaient, nouveau chantier, entree d une personne, Audit-Probe |
| 2026-10-07 | smart-pruefassistent | 5 | 0 | 6 | 5 | SMART lot H du §13 : le Pruefassistent devient la main de Josan dans la paie |
| 2026-10-07 | smart-lage-ma | 4 | 0 | 5 | 4 | SMART lot B : la Lage du Mitarbeiter, trois horizons et sept comptes, sans un chiffre invente |
| 2026-10-07 | kundenmodus-deutsch | 3 | 0 | 4 | 3 | Clause 393 : le mode client parle allemand d office |
| 2026-10-07 | smart-bilanz | 3 | 0 | 4 | 3 | SMART lot H, partie 2 : la boucle fermee, « Was hat Josan verhindert? », sans rien deduire |
| 2026-10-07 | smart-woerterbuch | 3 | 0 | 4 | 3 | SMART lot H, partie 1 : le Woerterbuch de la maison, propose par tous, accepte par l Administration |
| 2026-10-07 | smart-vorschau | 2 | 0 | 2 | 2 | SMART lot J, partie 1 : la Vorschau regarde aussi le Fuhrpark, le Material et le Lohn |
| 2026-10-07 | josan-band-chic | 1 | 0 | 1 | 1 | NON POSE, reference pour la fenetre Wochenplan (clause 420) : la bande Josan denkt mit redessinee en CSS seul, |
| 2026-10-07 | lohn-vorschau-file | 1 | 0 | 2 | 1 | SMART v2, lot J : la Vorschau du mois de paie remonte vers la file |
| 2026-10-07 | signatur-unterkunft-0710 | 1 | 0 | 2 | 1 | Demo : la Kontrolle nait apres la QM-Freigabe de son modele, et la SA la signe |
| 2026-07-17 | p4-korrektur-ln-leistungszeitraum | 4 | 0 | 6 | 4 | WIP on v2-socle: d9fd5a0 P4-Korrektur : LN sur Leistungszeitraum — 1 LN/Baustellenbox, Vorschlag + Zuordnung |

## 3. Déjà couvert par le 39 (rien en plus dans le 39)
- 2026-11-13 a/train39-1113
- 2026-11-14 m1/a2-ma-fix-1113
- 2026-11-14 m1/a3-lib-38-1113
- 2026-11-13 m1/a3-sql-fix-1113
- 2026-11-13 m1/ba-22-T10-37-1113
- 2026-11-12 m1/t10-1112
- 2026-11-14 m2/a2-droits-a8-1114
- 2026-11-14 m2/chef-serveur-2-chunkplan-39-1114
- 2026-11-13 m2/s-wagons37b-1113
- 2026-11-12 m2/t40-waechter-1112
- 2026-11-13 m2/train39-v1-propre-1113
- 2026-11-13 m3/av02-38-1113
- 2026-11-13 m3/ba05-w2-38-1113
- 2026-11-13 m3/ba06-b3-38-1113
- 2026-11-13 m3/t01-warteschlange-38-1113
- 2026-11-14 m3/t32-ressort-39-1113
- 2026-11-14 m3/t36-w3-38-1113
- 2026-11-13 m3/t48-38-1113
- 2026-11-13 m3/tutorial-13-39-1113

## 4. Illisibles
- 2026-11-07 origin/coord/audit-dokumente ERR
- 2026-11-08 origin/coord/audit-droits ERR
- 2026-11-07 origin/coord/audit-einsatzsteuerung ERR
- 2026-11-06 origin/coord/audit-fonctions ERR
- 2026-11-07 origin/coord/audit-gfcockpit ERR
- 2026-11-07 origin/coord/audit-kosten ERR
- 2026-11-07 origin/coord/audit-lohn ERR
- 2026-11-07 origin/coord/audit-notifications ERR
- 2026-11-07 origin/coord/audit-plan-schicht ERR
- 2026-11-07 origin/coord/audit-remontee ERR
- 2026-11-07 origin/coord/audit-statistik ERR
- 2026-11-07 origin/coord/audit-zeiterfassung ERR
- 2026-11-10 origin/coord/bus ERR
- 2026-11-14 origin/coord/bus-1111 ERR
- 2026-11-08 origin/coord/captures-komm-masquage ERR
- 2026-11-06 origin/coord/kanal ERR
- 2026-11-08 origin/coord/preuves-250700-trig ERR
- 2026-11-08 origin/coord/preuves-250900 ERR
- 2026-11-07 origin/coord/preuves-anc1 ERR
- 2026-11-06 origin/coord/preuves-anrufen ERR
- 2026-11-06 origin/coord/preuves-audio ERR
- 2026-11-07 origin/coord/preuves-cet ERR
- 2026-11-08 origin/coord/preuves-cets ERR
- 2026-11-08 origin/coord/preuves-cets2 ERR
- 2026-11-07 origin/coord/preuves-css-mobile ERR
- 2026-11-08 origin/coord/preuves-css2 ERR
- 2026-11-06 origin/coord/preuves-design ERR
- 2026-11-08 origin/coord/preuves-design-css ERR
- 2026-11-06 origin/coord/preuves-df-t2 ERR
- 2026-11-06 origin/coord/preuves-df-t3 ERR
- 2026-11-07 origin/coord/preuves-didem ERR
- 2026-11-08 origin/coord/preuves-dispo-saldo-wochenplan ERR
- 2026-11-07 origin/coord/preuves-dispoteam-modern-a ERR
- 2026-11-06 origin/coord/preuves-dokumente-tetes ERR
- 2026-11-08 origin/coord/preuves-dt-final ERR
- 2026-11-06 origin/coord/preuves-dt-p1 ERR
- 2026-11-06 origin/coord/preuves-dt-p4 ERR
- 2026-11-07 origin/coord/preuves-faul-hors-ligne ERR
- 2026-11-07 origin/coord/preuves-h2-mineurs-reprise ERR
- 2026-11-06 origin/coord/preuves-h2b-t3 ERR
- 2026-11-07 origin/coord/preuves-hotfix-logo ERR
- 2026-11-08 origin/coord/preuves-hotfix-postfach ERR
- 2026-11-06 origin/coord/preuves-hotfix-schicht ERR
- 2026-11-06 origin/coord/preuves-hygiene ERR
- 2026-11-06 origin/coord/preuves-ist-maid ERR
- 2026-11-07 origin/coord/preuves-k12 ERR
- 2026-11-07 origin/coord/preuves-k2 ERR
- 2026-11-06 origin/coord/preuves-k3-fn ERR
- 2026-11-06 origin/coord/preuves-k3-mineurs ERR
- 2026-11-06 origin/coord/preuves-k3-t2 ERR
- 2026-11-06 origin/coord/preuves-k3-t3 ERR
- 2026-11-06 origin/coord/preuves-k3-t4 ERR
- 2026-11-08 origin/coord/preuves-k4 ERR
- 2026-11-08 origin/coord/preuves-k4-gesendet ERR
- 2026-11-08 origin/coord/preuves-k5-250500 ERR
- 2026-11-08 origin/coord/preuves-k5-250800 ERR
- 2026-11-08 origin/coord/preuves-komm ERR
- 2026-11-08 origin/coord/preuves-komm-design ERR
- 2026-11-08 origin/coord/preuves-komm-e8-trig ERR
- 2026-11-08 origin/coord/preuves-komm-serveur-2-trig ERR
- 2026-11-07 origin/coord/preuves-kv-paritaet ERR
- 2026-11-06 origin/coord/preuves-lenteur ERR
- 2026-11-07 origin/coord/preuves-lohn-ouverts ERR
- 2026-11-07 origin/coord/preuves-m4 ERR
- 2026-11-08 origin/coord/preuves-ma-c1 ERR
- 2026-11-08 origin/coord/preuves-ma-c2 ERR
- 2026-11-08 origin/coord/preuves-ma-design ERR
- 2026-11-08 origin/coord/preuves-ma-design-2 ERR
- 2026-11-08 origin/coord/preuves-ma-design-b1 ERR
- 2026-11-08 origin/coord/preuves-ma-design-b2 ERR
- 2026-11-08 origin/coord/preuves-ma-design-b3 ERR
- 2026-11-08 origin/coord/preuves-ma-v22-k5 ERR
- 2026-11-06 origin/coord/preuves-mae-t4 ERR
- 2026-11-08 origin/coord/preuves-mein-konto-ein-band ERR
- 2026-11-06 origin/coord/preuves-notif-bout-en-bout-a ERR
- 2026-11-06 origin/coord/preuves-okt-r2r4 ERR
- 2026-11-08 origin/coord/preuves-perf-b1-kosten ERR
- 2026-11-06 origin/coord/preuves-r6 ERR
- 2026-11-06 origin/coord/preuves-r8 ERR
- 2026-11-06 origin/coord/preuves-rappels ERR
- 2026-11-07 origin/coord/preuves-refonte-reste ERR
- 2026-11-06 origin/coord/preuves-rouges-toleres ERR
- 2026-11-07 origin/coord/preuves-sante-prod ERR
- 2026-11-07 origin/coord/preuves-schreibmatrix-t24 ERR
- 2026-11-06 origin/coord/preuves-serene-h3 ERR
- 2026-11-06 origin/coord/preuves-serene-h3-c ERR
- 2026-11-06 origin/coord/preuves-srv-declencheurs ERR
- 2026-11-07 origin/coord/preuves-t25 ERR
- 2026-11-07 origin/coord/preuves-t2droits ERR
- 2026-11-08 origin/coord/preuves-tank-relances ERR
- 2026-11-07 origin/coord/sante-prod ERR
- 2026-11-06 origin/coord/sync-fenetres ERR
- 2026-11-11 origin/coord/uebergabe ERR
- 2026-11-05 origin/docs/business-audit-20261104 ERR
- 2026-11-01 origin/docs/k1-uebergabe ERR
- 2026-11-04 origin/docs/simulation-schulung-kw46 ERR
- 2026-11-12 origin/m2/filtre-nav-1112 ERR
- 2026-11-05 origin/refonte/canvas-v32 ERR
