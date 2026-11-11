# RAPPORT — m1/r24-1111 (poste n°24, revue lib — TROUVE seulement)

Branche de preuve (bancs `.rouge` + ce rapport), PAS un wagon. Base : origin/coord/train-ecrans-5 @ac82d59cc9.
Rien n'est écrit dans src/lib : les corrections sont proposées à A (A.chef-lib) par le bus.

## 1. INVENTAIRE (rendu à A, message bus 20261111T034935Z-M1_r24-A-pypm)

Base : origin/coord/train-ecrans-5 @ac82d59cc9. Méthode : chaque banc ajouté ou modifié par la branche rejoué SEUL (`npx vitest run <fichier>`) sur la TÊTE DE LA BRANCHE (pas sur la fusion avec le train), code nu relevé. `git cherry` : aucun de ces commits n'est dans le train (tous « + ») ; pour chaque fichier source touché, le diff branche↔train est exactement celui de la branche (rien n'a été repris autrement).

## A. a/rev-lib-1111 @1af4f418fd — devant 43 / derrière 4 — merge-tree avec le train : PROPRE (arbre 03c27e2e8f)
40 commits + 3 fusions (8205d89ec et fba68b5b4 = a/mod-lib-1111 @00b80abd40 ; bad32bc0e = claude/coord-trains-27-28-pamhni @3bd1989c8f). 44 fichiers de banc rejoués : 44 × EXIT 0. Aucune migration.

| hash | faute | fichier(s) source | banc (code nu) |
|---|---|---|---|
| 2900862306 | audit L5 Nachtrag jugé sur le statut du magasin | lib/befehle.metier.js | mod-lib-1111/l5-nachtrag-lagerstatus (0) ; lib/__tests__/n115-nachtrag-ablehnung-grund (0) |
| 73ef1685f2 | audit L1 L2 L3 droits / Vorschau / Versionswache | lib/rechte.js, rechteModule.js, versionsWache.js | mod-lib-1111/l1-l2-l3-rechte-vorschau-wache (0) |
| eafb57eed5 | audit F1 F2 M1–M4 repos, fenêtre ArbZG, .ics, Doppelschicht | lib/arbzg.js, schichtVollstaendig.js, woche.js | mod-lib-1111/f1-f2-ruhe-und-fenster (0) ; m1-m4-ics-doppel-uhrzeit (0) |
| 94ab11a2e2 | P001-4 .ics UID stables + annulations | lib/woche.js | rev-lib-1111/ics-uid-stabil (0) ; lib/__tests__/n270 (0), n320 (0) |
| f9414b99f9 | (suite P001-4 : variable morte, eslint) | lib/woche.js | — (aucun banc propre) |
| ec3cc886fa | gemeinsam H1 Yıldız / Łukasz | lib/maSuche.js | rev-lib-1111/masuche-sonderbuchstaben (0) |
| df49ba8ff9 | P006-F1 « Noch keine Unterweisung » | lib/eigene-unterweisungen.js | rev-lib-1111/unterweisungen-ablage-leer (0) ; lib/__tests__/lot523 (0) |
| bced4c0ab6 | audit G1–G7 centime, « 1,234.56 », minute impossible, Zuschlag négatif (G5 corrigé ensuite par 0506a4de31 ; G1 = règle de paie SANS interrupteur, « à remettre derrière AUS » dit le RAPPORT : NON FAIT) | lib/format.js, lohn.js, tarifZahl.js | mod-lib-1111/g1-g7-geld-und-zahlen (0) |
| b4c3f5dc01 | audit N1–N3 quantité 0.125, somme exacte, retard en jours de Berlin | lib/checkliste.js, entscheidungen.js, lnwMaterial.js, nachweis.js | mod-lib-1111/n1-n3-menge-summe-verzug (0) |
| 74469398e2 | audit T1–T4 import Excel (Nouvel An, date impossible, formats allemands) | lib/excel.js | mod-lib-1111/t1-t4-excel-daten (0) |
| 6d12f72082 | audit T5–T13 message français, recherche 0171 / Yıldız, émoji, adresse | lib/baustellen-adresse.js, einsatzbereich.js, fehlerKlartext.js, funktionen.js, globalSuche.js, kollisionsText.js, maSuche.js, treffpunkt.js | mod-lib-1111/t5-t12-texte-suche-adresse (0) |
| 0e5d892560 | audit K1–K6 initiales émoji, « -0,0 h », vagues, instant ISO | lib/format.js, konsequenzen.js, ladeplan.js, lnAbgleich.js, woche.js, zahlEingabe.js | mod-lib-1111/k1-k6-kleinigkeiten (0) ; bugs947/l03/S068-1-S068-2-S068-3 (0) |
| 06d20bf6ae | audit K7 K8 virgule allemande au contrat, échéance d'Unterweisung | lib/unterweisung-stand.js, vertrag.js | mod-lib-1111/k7-k8-vertrag-unterweisung (0) |
| 10b436fd59 | (texte de commit seul : fautes hors périmètre décrites) | aucun fichier | — |
| f16130df58 | P091-4 part lib, Uhrzeit impossible sans Schicht annoncée | lib/format.js, schichtSpuren.js | mod-lib-1111/p091-4-plan-uhrzeit-feld-karte-lohn (0) |
| 00b80abd40 | (texte de commit seul : P091-1, P091-2 décrites) | aucun fichier | — |
| e0148ce982 | F12e splitUhrzeit « 07:00 » | lib/format.js | rev-lib-1111/split-uhrzeit-null (0) |
| 7b2707d143 | (banc format.test.js suit F12e) | — | lib/__tests__/format.test.js (0) |
| ade6744356 | initiales émoji (doublon de K1) | lib/format.js | rev-lib-1111/initials-emoji (0) |
| 37ac0bd77f | (doc hors périmètre) | docs/revue-1111/lib-hors-perimetre.md | — |
| 50c7f2a8f7 | P010-1 = P020-F4 (BLOQUANT) hors ligne, la garde ne déconnecte plus | lib/startWache.js | rev-lib-1111/pwa-offline-start-abmeldung (0) ; startwache-offline-meldet-ab (0) |
| 67129d720c | P020-F5 lecture hors ligne → miroir | lib/storage.js | rev-lib-1111/offline-lesung-wartet-auf-wiederholungen (0) |
| f57c0fb21a | P016-F1 Sperre au radar TL/EL (tranché) | lib/entscheidungen.js | rev-lib-1111/tl-radar-sperre.test.jsx (0) ; lib/__tests__/d1-die-eine-warteschlange (0) |
| 0506a4de31 | P031-F2 minute impossible derrière lohn_minute_streng (AUS) | lib/lohn.js, docs/schalter/lohn-minute-streng.md | rev-lib-1111/uhrzeit-minute-unmoeglich (0) ; mod-lib-1111/g1-g7 (0) |
| 6333100ecd | P061-2 (banc seul ; correction = audit M4) | — | rev-lib-1111/uhrzeit-unmoeglich (0) |
| b8291863dc | P027-7/8 = P097-3 cloche | lib/aktionen.js | rev-lib-1111/glocke-gruppe-titel (0) |
| bc952d43e0 | P001-5 journal hors ligne | lib/verlauf.js, verlaufTabelle.js | rev-lib-1111/kv-journal-urteil-fehler (0) ; verlauf-offline-journal-zu (0) |
| 4a06a6cdc1 | P072-2 (= P078-F3 part lib) « Qualitätsmanagement » | data/repositories/planung.js | rev-lib-1111/qm-refus-libelle-roh (0) |
| e6efc23d29 | F28 export zeileNachLoeschung | lib/schichtSpeicher.js | rev-lib-1111/zeile-nach-loeschung (0) |
| b9adfed97a | F16 pas d'e-mail dans versionen[].von | data/repositories/auditMappe.js | rev-lib-1111/auditmappe-von-ohne-email (0) |
| fe102c0298 | ketten : vorbereiten sur chaîne interrompue refusé | lib/ketten/repository.js | rev-lib-1111/kette-abgebrochen-vorbereiten (0) |
| 7ad2b7beff | ketten H-5 (G3-3) Antrag refusé ≠ absence | lib/ketten/repository.js | rev-lib-1111/kette-abwesenheit-belegt-status (0) |
| 106b97db78 | F12f DATEV formule | lib/export/datev.js | rev-lib-1111/datev-csv-formel (0) |
| 0cefa93b36 | P081-2 31.02. rejeté | lib/assistent/lesehilfe.js | rev-lib-1111/frage-datum-unmoeglich (0) |
| ef5e78af49 | P083-F5 Ausfallschicht hors « heute » | lib/assistent/faktenraum.js | rev-lib-1111/p083-5-josan-zaehlt-ausfallschicht-pglite (0) ; vt2609/sonden-lauf3-reine-teile (0) |
| c5a22d9efd | P084-05 hors ligne, plus d'erreur S1 interne | lib/verlauf.js | rev-lib-1111/p084-05-verlauf-offline-s1 (0) |
| ee3311bb5d | (doc : état des fautes routées) | docs/revue-1111/lib-hors-perimetre.md | — |
| 3e41e2b487 | F34 berlinDatum JJ.MM.AAAA | lib/dates.js | rev-lib-1111/berlin-datum-de (0) — MAIS les autres bancs qui lisent dates.js n'ont jamais été rejoués par la branche (son RAPPORT le dit) ; je ne les ai pas rejoués non plus |
| 892281e1f8 | P100-07 (= P010-1) garde accepte « online: false » | lib/startWache.js | rev-lib-1111/p100-offline-start-loescht-sitzung-nicht (0) |
| 1af4f418fd | (rapport de passation) | RAPPORT-a-rev-lib-1111.md | — |

Réserves : (1) la branche n'a jamais été « TÊTE VERTE » : ni build, ni série complète après 3e41e2b487 (dates.js) et 892281e1f8 ; ma preuve ne couvre QUE les 44 bancs ci-dessus, joués un à un sur la tête de branche. (2) Deux commits changent la paie : bced4c0ab6 (G1, arrondi des absences payées, sans interrupteur) et 0506a4de31 (derrière lohn_minute_streng AUS) — G1 est à remettre derrière AUS avant de fondre (PROTOCOLE §5). (3) f57c0fb21a élargit ce que TL/EL voient (radar) : élargissement, pas réduction.

## B. a/corr-lib-sous-dossiers-1111 @29f49f8d48 — devant 6 / derrière 5 — merge-tree avec le train : PROPRE (arbre 81b4aad20a) ; fusion avec a/rev-lib-1111 : PROPRE
7 fichiers de banc rejoués : 7 × EXIT 0. Aucune migration.

| hash | faute | fichier(s) source | banc (code nu) |
|---|---|---|---|
| 69f3c846f7 | L4 Checkliste envoyée/exportée porte ses coches | lib/dokument/ablage.js | lib/dokument/__tests__/corr-1111-l4-…abzeichnung (0) ; wortlaut-451-nur-das-original-checkliste-kontrolle (0) |
| e3f1246315 | L6b Audit-Probe retrouve un titre rangé sous l'identifiant | lib/audit/quellen.js | lib/audit/__tests__/corr-1111-l6b-… (0) |
| da6c79c469 | L6a le document garde ses fonctions | lib/audit/quellen.js | lib/audit/__tests__/corr-1111-l6a-… (0) |
| bea05cc586 | jour vide ne fait plus tomber l'examen de l'AKTE | lib/audit/quellen.js | lib/audit/__tests__/corr-1111-ein-leerer-tag-wirft-nicht (0) |
| 9354d9737d | P020-F2 document né sans geste non signé de la personne connectée | lib/dokument/ablage.js | __tests__/corr-lib-sous-dossiers-1111/p020-f2-verlauf-geburt-ohne-geste-akteur (0) |
| 29f49f8d48 | P027-2 Frist « 04.11.2026 » | lib/audit/nichtkonformitaeten.js | lib/audit/__tests__/corr-1111-p027-2-… (0) |

Remarque : groupe-2/-4 disent bea05cc586 « dans le train 30 » ; il n'est PAS dans origin/coord/train-ecrans-5 (les 6 commits sont devant). Restent non faites sur cette branche : P083-F1 (auftragKatalog.js), P083-F2 (fachfragen.js), P028-1, F12g.

POINT D'ARRÊT M1.r24 : inventaire rendu ; revue de src/lib en cours (lots 1–6 : storage, sauvegarde/fichiers, session/sync, paie, cascade, verlauf/plan). Branche m1/r24-1111 (bancs .rouge + rapport seulement, pas un wagon).

## 2. FAUTES RENDUES (id du message bus)
(aucune encore)

## 3. POINT D'ARRÊT
- Relus en entier : aucun fichier encore (lots 1–6 en cours : storage ; sauvegarde/fichiers ; session/sync ; paie ; cascade ; verlauf/plan).
- Restants : tout src/lib (501 fichiers hors bancs, 7,1 Mo) — premier niveau 252 fichiers, puis sous-dossiers assistent, audit, bugs947, demo, dispo, dokument, erfahrung, export, fitElba, ketten, ki, navigation, pflichten, planung, reparatur, smart, tutorial, umzug, vorschau, zwilling.
- Le RAPPORT de a/rev-lib-1111 ne liste pas les fichiers relus, seulement les fichiers corrigés : je tiens donc TOUT src/lib pour non relu, et j'écarte seulement les fautes déjà corrigées sur les deux branches ou déjà attribuées (AGENTS §1).

## 4. ÉCART SIGNALÉ
- Le commit 289ed54db (poussé) porte la ligne « Co-Authored-By » proposée par le harnais, qui nomme le modèle : contraire au §7. Laissé tel quel (aucun force-push, aucune réécriture). Aucun commit suivant ne la porte.
