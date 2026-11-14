# OUBLIS PAR CONTENU — balai M4 (version provisoire 04:42Z, 689 branches lues sur 1339)

Méthode : fusion à blanc (git merge-tree) de chaque branche non fusionnée dans la prod @86cba9abef et dans le 39 @e62014b12c ; ne restent que celles qui changeraient des fichiers d'app (src hors tests, supabase, public). app = fichiers d'app en plus dans la prod ; mig = migrations ; conflits = fichiers en conflit ; hors39 = fichiers d'app en plus dans le 39.
VERDICT à écrire dans la dernière colonne par le trieur : DÉJÀ (preuve) / 39 / 40 / LAISSÉ (raison). M5 : m1/, m2/, a/. M3 : m3/, coord/, le reste. Avant 08:00Z.

## 1. Fusion propre, absent de la prod et du 39 (oubli probable)
| date | branche | app | mig | hors39 | dernier commit | VERDICT |
|---|---|---|---|---|---|---|
| 2026-11-14 | a/d8-1114 | 5 | 5 | 5 | D8 décision 4 : 433100 buero_tag_nicht_doppelt et 433110 ArbZG serveur relus sur schicht_zeilen.gemeldet_mita | |
| 2026-11-12 | a/chef-uniques-magold-1111 | 1 | 0 | 1 | ma-gold (M3.chef-css) : src/styles/ma-app.js:738 sous-titre du bouton or « QR-Code scannen » sans opacity:.7 | |
| 2026-11-12 | a/chef-uniques-t38-klassen-1112 | 1 | 1 | 1 | T38 : 20261112431340 trägt die Klassen von audit_kette (system) und pruefer_zugang (betrieb) nach — feld-me | |
| 2026-11-12 | a/g13-demo-1112 | 2 | 0 | 2 | G13 (décision M2 12.11 14:30Z) : la garde de la Globale Demo compte le défaut d'équipe du plan (tables), sa | |
| 2026-11-12 | a/kennzahlen-vorlauf-1112 | 1 | 0 | 1 | JA7 : kennzahlen vorlauf.schlechtester = le plus petit (vu le plus tard) ; banc ja7 rouge sans / vert avec ; s | |
| 2026-11-12 | a/l-audit-lohn-3-1111 | 2 | 0 | 2 | a/l-audit-lohn-3-1111 : rapport — CSV davon VMA | |
| 2026-11-12 | a/off-l-03-lib-1112 | 3 | 0 | 3 | off-l-03 part 3 (M2.fautes-app) : storage.js ohneNetzJetzt lit aussi le réseau mort, supabase.js sans reprise | |
| 2026-11-12 | a/perf-plan-2-verlauf-1111 | 1 | 0 | 1 | perf-plan-2 · verlaufTabelle.js : une lecture de domaine se sert de la lecture entière déjà en vol (non tr | |
| 2026-11-12 | a/tl-l-02-lib-1112 | 1 | 0 | 1 | tl-l-02 : PATCH M2.fautes-app appliqué à src/lib/frische.js l.108 (1 ligne sur place) — 4 portes de lectur | |
| 2026-11-12 | a/u-app1-j-1111 | 1 | 0 | 1 | lot j : nurLesen={false} en clair à TeamChat et MitteilungenZentrale (choix a d'A.chef-uniques ; droit chat n | |
| 2026-11-12 | a/u-app3-e-1111 | 2 | 0 | 2 | Merge prod ed7fbec01e (express Sipo=>425 + rafale ZF-04) dans a/u-app3-e-1111 (M2.u-app3-a) | |
| 2026-11-12 | a/u-app3-f-1111 | 1 | 0 | 1 | Merge prod ed7fbec01e (express Sipo=>425 + rafale ZF-04) dans a/u-app3-f-1111 (M2.u-app3-a) | |
| 2026-11-12 | a/u-app3-t51w1-1112 | 1 | 0 | 1 | Merge prod ed7fbec01e (express Sipo=>425 + rafale ZF-04) dans a/u-app3-t51w1-1112 (M2.u-app3-a) | |
| 2026-11-11 | a/hotfix-ecrans-bureau-1111 | 1 | 0 | 1 | HOTFIX-ECRANS bureau : lot 3 rejoué sur la tête fusionnée (e7cd763130 + lot 3), 33 profils verts | |
| 2026-11-11 | a/l-revue-b-1111 | 13 | 0 | 13 | P100-11 : la copie passwortFehlerText est retiree de kontenFehler.js | |
| 2026-11-11 | a/mod-tutorial-1111 | 11 | 0 | 1 | mod-tutorial 21 : WIP — train et rev-tutorial fusionnés ; causes des 12 chapitres mesurées ; patch d'essai | |
| 2026-11-11 | a/rev-koordination-1111 | 5 | 0 | 5 | rev-koordination : RAPPORT lot 2 (PR-gf-c-05, F22b, L2-1, X1–X3 routées, revue des 4 écrans) — POINT D'A | |
| 2026-11-11 | a/rev-mateam-1111 | 1 | 0 | 1 | t-mateam 15 : sonde alle-faeden-breiten (15 fils × 390/820/1440, aucun débordement) ; rapport : POINT D'ARR� | |
| 2026-11-07 | coord/koord-garde-t1 | 1 | 1 | 1 | koord-garde-t1 : ligne d'état TABLEAU | |
| 2026-11-07 | coord/ma-checkin-ns-t27 | 3 | 0 | 3 | ma-checkin-ns : 208000 remis à l'identique de la version posée (104c87e70b) | |
| 2026-11-06 | coord/h3-appjsx-dup | 1 | 0 | 1 | H3 (appjsx-dup) : la réindexation d'un Duplizieren ne réécrit plus une lecture tombée | |
| 2026-11-05 | claude/refonte-frontend-2026 | 1 | 0 | 1 | Rendu, lot 1 : en-têtes de module, Wochenplan, Bereiche, barre du téléphone — sans changer le fond | |
| 2026-10-31 | fix/d15-testkonten-bezug-null | 1 | 0 | 1 | fix(d15): bezifferteListe ohne kontoBezug = ungeprueft, kein Kandidat (Auflage R8) | |
| 2026-10-30 | fix/cockpit-k09-anfordern-name | 1 | 0 | 1 | n483 ⑥: Anker des AnfordernKnopf-Blocks ohne </button> (nach K09.13 reichte der Block bis zum Dateiende) | |
| 2026-10-29 | fix/k4-alt-s03 | 1 | 1 | 1 | K4-ALTZWEIGE: s03 auf c845f8548 — ROLLBACK von 20261030400100 nimmt die Klasse von schreib_quittungen mit | |
| 2026-10-29 | fix/r355-k3-s03 | 1 | 1 | 1 | fix(r355): schreib_quittungen sagt ihre Klasse (betrieb) — Wache ① grün | |
| 2026-10-24 | correctif-rejouabilite-migrations | 1 | 1 | 1 | ABW-MIGRATIONS-REJEU-01 : la série redevient rejouable depuis zéro — tankbeleg_zuordnungen est rendue disp | |

## 2. Avec conflits (dépassé ou oubli : à juger)
| date | branche | app | mig | conflits | hors39 | dernier commit | VERDICT |
|---|---|---|---|---|---|---|---|
| 2026-11-12 | a/u-app3-h-1111 | 18 | 0 | 4 | 18 | Merge prod ed7fbec01e (express Sipo=>425 + rafale ZF-04) dans a/u-app3-h-1111 (M2.u-app3-a) | |
| 2026-11-12 | a/u-app3-c-1111 | 17 | 0 | 2 | 17 | Merge prod ed7fbec01e (express Sipo=>425 + rafale ZF-04) dans a/u-app3-c-1111 (M2.u-app3-a) | |
| 2026-11-12 | a/l-audit-mix-1111 | 16 | 0 | 1 | 16 | l-audit-mix : fusion du train 33 (coord/train-ecrans-5 @8ccb1e3112) ; dates.js en UNION — datum_streng (prod | |
| 2026-11-12 | a/u-app3-fzteam-1112 | 12 | 2 | 9 | 8 | fzteam : bancs qui figent les vues du Teamleiter réécrits sur place, déclaré (sim5-t11 l.99 et sim5-teamle | |
| 2026-11-12 | a/u-app1-lotc-fusion-1111 | 7 | 0 | 17 | 7 | lotc-fusion : merge prod 32q ; App.jsx l.5602 = candidat 33 (schirme du lot C + papierkorbLesbar sur la balise | |
| 2026-11-12 | a/l-audit-lohn-2-1111 | 6 | 0 | 4 | 6 | a/l-audit-lohn-2-1111 : rapport lot 2 + patch ⑩ (GF = paie, arrondi statistik, non posé) | |
| 2026-11-12 | a/l-audit-lohn-1111 | 5 | 0 | 2 | 5 | a/l-audit-lohn-1111 : rapport — L20 posé derrière AUS | |
| 2026-11-12 | a/u-app3-archiv-1112 | 4 | 1 | 3 | 4 | carte echtzeit régénérée (node scripts/echtzeit-karte.mjs) : P04 w2-datenschicht était rouge sur la prod  | |
| 2026-11-12 | a/ba11-e1-1111 | 2 | 0 | 1 | 2 | M1.ba-11 DÉFAUT 1 · É1 (train 34) : torBestaetigt suit statusFuer sur aktuelleVersion ≠ v, derrière AUS  | |
| 2026-11-12 | a/w1-verlauf-lib-1112 | 2 | 1 | 2 | 2 | W1 v2 : PATCH M2.t-serveur/M3 appliqué à src/lib/verlaufTabelle.js — l.1-288 sur place (17/17), code neuf  | |
| 2026-11-12 | a/chef-uniques-fonte33-1111 | 1 | 0 | 1 | 1 | fonte 33 : banc p050-lupe en union (entrée lot C menueZentrale/zentraleVon + entrée 32m papierkorbLesbar), e | |
| 2026-11-12 | a/chef-uniques-smart-1112 | 1 | 0 | 1 | 1 | Merge remote-tracking branches 'origin/m2/smart-ch4-1112' and 'origin/m2/josan-ja8-1112' into a/chef-uniques-s | |
| 2026-11-12 | a/kontrollen-wer-purge-1111 | 1 | 0 | 6 | 1 | train 34 · gate-sweep.mjs : le prénom du propriétaire sort des 3 commentaires (l.8, 1843, 2305), remplacé  | |
| 2026-11-12 | a/l-refus-10-1111 | 1 | 0 | 1 | 1 | lot 10 : banc H3 seul (fuehrerschein_pflegen, standard avec chefin) | |
| 2026-11-12 | a/l-refus-7-1111 | 1 | 0 | 1 | 1 | L-REFUS-7 · ba04-7 : plus de 403 attendu à la 1re écriture d'une clé à part neuve | |
| 2026-11-12 | a/l-refus-9-1111 | 1 | 0 | 1 | 1 | L-REFUS-9 · ba04-7 : plus de 403 attendu, derrière l'interrupteur AUS ecrire:direkt_part | |
| 2026-11-12 | a/l-refus-9b-1111 | 1 | 0 | 3 | 1 | L-REFUS-9b · BA06-B2 : pas d'Urlaub payé sans Vertragsart, derrière AUS | |
| 2026-11-12 | a/l-refus-g13-1111 | 1 | 0 | 1 | 1 | L-REFUS-10 · 3 : G13 — banc rouge voulu, la Globale Demo écrit dans les vraies tables du plan | |
| 2026-11-12 | a/t18-1112 | 1 | 1 | 6 | 1 | T18 : aucune fonction qui vide une table dans la migration ; remplacement en pg_temp dans la transaction de re | |
| 2026-11-12 | a/u-app1-adrfelder-1111 | 1 | 0 | 1 | 1 | aup-pj-01 : harnais W3 complété (adressSchluessel, la vraie lib) ; aucune assertion touchée | |
| 2026-11-12 | a/u-app1-ba02-26-1111 | 1 | 0 | 1 | 1 | VT2609 #26 : startSuche au milieu de la signature de Stammdaten (l16-x11 épingle la fin, k4/sim5/r22 le débu | |
| 2026-11-12 | a/u-app1-ba07-f9-1111 | 1 | 0 | 1 | 1 | BA07-F9 : banc — Ist au format du décompte (abrechnung.minuten), compte exact par personne ; rouge 3 → ve | |
| 2026-11-12 | a/u-app1-f-1111 | 1 | 0 | 1 | 1 | Merge remote-tracking branch 'origin/coord/train-ecrans-5' into a/u-app1-f-1111 | |
| 2026-11-12 | a/u-app1-wochejahr-1111 | 1 | 0 | 1 | 1 | train 34 : harnais k3-w1h complété (kastenKarte AUS, jahrFrei) pour le addWeek pris verbatim ; aucune assert | |
| 2026-11-12 | a/u-app3-d-1111 | 1 | 0 | 1 | 1 | Merge prod ed7fbec01e (express Sipo=>425 + rafale ZF-04) dans a/u-app3-d-1111 (M2.u-app3-a) | |
| 2026-11-12 | a/u-app3-g-1111 | 1 | 0 | 1 | 1 | Merge prod ed7fbec01e (express Sipo=>425 + rafale ZF-04) dans a/u-app3-g-1111 (M2.u-app3-a) | |
| 2026-11-12 | a/u-app3-t34t45-1112 | 1 | 0 | 5 | 1 | Merge prod ed7fbec01e (express Sipo=>425 + rafale ZF-04) dans a/u-app3-t34t45-1112 (M2.u-app3-a) | |
| 2026-11-11 | a/rev-lib-1111 | 16 | 0 | 20 | 17 | rev-lib 29 : rapport de passation à la racine (fini, reste à faire, refus, bancs) | |
| 2026-11-11 | a/u-app1-1111 | 13 | 1 | 44 | 13 | F-080-6, P049-F2 : Mein Zugang refuse une naissance future et un nom sans borne ; Ziel-Stunden lit la virgule | |
| 2026-11-11 | a/mod-lib-1111 | 12 | 0 | 14 | 12 | mod-lib 12 : P091-1 et P091-2 décrites (chemin d'écriture, hors périmètre — non vérifiées ni corrigée | |
| 2026-11-11 | a/lot-c-sid-1111 | 9 | 0 | 34 | 9 | Lot C : fusion lot-g @e4668b7f92 ; klaerung : ligne lot G (RPC E3 sûre, puis nummer_ziehen, puis numéro loca | |
| 2026-11-11 | a/corr-g3-divers-1111 | 8 | 0 | 6 | 8 | rapport corr-g3 : lignes Co-Authored-By d'avant (27, laissées), état du wagon (un conflit : manifest-abweich | |
| 2026-11-11 | a/rev-chat-1111 | 8 | 0 | 4 | 8 | rev-chat 33 : RAPPORT §14 — tranche rev-dispoteam pour le 32b (m2/rev-dispoteam-tranche-1111 @a1f60bfb9a),  | |
| 2026-11-11 | a/lot-g-offline-nummern-1111 | 6 | 0 | 8 | 6 | LOT G : express 31d fusionné, bancs du lot et anciens rouges de base verts | |
| 2026-11-11 | a/rev-unterkunft-1111 | 4 | 0 | 2 | 1 | r28 RAPPORT : PR-dispo-c-09/10/11 rendus, bancs | |
| 2026-11-11 | a/l-perf-1111 | 3 | 0 | 1 | 3 | l-perf : decision de A.chef-lib inscrite — on GARDE C1c (pas de revert) ; premier geste au reveil = fusion d | |
| 2026-11-11 | a/rev-statistik-1111 | 3 | 0 | 4 | 3 | rev-statistik : POINT D'ARRÊT — poste fini, en attente du VERDICT et de C-STAT-08 | |
| 2026-11-11 | a/l-f47-f94-1111 | 2 | 1 | 1 | 2 | F94 (revue fuhrpark H3) : « Führerscheine pflegen » — la Geschäftsführung dans le standard du catalogue | |
| 2026-11-11 | a/rev-dateien-1111 | 2 | 0 | 2 | 2 | WIP rev-dateien 13-14 : P023-F4 (la phrase « Dokument hinzufügen » nomme les seules pièces offertes) ; vig | |
| 2026-11-11 | a/rev-fahrgemeinschaft-1111 | 2 | 0 | 2 | 2 | rev-fahrgemeinschaft 19 : RAPPORT — train 32a fusionné, P039-6 gelé | |
| 2026-11-11 | a/l-p083-1111 | 1 | 0 | 1 | 1 | RAPPORT a/l-p083-1111 : wagon 2 | |
| 2026-11-11 | a/rev-anforderungen-1111 | 1 | 0 | 1 | 1 | Merge origin/coord/train-ecrans-5 (train 30 @b8f4157fed) dans a/rev-anforderungen-1111 : MaFuerDich.jsx l.126  | |
| 2026-11-11 | a/rev-dispoteam-1111 | 1 | 0 | 7 | 1 | WIP RAPPORT rev-dispoteam : point d'arrêt (transmission à M2) | |
| 2026-11-11 | a/rev-ma-profil-1111 | 1 | 0 | 1 | 1 | RAPPORT : fautes reçues non traitées, écart §7, point d'arrêt de 09:10Z | |
| 2026-11-11 | a/rev-matabbar-1111 | 1 | 0 | 2 | 1 | rev-matabbar : WIP — sauvegarde §8, point d'arrêt mis à jour | |
| 2026-11-11 | a/u-app1-i-1111 | 1 | 0 | 1 | 1 | u-app1-i : Kraftstoff › Adressen (FAUTE M2.chef-serveur-2) — le champ d'adresse d'une Baustelle est fermé | |
| 2026-11-11 | a/wagon-3-1-1111 | 1 | 0 | 2 | 1 | wagon 3.1 : fusion de a/rev-ma-profil-1111 @da9581ad90 | |
| 2026-11-10 | a/mod-ma-profil-1111 | 1 | 0 | 1 | 1 | mod-ma-profil 8 : Lesebestätigung sans date lisible : plus de « Invalid Date » ni de « 01.01.1970 » | |
| 2026-11-08 | claude/ma-design-3 | 8 | 0 | 3 | 8 | MA-DESIGN-3 · passation (RECYCLE) : fait, reste, pièges | |
| 2026-11-08 | coord/essai-train-ma-5 | 6 | 0 | 29 | 6 | essai 5 : echtzeitKarte.js refaite par scripts/echtzeit-karte.mjs | |
| 2026-11-08 | coord/essai-train-ma | 5 | 0 | 23 | 5 | essai 3 : chaîne LAUF 4 rejouée (kontrollen 2 passages), artefacts refabriqués | |
| 2026-11-08 | coord/essai-train-ma-4 | 5 | 0 | 23 | 5 | essai 4 : chaîne LAUF 4 rejouée (kontrollen 2 passages), artefacts refabriqués | |
| 2026-11-08 | coord/ma-v22-dispo | 3 | 0 | 18 | 3 | Merge remote-tracking branch 'origin/coord/hotfix-accueil' into coord/ma-v22-dispo | |
| 2026-11-08 | coord/dispo-saldo-wochenplan | 2 | 0 | 18 | 2 | docs · note E3 : coin du J libre au bureau seulement, feuille modale en mobile (aucun code) | |
| 2026-11-08 | coord/ma-heute-srv-k5 | 2 | 0 | 1 | 2 | ma-heute-srv k5-z · .brk-zeile/.mtk-zeile : gap, padding, rayon par --sp-* (0 px brut), banc + mutant | |
| 2026-11-08 | coord/b-rouges-sondes | 1 | 1 | 2 | 1 | B.sondes ⑦ : migration au numéro de A 20261108270900_waechter_uk_bedarf_berlin (jeton udd7), bancs recalés | |
| 2026-11-08 | coord/ma-chat-termin | 1 | 0 | 5 | 1 | ma-chat-plus · MJ-S2 : plus de gris .fns sur le doré de la bulle de l'auteur | |
| 2026-11-08 | coord/rouges-t4 | 1 | 0 | 4 | 1 | ma-chat-termin-ui ⑤ : garde réécrit — le lot Termin ne référence pas dispoteam (fichiers du lot), plus | |
| 2026-11-07 | coord/hotfix-schicht-mi5-t25 | 23 | 2 | 9 | 23 | B.t25 : coord/ma-erreichbarkeit-t25 (épingles) dans coord/hotfix-schicht-mi5-t25 | |
| 2026-11-07 | coord/hotfix-schicht-mi5-t25b | 23 | 2 | 9 | 23 | B.t25b : fusion coord/hotfix-schicht-mi5-t25 (07b308b88) dans coord/hotfix-schicht-mi5-t25b, sur coord/ma-erre | |
| 2026-11-07 | coord/ma-erreichbarkeit-t25 | 23 | 2 | 9 | 23 | B.t25 : épingles de ma-erreichbarkeit-t25 sur l'union (rouge, puis vert) | |
| 2026-11-07 | coord/ma-erreichbarkeit-t25b | 23 | 2 | 9 | 23 | B.t25b : fusion coord/ma-erreichbarkeit-t25 (b3e1f057b) dans coord/ma-erreichbarkeit-t25b, sur k3/deploy-t25 e | |
| 2026-11-07 | coord/lohn-mineurs | 21 | 1 | 8 | 21 | lohn-mineurs : VERDICT C.rel-lohn T2 — ESLint no-regex-spaces (eslint --fix, 4) ; e2b : témoin « faux » r | |
| 2026-11-07 | coord/lohn-ouverts | 18 | 1 | 12 | 18 | lohn-ouverts : m11 libellé par euro() (n°91) ; bancs de rejeu rangés sous audit/, doublons auditrejeu retir | |
| 2026-11-07 | coord/zf-mineurs | 6 | 1 | 3 | 6 | ZF-MINEURS : ligne d'état | |
| 2026-11-07 | coord/hotfix-plansenden-copie-r2 | 4 | 0 | 5 | 4 | m1 (C.aud-plan) : lint — statusAusTor sans affectation inutile ; DATUM inutilisé ôté du banc serveur | |
| 2026-11-07 | coord/preuves-paie-reelle-a | 4 | 0 | 6 | 4 | preuve A.rel-paie : paie-reelle-t23 2c2507697 ACCEPTÉ (fusion stat-kosten d50e2d1fc verte) | |
| 2026-11-07 | coord/css-mobile-a929 | 3 | 0 | 4 | 2 | B.t25 : épingle ui-bilanz-qm-breite suit css-mobile (MOBIL_FEIN_CSS après la refonte) | |
| 2026-11-07 | coord/dispoteam-mineurs-kl | 3 | 0 | 1 | 1 | dispoteam m-l : la règle .dt-push ne sert plus (montage Team retiré), supprimée | |
| 2026-11-07 | coord/l4-k2-rejeu | 3 | 0 | 45 | 3 | K2 : arrivée du rejeu — chiffre a9rw corrigé (5 écarts rueckzahlungAnfordern, non 3) | |
| 2026-11-07 | coord/l4-m4-t24 | 3 | 0 | 45 | 3 | M4 : a9rw rangé nommément — 5 MONDE de rueckzahlungAnfordern au monde (K3), candidat unique consommé et s | |
| 2026-11-07 | coord/css-mobile-hf | 2 | 0 | 4 | 2 | docs(css-mobile): delta 230b15964 — portail MA mesuré, tour 294 écrans, planche avant/après | |
| 2026-11-07 | coord/gf-projekte-t25b | 2 | 2 | 3 | 2 | gf-projekte t25 : une tâche sans porteur n'est posée chez personne (W4 smoke ⑦) | |
| 2026-11-07 | coord/l4-k12-t24 | 2 | 0 | 1 | 2 | LAUF 4 / K12 : verdicts C.rel-k12 — la garde 22 exige la preuve, et le registre suivi EST la derivation | |
| 2026-11-07 | coord/ln-ml1 | 2 | 0 | 21 | 2 | m-L1 option (i) : artefacts régénérés (chaîne verte, dossier lauf4 ① hérité) | |
| 2026-11-07 | coord/rueckzahlung-garde | 2 | 1 | 1 | 2 | rueckzahlung-garde T2 : une Anfrage, une Rückforderung non storniert (client + trg_12) | |
| 2026-11-07 | coord/stat-mineurs | 2 | 0 | 2 | 2 | stat-mineurs : « Kosten/Erlös je Mitarbeiterstunde » divise par les heures du Lohn (Ist), pas du plan | |
| 2026-11-07 | k3/deploy-t24-sansdroits | 2 | 0 | 29 | 2 | Train 24 sans droits sur t23 dcccbfb32 : artefacts de la chaîne LAUF 4 refabriqués (point fixe en 2 passages | |
| 2026-11-07 | coord/l4-anc1-t24 | 1 | 0 | 2 | 1 | ANC1 · m-4 : la garde tient l'id ueberfaellig de TAA_KPIS | |
| 2026-11-06 | coord/ma-erreichbarkeit | 24 | 2 | 10 | 24 | ma-erreichbarkeit tour 10 : ligne d'etat RENDU 15 (MJ1-MJ4, mi-1, mi-7 fermes ; 20261106150700) | |
| 2026-11-06 | coord/notif-a3 | 24 | 2 | 10 | 24 | notif-a3 : m-A3 (C.aud-notif) — le toast ne promet pas la perte quand la cloche peut encore suivre | |
| 2026-11-06 | coord/hotfix-schicht-mi5-t23 | 23 | 2 | 11 | 23 | Merge prod hotfix-accueil (230b15964) dans hotfix-schicht-mi5-t23 | |
| 2026-11-06 | coord/hotfix-schicht-mi5 | 22 | 2 | 11 | 22 | Merge coord/hotfix-schicht-rpc (cb6f608ac, ronde K1 + m-1) dans hotfix-schicht-mi5 | |
| 2026-11-06 | coord/mae-posenote | 22 | 2 | 11 | 22 | ma-erreichbarkeit : note de pose — tour 10 (tete 077e2e1c5, kit 939ca47df, md5 bestaetigung_offen, 150700) | |
| 2026-11-06 | coord/hotfix-schicht-x-mae | 21 | 2 | 10 | 21 | Fusion hotfix Schicht × ma-erreichbarkeit (1d9916f39) : conflit hooks.js résolu | |
| 2026-11-06 | coord/mae-pose | 20 | 2 | 8 | 20 | ma-erreichbarkeit : kit de pose tour 10 — k1 (registre : les quatre versions), k2 (source 7e85e647b, arbre A | |
| 2026-11-06 | coord/preuves-mae | 13 | 1 | 9 | 13 | preuves de la relecture du tour 3 ma-erreichbarkeit (629864334) : P1-P4 | |
| 2026-11-06 | claude/serene-cray-0ys45e | 10 | 0 | 12 | 10 | test(diagnose) : ② de la projection, chaque ligne dans chaque mode, chaque test court même où la machine e | |
| 2026-11-06 | coord/refonte-fix-a3 | 7 | 0 | 11 | 7 | refonte (correctif coordinateur a3) : ce qui colle se pose sous l'en-tête, ⧉ ⟳ × dans une ligne réserv� | |
| 2026-11-06 | coord/zf01-suite | 6 | 0 | 9 | 6 | ZF-04 : LohnBereich neutre en lignes (2807) ; banc R3.3 F5 aligné ; ligne d'état | |
| 2026-11-06 | coord/h3 | 5 | 0 | 7 | 5 | fix(backup) H3 : la porte backupWiederherstellen redescend de 17 a 15 fonctions d'appui | |
| 2026-11-06 | coord/h3-gate-gf1 | 5 | 0 | 9 | 5 | H3 (fahrgemeinschaft) : les écrivains de fond appellent monatStand eux-mêmes — le verrou du mois clos rede | |
| 2026-11-06 | coord/h3-gate-gf2 | 5 | 0 | 9 | 5 | fix(backup) H3 : la porte backupWiederherstellen redescend de 17 a 15 fonctions d'appui | |
| 2026-11-06 | coord/notif-a3-t24 | 5 | 0 | 37 | 5 | notif-a3 : m-A3 (C.aud-notif) — le toast ne promet pas la perte quand la cloche peut encore suivre | |
| 2026-11-06 | coord/refonte-fix-b3 | 5 | 0 | 10 | 5 | refonte (correctif coordinateur b, tour 3) : le libelle d un Bereich passe a la ligne sans couper un mot | |
| 2026-11-06 | coord/train-A | 5 | 0 | 8 | 5 | fix(backup) H3 : la porte backupWiederherstellen redescend de 17 a 15 fonctions d'appui | |
| 2026-11-06 | coord/train21-wip | 5 | 0 | 9 | 5 | Merge branch 'coord/refonte-fix-c' into audit/train21 | |
| 2026-11-06 | coord/h2-ter | 4 | 0 | 7 | 4 | H2-ter · PHRASES.md : phrase du tour 8 H2-bis (mi-c) et « Nichts wurde verworfen » déclarées | |
| 2026-11-06 | coord/paie-reelle | 4 | 0 | 6 | 4 | paie-reelle : constat anonyme des fiches réelles (rapport de A) et banc des 12 cas synthétiques dans le rég | |
| 2026-11-06 | k3/deploy-t24 | 4 | 0 | 36 | 4 | Train 24 : nouvelles têtes (hotfix-rpc cb6f608ac, srv 2794d0737, glocke-droits ee09029c3) ; chaîne refabriqu | |
| 2026-11-06 | coord/dispomsgs-garde | 3 | 1 | 6 | 3 | dispomsgs-garde : c15-e16 exclut 150400 (même précédent que S1 EIN), commentaire du dépôt corrigé | |
| 2026-11-06 | coord/refonte-fix-a | 3 | 0 | 16 | 3 | refonte (correctif coordinateur a, tour 2) : l'en-tête des jours colle sous la barre à 36 px, ⧉ ⟳ × à  | |
| 2026-11-06 | coord/css-mobile | 2 | 0 | 3 | 2 | style(mobil): Unterkunft › Bedürfnisse — Tippflächen der Kästchen überlappen nicht mehr ; Sonde : inli | |
| 2026-11-06 | coord/css-mobile-t23 | 2 | 0 | 4 | 2 | docs(css-mobile): ligne d'état + captures démo avant/après (Mitteilungen 360, clair/sombre) | |
| 2026-11-06 | coord/hotfix-kaskade-ca85 | 2 | 0 | 5 | 2 | hotfix(kaskade) : une cascade ouverte ne repart jamais d'elle-même ; verrou des mois clos et Vorprüfung ferm | |
| 2026-11-06 | coord/hotfix-kaskade-ca85-t3 | 2 | 0 | 3 | 2 | hotfix(kaskade) : une cascade ouverte ne repart jamais d'elle-même ; verrou des mois clos et Vorprüfung ferm | |
| 2026-11-06 | coord/hotfix-kaskade-ca85-t6 | 2 | 0 | 3 | 2 | hotfix(kaskade) : une cascade ouverte ne repart jamais d'elle-même ; verrou des mois clos et Vorprüfung ferm | |
| 2026-11-06 | coord/hotfix-kaskade-prod | 2 | 0 | 5 | 2 | hotfix(kaskade) : une cascade ouverte ne repart jamais d'elle-même ; verrou des mois clos et Vorprüfung ferm | |
| 2026-11-06 | coord/kv-droits | 2 | 0 | 11 | 2 | kv-droits : verborgen greffé en tête de liste — le motif de fin reste celui de droits-fuites B1 (banc anru | |
| 2026-11-06 | coord/train-notfall | 2 | 0 | 22 | 2 | chaîne LAUF 4 sur le train notfall-sakra (12 commits cherry-pick -x depuis coord/notfall-sakra @ dec308de2) s | |
| 2026-11-06 | coord/admin-a1 | 1 | 0 | 2 | 1 | admin-a1 : garde master (rechte.write) pour resetPassword/setActive/delete (audit-droits A1) | |
| 2026-11-06 | coord/admin-a5 | 1 | 0 | 3 | 1 | admin-a5 : ligne d'état (reprise) | |
| 2026-11-06 | coord/doku-d123 | 1 | 0 | 4 | 1 | doku-d123 : état final (D-1, D-2, D-4 acceptés ; règle droits-fuites vérifiée) | |
| 2026-11-06 | coord/dokumente-tetes | 1 | 0 | 3 | 1 | DOKUMENTE-TETES : pas de porte serveur quand state:dokumente est en file (VERDICT C.rel-doktet, Majeur) ; impo | |
| 2026-11-06 | coord/faul-hors-ligne-t23 | 1 | 0 | 6 | 1 | faul-hors-ligne-t23 : ligne d'état | |
| 2026-11-06 | coord/h2-bis-t8m | 1 | 0 | 2 | 1 | H2-bis · T8 mineurs (mi-T8-1, mi-T8-3, mi-T8-4) — branche annexe au-dessus de 6d095f76b | |
| 2026-11-06 | coord/h3-backup | 1 | 0 | 2 | 1 | H3 (backup), tour 2 : lignes citees en place, pas de perte dite sans perte, garde de collision levee | |
| 2026-11-06 | coord/h3-chat | 1 | 0 | 1 | 1 | H3 (chat), tour 2 : bloeckeVerschieben juge chaque clé juste après sa lecture (401 compris) | |
| 2026-11-06 | coord/h3-fahrgemeinschaft | 1 | 0 | 1 | 1 | H3 (fahrgemeinschaft) : le verrou du mois clos ne s'ouvre plus devant l'inconnu pour les écrivains de fond | |
| 2026-11-06 | coord/h3-verwaltung | 1 | 0 | 3 | 1 | H3 (verwaltung), tour 2 : un 401 pendant la Schonfrist n'est plus une Personalakte absente | |
| 2026-11-06 | coord/ln-l123 | 1 | 0 | 3 | 1 | ln-l123 : ligne d'état (RENDU) | |
| 2026-11-06 | coord/notation-brett-t23 | 1 | 0 | 3 | 1 | notation-brett : ligne d'état (accepté, rebase sur le train 23 dcccbfb32) | |
| 2026-11-06 | coord/notif-a3-t23 | 1 | 0 | 1 | 1 | notif-a3 : m-A3 (C.aud-notif) — le toast ne promet pas la perte quand la cloche peut encore suivre | |
| 2026-11-06 | coord/preuves-ps03-a | 1 | 0 | 3 | 1 | preuve A.rel-droits : ps01-conf2 16744ac64 (PS-01/02/03/05) ACCEPTÉ ; fixture b1/s1 pour le train, mesurée 2 | |
| 2026-11-06 | coord/preuves-unterkunft-f2-a | 1 | 0 | 4 | 1 | preuve A.rel-paie : unterkunft-f2-fiche-t23 777c5e2e2 ACCEPTÉ | |
| 2026-11-06 | coord/ps01-conf2-t23 | 1 | 0 | 3 | 1 | PS01-CONF2 : ligne d'état PS-03 + note homonymes | |
| 2026-11-06 | coord/refonte-fix-b | 1 | 0 | 15 | 1 | refonte (correctif coordinateur b, tour 2) : etiquette Schriftart sans nouvelle couleur en dur, libelles des B | |
| 2026-11-06 | coord/unterkunft-f2 | 1 | 0 | 3 | 1 | Unterkunft K17 : « Storniert » ne passe plus par le crayon, et compte au verrou du mois comme « Beendet » | |
| 2026-11-06 | coord/unterkunft-f2-fiche | 1 | 0 | 4 | 1 | unterkunft-f2 : fiche FAKTEN de unterkunftZahlungRepository.planAbgleichen (la chaîne s'arrêtait sur fehlend | |
| 2026-11-06 | coord/zf01 | 1 | 0 | 3 | 1 | ZF01 : ligne d'état (règle de recouvrement) | |
| 2026-11-05 | audit/train17 | 3 | 0 | 4 | 3 | Dokumentation : la garde de relecture d'archivieren garde la forme que le Gate Sweep reconnaît | |
| 2026-11-04 | audit/vorschlag-d16-zuschlag-basis | 4 | 0 | 5 | 4 | vorschlag(lohn): AUD-D16-G5-011 — %-Zuschläge auf den Grundlohn statt auf den Satz mit Funktionszusatz (NIC | |
| 2026-11-04 | audit/vorschlag-g4a-leerstand | 3 | 0 | 1 | 3 | proposal(statistik): AUD-D17-009 — VORSCHLAG « Wortlaut 45 vs simulation » : la maison sans occupant est L | |
| 2026-11-04 | audit/vorschlag-g4a-tote-tabellen | 1 | 1 | 1 | 1 | proposal(db): AUD-D12-008 — VORSCHLAG : REVOKE anon/authenticated sur les 11 copies relationnelles mortes | |
| 2026-11-03 | hotfix/safari-update | 5 | 0 | 7 | 5 | chore: LAUF-4-Liens neu (Zeilen nach dem Safari-Hotfix) | |
| 2026-11-02 | fix/rouges-base-fb11ad9 | 1 | 0 | 2 | 1 | n303 ⑲ : le montage se lit hors des accolades (prop JSX imbriquée) | |
| 2026-11-01 | feat/r3638-zeile-d | 8 | 3 | 2 | 8 | wip: ZEILE-D — 570200 auf ZEILE-C DELTA abgestimmt (N2 + Reparatur bleiben), Wachen-Tabellen live, Bank auf  | |
| 2026-11-01 | feat/r3638-zeile-c | 4 | 2 | 2 | 4 | fix(r3638): ZEILE-C DELTA R72 — Blob aus ohne stillen Verlust (Delta gegen den eingefrorenen Wert) und ohne  | |
| 2026-10-31 | feat/umzug-u9-rest-r3636 | 2 | 0 | 3 | 2 | merge(umzug-d9): origin/ext/train-r363.6 auf KERN c52db4b7b — Hotfix frische Woche (2af9843589) und D5 (eb1e | |
| 2026-10-31 | ext/train-r363.6 | 1 | 0 | 15 | 1 | r363.6 Hotfix: Kette nach 8 Fix-Merges (Register/Anker neu erzeugt) | |
| 2026-10-31 | fix/r3636-g | 1 | 0 | 1 | 1 | test(r363.6): f3-die-zeile-schreibt-zuerst — zeilenTuerSetzen im storage.js-Mock ergänzt | |
| 2026-10-31 | fix/r3636-lohnkosten | 1 | 0 | 1 | 1 | fix(kern): Lohnkosten-Dépôt fragt beim Öffnen den Host nicht mehr ab (r363.6 FEHLER-1 Nr. 1) | |
| 2026-10-30 | fix/luecken-fehlertexte-k1b | 106 | 0 | 68 | 106 | fix(FEHLER 8): liens- und kontroll-Register über die Generatoren neu erzeugt | |
| 2026-10-30 | fix/luecken-fehlertexte-k1 | 44 | 0 | 34 | 44 | fix(FEHLER 8): liens- und kontroll-Register über die Generatoren neu erzeugt | |
| 2026-10-30 | feat/qcm-g1 | 17 | 0 | 16 | 17 | QCM LOS-G1: die Nachbarn der vollen Suite (40 Tests in 12 Dateien) | |
| 2026-10-30 | fix/k3-reparatur-freigabe | 15 | 1 | 7 | 15 | fix(rechte): 20261031120100 schreibt den Katalog vor role_permissions (09-H2, FEHLER 7, K4-PRÜFER-REP ROT) | |
| 2026-10-30 | fix/k3-waechter-server | 15 | 1 | 12 | 15 | fix(k3-waechter-server): Generator-Bänke grün — liens (Lesezeilen mit queryKey, fuhrpark/hooks zeilenneutr | |
| 2026-10-30 | fix/luecken-statistik | 14 | 0 | 15 | 14 | FEHLER 28 : Register LAUF-4 neu erzeugt, nur ueber die Generatoren | |
| 2026-10-30 | fix/k3-ma-dokumente | 12 | 1 | 8 | 12 | K3 Bereich 04 Delta: LIENS-PLAN über liens.mjs --plan, Datei-Merker ans Konto gebunden, eslint (Sprungmarken- | |
| 2026-10-30 | fix/cockpit-k23-kachel-luecke | 11 | 0 | 11 | 11 | fix(koordination): GF-Kacheln sagen « nicht gemessen » statt grüner 0, Einsatzleitung zählt geplante Schic | |
| 2026-10-30 | fix/k3-sperre-failclosed | 11 | 0 | 5 | 11 | fix(k3): 16-M2 – Export-Hunk lässt die catch-Zeile stehen, kein Nachbar-Konflikt mit W1D | |
| 2026-10-30 | fix/luecken-aufgaben | 11 | 2 | 22 | 11 | docs(lauf4): nachtragErfassen — der Rückweg « storniert » ist seit G24 gebaut, Zitate auf die heutigen Ze | |
| 2026-10-30 | feat/qcm-los-l1 | 10 | 0 | 6 | 10 | fix(qcm): LOS-L1 D4 — Kettenarchiv schreibt in der Form aller Dokument-Türen (setze(liste, neu), nurDok(neu | |
| 2026-10-30 | feat/qcm-los-q1 | 10 | 0 | 1 | 10 | feat(qcm): LOS-Q1 — QM je Besuch, Arbeitsliste und eigene Glocke für neue Abweichungen (D8, E4, E4.b) | |
| 2026-10-30 | fix/ma-schutz-mitarbeiter | 10 | 3 | 4 | 10 | K1-MA-SCHUTZ: Folge-Migration 20261031136600 nach Sakra (beide Kontoart-Regeln, Rückweg-Kette), Bank ①–� | |
| 2026-10-30 | feat/qcm-los-a2 | 9 | 1 | 13 | 9 | fix(qcm): LOS-A2 zeilenneutral (Register zitieren Zeilen) + Bänke auf sieben Nachtrag-Status | |
| 2026-10-30 | feat/qcm-p1 | 9 | 0 | 2 | 9 | QCM PK.1 Delta: ErsatzListe im Inventar der stillen Schirme | |
| 2026-10-30 | feat/qcm-pa1 | 8 | 0 | 4 | 8 | QCM LOS-PA1: die zwei ROT-Befunde von K3-PRUEFER-W behoben | |
| 2026-10-30 | fix/k3-ma-antraege | 8 | 0 | 5 | 8 | FEHLER 27 : .ma-antrag-aktionen etait ecrite et jamais definie | |
| 2026-10-30 | fix/luecken-dokumente | 8 | 1 | 8 | 8 | fix(luecken-dokumente): Register-Anker neutral — AuditMappe, DatencenterNachweisPaket, mappeQuellen zeilengl | |
| 2026-10-30 | feat/lohn-einstellungen-panel | 7 | 0 | 5 | 7 | fix(lohn): Panel — data-testid der Wege als Literal (leser-anker-poser ⑬), .zs-lesend definiert (design.kl | |
| 2026-10-30 | feat/qcm-los-a1 | 7 | 0 | 7 | 7 | feat(qcm): LOS-A1 Geld/Statistik — A2 Restbudget, A4 Lohnkosten beim Monatsabschluss, A7 Warnung laufender M | |
| 2026-10-30 | feat/qcm-los-b2 | 7 | 1 | 5 | 7 | test(qcm): LOS-B2 — didem-13 ⑥ und L12 ② auf nicht überlappende Fenster (QCM W1D.1) | |
| 2026-10-30 | feat/qcm-los-l2 | 7 | 1 | 5 | 7 | feat(qcm): LOS-L2 — LN-Postfach nach den Inhaber-Entscheiden (C2, K10.12b, K10.16b, K10.3b, K10.4b, K10.6b) | |
| 2026-10-30 | feat/qcm-m2 | 7 | 0 | 4 | 7 | feat(qcm-m2): MSK.A Heute-Karte fuer den schlanken Einstieg, O3 ans Dateiende | |
| 2026-10-30 | fix/k1-urlaub-jahreswechsel | 7 | 0 | 6 | 7 | fix(urlaub): Delta zu ROT 6525456155 und QCM U1–U3 — Spur-Literal an der Tür, keine neue Schreibtür, Fak | |
| 2026-10-30 | feat/qcm-nb1 | 6 | 3 | 4 | 6 | QCM LOS-NB1: zwei echte Fehler, die Nachbarn und die eigene Bank gefunden haben | |
| 2026-10-30 | fix/k3-abwesenheit-rest | 6 | 0 | 2 | 6 | test(abwesenheit): Beleg, dass der Übertragsverfall-Wächter den Cache von Dispo liest (Antwort auf ROT W1A) | |
| 2026-10-30 | fix/w1b-ma-projektion | 6 | 1 | 10 | 6 | W1-b Delta 3: AuthGate-Aufrufe hinter cacheIdentitaet (w2 A04), Spec-Bank kennt 099800, Echtzeit-Karte über d | |
| 2026-10-30 | feat/qcm-m1 | 5 | 0 | 4 | 5 | fix(qcm-m1): B9 in eigene Datei (ereignisse.js ist zeilenfixiert), N3-Nachbarn nachgezogen | |
| 2026-10-30 | feat/sakra-ln-aendern | 5 | 1 | 3 | 5 | K3-SAKRA-LN-AENDERN: fünf Fremd-Bänke an die neue Annahme (MA-Sitzung nach Kontoart, Sakra ändert seinen LN | |
| 2026-10-30 | feat/qcm-los-d2 | 4 | 1 | 1 | 4 | fix(qcm-d13): no-regex-spaces in der Bank (eslint) | |
| 2026-10-30 | fix/k3-fg-ma | 4 | 0 | 2 | 4 | fix(fahrgemeinschaft): eine Glocke je Geste im Handweg (K3-PRÜFER-H, Hinweis 3) | |
| 2026-10-30 | fix/luecken-datencenter | 4 | 0 | 3 | 4 | docs(lauf4): Register über die Generatoren nachgezogen, liens.mjs und --plan (FEHLER 15, K3-PRÜFER-H ROT) | |
| 2026-10-30 | fix/ma-au | 4 | 0 | 3 | 4 | K3-FIX-MA-AU: Toast-Übersetzung am Renderpunkt, Schirm-Bank, Liste „leer mit Absicht“ | |
| 2026-10-30 | feat/qcm-los-u1 | 3 | 0 | 2 | 3 | feat(qcm): LOS-U1 Abwesenheiten — ABW.1 Spalte Resturlaub (nur mit Ansicht urlaubverw), ABW.3 Krank in Kalen | |
| 2026-10-30 | fix/cockpit-k10-kompass-name | 2 | 0 | 1 | 2 | Cockpit-Test K10.3s Delta: gelesene Woche aus weeks, nicht aus Kästen (K3-PRÜFER-L) | |
| 2026-10-30 | fix/cockpit-k10-kompass-name-lnf | 2 | 0 | 1 | 2 | Cockpit-Test K10.3s Delta: gelesene Woche aus weeks, nicht aus Kästen (K3-PRÜFER-L) | |
| 2026-10-30 | fix/cockpit-k10-korrektur-grund-lnf | 2 | 0 | 3 | 2 | Cockpit-Test K10.14s: Gründe-Liste (ABLEHNUNG_GRUENDE) im Korrektur-Dialog von LN-FILTER | |
| 2026-10-30 | fix/koll-rest | 2 | 1 | 1 | 2 | fix(koll-rest): Manifest ausstehend 099650, Bank auch vertraege/zahlungen | |
| 2026-10-30 | fix/cockpit-k11-schichtglocke | 1 | 0 | 1 | 1 | fix(glocke): Schicht-Glocke ohne Schicht-Ziel bietet kein Bestätigen/Ablehnen, nur « Im Plan öffnen » (K11 | |
| 2026-10-30 | fix/cockpit-k4-k05-plan-schreiben | 1 | 1 | 5 | 1 | K4 K05.22: Manifest ausstehend 20261031110400; K14-Bank kennt die neue Huelle | |
| 2026-10-30 | fix/cockpit-k4-k26-notation-projektion | 1 | 1 | 1 | 1 | test(cockpit-k26): K26.7c-Bank ohne ungenutzte Variablen (eslint 0) | |
| 2026-10-29 | fix/r355-k3-ext32 | 3 | 0 | 5 | 3 | K3-FIX-EXT32: Merge fix/r355-p11-tables @ 17a835df3 (EXT-38) | |
| 2026-10-28 | ext/kasten-hinweise | 2 | 0 | 2 | 2 | EXT-12: Hinweis-Chip ohne neuen data-anker | |
| 2026-10-28 | ext/kasten-hinweise-2 | 2 | 0 | 3 | 2 | EXT-12 · B3: Escape setzt im GeduldigesFeld sichtbar zurück | |
| 2026-10-28 | ext/train-r355-gehilfe | 2 | 0 | 4 | 2 | train-r355: Register nachgezogen (Kette) | |
| 2026-10-28 | fix/r34-lohn-g1 | 1 | 0 | 2 | 1 | R3.4 G1 · Nachweis : les lignes s'additionnent au total | |
| 2026-10-27 | fix/w2-kv3 | 9 | 8 | 8 | 9 | P1: Konto↔Mitarbeiter – Regel profil_mitarbeiter_ziel (id KV → Fiche, eindeutig), Auslöser für neue Ko | |
| 2026-10-27 | fix/abwesenheit-wirkung | 4 | 0 | 8 | 4 | Abwesenheit: die Wirkungen einer genehmigten Abwesenheit in einer gemeinsamen Funktion — Telefon-Antrag und  | |
| 2026-10-27 | fix/stundenkonto-vertrag | 4 | 1 | 8 | 4 | Stundenkonto: Saat role_permissions lohn.vertragsstunden_pflegen (administrator, geschaeftsfuehrung, lohn —  | |
| 2026-10-27 | fix/r31-css-responsive-gesamt | 3 | 0 | 2 | 3 | R3.1.1 (c) Wochenplan am Telefon: Schicht-Tür (＋ Früh/Spät/Nacht/24 h) nicht mehr auf 39 px gequetscht | |
| 2026-10-27 | fix/r32-rls-felder | 2 | 1 | 13 | 2 | R3.2 RLS-Felder: LAUF-4-Register nachgezogen (Zeilenverschiebung baustelleCascade.js) | |
| 2026-10-27 | fix/w3-menues-taux | 2 | 0 | 5 | 2 | W3f: Konditionen auf dem Handy — Funktionen ohne eigenen Satz ohne Zeile | |
| 2026-10-27 | fix/w4-rls-gesundheit | 2 | 2 | 8 | 2 | W4 040600: Verengung über app_state_lohn_enger (T2-Reihenfolge der Branches bleibt); Register neu erzeugt | |
| 2026-10-27 | fix/r31-kosten-inventar-backticks | 1 | 0 | 1 | 1 | Kosten-Inventar: Backticks aus CSS-Kommentar entfernt (brach vite build) | |
| 2026-10-27 | fix/r32-basis-gruen | 1 | 1 | 11 | 1 | Release 3.2: integration/r32 grün — 3.1-Lesesperre × R3.2-Feldprojektion × W4-Rechte | |
| 2026-10-27 | fix/r33-modul-unterkunft-fuhrpark | 1 | 0 | 1 | 1 | R33 Material (Koordinator): ⇄ Transferieren ohne schreiben.material ausgegraut, mit Hinweis | |
| 2026-10-27 | fix/r34-material-knopf | 1 | 0 | 1 | 1 | R33 Material (Koordinator): ⇄ Transferieren ohne schreiben.material ausgegraut, mit Hinweis | |
| 2026-10-27 | fix/w2-rls-tbz-2 | 1 | 1 | 1 | 1 | W2: state:tankbelegzuordnung – ein Mitarbeiter ordnet nur seine eigenen Belege zu | |
| 2026-10-27 | fix/w4-lesen | 1 | 0 | 3 | 1 | W4 Lese-Umstellung: Zeilentest robust gegen verschobene supabase.js-Zitate (r31) | |
| 2026-10-24 | hotfix-plan-senden-ux | 7 | 0 | 9 | 7 | HOTFIX · les corrections post-fusion, restees hors de l'index | |
| 2026-10-24 | d2-uk-typ | 1 | 0 | 1 | 1 | Unterkunft : le menu « Typ » quitte le formulaire et la carte — ordre de Wilfrid, 24.10 (capture) | |
| 2026-10-23 | hotfix-lohn-pruefen | 6 | 0 | 24 | 6 | Hotfix Lohn : preuve de la suite complète sur 3eaf3c4c9 — chaîne verte, shards 37 597 verts / 0 rouge subs | |
| 2026-10-23 | hotfix/anmeldung-speicher-voll | 4 | 0 | 2 | 4 | URGENCE : connexion refusée par « Der Dienst ist vorübergehend gesperrt » alors que le service répond | |
| 2026-10-22 | bugs947/integration | 2 | 0 | 6 | 2 | CPU 2210 : les releves que la suite verte a reecrits par ses propres outils (diagnose, dumps de banc) | |
| 2026-10-22 | cpu/plan-woche-schreiben-schneller | 2 | 0 | 6 | 2 | CPU 2210 : les releves que la suite verte a reecrits par ses propres outils (diagnose, dumps de banc) | |
| 2026-10-15 | app-coord | 2 | 0 | 2 | 2 | La naissance d un Aushang parle au journal - le seul chemin muet du module | |
| 2026-10-12 | hotfix-prod-bestaetigung-2 | 6 | 0 | 8 | 6 | Bestaetigungen : ce que l Einsatzleitung decide quitte la liste, se lit dans Entschieden et se reprend | |
| 2026-10-12 | hotfix-prod-bestaetigung-3 | 6 | 0 | 8 | 6 | Bestaetigungen : le panneau de saisie dit l etat de chaque Schicht, et ne propose plus de confirmer ce qui est | |
| 2026-10-12 | hotfix-prod-bestaetigung-4 | 6 | 0 | 9 | 6 | Bestaetigungen : la reponse inscrite par l Einsatzleitung solde la cloche Bitte bestaetigen du Mitarbeiter | |
| 2026-10-12 | hotfix-prod-bestaetigung-5 | 6 | 0 | 9 | 6 | Bestaetigungen : les trois listes du board defilent quand elles deviennent longues | |
| 2026-10-12 | hotfix-prod-bestaetigung | 2 | 0 | 3 | 2 | Wochenplan : le nom confirme redevient vert dans la carte de la mosaique | |
| 2026-10-07 | josan-band-chic | 1 | 0 | 1 | 1 | NON POSE, reference pour la fenetre Wochenplan (clause 420) : la bande Josan denkt mit redessinee en CSS seul, | |
