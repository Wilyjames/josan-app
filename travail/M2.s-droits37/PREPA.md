# PREPA — M2.s-droits37, couloir C6b Fahrgemeinschaft (programme M5 …d3w3, 14.11)
Lecture seule, AUCUN CODE avant le commit du gel du 39. Références : PROD = origin/coord/train-ecrans-5 @86cba9abef ; 39 = origin/a/train39b-1113 @536a7f2678.

| item | train | source (tête) | dans prod / 39 | conflit vs prod et vs 39 | fichiers | taille | jeton | interrupteur | écran à contrôler |
|---|---|---|---|---|---|---|---|---|---|
| FZ-08 « Meine Meldungen » Fuhrpark (AB2-0) + Fahrgemeinschaft (AB-11), en lecture dans MEIN FAHRZEUG et MEINE FAHRGEMEINSCHAFT | 41 | 4 commits seulement : a95340ab13 (fuhrpark/meineMeldungen.js +47, banc pglite) et acc7f63d90 (fahrgemeinschaft/meineMeldungen.js +26, banc pglite) sur m1/ba-05-suite-1111 @b9d2a0f3b6 ; 3b8e8380f0 (banc app +72) et 88f77daa3e (App.jsx 6 lignes remplacées) sur a/u-app3-h-1111 @b58306c489 | non / non (meineMeldungenLesen, meineFgMeldungen absents de src/ dans les deux) | les 2 branches entières : 4–5 conflits (echtzeitKarte, fahrgemeinschaft/repository.js, material…) MAIS ils viennent d'AUTRES commits ; les 4 commits FZ-08 : 2 fichiers NEUFS + 2 bancs (0 conflit) ; App.jsx : les 6 lignes visées existent telles quelles au 39 (l.438, 468, 20188, 20336, 20340, 20450) | src/modules/fuhrpark/meineMeldungen.js (neuf), src/modules/fahrgemeinschaft/meineMeldungen.js (neuf), src/legacy/App.jsx (6 l. remplacées), 3 bancs | M (≈ 200 l. dont 135 de bancs) | App.jsx : l.438, 468, 20188, 20336, 20340, 20450 (au 39), remplacement 6 pour 6 | aucun dans la source : à AJOUTER (règle 5, nouveau comportement) — clé proposée `fahrgemeinschaft:meine_meldungen`, à confirmer par M5 | MA › Mein Fahrzeug et Meine Fahrgemeinschaft, 390 et 1440 |
| FZ-09 « Meine Fahrgemeinschaft » montre les Fahrten placées à la main (07-B-01) ; monter/descendre sonne chez le MA et le conducteur ; pas plus de places que de sièges (K14.9b) | 41 | fix/k3-fg-ma @7677639ae4 (3 commits : 3ab809ed89, 7f1ba4b0b6, 7677639ae4 ; base 2531781c2d du 30.10) | non / non (meineHandFahrten absent) | 2 conflits vs prod ET vs 39 : fahrgemeinschaft/logic.js, fahrgemeinschaft/repository.js (la prod a reçu depuis : rev-fahrgemeinschaft squash, A2-gestes-01/-05, P099-07) ; à réécrire sur la tête du 39, pas à fusionner | fahrgemeinschaft/meineFahrten.js (+31), logic.js (+16), repository.js (3 l. remplacées : import, création de Fahrt, eingestiegen/ausgestiegen), App.jsx (4 l. remplacées), 2 bancs (+132) | M (≈ 190 l. dont 132 de bancs) | App.jsx : l.468, 20188, 20189, 20335 (au 39) | aucun dans la source : à AJOUTER (règle 5) — clé proposée `fahrgemeinschaft:handfahrten_ma`, à confirmer par M5 | MA › Meine Fahrgemeinschaft ; Dispo › Fahrten (création avec plus de places que de sièges) |
| FZ-14 Fahrgemeinschaft F5 : corriger les adresses pour l'avenir seulement (décision n°14, DECISIONS-1111 : pas de nettoyage des données) | 42 | DÉJÀ EN PROD : 999894eb10 « mod-fahrgemeinschaft 3 : un refus levé … ne garde plus d'adresse privée » (fahrgemeinschaft/repository.js : ohnePrivatadressen à l'Ablehnung et à la confirmation) ; banc src/__tests__/mod-fahrgemeinschaft-1111/f4-f5-ablehnung-simulation-und-privatadressen.test.js dans l'arbre @86cba9abef | oui (ancêtre de la prod) | — | — | — | — | — | aucun : PROPOSITION à M5 = retirer FZ-14 du 42 (déjà fait pour l'avenir ; le nettoyage du passé est refusé) |

## Points pour M5
1. **FZ-08 et FZ-09 touchent les MÊMES lignes d'App.jsx** (l.468 import fahrgemeinschaft, l.20188 fgQ de MaFahrgemeinschaftPanel) : un seul jeton App.jsx pour les deux, à la suite, par moi (même couloir). Je propose : FZ-09 d'abord (logic/repository), puis FZ-08, puis UN passage App.jsx qui remplace les lignes une fois pour les deux.
2. **Interrupteurs** : ni FZ-08 ni FZ-09 n'en ont dans leur source ; la règle 5 en demande un. Noms proposés ci-dessus ; je ne les invente pas dans le code sans ton OUI.
3. **FZ-07 (C6a, M1.a2-ma) touche aussi fahrgemeinschaft/repository.js** (m1/ba-05-suite) : risque de collision de couloir entre C6a et C6b sur ce fichier. À trancher : qui porte fahrgemeinschaft/repository.js ?
4. FZ-14 : déjà en prod, à retirer (preuve ci-dessus).
5. Aucune migration pour mes trois items.

## Réponses de M5 (…qahw, …fdt1, …4qbl, 09:10Z) et contrôle sur le candidat de gel
- Clés OUI, AUS : `fahrgemeinschaft:meine_meldungen` (FZ-08), `fahrgemeinschaft:handfahrten_ma` (FZ-09).
- fahrgemeinschaft/repository.js : porté par moi (zone C6b) ; M1.a2-ma me remet les lignes de FZ-07 qui y touchent.
- PLUS DE JETON (M5 ua14) : App.jsx n'est JAMAIS touché dans ma branche. Les lignes FZ-08 + FZ-09 vont dans UN fichier travail/M4/lignes/T41/FZ-08-FZ-09.txt (format « fichier | n° / --- ANCIENNE (exacte) / --- NOUVELLE »), numérotées sur la tête du gel DÉFINITIF ; l.468 et l.20188 écrites une seule fois (FZ-08 + FZ-09 combinés). Les assembleurs de M4 les posent. Ordre décidé par M5 : FZ-08 puis FZ-09.
- FZ-14 : retrait demandé à M4 par M5 ; M4 tranche.
- Pas de recalage : les conflits se règlent ici. Branche : m5/t41-c6b-1114 (minuscules).
- Candidat de gel origin/m4/train39-gel-1114 @e80fdb44ef (PAS de code dessus) : App.jsx 22520 lignes, les 10 lignes visées par FZ-08/FZ-09 aux MÊMES numéros que ci-dessus ; fix/k3-fg-ma : mêmes 2 conflits (logic.js, repository.js).

# C-QM repris de M3.gf38 (M5 …3y17, ordre du propriétaire) — train 40 AVANT FZ-08/FZ-09
Gel candidat actuel : origin/m4/train39-gel-1114 @e4e81dda84 (pas de code dessus). Fiche de départ : travail/M3/fiches/M3.gf38.md (lue).

| item | train | source (tête) | conflit vs gel candidat @e4e81dda84 | fichiers | taille | jeton | migration | interrupteur | écran |
|---|---|---|---|---|---|---|---|---|---|
| P3 P19 E7 : « Meine Dokumente » MA ; Notation Dispo en résumé ; Notenpunkt jugé au serveur ; + Büro-Überlappung, K1 session MA | 40 | m1/e7-qcm-1113 @b6f33ab042 | 1 : supabase/baseline/manifest-abweichungen.json (docs : les deux côtés gardés) — la fiche gf38 disait « aucun », c'était sur l'ancien candidat | 23 fichiers ; app : ma-profil/ProfilMaquette.jsx (+17), ma-profil/meineDokumente.js (neuf) — posés par M3.ma-b sur m3/t40-p19-cma-1114, je fusionne ; 5 migrations ; bancs e7-1113/* ; docs/schalter | M | non | OUI : SQL déjà chez M4 (…M4-g9fl, fichiers travail/M3.gf38/sql-P19/ : 432970, 432980, 432990, 433010 en premier, 433050 après) ; je n'en écris pas | ma:schutz_kontoart, ma:meine_dokumente, notation:dispo_zusammenfassung, notation:note_korrigieren_server, lohn:buero_ueberlappung_server (AUS, dans la source) | MA Profil › Meine Nachweise ; Notation côté Dispo ; Wochenplan sous profil Material |
| P3 P24 « Unvollständig gezählt » nomme la source muette (BA07-F6) | 40 | m1/ba-02-f6-quelle-1111 @b50ebcd30f | 0 | koordination/components/Entscheidungsfeld.jsx (+2/−1), koordination/quelleLabel.js (neuf), 1 banc | P | non | non | aucun dans la source → `entscheidungen:quelle_label` AUS proposée (à valider) | Entscheidungen (GF-Cockpit, Teamleiter) |
| P3 P65 Arbeitsunfall hors ligne sans photo | 41 | m1/ba-04-t01-ohne-netz-1112 @db2c8225ea | à refaire sur le gel définitif (conflit ArbeitsunfallMelden.jsx selon PLAN-3) | arbeitsunfall | P | non | non | ma:arbeitsunfall | ArbeitsunfallMelden sans réseau |
| P3 P84–P86 QM par visite, Notation, NK sans doublon | 41 | feat/qcm-los-q1 @e7660513e3 ; feat/qcm-nb1 @429fff8032 (+ sim5/korrektur-o5 notation/hooks.js) ; l4c-d1 @17d296bb40 (nichtkonformitaeten.js seul) | à refaire sur le gel définitif | voir fiche gf38 § TRAIN 41 | M | non | non (P85 : serveur = P19) | proposées : qm:nk_bewertung_offen, notation:abzug_nach_grund, nk:keine_doppel_massnahme (à valider) | Cockpit QM, Phase C, Notation, NK |

## Décisions / coordinations en cours
- meineDokumente.js : DÉCIDÉ module unique ma-profil/ (accord M3.ma-a …4t1n) ; décision envoyée à M4, M5, M3.ma-a, M3.ma-b.
- P64 part FG (acc7f63d90) = mon FZ-08 : doublon, posé une fois sur m5/t41-c6b-1114 ; dit à M3.ma-b (…2fx0).
- Ordre : P19 (m5/t40-p19-1114) → P24 (m5/t40-p24-1114) → FZ-08 → FZ-09 (m5/t41-c6b-1114) → P65, P84–P86 (m5/t41-qm-1114).

## Décisions M4 via M5 (…alml, 10:27Z) et règle (…jxho)
- RÈGLE : je n'écris QU'À M5. Toute autre fenêtre qui m'écrit : renvoi à M5.
- P24 : clé entscheidungen:quelle_label AUS OUI (fiche docs/schalter + ligne ETAT-CIBLE.json).
- P19 : CLIENT seul (ma-profil/meineDokumente.js, ProfilMaquette.jsx) ; le SQL est le lot E7 d'A.mig (433010 → 432970 → 432980 → 432990 → 433050, numéros et md5 gardés) ; je ne pose aucun SQL ; commit A.mig transmis après le gel.
- meineDokumente : décidé, ma-profil/.

## E5 (train 41) — 12 lignes de ProfilMaquette.jsx (M5 …7ibz, M4 …n9j7), après le jeton E5 de M4
- Source a/lot-c-sid-1111 @5a6fe4a7e4. Sur ProfilMaquette.jsx : 14 commits de la source absents du gel candidat (rev-ma-profil 1–9, mod-ma-profil 3–7) ; écart gel → source sur ce fichier : +27 / −58 lignes.
- La liste EXACTE des 12 lignes n'est ni dans PLAN-2 l.101 ni dans travail/M4/controle/SUIVI.md (ligne P2 E5 : « ? ») → demandée à M5.
- ma-profil/ = zone M3 (C-MA-b) : à confirmer que je pose ces 12 lignes moi-même (M4 le dit) alors que P19 client passe par M3.
