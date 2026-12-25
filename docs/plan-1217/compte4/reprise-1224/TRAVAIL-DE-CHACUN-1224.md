# Qui fait quoi — 24.12.2026, 19:45 (COORD). Base commune : c4/zug32-stand-1915

**Ordre du Chef (19:40 à 19:55, par MAQUETTE) : la maquette Wily/Smart est validée, elle se construit DIRECTEMENT dans l'app, avec les vraies données ; côté Mitarbeiter, Wily est dans Team > Chats.** Toute fenêtre garde stables les pièces que MAQUETTE branche.

| Fenêtre | Travail maintenant |
|---|---|
| MAQUETTE | l'écran Wily/Smart dans l'app : 1 Start au bureau, 2 fil Wily dans Team, 3 Smart, 4 Aufträge |
| S5 | AssistentFrage prête pour cet écran ; un seul nombre (37/38) |
| S1 | 8 phrases lentes, réponses mises aux droits neufs |
| S2 | gestes manquants, ordres restants, porte pour « Aufträge » |
| A5 | réunir sa tête, Arbeitszeitkonto dans Wily |
| Z4 | Lohn au changement d'année, joué de bout en bout |
| Z0 | droits 6 et 7, puis « Was ist am Freitag? » |
| MA-1 | espace Mitarbeiter à 360/390, 17 phrases |
| MA-3 | annonce « nicht erhalten » reprise (010200), « Ja » sans réseau |
| MA-TELEFON | juge du téléphone, écran neuf d'abord |
| CSS-BUERO | juge du bureau, écran neuf d'abord ; cartes et notes grises |
| SMART-1 | même ligne que la carte ; « Mach das » jusqu'au Ja |
| SMART-2 | bandeau « Wirkung », personne retirée, jour copié |
| SMART-3 | lot 6 (oui), nuit sur le serveur, gestes du plan |
| SMART-4 | Ja à quatre pas, images « Gelernt », ville |
| JUMEAU-1 | « Gelernt » dans la ville, bandeau sans nom, sombre |
| JUMEAU-2 | Lage hors direction, Bedarfsdeckung, Rückgängig plan + komm |
| JUMEAU-3 | trois rouges du 32, quatre moteurs, corbeille |
| LOTS-VILLE | page suivante (SMART-1, Kosten, Fuhrpark) |
| LOTS-RESTES | 53 essais d'écran du 32, puis ses 186 écrans |
| FONCTIONS-1 | réunir la Statistik avec Z2, un clic vers le champ qui manque |
| FONCTIONS-2 | 31 essais serveur du 32, puis son Worker |
| Z1 | ouverture sous 300 ms |
| Z2 | pousser la Statistik, règles |
| Z3 | saisie QM (preuve, résultat), 18 textes |
| A1 | cycles, Rückgängig verw + ln, Lektion de l'Einsatzleitung |
| A4 | Material retenu sur le Lohn (proposer, confirmer) |
| A6 | congés pris en trop : le dire, geste par personne |
| K7 | listes en retard (k436, c15, smart-ki, abläufe) |

## 25.12., 00:15 — état et base (COORD)
- **Production : train 40** (23:58). **Train 41** (`zug41-1224`, 090c58e5476) : construction en cours, puis production ; dedans : noms + couleurs des bâtiments, contrat « lösen » de bout en bout, l'IA d'abord.
- **Base neuve : `c4/zug42-stand-0010`** (= 41 + CSS-BUERO, SMART-1, K7, Z1). Ce que le 42 attend en premier : LOTS-VILLE, la page avec les boutons de JUMEAU-1 (52654c472af).
- **Numéros de questions** : wi-f18 n'existe plus ; Kosten/Umsatz/Gewinn = wi-f34, « Woraus besteht die Zahl? » = wi-f21. Avant de donner un sha : `fragen/__tests__/alle.test.js` voit les doubles.
- **Migrations posées test + production** : 015400, 015600, 015800, 016000, 016100. **Prochain libre : 20261224016300** (016200 = SMART-3).
- `ja`/`antwort` : Tankanfragen (`anfrage:…`) = A4 ; Vorschläge de Fahrgemeinschaft (`vorschlag:…`) = A5.

## 23:55 — état et base (COORD)
- **Production : train 39** (« Start », Kraftstoff, Pfändung/VMA, Vertretung Büro). **Train 40** : construction en cours (`zug40b-1224`) ; la première a échoué, un Worker en appelait un autre en cercle (corrigé, essai de garde `arbeiter-ohne-datenbank-1224`).
- **Train 41 : base `c4/zug41b-stand-2345`** (remplace `zug41-stand-2326`). Contient le contrat « lösen » (1fef253245f), Z1 rappels, FONCTIONS-1 geld, S2, A1 plan, S5 « l'IA d'abord », SMART-1/2/3, JUMEAU-1/2/3, Z2, Z3, Z4, A4, FONCTIONS-2, Z0.
- Il attend : LOTS-VILLE (noms + couleurs, puis boutons) et JUMEAU-1 (canal, `beleg`, `ln`). Rien d'autre ne le retient.
- **Migrations posées test + production** : 015400, 015600, 016000, 016100. Nuit de SMART-3 = 015900 (TEST seulement). **Prochain libre : 20261224016200.**
- Synchronisation : à chaque sha et à chaque train posé, plus de rythme fixe (mot du Chef).
- Pas de Lookbehind dans le code de l'app (un trouvé dans rsKraftExtra.js, corrigé).

## Numéros de migration, une seule vérité
010000 Z1 posée · 010100 Z1 (oeffnung_teil) · 010200 MA-3 · 010400, 010500 Z0 (droits 6, 7) · 010600 Z0 posée · 010700 A4 posée · 010800, 010900 Z1 · 011000 A1 · 011100 SMART-3 · 011200 Z1 · 011300 A4 · 011400 MA-3 (réserve) · 011500 JUMEAU-2 (messung_leer, PAS 010700) · 011600 Z3. **Prochain libre : 20261224011700.**

## État des trains (COORD, 19:56)
- Train 31 : en production, avec le correctif de la Tagesübersicht (zug31d, 19:54, STARTET SAUBER, 0 erreur). Neuf clés allumées en production à 19:54.
- Train 32 : tête 4d0c1e368fd (c4/zug32-stand-1915), migrations 009400, 009600, 009700 posées test et production ; en route vers le test puis la production depuis 19:55.
- Train 33 : c4/zug33-stand-1950 @ f5be323d906. Dedans : 708af430855, 9e6135515037, d683d258215, b9584893ae0, cfb31282786, 0ce7ef8a715, b5c0bb2f440, 3694021a392, bfdf7b4de9c, 4354c6fbc7f, df04992dab1, 7fc4163f524, 7e17228612e, d7bb1d1d2c1, f9b1fca45af, 0e2795239f9, f54daa022a9. Attendus : SMART-3 (008800), A5, S1, LOTS-VILLE, K7 (011700), MAQUETTE « Start ». Essais en cours.
- Numéro de migration suivant : 20261224011800.

## 20:30 — état des trains (COORD)

- **Train 32 : en production** depuis 20:14 (e8c8bf4bade), 6 clés allumées en production.
- **Train 33 : FIGÉ** à la tête de `c4/zug33-stand-1950`. Il contient en plus : JUMEAU-3 d9278081ecf, MA-TELEFON ee7addf63e2, S1 d279cf0b4bf, Z1 8feb57a0bbc (010900, posée sur le test), SMART-2 28c7c38bd19, K7 3d66e08e461. Plus rien n'y entre, il part dès que ses essais sont verts.
- **Train 34 : ouvert.** Dedans, dans cet ordre : MA-1 6d75e8cfc7c · S2 e9135009964 · Z0 a8af331602f · FONCTIONS-1 bbf6ce9f715 · A4 a3a8ab88426 (011300) · CSS-BUERO dde2bdac094 · MA-TELEFON d07e34bfc02 · JUMEAU-3 81055a5ffb9 (012900) · A6 daf6bb49017 · Z2 règles · LOTS-RESTES « App.jsx en morceaux » · MAQUETTE « Start ». Base des lots neufs : `c4/zug33-stand-1950`.
- Le Chef change lui-même le modèle des fenêtres. COORD n'ouvre et n'archive aucune fenêtre (corrige UEBERNAHME-OPUS-1224.md).
- **Réponses.** Z0 : « Mach die letzte Stufe vom Zwilling rückgängig » : non, un niveau ne change pas par une phrase de Wily, il ouvre l'écran des niveaux ; phrases 4 et 9 : oui. JUMEAU-3 : « Ersatz über die Ersatzkette einplanen » est livré (SMART-3 43b675e3d5e, dans le 33), ne l'écris pas. SMART-2 : « An Einsatzleitung geben » (mot de MA-TELEFON). A6 : le 403 sur planspiel_qm_woche_lesen pour la Verwaltung va à LOTS-VILLE.

## 20:42 (COORD)

- **ZWILLING-SMART-3 : fenêtre neuve** session_01UVC4Ss3X5VTwsq72RHmSjx (ordre du Chef, 20:41). L'ancienne (session_01UVC4SrczwDnzaoZJRWVocw) est archivée, tout son travail est dans le train 33 (43b675e3d5e). Écrivez à la neuve.
- **Train 34** : tête sur `c4/zug34-stand-2040`. Dedans en plus de la liste de 20:30 : MA-3 bb49dae3a77 et 8fea2100d94, SMART-2 ada48346fbf, SMART-4 377f5f91d5f, FONCTIONS-1 0065147e024, A4 b3191b4addb, MA-1 d394a6db880, K7 af57be8aa53 et f0621b9dd60, JUMEAU-1 34b4e8174c0, SMART-1 e17e4b465a3, A6 b389ecf7dd7. Migrations 011300, 011400, 012900 posées sur le test à 20:39.
- La pose de ks-schaetz-waechter (passage à blanc) en production a été refusée par la garde de l'outil à 20:38 : kraftstoff:alarm_server reste éteinte.

## 21:02 (COORD) — tour complet, chaque fenêtre a reçu sa réponse et son pas

- **Train 33 : en production** depuis 20:54 (63003b0f862), 0 erreur, 4 clés allumées (kosten_fehlen, ersatz_stufe, nacht_teilen, wege_messen), lohnkosten-rechnen refaite.
- **Train 34 : fermé**, tête `c4/zug34-stand-2055` @ a90c67d6f97, en construction pour le test. En plus de 20:42 : SMART-4 4a68915aea0, FONCTIONS-1 1df499538fb, S5 728b7965d3f, JUMEAU-1 c9f910360d9, Z4 ec896fa09c8, MA-1 c1863df03c1, A4 4a45086f93c et 89bf4c216af, Z1 a649d853cf9 (011200), SMART-2 458acdcfa35, S2 c460ad02cb4, MA-3 1406bce8c57 et 111a05c8d0b, Z0 3559d00751c. **Base de tous les lots neufs.**
- **L'ancienne tête `c4/zug34-stand-2040` ne se construit pas (14 Go)** : stilleBetten.js lu en statique par nurIch1219.js, donc lohn/logic.js atteignait toute l'app. Coupé (unterkunft/stilleSicht.js), pic 5,5 Go. Ne partez plus de l'ancienne.
- Jamais de « Lookbehind » `(?<=` ou `(?<!` dans src : réparé dans uhrWorte1224.js.
- **Priorité du Chef (20:57) : Wily répond à toutes les questions et fait tous les ordres.** S1 : 507 phrases libres + 41 comparées ; S2 : ordres pas compris ; S5 : 60 phrases téléphone + bureau ; FONCTIONS-2 : 60 phrases dites ; A5 : Lohn et suite de conversation ; A6 : Verwaltung ; Z3 : QM ; MA-1, MA-3 : Mitarbeiter ; Z0 : droits, 8 profils ; SMART-1 : un bouton qui résout.
- Tranché : AZK, rien de proposé tant que le mois court (Z4) ; « bester Weg » ouvre « Übernehmen » (FONCTIONS-1).
- Train 35 ouvert : FONCTIONS-1 b05b87f09f5, page LOTS-VILLE. Prochain numéro de migration : 20261224011800.

## 21:25 (COORD)

- **Train 34 : en production** depuis 21:19 (c3726cd5022), 0 erreur, migrations 011200, 011300, 011400, 012900, lohnkosten-rechnen refaite, 4 clés allumées (material:verlust_lohnabzug, statistik:kosten_eintragen, lohn:nachtrag_vma, lohn:verlauf_nachtrag).
- Ouverture en production après 011200 : trois chemins ensemble, le plus long 294 / 186 / 238 ms (453 avant). Z1-LECTURE-17-ERGEBNIS.txt.
- **Train 35 : fermé, en route** vers le test depuis 21:21, tête `c4/zug35-stand-2120`. Migrations 013000 et 013100 posées test et production.
- **Train 36 : ouvert**, tête `c4/zug36-stand-2125` (base des lots neufs) : SMART-2 cdac3e05adf, JUMEAU-3 2d83d66a2a5 et 6a7e15a564c, SMART-1 20f405741e9. Attendus : page de la ville (JUMEAU-1 35bc466b774), MAQUETTE « Frag Wily », A1, A5, A6, Z2, Z3.
- Tranché : VMA à l'Ausfall payé seulement si la personne était sur place ; Pfändung à construire (Z4) ; Kurzarbeit / Schlechtwetter : motif d'absence seulement ; feld_merge repris (K7) ; délai d'Einspruch du remplacement raccourci selon l'heure de la Schicht (SMART-3).
- Numéros : 011800 Z1 · 011900 K7 · 012000 Z4 · 013000, 013100 JUMEAU-3 posées. **Prochain libre : 20261224013200.**

## 21:45 (COORD)

- **Train 35 : en production** depuis 21:40 (924aa5eb88e), 0 erreur, lohnkosten-rechnen refaite, 4 clés allumées : josan:stimme_zweit, statistik:lohn_auf_cent, fuhrpark:papierkorb, zwilling:buero_frage. lohn:azk_abbau_monatsende reste éteinte (mot du Chef : le Lohnmanager règle, Z4 le fait).
- **Droit neuf** (migration 011000, test et production) : schreiben.lehren_eigen pour Administrator, Geschäftsführung, Einsatzleiter ; chacun écrit seulement SES leçons. 1988 → 1991 lignes en production.
- **Train 36 : en route** (zug36b), tête 0d00e323c81. En plus de 21:25 : FONCTIONS-1 55198d5bbbe, Z1 67745d0dcd6, MA-1 b271cb16a16, MAQUETTE eb96a6ec6b9 (Frag Wily), A1 9251be781fa, S2 fe4ed7beb1c, MA-TELEFON 1b0d6870bc0, JUMEAU-2 399bc2ab1bb.
- **ORDRE DU CHEF, 21:39 et 21:41 : Wily comprend tout, répond à tout, fait tout, et il est entraîné.** Plan et parts : WILY-TRAINING-1224.md. Passe avant les autres travaux de S1, S2, S5, MA-1, A5, Z0, FONCTIONS-2, SMART-1.
- Train 37 : page de la ville (LOTS-VILLE sur JUMEAU-1 35bc466b774), JUMEAU-1 (absence lue dans les Anträge), Z4 AZK-Regler, Z0, S1, A5, A6, Z2, Z3.

## 22:05 (COORD)

- **Train 36 : sur le test, en publication pour la production** (2f9d93cda05). Clés déjà allumées sur le test : erfahrung:lehren_eigene, fahrgemeinschaft:vorschlag_korb, team:wily_faden (production dès le OUI de MA-TELEFON).
- **Train 37 : `c4/zug37-stand-2145`, base des lots neufs**. Dedans : Z3 d5683fd391b, MA-3 b49e7ed3d0e, d6aa150d50b et ee01fc9d867, SMART-2 17dd7adee9e, JUMEAU-2 4213fc225d5, A4 5abc9276a4e, JUMEAU-3 01cfdea65bd et 25e18ac8b96, SMART-4 074a02efd41, LOTS-RESTES 5ca507283e4 (App.jsx découpé : 23,7 → 18,7 s à la première ouverture en 4G lente), Z4 ab4cb2f56ec (AZK-Einstellungen), A6 2dc26d91df3. Migration 013200 posée test et production.
- Essais accordés par COORD, à ne pas refaire : t36/e2-stammdaten, p083-w2-ma-tuer, s6-kette-erfahrung.
- **SMART-3 : 3c4fb23a9 reste dehors** (l'app montée s'arrête), sha corrigé attendu.
- Numéros : 011900 Z1 · 012000 Z4 · 013200 JUMEAU-3 (posée) · 013300 A5 · 013400 Z1 · 013500 SMART-3 (délais chaque minute) · 013600 A4 (ligne Lexoffice à libérer). **Prochain libre : 20261224013700.**
- Tranché : « Start » garde sa police (le Chef : ne rien y changer) ; motif facultatif à la fermeture d'une Entscheidung (A6 aligne gate-sweep).

**Le contrôle de COORD2 en production (SYNCHRO-COORD2.md, 21:52), réparti :**
| Point | Fenêtre |
|---|---|
| 4 réponses fausses (Absage, Anträge, 17 / 16 Personen, 1.068,6 / 977:30 Std.), les réponses à côté de la question, les 7 incomplètes, « morgn » | S1 |
| « Was hat der Zwilling heute allein gemacht? » et « … heute Nacht? » ; « Heute passiert (30) » contre 39 ; « Die Gesamtschleife ist noch nicht gelesen. » | JUMEAU-2 |
| 68 Prüfungsscheine de 46 personnes finissent le 31.12. et aucun écran ne le dit : une ligne en tête, Verwaltung et Einsatzleitung, Lage, Tagesübersicht, Wily | Z3 |
| Une personne inscrite à la même heure sur deux Baustellen : « Konflikte 0 » est faux ; le dire au Wochenplan, à la Lage, à Wily ; ne pas proposer de confirmer les deux | SMART-2 |
| Un véhicule sans TÜV-Datum proposé cinq fois alors qu'il ne doit pas rouler | SMART-3 |
| 941 cloches « Dokument läuft ab » à minuit : une seule cloche avec la liste | Z1 |
| Absagen de novembre encore en tête du Cockpit et des Warnungen ; « Baustellen heute 14 » (5 en vrai) | Z2 |

## 22:10 (COORD)

- **Train 36 : en production** depuis 22:01 (2f9d93cda05, index-DCXBT2Oi.js), 0 erreur à 360 et 1440, lohnkosten-rechnen refaite test et production. Allumées en production : erfahrung:lehren_eigene_1224, fahrgemeinschaft:vorschlag_korb_1224, team:wily_faden_1224 (« Frag Wily », OUI de CSS-BUERO et MA-TELEFON).
- **Train 37 : fermé, en route** depuis 22:05, tête f7883e1cd22. En plus de 22:05 : Z0 d7ae01f96b4, MA-TELEFON 2c1f8c97e03, SMART-2 e3e2477834c, K7 2d7bb067266, Z3 e57cacf5aac. Migrations 013200 et 014700 posées test et production.
- **Train 38 : ouvert, base des lots neufs : `c4/zug38-stand-2215`**. Dedans : SMART-1 53a4be10b82 (josan:loesung_knopf_1224). Attendus : page de la ville (LOTS-VILLE), S1, S5, FONCTIONS-2, MAQUETTE « Start », A5, SMART-3, Z4 (Pfändung), Z1 011900, K7 Wochenplan à deux, JUMEAU-1.
- Numéros : 013700 Z1 (une cloche par personne) · 014700 Z0. **Prochain libre : 20261224014800.**

## 22:35 (COORD)

- **Train 37 : en production** depuis 22:25 (e57f5e74290), 0 erreur à 360 et 1440, lohnkosten-rechnen refaite test et production. Allumées : material:papierkorb_1224, lohn:azk_abbau_monatsende_1224 (réglage par le Lohnmanager).
- **Une seule cloche pour les papiers qui finissent** : migration 013700 (Z1) posée test et production à 22:26, avant minuit ; contrôle bon.
- **Train 38 : en route** (zug38b, 6d085f883d3). Dedans : SMART-1 53a4be10b82, A4 b453b2b30af, JUMEAU-1 8a9b71fa904, Z2 4d1e435aa9f et 403ae774c27, MA-TELEFON 236dc4d49ac, JUMEAU-2 747506485f4, MA-3 b02a807eb03, SMART-3 65a53997024, JUMEAU-3 6e28de3f7a2 et 154f99a8d1a, S1 bb80d4f3c28, FONCTIONS-1 c36bac4cb98, FONCTIONS-2 ac112353d8f, A6 d7ff48a7f68 et 49adc596cb7, K7 bb951f9075d, Z1 9be7d89c5ac, Z0 67134728861. Migrations 013250, 013700, 014800 posées test et production.
- josan:stimme_haus_1224 reste éteinte (FONCTIONS-2 la corrige pour le Mitarbeiter).
- **Jamais de Lookbehind dans src** : 403ae774c27 en portait un, le train l'a arrêté, réécrit. Jouez `hf-ios/garde-statique` avant chaque sha.
- **Tableaux larges au téléphone** : ils restent des tableaux qui glissent dans leur boîte (22.12. et 24.12. au matin), pas de cartes.
- **Wily, examen de Z0** : 960 phrases neuves, 20 % justes, 45 % fausses, IA éteinte. Tranché : l'IA comprend d'abord (S5), les règles vérifient ; les cartes dangereuses d'abord (S2) ; catalogue en un fichier (S1).
- **Base des lots neufs : `c4/zug38-stand-2215`.** Numéros : 014900 SMART-3 · 015000, 015100 Z1. **Prochain libre : 20261224015200.**

## COORD, 24.12. 23:05
- EN PRODUKTION : Zug 38 (22:51, 460c877caa3), Schalter an : loesung_knopf, unterkunft:papierkorb, ma:plan_geoeffnet, glocke_eigene_kopie, kopien_zusammen, zahl_oeffnet ; lohnkosten-rechnen neu.
- IN ARBEIT : Hotfix Seitenleiste (Bild des Chefs, genau dieser Verlauf), danach Zug 39 = c4/zug39-stand-2258 @ 3f05b9a66ff (« Start », Kraftstoff-Entscheidungen, Sicherheit Z0, Pfändung, Vertretung im Büro, Wochenplan zu zweit, SMART-2 Los 20, SMART-3 6d, Stimme, MA-1).
- NEUE BASIS für alle : c4/zug39-stand-2258.
- Migrationen gestellt (Test + Produktion) : 012000, 013400, 013500, 015200, 015300. Vergeben : 015400 Z4, 015500 Z1, 015600 Z4. Nächste freie : 20261224015700.
- Zug 40 wartet auf : A5, LOTS-VILLE (c72d1308e66 + 374dc65e7fc + Simulation), MA-TELEFON, S5 (KI), MAQUETTE Los 5, Z4 krank_sofort, A1/A4 zwei Garden.

## État 00:45 (25.12., COORD)
- **En production** : 41 (00:30). **42 en route** (test puis production, tête 2e2edff47ee). **Base de tous les lots suivants : `c4/zug43-stand-0045` @ b8b57c800be** (42 + MAQUETTE 50ccb0da06e, SMART-2 50358c38559, CSS-BUERO 57b2635921a, JUMEAU-3 e92368f23fa, FONCTIONS-2 8650d0307b9, A4 e24b60ef70e, Z1 5ad65ed47c3, S1 66fbc8e4954, S2 74fb0b3fcdc).
- **Migration 20261224016400** posée test + production. Numéros libres : 016300, 016500.
- **Attendus pour le 43** : page de la ville avec boutons (LOTS-VILLE), noms neufs des neuf moteurs (JUMEAU-1), start-kern (LOTS-RESTES), localStorage plein (K7).
- **Ordre du Chef 00:34, les mots** : vocabulaire professionnel ET explicatif partout. Moteurs : Wochenziel, Machbarkeit, Auswirkungen, Planempfehlung, Ausfallsicherheit, Fristenvorschau, Mehrkosten, Erfahrungswerte, Autopilot-Freigaben. Valable pour tout mot neuf que vous écrivez.
- Tranché : l'écoute du navigateur reste le secours des vieux téléphones ; « wie oft krank » reste limité aux profils qui ont déjà ce droit ; plan_wochen_lesen : pas de réécriture.
- zwilling-nacht mesurée au TEST : 200, 3 pannes, 156 personnes, lesen 806 ms, scheibe 150 ms.

## 25.12., 01:40 · COORD
- EN PRODUCTION : train 42d (01:19) : fichiers de l'app servis sans limite, connexion sans texte d'erreur, plus de trait gris, micro avec mémoire pleine. `assistent-ki` 2026-12-25.1 au test et en production. Migrations 016500, 016600, 016700 posées partout (01:21).
- EN ROUTE : 42e = l'effet cockpit entoure la page, même ombre à gauche et à droite (le Chef : « laisse le cockpit mais répare »). Ne touchez pas à `.app-bg::after`.
- TRAIN 43 : tête `c4/zug43-stand-0045`. Partez toujours de la tête neuve. Attendu : noms des moteurs (page), MAQUETTE (réponses de Wily), JUMEAU-1 (mots après l'appui).
- WILY SANS IA : il répond au lieu de redemander (`antwortStattFrage1225.js`), seulement si le sujet est le même, jamais pour un ordre.
- VOIX : la voix ne quitte pas l'appareil (décision 56). `josan:ohr_server_1225` reste éteinte sans le mot du Chef ; FONCTIONS-2 améliore l'écoute sur l'appareil.
- Le Chef dort et a dit : « rien ne doit rester sans travail, tu tranches ». Une question : prenez la solution utile et dites-moi votre choix.

## 25.12., 03:00 (COORD) — TRAIN 43 EN PRODUCTION
- 65e00cd6111, clés allumées test + production : josan:motor_namen_1225, zwilling:drei_plaene_stadt_1225, ma:klare_worte_1225, josan:namen_1224, josan:antwort_ruhig_1225, josan:stimme_akzent_1225. Fonctions : push-dispatch, lohnkosten-rechnen. Migration 20261224017000 posée test + production.
- **Base de travail : c4/zug44-stand-0225.** Chacun se réunit avec elle, plus avec zug43.
- **44 = le dossier SMART.** Clé zwilling:dossier_1225 allumée quand le panneau de la ville est dedans. Dehors partout : 016800, 017100 (pièces), 017200 (écriture de nuit).
- Numéros libres : 20261224017300 et après.
- Z2 : ta lecture est dans Z2-LESUNG-0301.txt.

## 25.12., 03:12 (COORD) — UNE SEULE PORTE POUR LA LANGUE DE WILY
Trop de fenêtres écrivent les mêmes fichiers (fragen/index.js, erkennen.js, gesprochen.js, planOrdres.js) : chaque réunion cogne.
- **S1 réunit** tous les lots de langue de Wily sur une branche : **c4/wily-eins-1225** (départ : c4/zug44-stand-0225). Lots en attente : MA-1 6d2b0b9ed67, Z2 d878f7a8ad4, S2 88712950b64 (ordres et 17 ordres, réuni avec 0dbef331572, 5456 verts, prêt), Z0 (cartes sûres), S5, A5, A1, MA-3.
- Chacun **part de c4/wily-eins-1225**, y réunit son lot lui-même, pousse sa branche, et écrit le sha à **S1** (pas à COORD). S1 avance la branche et l'envoie à COORD toutes les 30 à 40 minutes, essais de l'assistant verts.
- Des phrases neuves = un petit fichier neuf par domaine, branché en UNE ligne dans les fichiers communs.
- Tout le reste (ville, SMART, écrans, serveur) continue vers COORD comme avant.

## 25.12. 03:48 · Train 44 figé : 69a8ebe035f5 (c4/zug44-stand-0225), au test
- Dedans en plus de la liste de 03:20 : A5 ca3a677addc, LOTS-RESTES ed87cf034c1, A4 ad30b7d8916, S5 e4bcc30b591, MAQUETTE 22c77e38d7d, JUMEAU-3 089cf3c6be6, Z3 737e6070de9, MA-3 2ca04b35cf5, Z2 64f8642625e, LOTS-VILLE 1fb615a66fe (page avec le dossier). Clé allumée à la pose : zwilling:dossier_1225.
- Train 45 : S1 (S2 88712950b64, Z0, A1), A4 page, JUMEAU-3 page, langues et dictée (FONCTIONS-2), « Meinst du » , MA-TELEFON, Z2 autres postes. **Partir de 69a8ebe035f5.**
- Interdit partout : `(?<!` et `(?<=` (vieux iPhone, l'app ne se charge plus).
- Phrases de Wily, qui fait quel profil : A5 = Fahrgemeinschaft, Unterkunft, Verwaltung, Lohn, Geschäftsführung ; S5 = Einsatzleitung, Fuhrpark, Kraftstoff, Material ; MA-3 = Mitarbeiter, Teamleiter ; Z0 = QM, LN-Management, Projektmanagement, Statistik, Administrator ; Z3 = gestes QM. Tout passe par S1.

## 25.12. 04:50 · Train 44 EN PRODUCTION (04:40, 4c65b793a19)
- Clé zwilling:dossier_1225 allumée test + production. lohnkosten-rechnen redéployée, recalcul fait.
- Personnes sans Stundensatz (comptes seulement) : Oktober leer 5, später 1, unbekannt 2 ; November leer 5, unbekannt 1 ; Dezember leer 8, später 1 ; September 0. (Pour Z2.)
- « Allen » dit à Wily : Teamleitung = son équipe ; Einsatzleitung, Geschäftsführung, Verwaltung, Administrator = tout le monde. Tranché.
- Train 45 : tête c4/zug45-stand-0350 c29a4fe3833, série en cours. Dedans : CSS-BUERO 720ef1bc3a5, FONCTIONS-2 (langues, dictée, « Meinst du »), S1 + MA-1 926d070c7ef, Z3 77df2faa5b9, A4 be690878cc7, K7 bd8d5615bf9, JUMEAU-1 651b6c627b7, JUMEAU-2 b105b812fc7, FONCTIONS-1 ee8099e3a71, SMART-1 ce184bdb254, SMART-2 ad59ea0d6c0, SMART-4 a7b2c5813f9, MA-TELEFON ded488b2e9b, Z1 7d323faa332, MAQUETTE a2aaa041066, page LOTS-VILLE bdbb2c3742b. Attendus : SMART-3 (réunion), listes de LOTS-RESTES.
- Migrations : 017300 SMART-3, 017400 Z1, 017500 LOTS-RESTES ; libre 017600.

## 25.12., 06:35 — COORD
- **ORDRE DU CHEF (06:24)** : pendant le démarrage, seulement le logo et « wird geladen ». Aucune liste, aucun message. « Zuerst bei dir » est retiré (c1aa60c1260). `perf:ma_start_karte_1225` reste éteinte. CSS-BUERO passe tout le chemin connexion → premier écran.
- **Train 45** : complété (45d), au test puis en production ce matin. Faute trouvée à temps par JUMEAU-3 et LOTS-VILLE : la page de la direction tombait si une personne absente était au plan (réparé, 0b66e23a0bd).
- **Train 46** : `c4/zug46-stand-0610`, base neuve pour tous. Dedans : S1 db3f71268b6, MA-1 27f05d14ce8, A1 15676e9438e, SMART-2 d177218ceae, SMART-3 a1376be0f63, SMART-4 13e9cb57880, FONCTIONS-1 8626ccbc853, JUMEAU-1 3b0762c5cad, JUMEAU-2 89282647155, CSS-BUERO 36220533872, Z3 d32a6da477e, LOTS-RESTES 39c16f3933d, A4 da4e728e9f1, K7 2aeb498d70f. Attendus : S1 (A5, S2, S5 réunis), page de LOTS-VILLE.
- **À jouer avant chaque pose** : l'essai des 13 profils de Z3 (en construction), monde avec personne absente.
- COORD2 : après la pose du 45, avec le compte test (regarder seulement) : Smart, dossier dans la ville, Anträge, les dix essais de Z4, temps jusqu'aux boutons dans la ville.
