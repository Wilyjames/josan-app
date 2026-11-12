# VT10F sur 14 jours : la correspondance avec les 21 jours

Rédigé le 10.09.2026 au soir, sur l'ordre de le propriétaire, mot pour mot : « le test sur 21 jours, transforme-le pour un test à 14 jours sans rien perdre en information ; le test doit être un test d'entreprise ; garde la même vision du test de 21 jours ; c'est à faire sur le staging à la fin de ce test qui tourne, ensuite on va le déployer sur le staging ».

Ce document dit ce qui ne change pas, pourquoi la fenêtre est celle du 24.09 au 07.10, où chaque fait des 21 jours est allé, comment l'argent a été refermé, et ce qu'il reste à faire pour jouer ce monde sur le staging.

## 1. Ce qui ne change pas

1. La vision V10 : aucun module n'est testé isolément ; chaque fait doit produire une conséquence dans d'autres profils ou modules ; un événement est vert seulement si l'aval réagit visiblement (règle T5).
2. Le monde : six Mitarbeiter T01 à T06 en six langues, quatre Baustellen B01 à B04, trois Fahrzeuge, deux Unterkünfte, deux articles de Material, les quinze profils, les treize codes de fonction tous réellement travaillés.
3. Les 28 modules du contrat, les six chaînes C1 à C6, les règles du §5 (droits vivants, CAS, Offline, Monatsabschluss, droits négatifs).
4. Les cibles d'argent du contrat, au centime : Lohn 8 000 / 7 000 / 5 000 / 4 000 = 24 000 ; Kosten 36 000 par sept sources ; Erlös 52 000 ; résultat +10 000 / +5 000 / −1 000 / +2 000 = +16 000, marge 30,77 % ; Nachweis ↔ Lohn delta 0,00 sur douze documents ; B03 déficitaire ; B04 d'abord unvollständig puis complète.
5. Les 48 bancs G1 à G8 et leurs cas, les neuf sondes d'écran VT10F, le pipeline « monde à blanc → photographie → semis staging → sondes ».
6. Les quatre faits datés qui portent les majorations : dimanche 27.09, nuit du 01.10, Feiertag du 03.10, dimanche 04.10. Ils gardent leurs dates.
7. La phase P3 entière (30.09 au 03.10) avec ses cascades : expiration du document de T06 le 30.09, Panne 01.10, Wartung 02.10, nuit 01.10, UP et Krank de T06 les 01 et 02.10, Feiertag 03.10, changement de mois.

## 2. La fenêtre : jeudi 24.09 au mercredi 07.10.2026

| | 21 jours | 14 jours |
|---|---|---|
| Fenêtre | lundi 21.09 au dimanche 11.10 | jeudi 24.09 au mercredi 07.10 |
| Jours ouvrés | 15 (8 en septembre, 7 en octobre) | 10 (5 en septembre, 5 en octobre) |
| Samedis | 26.09, 03.10 (férié), 10.10 | 26.09, 03.10 (férié) |
| Dimanches | 27.09, 04.10, 11.10 | 27.09, 04.10 |
| Feiertag | 03.10 | 03.10 |
| Changement de mois | 30.09 / 01.10 | 30.09 / 01.10, au milieu de la fenêtre |
| Semaines de plan | KW 39, 40, 41 complètes | KW 39 (jeudi à dimanche), KW 40 complète, KW 41 (lundi à mercredi) |

Pourquoi cette fenêtre et pas deux semaines pleines du 21.09 au 04.10 : deux semaines pleines n'auraient laissé à octobre que deux jours ouvrés. Le Lohn d'octobre, le Nachweis d'octobre, l'AZK, le Vorschuss retenu en octobre et le Monatsabschluss auraient perdu leur substance. Avec cinq jours ouvrés par mois, les deux mois pèsent le même poids, et P3 reste exactement aux dates du contrat.

## 3. Les cinq phases

| Phase | 21 jours | 14 jours | Contenu sur 14 jours |
|---|---|---|---|
| P1 SETUP | 21 au 24.09 | 24 au 25.09 | plan, premières Bestätigungen, Rechnungen B01 à B03, Ausgaben de Material a1 et a2, Vorschuss demandé, Anfrage et Freigabe du Tankbeleg, Büro de T03 |
| P2 MITARBEITER | 25 au 29.09 | 26 au 29.09 | samedi 26.09, dimanche 27.09 (SZ), Urlaub de T06, UP de T04, Beleg, Prüfung et Lohnabzug du Fahrer, Ausgaben a3 et a4, Kraftstoff-Anfragen, journée de 9 h de T01 |
| P3 CASCADES | 30.09 au 03.10 | 30.09 au 03.10 | inchangée : Dokumentablauf, PSA-Kosten, Panne, nuit (NZ), UP et Krank de T06, Wartung, demi-journée d'après-nuit, Feiertag (FZ), Sept-Lohn et Nachweis |
| P4 WIRTSCHAFT | 04 au 08.10 | 04 au 06.10 | dimanche 04.10 (SZ), TÜV, Fremdleistungen, Krank de T01, journée de 7,5 h, Rückgabe intacte, premiers Ausgleich |
| P5 FINAL | 09 au 11.10 | 07.10 | Vorschuss retenu, Rückgabe cassée, derniers Ausgleich, Rechnung de B04, Büro de T03, Okt-Lohn et Nachweis, Monatsabschluss et réouverture, Diagnose |

## 4. Fait par fait

Chaque ligne est un fait nommé du sol des 21 jours. « Inchangé » veut dire même date, même homme, même chantier.

| Fait | 21 jours | 14 jours |
|---|---|---|
| Leistungszeitraum des quatre Rechnungen | 21.09 au 11.10 | 24.09 au 07.10 |
| Rechnung de B04 posée (phase P5) | 09.10 | 07.10 |
| Vorschuss de T01 demandé, puis retenu sur la paie d'octobre (n°115) | 22.09, 09.10 | 24.09, 07.10 |
| Chaîne du Tankbeleg de T02 : Anfrage, Freigabe, Beleg, Prüfung, Lohnabzug | 22, 23, 24, 25, 27.09 (codés dans kalender.js) | 24, 25, 26, 28, 29.09 (dans le sol, `kraftstoffAbzugKette.tage`) |
| Ausgaben de Material a1 à a4 (B01 à B04) | 22, 23, 24, 25.09 | 24, 25, 28, 29.09 |
| Rückgabe intacte, Rückgabe cassée | 06.10, 07.10 | inchangé |
| Kraftstoff-Anfragen des quatre chantiers | 28 et 29.09 | inchangé |
| PSA-Kosten de la Verwaltung | 30.09 | inchangé |
| Fremdleistungen du Statistiker | 05.10 | inchangé |
| Panne, Wartung, TÜV | 01.10, 02.10, 05.10 | inchangé |
| Premier Pflichtdokument de T06 expire | 30.09 | inchangé |
| Bürotage de T03 | 21.09, 25.09, 09.10 | 24.09, 30.09, 07.10 |
| UP de T04 | 25.09 | 29.09 |
| Urlaub de T06 | 28 et 29.09 | inchangé |
| UP de T06, Krank de T06 | 01.10, 02.10 | inchangé |
| Krank de T01 | 05 et 06.10 | inchangé |
| Dimanche de T01 (150 SA) et de T04 (350 HBÜP), SZ | 27.09 | inchangé |
| Samedi sans SZ : T01, T02, T03, T04, T05 | 26.09 | inchangé |
| Nuit de T02 (250 BE, 22:00 à 06:00), NZ | 01.10 | inchangé |
| Demi-journée d'après-nuit de T02 (5,5 h) | 02.10 | inchangé |
| Dimanche de T02 (275 MO LF), SZ | 04.10 | inchangé |
| Feiertag de T05 (375 HIB), FZ | 03.10 | inchangé |
| Journée de 9 h de T01 (Reise/VMA) | 28.09 | inchangé |
| Journée de 7,5 h de T05 | 06.10, 400 ATWS B sur B04 | 05.10, 375 HIB sur B03 |
| Les cinq codes de T01 : 150, 175, 200, 225 | 22, 23, 24, 25.09 | 24, 25, 29, 30.09 |
| Double domaine de T03 sur B01 (325 BÜP) | 05 et 06.10 | 01 et 02.10 |
| T03 en 300 SAS sur B02 | 22, 23, 24, 30.09, 01, 02.10 | 25, 28, 29.09 |
| T04 sur B02 | 01, 02, 05, 06, 08, 09.10 | 01, 02, 05, 06.10 |
| T05 en 400 ATWS B sur B04 | 24, 25, 26, 30.09, 01, 02, 05.10 | 24, 25, 26, 30.09, 01, 02.10 |
| T06 en 100 SI sur B01 | 05, 06, 09, 10.10 | 05, 06.10 |
| T02 en 275 MO LF sur B02 | 24, 25, 26, 28, 29, 30.09, 04, 05, 06.10 | 24, 25, 26, 29.09, 04, 05, 06.10 (le 28 et le 30.09 passent en série 250 BE sur B01) |
| Ausgleich de T01 (100 SI, B01) | 07.10, 210 min | 07.10, 395 min |
| Ausgleich de T02 (250 BE, B01) | 08.10, 412 min | 07.10, 405 min |
| Ausgleich de T03 (300 SAS puis 325 BÜP, B02) | 07.10, 140 min ; 08.10, 350 min | 05.10, 443 min ; 06.10, 454 min |
| Ausgleich de T04 (350 HBÜP, B03) | 07.10, 470 min | 07.10, 252 min |
| Ausgleich de T05 (400 ATWS B, B04 puis B03) | 07.10, 120 min ; 08.10, 300 min | 06.10, 360 min ; 07.10, 226 min |
| Ausgleich de T06 (425 WS HFE, B04) | 07.10, 170 min | 07.10, 380 min |

Ce qui a disparu avec la fenêtre, et pourquoi ce n'est pas une information perdue : les journées de simple série du 21 au 23.09 et du 08 au 09.10, et le samedi 10.10 de T01, T02 et T06. Elles ne portaient aucun cas nommé : ni majoration, ni absence, ni changement de chantier, ni coût, ni geste de module. Le cas « samedi travaillé sans Samstagszuschlag » reste porté par le 26.09, pour cinq hommes.

## 5. L'argent

Dix jours ouvrés doivent rendre les mêmes 24 000 € que quinze. Les Grundlöhne ont donc monté ; les Zusätze par code, les règles de majoration, les prix du Material, les coûts saisis et les quatre Rechnungen sont inchangés.

| Mitarbeiter | Grundlohn 21 jours | Grundlohn 14 jours | Taux effectifs 14 jours |
|---|---|---|---|
| T01 | 25,20 | 44,40 | 100 SI 44,40 ; 150 SA et 175 SA W 45,60 ; 200 ARB 44,40 ; 225 ARB W 45,20 |
| T02 | 22,80 | 34,80 | 250 BE 36,00 (la nuit, multiple de 0,80) ; 275 MO LF 37,20 |
| T03 | 24,00 | 36,00 | 300 SAS 38,40 ; 325 BÜP 37,20 |
| T04 | 21,60 | 36,00 | 350 HBÜP 38,40 |
| T05 | 22,80 | 34,80 | 375 HIB 36,00 ; 400 ATWS B 37,20 |
| T06 | 21,60 | 32,40 | 425 WS HFE 33,60 ; 100 SI 32,40 |

T01 monte plus que les autres parce qu'il est le seul homme entièrement sur B01, le chantier qui doit rendre 8 000 € de Lohn ; sans cela, deux Ausgleich de onze heures n'auraient pas suffi à refermer B01. Tous les Grundlöhne restent des multiples de 1,20 €, tous les taux des multiples de 0,40 €, et la nuit se joue à un multiple de 0,80 € : l'oracle se ferme au centime.

Ce que l'oracle dit maintenant, dérivé par les moteurs (`src/__tests__/vt10f/welt/orakel.json`) :

| Grandeur | 21 jours | 14 jours |
|---|---|---|
| Lohn par Baustelle | 8 000 / 7 000 / 5 000 / 4 000 | identique |
| Kosten par source | 24 000 / 2 000 / 2 000 / 2 400 / 1 600 / 2 000 / 2 000 | identique |
| Erlös, résultat, marge | 52 000, +16 000, 30,77 % | identique |
| Zuschläge (SZ, NZ, FZ) | 790,80 | 1 229,10 |
| Absences payées | 1 267,20 | 2 035,20 |
| Brutto cumulé des six | 25 267,20 | 26 035,20 |
| Schichten | 92 | 59 |
| Nachweis ↔ Lohn | delta 0,00 sur 12 documents | identique |
| B04 au 03.10 | Lohn 3 168, Kosten 4 868, erloesFehlt | Lohn 3 564, Kosten 5 264, erloesFehlt |

## 6. Comment l'oracle a été re-dérivé

1. `src/__tests__/vt10f/welt/messung.js` : les lecteurs du monde (mondeJusqua, lohnMonat, basis, zeile) sont sortis du banc maître dans un module partagé. La dérivation et le banc lisent les moteurs par le même code.
2. `src/__tests__/vt10f/welt/_orakel-ableiten.test.js`, mode `ausgleich` : joue le monde avec les Ausgleich à zéro minute, mesure le Lohn fixe de chaque Baustelle par `baustellenBasis`, calcule l'écart aux cibles et résout les minutes (deux inconnues par chantier, centimes entiers par minute, durées entre 30 et 660 minutes, les plus équilibrées possible). Le rapport est écrit dans `docs/AUTOPILOT/VT10F/AUSGLEICH-ABLEITUNG.json` ; les minutes se recopient à la main dans le sol.
3. Même outil, mode `orakel` : rejoue le monde complet, relit chaque section de l'oracle dans les moteurs, vérifie les cibles du contrat, et n'écrit `orakel.json` que si tout ferme.
4. Les sondes d'écran et le banc maître lisent l'oracle et le sol ; aucune valeur n'est recopiée dans une sonde.

## 7. Bancs et sondes

Fichiers du monde touchés : `datensatz.json` (le sol), `kalender.js` (en-tête et dates de la chaîne carburant lues dans le sol), `orakel.json` (re-dérivé), `messung.js` et `_orakel-ableiten.test.js` (nouveaux), `_semis-export.test.js` (fin de fenêtre lue dans le sol), `vt10f-welt.test.js` (branché sur messung.js).

Bancs G1 à G8 : la fin de fenêtre codée « 2026-10-11 » est remplacée par `DATENSATZ.periode.bis` dans onze bancs, « 2026-10-03 » par `phaseBis("P3")` dans le banc Rentabilität ; trois dates de scénario hors des 14 jours (09.10, 08.10, 10.10) ont été ramenées dans la fenêtre. Aucun cas n'a été retiré. Rejeu du 10.09.2026 au soir sur le monde des 14 jours : 44 fichiers de banc, 369 cas verts, 0 rouge, 2 cas volontairement sautés (les deux modes de l'outil de dérivation, qui ne tournent que sur demande), 33 secondes. Le registre de preuve est `docs/AUTOPILOT/VT10F/BEWEIS-14-TAGE.json` (sortie JSON de vitest, un enregistrement par cas, chemins relatifs au dépôt).

Sondes d'écran : `vt10f-*.schirm.mjs` lisent `orakel.json` et `datensatz.json` ; seuls deux en-têtes ont été mis à jour (rechnungen, vier-schirme). La première semaine de plan reste celle du 21.09 : la sonde des quatre écrans y trouve toujours les quatre Baustellen.

## 8. Ce qu'il reste à faire pour jouer ce monde sur le staging

Ordre de le propriétaire : après la fin du test qui tourne, puis déployer sur le staging. Le code de l'application n'a pas changé, seuls le monde et ses bancs ont changé ; le build du staging reste donc valable, il n'y a que le monde à reverser.

1. Fondre la branche `vt10f-14-tage` dans `v2-socle` quand la session qui rejoue les sondes sur le staging a rendu son bilan.
2. `npx vitest run src/__tests__/vt10f/welt/_semis-export.test.js` : photographie le monde des 14 jours dans `docs/AUTOPILOT/VT10F/WELT-DUMP.json`.
3. `node scripts/v10/balayage/semis-staging.mjs` : verse le monde dans le staging (jamais la production).
4. Rejouer les neuf sondes VT10F : `node scripts/v10/schirm/schirm.mjs --url https://josan-app-staging.josan-cockpit.workers.dev --profil C:\Users\wilfr\JosanV10\profil-staging --filtre vt10f`.
5. Lire le rapport et trier ce qui serait rouge.
