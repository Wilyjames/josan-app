# Q2 — contre-audit du concept, ch. 5 et 6 (branche `z1/rouge-t2-1213`, 13.12.2026)

Concept : `docs/ZWILLING-1213/KONZEPT-ZWILLING-1213.md` (branche `m3/zwilling-konzept-1213`, l. 151-275 : douze capacités,
six gestes, maquette ; le Zwilling dans chaque module). Base : ma branche après fusion de `z1/zwilling-fusion-1213`
(fusionnée en `f9423de548`). Chaque ligne → une preuve **exécutée** (banc lancé ici en UTC puis Europe/Berlin, ou capture
relue) → statut. Coordination : F5b (ch. 6, `z1/f5b-module-1213`, 17 commits non fusionnés) et J2 (MA-App,
`z1/j2-josan-1213`, 4 commits) ont été lus, pas recodés ; leurs lignes sont marquées EN COURS avec le commit.
Catalogue : aucune écriture dans `KATALOG-1213.json`. Rien sous lohn, `App.jsx` et `AssistentFrage.jsx` intouchés, aucune
migration, aucune clé allumée.

## 1. Bancs lancés (UTC puis Europe/Berlin)

51 fichiers, une commande par fuseau (`npx vitest run <51 fichiers> --exclude …browser…`) : **UTC 756/756 verts,
Europe/Berlin 756/756 verts, 0 rouge.** Voisins des fichiers touchés par Q2 (`hotfix-regler-1213-voll`,
`design.klassen-existieren`, `audit-gesten-und-gardes`, `design.schrift-einheitlich`, `design.kein-backtick-in-styles`,
`q2-konzept-1213`) : **95/95 UTC, 95/95 Berlin**.

| Banc | UTC | Europe/Berlin |
|---|---|---|
| `src/__tests__/hotfix5-ma-einfach-1213/dein-stand.test.jsx` | 12/12 | 12/12 |
| `src/__tests__/hotfix5-ma-einfach-1213/ma-kette-lesen-pglite.test.js` | 3/3 | 3/3 |
| `src/__tests__/hotfix5-ma-einfach-1213/ma-kette.test.jsx` | 13/13 | 13/13 |
| `src/__tests__/q8-ma-app-1213/ma-gesten-pglite.test.js` | 33/33 | 33/33 |
| `src/__tests__/q8-ma-app-1213/ma-krank-empfaenger.test.js` | 4/4 | 4/4 |
| `src/lib/assistent/wissen/__tests__/gruppe-betrieb-1213.test.js` | 102/102 | 102/102 |
| `src/lib/assistent/wissen/__tests__/gruppe-zwilling-1213.test.js` | 55/55 | 55/55 |
| `src/lib/assistent/wissen/__tests__/voll-handeln-1213.test.js` | 18/18 | 18/18 |
| `src/lib/assistent/wissen/__tests__/wissen-alle-1213.test.js` | 3/3 | 3/3 |
| `src/modules/assistent/__tests__/j3-ja-messung-baustelle-pglite.test.js` | 11/11 | 11/11 |
| `src/modules/erfahrung/__tests__/erfahrung-verbunden.test.js` | 15/15 | 15/15 |
| `src/modules/kraftstoff/__tests__/audit-2710-6-plausi-datum-der-schicht.test.js` | 3/3 | 3/3 |
| `src/modules/maHeute/__tests__/rev-1111-fg-doppeltipp.test.jsx` | 3/3 | 3/3 |
| `src/modules/maHeute/__tests__/rev-1111-fg-frist.test.jsx` | 4/4 | 4/4 |
| `src/modules/tagesbericht/__tests__/signale.test.js` | 17/17 | 17/17 |
| `src/modules/unterkunft/__tests__/f2-unterkunft-entscheidung-rezept.test.js` | 40/40 | 40/40 |
| `src/modules/zwillingRegler/__tests__/concept-reste-1213-pglite.test.js` | 7/7 | 7/7 |
| `src/modules/zwillingRegler/__tests__/concept-reste-1213-rest.test.jsx` | 14/14 | 14/14 |
| `src/modules/zwillingRegler/__tests__/concept-reste-1213-schirm.test.jsx` | 9/9 | 9/9 |
| `src/modules/zwillingRegler/__tests__/concept-reste-1213.test.js` | 26/26 | 26/26 |
| `src/modules/zwillingRegler/__tests__/d1-premium-1213.test.jsx` | 43/43 | 43/43 |
| `src/modules/zwillingRegler/__tests__/hotfix-regler-1213-voll.test.jsx` | 13/13 | 13/13 |
| `src/modules/zwillingRegler/__tests__/impakt-1213.test.jsx` | 18/18 | 18/18 |
| `src/modules/zwillingRegler/__tests__/katalog-ueberall-1213-pglite.test.js` | 10/10 | 10/10 |
| `src/modules/zwillingRegler/__tests__/katalog-ueberall-1213-schirm.test.jsx` | 8/8 | 8/8 |
| `src/modules/zwillingRegler/__tests__/katalog-ueberall-1213.test.js` | 21/21 | 21/21 |
| `src/modules/zwillingRegler/__tests__/modul-band-1213.test.jsx` | 21/21 | 21/21 |
| `src/modules/zwillingRegler/__tests__/modul-verhalten-1213.test.jsx` | 16/16 | 16/16 |
| `src/modules/zwillingRegler/__tests__/profil-regelkreis-1213.test.jsx` | 9/9 | 9/9 |
| `src/modules/zwillingRegler/__tests__/q2-konzept-1213.test.jsx` | 7/7 | 7/7 |
| `src/modules/zwillingRegler/__tests__/q6-einstellen-prognose-1213.test.jsx` | 6/6 | 6/6 |
| `src/modules/zwillingRegler/__tests__/raccord-36-1213.test.jsx` | 25/25 | 25/25 |
| `src/modules/zwillingRegler/__tests__/raccord7-1213.test.jsx` | 14/14 | 14/14 |
| `src/modules/zwillingRegler/__tests__/stundenkette-1213-pglite.test.js` | 5/5 | 5/5 |
| `src/modules/zwillingRegler/__tests__/stundenkette-1213-schirm.test.jsx` | 4/4 | 4/4 |
| `src/modules/zwillingRegler/__tests__/stundenkette-1213.test.js` | 20/20 | 20/20 |
| `src/modules/zwillingRegler/etape6/__tests__/ablauf-kontrolle-1213-pglite.test.js` | 7/7 | 7/7 |
| `src/modules/zwillingRegler/etape6/__tests__/etape6-1213.test.jsx` | 8/8 | 8/8 |
| `src/modules/zwillingRegler/etape6/__tests__/vorausblick-karte-1213.test.jsx` | 5/5 | 5/5 |
| `src/modules/zwillingRegler/etape7/__tests__/regler-1213-pglite.test.js` | 11/11 | 11/11 |
| `src/modules/zwillingRegler/etape7/__tests__/regler-verlauf-1213.test.js` | 2/2 | 2/2 |
| `src/modules/zwillingRegler/leitstand/__tests__/leitstand-voll-1213-schirm.test.jsx` | 7/7 | 7/7 |
| `src/modules/zwillingRegler/leitstand/__tests__/leitstand-voll-1213.test.js` | 16/16 | 16/16 |
| `src/modules/zwillingZustand/__tests__/alle-sinne-1213-pglite.test.js` | 11/11 | 11/11 |
| `src/modules/zwillingZustand/__tests__/alle-sinne-1213.test.jsx` | 13/13 | 13/13 |
| `src/modules/zwillingZustand/__tests__/ausfall-1213-pglite.test.js` | 12/12 | 12/12 |
| `src/modules/zwillingZustand/__tests__/ausfall-1213.test.js` | 6/6 | 6/6 |
| `src/modules/zwillingZustand/__tests__/ein-zustand-1213-2b-pglite.test.js` | 5/5 | 5/5 |
| `src/modules/zwillingZustand/__tests__/ein-zustand-1213-2b.test.jsx` | 4/4 | 4/4 |
| `src/modules/zwillingZustand/__tests__/ein-zustand-1213-pglite.test.js` | 8/8 | 8/8 |
| `src/modules/zwillingZustand/__tests__/ein-zustand-1213.test.jsx` | 9/9 | 9/9 |

## 2. Correction Q2

| Ligne | Correction | Fichiers | Banc | sha |
|---|---|---|---|---|
| 5.7 « Et si un cinquième chantier commence ? » | Sorte « Neue Baustelle » dans Vergleich premium, clé neuve **`zwilling:q2_konzept_1213`** (AUS = les trois sortes d'hier) : personnes (2-10), jours (1-5), fonction facultative, pastilles seulement ; Beauftragt +besoin, Geplant/Bestätigt inchangés, Schichten ohne Person, « Aus freien Tagen deckbar » (jours ouvrés libres des personnes du plan, plafonnés au besoin) ; rien n'est écrit, aucun nom | `ZR/q2/schalter.js`, `ZR/q2/neueBaustelle.js`, `ZR/reglerPremium/VergleichPremium.jsx`, fiche `docs/schalter/zwilling-q2-konzept-1213.md` | `ZR/__tests__/q2-konzept-1213.test.jsx` 7/7 UTC, 7/7 Berlin | ff49669a50 |
| 5.7 cas dur « trois Sipo malades » | Codé (`leitstand/simulator.js`) mais jamais exécuté par un banc → exécuté : −96 h Geplant, commande inchangée, 12 Schichten sans personne, Nord touché | (banc seul) | même banc ② | ff49669a50 |
| 6.L5 « Anschläge : quelles Schichten cela met en risque » | Schwarzes Brett (vue gestion) : « ⚠ n Schichten in Gefahr · ab TT.MM. » ; liste dépliée : chaque non-signé avec ses Schichten planifiées (jour, Baustelle) jusqu'à la fin de validité, ≤ 14 jours ; lecture seule, même liste de non-signés que « Erinnern » (`offeneLeser`) ; plan illisible → aucune pastille | `ZR/q2/aushangRisiko.js`, `src/modules/anschlaege/components/SchwarzesBrett.jsx` (9 lignes), scène `src/modules/anschlaege/__tests__/browser/q2-brett.*` | `q2-aushang-schichten-gefahr-1213.test.jsx` 7/7 UTC, 7/7 Berlin ; dossier anschlaege + bancs citant le Brett : 46 fichiers, 480/480 UTC et Berlin | b4a0b2e857 |
| écran Vergleich à 390 px | l'écart sous un chiffre (« −96 ») était coupé derrière « besser » ; il passe à la ligne | `ZR/reglerPremium/stil.js` (une règle dans le `@container zpl` étroit) | captures relues | ff49669a50 |

Captures : `docs/z1-rapports/captures-q2-1213/brett-schichten-gefahr-{2560,1920,1440,390}-{hell,dunkel}.png` (scène `q2-brett.html?q2=1&auf=1`) — relues : pastille rouge lisible à côté de « Erinnern », liste nommée avec jours et Baustellen, aucun débordement, aucune erreur de console.
Captures : `docs/z1-rapports/captures-q2-1213/vergleich-neue-baustelle-{2560,1920,1440,390}-{hell,dunkel}.png`
(scène `hotfix-regler.html?tab=vergleich&premium=1&q2=1&nb=1`) — relues : la largeur 2560 est occupée en deux colonnes
(scénarios | résultat), aucun débordement (scrollWidth = largeur à chaque taille), aucune erreur de page, textes allemands,
ni `<select>` ni date native.
Fichier sensible touché : aucun (`stil.js` est la feuille du Regler premium, pas la CSS commune).

Légende : **OK** prouvé · **PARTIEL** prouvé en partie (le manque est dit) · **CORRIGÉ Q2** manque corrigé ici ·
**EN COURS F5b / J2** codé sur leur branche, pas encore fusionné (non recodé ici, règle de coordination) · **MANQUE** non
construit (cause dite) · **HORS PORTÉE** santé ou paie (garde de la propriétaire).
Preuve = banc(s) lancé(s) ici, UTC puis Europe/Berlin (compteurs au §1), ou capture relue. Chemins : `ZR/` =
`src/modules/zwillingRegler/`, `ZZ/` = `src/modules/zwillingZustand/`, `WT/` = `src/lib/assistent/wissen/__tests__/`,
`HF5/` = `src/__tests__/hotfix5-ma-einfach-1213/`.

## 3. Chapitre 5 — douze capacités

| # | Ligne du concept | Preuve exécutée | Statut |
|---|---|---|---|
| 5.1 | Voir : un seul état vivant, le même pour tous | `ZZ/…/ein-zustand-1213*.test.*` (4), `ZR/…/stundenkette-1213*.test.*` (3), `leitstand-voll-1213.test.js` | **PARTIEL** — un état serveur commun (`zwilling_fakten`) lu partout ; le navigateur calcule encore sa file locale à côté |
| 5.2 | Comprendre : la chaîne des causes d'un écart | `concept-reste-1213.test.js` ③ (Warum vivant), `modul-band-1213.test.jsx` | **PARTIEL** — chaîne réelle pour Abläufe/Ketten et la bande ; l'exemple du concept (Krankmeldung → Sakra → LN) passe par la santé : hors portée. Causes Defizit/QM : EN COURS F5b |
| 5.3 | Contrôler le déroulé : chaque Ablauf contre son modèle | `ablauf-kontrolle-1213-pglite.test.js`, `etape6-1213.test.jsx`, `alle-sinne-1213-pglite.test.js` | **OK** (Netz et Ketten) |
| 5.4 | Prévoir : couverture 4 semaines, enveloppe LV, Nachweise | `vorausblick-karte-1213.test.jsx`, `etape6-1213.test.jsx`, `alle-sinne-1213.test.jsx`, `q6-einstellen-prognose-1213.test.jsx`, `concept-reste-1213.test.js` ⑨ | **PARTIEL** — les trois prévisions existent ; aucune prévision n'est gardée pour être comparée au réel (voir 6.Diagnose) |
| 5.5 | Détecter l'anormal : Tankbeleg contre trajet, heures contre plan | `alle-sinne-1213.test.jsx`, `modul-verhalten-1213.test.jsx` (heures contre plan), `audit-2710-6-plausi-datum-der-schicht.test.js` | **PARTIEL** — heures contre plan : OK ; Tankbeleg contre trajet planifié : EN COURS F5b (5cc00ebf83) et J2 (55da2482de) |
| 5.6 | Recommander : la meilleure action, avec les heures débloquées | `modul-band-1213.test.jsx`, `leitstand-voll-1213.test.js` ④, `concept-reste-1213.test.js` ② | **PARTIEL** — action et tri par heures prouvés ; les heures ne sont pas stockées dans les faits serveur (calculées au client) |
| 5.7 | Simuler : l'effet avant d'enregistrer, et les cas durs (« trois Sipo malades », « un cinquième chantier ») | `impakt-1213.test.jsx`, `raccord7-1213.test.jsx`, `regler-1213-pglite.test.js`, `hotfix-regler-1213-voll.test.jsx`, **`q2-konzept-1213.test.jsx`** ; captures `captures-q2-1213/vergleich-neue-baustelle-*` | **CORRIGÉ Q2** (`zwilling:q2_konzept_1213`) : « drei Sipo krank » était codé mais jamais exécuté par un banc → exécuté (−96 h Geplant, 12 Schichten sans personne, Nord touché) ; « fünfte Baustelle » manquait → sorte « Neue Baustelle » dans Vergleich (besoin, Schichten sans personne, part tenable sur les jours libres), comparable côte à côte |
| 5.8 | Optimiser : la meilleure variante parmi toutes | `raccord-36-1213.test.jsx` (remplaçant classé), `f2-unterkunft-entscheidung-rezept.test.js` | **PARTIEL** — remplaçant classé ; véhicule proposé EN COURS F5b (79b65813a5) ; groupes Fahrgemeinschaft EN COURS F5b (2e30c9a367) |
| 5.9 | Agir selon le niveau d'autonomie | `alle-sinne-1213*.test.*`, `voll-handeln-1213.test.js`, `j3-ja-messung-baustelle-pglite.test.js` | **PARTIEL** — exécution après « Ja » et par niveau prouvée ; le niveau « seul » ne vaut que pour Ketten et Daueraufträge |
| 5.10 | Rejouer et prouver : qui savait quoi, quand | `leitstand-voll-1213.test.js` ④ (Vorwoche), `concept-reste-1213-rest.test.jsx` (R4, R6 Dossier), `concept-reste-1213-pglite.test.js` ④, `regler-verlauf-1213.test.js` | **CORRIGÉ Q2** (ligne 80 du tri de C) — n'importe quelle semaine close du plan chargé se rejoue (« Frühere / Spätere Woche »), mêmes fonctions que la Vorwoche, « Damals gesichert, heute nachgespielt » ; banc `q2-woche-nachspielen-1213.test.jsx` 6/6 UTC et Berlin. « Par qui, quand » : fermé (migration additive 20261213730200 : instant, profil principal de l'auteur, Vertretung ; banc PGlite `q2-kette-woche-wer-wann-pglite.test.js`) |
| 5.11 | Apprendre : corrige ses seuils, garde les leçons | `raccord-36-1213.test.jsx` (leçons rappelées), `erfahrung-verbunden.test.js` | **PARTIEL** — leçons gardées et rappelées ; **MANQUE** : aucun seuil corrigé automatiquement (décision de régulation, à cadrer avant de coder) |
| 5.12 | Répondre et former : Frage an Josan ; Vertretung exercée sur la semaine passée | `gruppe-zwilling-1213.test.js`, `wissen-alle-1213.test.js`, `concept-reste-1213-rest.test.jsx` (R5) | **PARTIEL** — réponse prouvée ; le mode « training » enregistre un scénario, pas une copie rejouable de la semaine passée |

## 4. Chapitre 5 — six gestes et maquette

| # | Geste | Preuve exécutée | Statut |
|---|---|---|---|
| 5.G1 | Bande Zwilling en tête : état, prévision, meilleure action | `modul-band-1213.test.jsx`, `d1-premium-1213.test.jsx`, `concept-reste-1213-schirm.test.jsx` | **CORRIGÉ Q2** (ligne 83 du tri de C) — la prévision du Vorausblick, déposée et lue par la bande (classique et premium) ; banc `src/modules/zwillingRegler/__tests__/q2-band-prognose-1213.test.jsx` 7/7 UTC et Berlin |
| 5.G2 | Aperçu d'impact avant d'enregistrer | `impakt-1213.test.jsx`, `raccord7-1213.test.jsx` | **PARTIEL** — Bestätigung, Tausch, Plan senden, Schicht besetzen, Urlaub ; encore « offen » au registre : SchichtDetail, Einsatz freigeben, Präsenz, Bett zuweisen, Fahrgemeinschaft ändern |
| 5.G3 | Tri par effet de toute liste | `concept-reste-1213.test.js` ②, `concept-reste-1213-schirm.test.jsx` ①⑥ | **PARTIEL** — bande, Kompass, Radar ; listes des modules : EN COURS F5b (msgs, todos) |
| 5.G4 | « Warum? » sur chaque alerte | `concept-reste-1213.test.js` ③ | **OK** sur la bande et les exceptions |
| 5.G5 | « Was wäre, wenn? » depuis n'importe quel écran | `modul-band-1213.test.jsx` | **PARTIEL** — renvoi au simulateur du module, sur quelques écrans |
| 5.G6 | Fil de l'objet : personne, Schicht, projet | `concept-reste-1213.test.js` ④, `concept-reste-1213-schirm.test.jsx` ② | **OK** |
| 5.M | Maquette : bande sur une demande d'Urlaub, heures, profils, trois options | `raccord7-1213.test.jsx` (`?v=urlaub`) | **CORRIGÉ Q2** (ligne 89) — heures, profils et TROIS options (« In Prüfung lassen — erst den Ersatz klären », le geste réel « → in Prüfung ») dans l'aperçu raccord 7 ; banc `q2-urlaub-optionen-1213.test.jsx` 3/3 UTC et Berlin ; limite : le volet « Einsatz freigeben » d'`AbwesenheitenView.jsx` reste non monté (paie, intouchable) |

## 5. Chapitre 6 — module par module

| # | Module : ce que le Zwilling y fait | Preuve exécutée | Statut |
|---|---|---|---|
| 6.P1 | Einsatzsteuerung : impact avant changement, couverture 4 semaines, remplaçants classés, plan pour nouveau chantier | `impakt-1213.test.jsx`, `raccord7-1213.test.jsx`, `vorausblick-karte-1213.test.jsx`, `raccord-36-1213.test.jsx`, `q2-konzept-1213.test.jsx` | **PARTIEL** — impact, couverture, remplaçants : OK ; nouveau chantier : besoin et part tenable simulés (CORRIGÉ Q2), pas encore de pré-plan proposé ; impact logement/matériel/Einweisung absent |
| 6.P2 | Bestätigung : confirmations à risque, relance au bon moment, signal avant lundi | `modul-verhalten-1213.test.jsx` | **PARTIEL** — risque calculé ; relance au bon moment : EN COURS F5b (a362acda53) |
| 6.P3 | Durchführung : seulement les contradictions, constatation en lot | `modul-verhalten-1213.test.jsx` (planIstAbgleich) | **OK** |
| 6.P4 | Abwesenheit : heures touchées, couverture, options ; Krankmeldung → remplacement ; prévision | `raccord7-1213.test.jsx`, `ausfall-1213*.test.*` | **PARTIEL** — impact Urlaub et Ausfall sans motif ; couverture (remplaçants classés par effet, moteur HF3, pour Urlaub et Ausfall) : **CORRIGÉ Q2** (ligne 93, banc `q2-abwesenheit-ersatz-1213.test.jsx` 8/8 UTC et Berlin ; limite : moteur serveur sur hotfix-regler, refus en allemand d'ici la fusion) ; Krankmeldung : HORS PORTÉE (santé) ; prévision des absences : **CORRIGÉ Q2** (Vorausblick « Abwesenheiten je KW » : accordé, demandé, Schichten touchées ; banc `q2-abwesenheit-prognose-1213.test.jsx` 6/6 UTC et Berlin ; captures `vorausblick-abwesenheit-*`) |
| 6.P5 | Anträge : Tausch vérifié (qualification, Einweisung, effets) ; Vorschuss aux bons profils | `impakt-1213.test.jsx` | **PARTIEL** — effets du Tausch ; **MANQUE** : qualification et Einweisung du collègue (le Tausch ne porte ni sa fonction ni l'Einweisung : lecture du plan et de la Personalakte à brancher) ; Vorschuss : routage seul, jamais de calcul |
| 6.P6 | Zeitbefund : plan, check-in, LN, heures ; Freigabe proposée | `modul-verhalten-1213.test.jsx` | **PARTIEL** — plan contre heures ; check-in et LN : EN COURS F5b (d8bbebc087) |
| 6.P7 | Dispoteam : message → tâche liée ; tri par heures | **`src/modules/dispoteam/__tests__/q2-nachricht-aufgabe-1213.test.js`** 8/8 UTC et Berlin ; bancs citant KommTeam et la logique Dispoteam : 116 fichiers, 736/736 UTC et Berlin | **CORRIGÉ Q2** (`zwilling:q2_konzept_1213`) : tout message reçu (Nachricht, Frage, Verweis, Empfehlung) → « Als Aufgabe übernehmen » ; la tâche revient au message et nomme son objet (Verweis ou Bezug) ; tri par heures : EN COURS F5b (6aaeec31e0) |
| 6.T1 | Heute, Mein Zwilling : sa chaîne, une seule prochaine action | `HF5/ma-kette.test.jsx`, `HF5/dein-stand.test.jsx`, `HF5/ma-kette-lesen-pglite.test.js`, `raccord7-1213.test.jsx` | **OK** (`ma:zwilling_einfach_1213`) — reste : « Als Nächstes » pas toujours le maillon le plus grave (rapport Q8 §5) |
| 6.T2 | Einreichen : qui traite, la suite ; impact calculé au bureau | `q8-ma-app-1213/ma-krank-empfaenger.test.js`, `ma-gesten-pglite.test.js` | **PARTIEL** — destinataires prouvés ; « la suite » : EN COURS J2 (1485f1e8bd) ; impact calculé au bureau : **MANQUE** ; Krank/Unfall : santé |
| 6.T3 | Profil, Nachweise : prévenu avant expiration, avec les Schichten perdues | `HF5/ma-kette.test.jsx`, `HF5/dein-stand.test.jsx` | **PARTIEL** — dans Heute ; pas d'alerte dans le Profil lui-même |
| 6.T4 | Kraftstoff-Anfrage : montant proposé d'après le trajet | — | **EN COURS J2** (55da2482de) et **F5b** (5cc00ebf83) |
| 6.T5 | Fahrgemeinschaft : « Kann nicht mitfahren » recompose et prévient | `maHeute/…/rev-1111-fg-doppeltipp.test.jsx`, `rev-1111-fg-frist.test.jsx`, `HF5/ma-kette.test.jsx` | **PARTIEL** — l'absage est enregistrée ; recomposition et avis : EN COURS F5b (2e30c9a367) |
| 6.T6 | Checkliste, Unterweisung, Aushang → condition rouge au bureau avant la Schicht | `concept-reste-1213.test.js` ④, `tagesbericht/…/signale.test.js` | **PARTIEL** — Aushang non signé → Schichten en risque visibles au bureau avant la Schicht (**CORRIGÉ Q2**, voir 6.L5) ; Unterweisung avant Schicht : EN COURS F5b (6eff5746c1) ; Checkliste par Schicht : **MANQUE** |
| 6.T7 | Arbeitsunfall, Bautagebuch : alarme ; Behinderung → projet | `WT/gruppe-betrieb-1213.test.js` | **PARTIEL** — Behinderung comptée ; Behinderung → Nachtrag : **MANQUE** ; Arbeitsunfall : HORS PORTÉE (santé) |
| 6.A1 | Abläufe, Ketten : contre le modèle, goulot par titulaire, Vertretung proposée | `ablauf-kontrolle-1213-pglite.test.js`, `alle-sinne-1213-pglite.test.js`, `katalog-ueberall-1213.test.js` | **PARTIEL** — contrôle prouvé ; goulot par titulaire : **MANQUE** ; Vertretung signalée, pas proposée dans l'Ablauf |
| 6.A2 | Koordination, Todo : tâches nées d'un écart, proposées à la clôture | — | **EN COURS F5b** (314184a49d) ; `todos` reste « geplant » chez F5b |
| 6.A3 | Tagesbericht prérempli ; objectifs du jour depuis la boucle | **`src/modules/tagesbericht/__tests__/q2-ziele-des-tages-1213.test.jsx`** 9/9 UTC et Berlin (AUS = l'empreinte d'hier du banc auftrag-ansichten, même avec les props de la coque) ; voisins : tagesbericht, zwillingRegler, bancs citant MeinTagesbericht, app-kopplung, erfassungs-stand, tb-ersatz-bericht-tag (344 fichiers) : aucun rouge de plus que la base 2f2f266dcb dans les deux fuseaux (48 rouges préexistants, 19 bancs « AUS à l'octet » du Cockpit de la tranche 7, rouges aussi sur la fusion 095a96c556) ; scène `tagesbericht/__tests__/browser/q2-ziele.html?q2=1[&k=design]`, geste joué en navigateur (la ligne arrive dans « Geplant ») | **CORRIGÉ Q2** (`zwilling:q2_konzept_1213`) : bloc « Ziele des Tages » dans l'onglet Tag de SON rapport — objectifs en écart de la boucle du profil principal, ≤ 3 actions, « In Geplant übernehmen » par le geste existant (une frappe, rien écrasé) ; file non lue → « Nicht gemessen », profil sans boucle → l'écran le dit. Préremplissage : F2 (Vorschlag) déjà là ; `vorbelegt` EN COURS F5b |
| 6.L1 | LN : préparé, contrôle avant envoi, Rücklauf prévu | — | **EN COURS F5b** (6e74f2e795) |
| 6.L2 | Projekte : enveloppe LV jusqu'à la fin, Nachtrag à temps, fonction hors LV au planning | `alle-sinne-1213.test.jsx` (lvBisEnde) | **PARTIEL** ; Nachtrag et fonction hors LV : EN COURS F5b (a637ce9d18) |
| 6.L3 | Projektierung : Sicherungsplan → besoin → pré-planification | `alle-sinne-1213.test.jsx` | **PARTIEL** ; besoin contre Vorplanung : EN COURS F5b (a637ce9d18) |
| 6.L4 | Abschluss : ce qui empêche de clore, par titulaire, date prévue | **`src/modules/abschluss/__tests__/q2-abschluss-hindernisse-1213.test.jsx`** 7/7 UTC et Berlin (AUS = le panneau d'hier au caractère près ; AN = le même panneau + le bloc seul) ; module abschluss et bancs citant MonatsAbschluss : 68 fichiers, 895/895 UTC et Berlin ; scène `abschluss/__tests__/browser/q2-hindernisse.html?q2=1` | **CORRIGÉ Q2** (`zwilling:q2_konzept_1213`) : bloc « Was den Abschluss aufhält · nach Zuständigen » sous les points du Monatsabschluss — chaque point ouvert de la Prüfung déjà calculée, rangé par profil titulaire (matrice des droits live : les profils qui ouvrent la vue où il se traite) ; date = « Abschluss möglich seit / geplant ab » (règle du mois calendaire), l'écran dit qu'aucun Zieldatum n'est saisi dans l'app ; aucun montant, aucun nom |
| 6.L5 | Anschläge : qui n'a pas lu, quelles Schichten en risque | `tagesbericht/…/signale.test.js`, **`src/modules/anschlaege/__tests__/q2-aushang-schichten-gefahr-1213.test.jsx`** ; captures `captures-q2-1213/brett-schichten-gefahr-*` | **CORRIGÉ Q2** (`zwilling:q2_konzept_1213`) : dans le Schwarzes Brett, « ⚠ n Schichten in Gefahr · ab TT.MM. » à côté de « Erinnern » ; la liste dépliée nomme chaque non-signé avec ses Schichten planifiées (jour, Baustelle) jusqu'à la fin de validité, au plus 14 jours |
| 6.G1 | Kraftstoff : Beleg contre trajet, anomalies, lot Lexoffice | `alle-sinne-1213.test.jsx` (plausibilité) | **PARTIEL** ; trajet et lot : EN COURS F5b (5cc00ebf83) |
| 6.G2 | Lohn : l'avancement seulement, aucun calcul | `modul-band-1213.test.jsx` (`schutz: "lohn"`) | **OK** |
| 6.G3 | Statistik : Wirtschaftlichkeit mesurée et prévue, Kosten-Zuordnung | `alle-sinne-1213.test.jsx` | **PARTIEL** ; prévision et Zuordnung : EN COURS F5b (9142a1a004, 6eff5746c1) |
| 6.R1 | Fuhrpark : véhicule proposé, TÜV/Führerschein contre Schichten, Schaden recompose | `concept-reste-1213-pglite.test.js` ⑥, `concept-reste-1213-rest.test.jsx` R2 (Panne) | **PARTIEL** ; proposition et contrôle futur : EN COURS F5b (79b65813a5) |
| 6.R2 | Fahrgemeinschaft : groupes recalculés à chaque changement | `ausfall-1213.test.js` (événement planaenderung), `alle-sinne-1213.test.jsx` | **PARTIEL** ; recalcul : EN COURS F5b (2e30c9a367) |
| 6.R3 | Material : besoin depuis plan et Projektierung, Mindestbestand prévu, retours | `alle-sinne-1213.test.jsx` | **PARTIEL** ; EN COURS F5b (305bbd1f09) |
| 6.R4 | Unterkunft : comparaison Tankgeld, réservations suivent le plan, lit payé vide | `alle-sinne-1213.test.jsx`, `raccord-36-1213.test.jsx`, `f2-unterkunft-entscheidung-rezept.test.js` | **PARTIEL** ; lit vide : EN COURS F5b (51d957a251) |
| 6.V1 | Verwaltung, Stammdaten, Pflichten : Nachweise contre plan, Eintritt/Austritt | `vorausblick-karte-1213.test.jsx` | **PARTIEL** ; Eintritt/Austritt : EN COURS F5b (6eff5746c1) |
| 6.V2 | Datencenter, Dateien : un document reçu se rattache à son objet et ferme la demande | **`src/modules/verwaltung/__tests__/q2-anforderung-erfuellt-1213.test.js`** 7/7 UTC et Berlin (circuit réel KV : Verwaltung, cloches, Verlauf) ; voisins (verwaltung, datencenter, verlauf, bancs citant le repository, anforderungGlocke ou AKTION_LABEL : 473 fichiers) : seuls rouges = préexistants, rouges aussi sur la base 2f2f266dcb (k1676 `zwilling_profil_traeger` sans libellé, kontoview-team-rollen navigateur ; banc-spielen exige Berlin) | **CORRIGÉ Q2** (`zwilling:q2_konzept_1213`) : la fermeture existait en silence sous deux clés de la nuit 21.11 ; sous Q2, la pièce enregistrée ferme les demandes OUVERTES qu'elle règle (Verwaltung « Dokument angefordert » et Datencenter « Unterlage angefordert »), et une ligne « Anforderung erfüllt » la rattache à la personne en nommant les demandes fermées (médical : ni type ni id, le nombre seul). Reste hors portée : le dépôt libre du Mitarbeiter (sans type) et les objets sans modèle de demande (Fahrzeug, Baustelle) |
| 6.V3 | Audit, Kontrollen : Nichtkonformität reliée, efficacité mesurée, contrôles par risque | — | **EN COURS F5b** (314184a49d) |
| 6.V4 | Notation : points proposés depuis les faits | **`src/modules/notation/__tests__/q2-notation-fakten-1213.test.jsx`** 7/7 UTC et Berlin (calcul, porte KV réelle, écran : AUS = l'écran d'hier au caractère près) ; voisins notation et bancs citant son repository / StellungnahmeBereich : 106 fichiers, 1293/1293 (+1 « expected fail » d'hier) deux fuseaux ; scène `notation/__tests__/browser/q2-fakten.html?q2=1`, geste joué en navigateur (le fait passe dans « Notenpunkt vorgeschlagen ») | **CORRIGÉ Q2** (`zwilling:q2_konzept_1213`) : bloc « Aus erfassten Fakten · nur Vorschläge » — Tankbeleg manquant depuis ≥ 7 jours (règle belegFehltSeitTagen, clé = l'Anfrage fuelreq, la même que MESURE ligne 124) et Nachweis échu non renouvelé (jamais médical, jamais un montant) deviennent des PROPOSITIONS au barème ; la décision reste humaine (décision n°20) et pose le point de SA source ; LN verspätet : non enregistré par personne, l'écran le dit |
| 6.V5 | Rechte, Konto : compte sans Personalakte, titulaire sans le droit | `profil-regelkreis-1213.test.jsx` (`konto_akte`) | **PARTIEL** — compte sans Akte ; titulaire/Vertretung sans droit : **MANQUE** |
| 6.V6 | Verlauf, Rückgängig, Papierkorb : rejouer, prouver, annuler | `concept-reste-1213-pglite.test.js` ④, `concept-reste-1213-rest.test.jsx` R6 | **PARTIEL** — Dossier ; Rückgängig reste « geplant » (F5b) |
| 6.K1 | Notifications : une par événement et par profil, regroupée, triée, s'éteint seule | `katalog-ueberall-1213*.test.*` (3), `ein-zustand-1213-pglite.test.js` | **PARTIEL** — profil principal et extinction prouvés ; regroupement et tri par heures : **MANQUE** |
| 6.K2 | Chat : message lié à sa Schicht ; problème → événement | **`src/modules/zwillingRegler/__tests__/q2-chat-problem-1213.test.jsx`** 6/6 UTC et Berlin (source, règle, hook) ; voisins (bancs citant entscheidungen, useC2Quellen, kompass, anker, catalogue, chat/logic : 143 fichiers) 2232/2232 Berlin, 2067/2067 UTC (banc-spielen exige Berlin) | **CORRIGÉ Q2** (`zwilling:q2_konzept_1213`) : règle `problem_gemeldet` — chaque « Problem melden » non lu devient un fait de la file (Einsatzleitung), lié à la Schicht unique que le plan donne à la personne ce jour-là (sinon « ohne Schicht ») ; texte libre jamais repris ; sans pastille de plus ; App.jsx 0 ligne |
| 6.K3 | Assistent : voix du Zwilling, exécution après « Ja » | `gruppe-zwilling-1213.test.js`, `voll-handeln-1213.test.js`, `j3-ja-messung-baustelle-pglite.test.js` | **OK** |
| 6.K4 | Smart, Erfahrung : leçons rappelées quand la situation revient | `raccord-36-1213.test.jsx`, `erfahrung-verbunden.test.js` | **PARTIEL** — Machbarkeit et Ketten seulement |
| 6.K5 | Diagnose : fraîcheur, erreurs, prévisions contre réel | — | **PARTIEL / EN COURS F5b** (6aaeec31e0 santé) ; prévisions contre réel : **MANQUE** |

## 6. Ce qui reste (manques non corrigés ici, avec la cause)

Manquent partout, F5b et J2 compris : qualification et Einweisung du
collègue dans le Tausch (6.P5), Checkliste par Schicht (6.T6),
Behinderung → Nachtrag (6.T7), goulot par titulaire (6.A1), titulaire sans le droit (6.V5), regroupement et tri des
notifications (6.K1), prévisions comparées au réel (5.4, 6.K5), correction automatique des seuils (5.11).
Cause commune : chacun demande une lecture nouvelle (plan × Personalakte, lectures d'Aushang, journaux) et un écran avec
captures ; ils n'ont pas été faits dans cette session après la tranche 2 du lot R. Aucun n'exige de toucher la paie.
Hors portée par règle : Krankmeldung → remplacement et Arbeitsunfall (santé, clé `rechte:gesundheit_lesen_katalog_1122`
interdite) ; options d'Urlaub dans `AbwesenheitenView.jsx` (paie).

## 7. Lignes du tri de C confiées par Z1

| Ligne | Exigence | Preuve exécutée | Verdict |
|---|---|---|---|
| 140 | Une seule file : elle vient du serveur seul (zwilling_fakten) ; le navigateur ne calcule plus sa file locale pour l'afficher ni ne la fusionne | **`src/modules/zwillingZustand/__tests__/q2-eine-schlange-1213.test.jsx`** 5/5 UTC et Berlin ; voisins (entscheidungen, kompass, useC2Quellen, catalogue, zwillingZustand : 145 fichiers) 2301/2301 Berlin, 2136/2136 UTC (banc-spielen exige Berlin) | **CORRIGÉ Q2** (`zwilling:q2_konzept_1213` avec `zwilling:ein_zustand_1213`) : file du serveur seule, mesure locale toujours publiée, relecture après publication ; serveur pas lu → file d'hier sans mélange |
| 144 | Mein Zwilling et le Netz-Cockpit lisent la file unique (règle Z1 13:21 : les FAITS dans la file, la lecture propre pour Aufträge / Vertretung, aucun geste retiré) | **`src/modules/tagesbericht/__tests__/q2-schlange-schirme-1213.test.jsx`** 7/7 UTC et Berlin ; voisins (Mein Zwilling, Netz-Cockpit, AblaufVerwaltung, zwillingZustand, conceptReste, tagesbericht/index : 65 fichiers) 1664/1684 dans les deux fuseaux — les 20 rouges sont ceux de la base d5cdaaf5f8, mêmes 6 fichiers (empreintes « AUS » tranche 7 : kette-fusion, rejeu, verantwortung, verteilung, vorschlag-eindeutig) | **PARTIEL** (arbitrage Z1 13:25, voie 2, reste nommé) — reste : les Schritte servis PAR FONCTION (titulaire, Vertretung D1) restent sur la lecture propre quand la file ne les porte pas, car la file est découpée PAR PROFIL ; la part (b) « ce que la file porte d'autre » est déjà montrée par R3 (« Auch in deiner Liste ») ; aucun geste retiré, pas de migration serveur. Fait (`zwilling:q2_konzept_1213` avec `zwilling:ein_zustand_1213`) : Mein Zwilling — étapes portées par la file : titre, Frist, ordre de la file, gestes sur le même objet ; étapes hors file gardées après ; Netz-Cockpit — « Jetzt » des Abläufe lu dans la file ; Wartet / Probleme : lecture propre. AUS à l'octet |
| 83 | Q2 5.G1 : bande Zwilling en tête — état, prévision, meilleure action (manquait : la prévision) | **`src/modules/zwillingRegler/__tests__/q2-band-prognose-1213.test.jsx`** 7/7 UTC et Berlin ; voisins (bande, premium, Vorausblick, Lage, q2, app-kopplung, concept-reste : 84 fichiers) 1036/1036 dans les deux fuseaux ; captures `band-prognose-*` relues | **CORRIGÉ Q2** (`zwilling:q2_konzept_1213`) : la prévision du Vorausblick, déposée (aucun recalcul), une ligne sous l'état ; « noch nicht berechnet » / « nicht gemessen » dits ; paie et profil sans Lage : rien |
| 80 | Q2 5.10 : rejouer et prouver une semaine QUELCONQUE (manquait : seulement la Vorwoche) | **`src/modules/zwillingRegler/__tests__/q2-woche-nachspielen-1213.test.jsx`** 6/6 UTC et Berlin ; voisins (Leitstand, Regler, premium, q6, hotfix-regler : 335 fichiers) 4759/4802 dans les deux fuseaux — les 5 rouges (4 fichiers : netz-echt-alles/anwenden pglite, zwilling-rejeu-global/reglage AUS) sont identiques sur la base ; captures `leitstand-woche-nachspielen{,-premium,-d1}-*` relues | **CORRIGÉ Q2** (`zwilling:q2_konzept_1213`) ; « par qui, quand » FERMÉ ensuite (autorisation Z1) : migration additive 20261213730200 — la lecture rend l'instant, le profil principal de l'auteur (jamais un nom) et sa Vertretung ; inverse sans effacement ; banc PGlite 3/3 |
| 93 | Q2 6.P4 : Abwesenheit — couverture (remplaçants classés par effet) pour Urlaub et Ausfall sans motif | **`src/modules/zwillingRegler/__tests__/q2-abwesenheit-ersatz-1213.test.jsx`** 8/8 UTC et Berlin ; voisins (aperçu d'impact, bande, premium, raccord 7, Ersatz : 71 fichiers) 1070/1108 dans les deux fuseaux, le seul rouge (suite netz-echt-alles pglite, 38 sautés) est celui de la base ; captures `abwesenheit-ersatz-*` relues | **CORRIGÉ Q2** (`zwilling:q2_konzept_1213`) : « Deckung: Ersatz nach Wirkung » sous l'aperçu Urlaub et sous le fait « ausfall » ; moteur HF3 réutilisé (aucun tarif, aucun motif) ; LIMITE : moteur serveur 640300 sur hotfix-regler — refus en allemand d'ici la fusion ; AbwesenheitenView.jsx non touché |
| 89 | Q2 5.M : maquette Urlaub — heures, profils, trois options (manquait : la 3e) | **`src/modules/zwillingRegler/__tests__/q2-urlaub-optionen-1213.test.jsx`** 3/3 UTC et Berlin ; voisins (72 fichiers, avec la 93) 1072/1111 dans les deux fuseaux — seul rouge restant celui de la base (netz-echt-alles pglite) ; le banc 93 suivait la carte à deux options : ajusté (trois options sous la clé) ; captures `urlaub-drei-optionen-*` relues | **CORRIGÉ Q2** (`zwilling:q2_konzept_1213`) ; limite : `AbwesenheitenView.jsx` intouchable |
| 8 | « Tout ce qui est smart devient un organe relié » : reste le Planungsassistent (le Lohn-Prüfassistent reste la limite paie, non touché) | **`src/modules/zwillingZustand/__tests__/planungsassistent-konstate-1213.test.jsx`** 10/10 UTC et Berlin ; voisins (einsatzsteuerung, zwillingZustand, lecteurs d'AssistentPanel : 158 fichiers) 1510/1510 dans les deux fuseaux, aucun rouge | **CORRIGÉ** (`zwilling:alle_sinne_1213` + `ein_zustand`) : `AssistentPanel.jsx` remet ses propositions au pont (0 ligne ajoutée, une ligne + l'import modifiés) ; fonction ouverte / Sakra absent → file, titulaire Einsatzleiter, Frist = jour, sans nom ; groupe par jour × Kasten ; LIMITE : Lohn-Prüfassistent non branché (paie intouchable) |
| 63 | « Resserrer après 4 semaines tenues ; « jamais atteint » avec la cause » : la cause principale n'était pas dite | **`src/modules/zwillingRegler/__tests__/q2-hauptursache-1213.test.jsx`** 6/6 UTC et Berlin ; voisins (Leitstand classique, D1, premium, bancs Q2, vertretung-pglite : 22 fichiers) 219/219 dans les deux fuseaux ; captures `leitstand-hauptursache{,-d1,-premium}-*` relues (2560/1920/1440/390, clair et sombre, aucun débordement) | **CORRIGÉ Q2** (`zwilling:q2_konzept_1213`) : sous « nie erreicht », « Hauptursache im gewählten Zeitraum: <cause> (− h · % des Verlusts) », tirée de « Verlust je Ursache » déjà calculé ; sans Zuordnung ou sans perte, la phrase le dit. LIMITE : la cause est celle du Zeitraum affiché (l'historique hebdomadaire ne garde pas de cause) |
| 61 | « Chaque Soll affiche son origine, sa date et la valeur atteignable » : la date manquait | **`src/modules/zwillingRegler/__tests__/q2-soll-datum-1213.test.jsx`** 6/6 UTC et Berlin ; voisins (Leitstand, Regler, bancs Q2, vertretung-pglite : 29 fichiers) 279/279 dans les deux fuseaux ; captures `leitstand-soll-datum{,-d1,-premium}-*` et `regler-glieder-soll-datum-*` relues (4 tailles, clair et sombre, aucun débordement) | **CORRIGÉ Q2** (`zwilling:q2_konzept_1213`) : « am <date> » (Leitung), « Gesamt-Soll vom », « Verlauf bis Woche vom », sinon « ohne Datum » (Vertrag, Fristen, Startwert : aucune date tenue) ; Leitstand classique, D1, premium, onglet Glieder |
| 68 | « montre son effet rejoué sur les quatre dernières semaines » : rejeu pour « schritt » seulement (Schritt et Ziel de la chaîne : HF2 556c4728ae) ; manquaient vorwarnung, objektiv, relance, veraltet | **`src/modules/zwillingRegler/__tests__/q2-frist-rejeu-1213-pglite.test.js`** 7/7 et **`q2-frist-rejeu-1213.test.jsx`** 8/8, UTC et Berlin, sur ma branche ET sur l'arbre de la fusion (+ ma migration) ; voisins (Regler, Leitstand, bancs Q2, vertretung-pglite : 31 fichiers) 294/294 dans les deux fuseaux ; captures `regler-frist-rejeu{,-premium}-*` relues | **CORRIGÉ Q2** (`zwilling:q2_konzept_1213`) : migration additive 20261213731200 (`zwilling_frist_rejeu`, lecture seule, des nombres) + bloc « Vor dem Speichern: die letzten vier Wochen » dans l'onglet Fristen (fix2 et premium). LIMITES dites à l'écran : « Veraltet nach » rejoué sur les faits ouverts d'aujourd'hui (aucun historique des moments de mesure) ; vorschuss_2t sans faits datés. À la fusion avec HF2 : la branche « autres sortes » de FristDurchspielen est couverte par ce bloc sous q2 |
