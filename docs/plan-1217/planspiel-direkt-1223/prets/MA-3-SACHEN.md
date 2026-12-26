# MA-3 · Meine Sachen : fiche du lot 1

**État : PRÊT À RELIRE, pas FINI.** Branche `c4/ma-sachen-1223` @ 05e0694e241, base 630a1ddafe2 (h96e). RECETTE pas passée.
Tableau : `inventaire/MA-3-SACHEN.md` (16 FAIT, 19 MANQUE). Image avant/après : `docs/plan-1217/compte4/captures/ma-sachen-1223/lot1-avant-apres-360.jpg`.
Aucune clé, aucune migration, aucun droit changé. Paie : rien de calculé, rien de modifié.

## Trouvés et corrigés (17)
1. « Meine Meldungen » : la date d'une Panne manquait.
2. « Speichern » sans changement ne répondait rien (quatre cartes du Profil).
3. Push refusé : la cause est dite, et quoi faire.
4. Unterkunft : des mots à la place des images.
5. Le bouton « Ersteinrichtung ansehen » ouvrait l'explication de la page : il s'appelle « Diese Seite erklären ».
6. Explication de six écrans : de vraies phrases.
7. Urlaub et Krank : le message rouge part quand la date est corrigée.
8. Après un Vorschuss ou un Tausch, « Noch keine Anträge. » : les deux sont dans la liste.
9. Tausch : la Schicht, le collègue et le jour de la demande sont dits.
10. « Choose File » : bouton allemand.
11. Suche : Urlaub, Tank, Lohn, Passwort … se trouvent.
12. « Meine Dokumente » : une lecture tombée se dit.
13. La cloche « deine Zusage fehlt » se ferme quand on a répondu.
14. Tank : « Betrag korrigieren » se distingue de « Anfrage korrigieren ».
15. Tank : « Grund » n'est plus dit facultatif deux fois.
16. Fahrgemeinschaft : la phrase n'annonce plus un bouton qui n'existe pas.
17. Une Krankmeldung retirée ne demande plus d'AU.

## Remis à d'autres
- **A5** : retirer son « Ich komme » donne un 403 en console. Le téléphone essaie d'effacer la cloche du conducteur, ce que le serveur refuse.
- **MA-2** : le 403 `bautagebuch_liste`, déjà corrigé chez lui.
- **CSS-TELEFON** : date double dans « Schaden », libellés Tank collés, colonne étroite de « Mein Fahrzeug », boutons Tank qui se touchent, micro peu visible.

## Tests
- Banc : `ma-profil/__tests__/ma-sachen-1223.test.jsx`, `antraege/__tests__/ma3-tausch-glocke-1223.test.js`. Rouges sur la base (12, puis 2), verts après. Les tests de la Fahrgemeinschaft et de l'AU retirée n'ont pas été passés sur la base.
- 1 220 fichiers de tests qui citent les fichiers touchés, joués en UTC pendant le travail ; pas rejoués en bloc sur la tête finale. Rouges venus de mes lignes : tous réglés, puis rejoués verts.
- Déjà rouges sur la base : `b6bis-wa-leser-garde`, `n301`, `praefixliste`. Pas jouables ici, navigateur ou construction manquants : `css-start-schirme-1222`, `f2-zur-anfrage`, deux `p057`. De même `feinschliff-portee-1219-chromium`. `tank-notfall-ghost-chromium`, rouge sous charge, est vert rejoué seul.
- Tests changés, avec la raison écrite dedans : `t2a-e3-antragmodal`, `b9-startpunkt`, `audit-schirm-rendu`, `ma2-profil-ersteinrichtung`, `dossier-warum-1219`. Lignes d'App.jsx et du Profil nommées mot pour mot dans `_komplemente.js` (`MA3_APP`, `MA3_PROFIL`). App.jsx garde son nombre de lignes.

## Pas essayé
La suite entière ; la réunion avec MA-1, MA-2, MA-TELEFON ; un vrai téléphone ; la vraie base ; le démarrage à froid ; les gestes à 1024 et 1440 ; signature de la Rückgabe ; Beleg Tank après paiement ; voix du chat ; « Nicht stören » ; installation de l'app ; lectures lentes.
**À la réunion :** ProfilMaquette.jsx est aussi changé par MA-2 et MA-TELEFON ; TankMa.jsx, MaSonstigeAntraege.jsx et App.jsx par MA-TELEFON.

## Deux décisions pour COORD4
- Menu : « Tutorial » et « Diese Seite erklären » font la même chose. Garder les deux ?
- L'app du Mitarbeiter n'a pas de choix de langue ni d'entrée « App installieren » dans le menu. Voulu ?

**Retour :** revenir au commit d'avant.

## Lot 2, 23.12. : `c4/ma-sachen-1223` @ e64743534d0
Construit sur `c4/ma-tete-1223` @ 6e64e5631b2. MA-RECETTE a jugé BON les trois points joués du lot 1.
- Trois mots techniques retirés : Push au Plan, Kamera, « Eigentum der Maßnahme nicht gelesen » (`src/lib/entscheidungen.js`, le bureau lit aussi la nouvelle phrase).
- Tests : 432 fichiers voisins, UTC, sans les pglite : 18 rouges, les 18 mêmes sur la tête sans mes lignes. Rien de rouge ne vient de MA-3.
- Tableau : 21 FAIT, 20 MANQUE.

## Lot 3 : `c4/ma-sachen-1223b` @ c22c1eefdeb, base c4/ma-tete-1223b @ 17775954119 (PRÊT À RELIRE)
Contient aussi tout ce qui manquait des lots 1 et 2 à cette tête. Tableau : 34 FAIT, 11 MANQUE. Aucune clé, aucune migration, aucun droit changé, App.jsx pas touché.
1. Chat : le premier message peut être un vocal, une Umfrage ou un Termin (il était refusé).
2. Chat : « Abstimmen » et « Zusagen » là où on ne pouvait que lire.
3. Stellungnahme et Erklärung : le titre ne réclame plus après la réponse ; une lecture tombée ne fait plus croire à une question.
4. Check-in d'Anträge : connaît « Vor Ort » dit au Plan ; dit pourquoi un autre jour est gris.
5. Tank : le message rouge du montant part une fois le montant saisi.
6. Menu : une seule entrée « Diese Seite erklären » (décision COORD4).
7. Mots : « als wichtig gemeldet », « Schicht am 23.12.2026 », plus de point double.
**Rouges connus, déjà sur la tête :** `dossier-audit-3-1219`, `n301`, `dossier-warum-1219`, `ma-optionen-1219`. Pas jouables ici (navigateur absent) : `f2-zur-anfrage`, `css-start-schirme-1222`. La suite entière n'a pas été jouée.

## Lot 4 : `c4/ma-sachen-1223b` @ 6f2d6daaf43, tête 5d6a295fe04 intégrée (PRÊT À RELIRE)
« Lectures lentes et tombées ». Mesuré au banc, lectures du plan et des données en 500, à 360 (Mitarbeiter) et 1440 (chefin, 55 écrans). Aucune clé, aucune migration, aucun droit changé. App.jsx : lignes complétées, nombre gardé, nommées dans `_komplemente.js`.
1. `src/lib/planUngelesen.js` : les semaines non lues sont connues, relues seules (15 s, 60 s, puis 180 s), celle du jour d'abord.
2. `src/lib/leseFehler.js` : après une relecture réussie, les données arrivent aussi à l'écran (avant, seul le bandeau partait).
3. Mitarbeiter : Tank, Material, Lohnabrechnungen, Nachweise, Verfügbarkeit, Unterweisungen, bandeau en mots simples.
4. Bureau : « Noch keine Woche angelegt » n'apparaît plus quand le plan n'est pas lu.
5. **Perte de données fermée** : « Woche anlegen » et « Direkt in der App starten » refusent une semaine non lue ; elle aurait été écrite vide.
6. Bande du Zwilling, Prognose, Josan, QM, Abweichungen, Projekte, Projektierung, Unterkunft, Material : plus de « nichts offen » sur une lecture tombée.

**Reste faux pendant une panne (chiffres 0 ou « keine »), par module :** Lohn (« der Monat kann abgeschlossen werden », 0,00 €, « Noch keine Lohnabrechnungen hochgeladen »), Monat & Statistik, Kosten & Erlöse, Kosten-Zuordnung, Fuhrpark (« Fahrzeuge: 0 », 0,00 €, « im Plan »), Material-QR (« Alles zurück im Lager »), Projektierung (compteurs), Abweichungen (compteurs), Aufgaben, Digitaler Zwilling (« 0 von 192 »), Tagesübersicht, Wochen-Übersicht, Unterkunft (« 0 Unterkünfte erfasst »), Mein Konto (« 0 von 23 Konten mit Push »). Outil prêt : `oderLuecke(satz, [clés])` et `nichtAllesGeladen([clés])`.

**Tests :** 1 996 fichiers voisins (UTC). 12 tests rouges restent, les 12 mêmes sur la tête sans mes lignes : `beiseite-verweigert`, `dossier-audit-3-1219`, `entlasten-1215`, `b6bis-wa-leser-garde`, `n301`, `ma-karten-1222`, `titel-normal-ma-1222`, `praefixliste` (2), `dossier-audit-1219-lot2`, `dossier-warum-1219`, `ma-optionen-1219`. Six fichiers demandent un navigateur absent ici. Après la dernière correction (semaine du jour), seuls les fichiers qui la touchent ont été rejoués. Pas mesuré : la vraie base, les lectures seulement lentes.

## Lot 5 : `c4/ma-sachen-1223b` @ edf9849ef99 (PRÊT À RELIRE)
INFO-STANDARD, côté Mitarbeiter : Anträge, Tank, Chat, Lohnabrechnungen. Aucune clé, aucune migration, aucun droit, aucun calcul de paie. Une source : `src/modules/ma-design/infoSatz.js`. Un champ vide est dit (« Ein Grund ist nicht eingetragen »), rien n'est inventé.
1. Anträge : depuis quand chez la Disposition, début proche, « Ohne Zusage gilt dein Plan. », date et motif de la décision, « Nachfragen ».
2. Vorschuss et Tausch : qui doit répondre, à qui reste la Schicht, date de la retenue si elle est inscrite.
3. Tank : depuis quand, argent envoyé le …, ce qui arrive sans Beleg, « Du musst nichts tun ».
4. Chat : chaque Abteilung dit à quoi elle sert (avant : « Direkt an die Abteilung » partout).
5. Lohnabrechnung sans fichier : « Nachfragen » ouvre la Lohnbuchhaltung.
6. **Défaut trouvé et corrigé :** « Antworten » sous une question de la Disposition ouvrait la liste du chat ; il ouvre maintenant la conversation.

### Preuve du § 6
Dix lignes choisies pour couvrir les états (demandes inventées, pas tirées au sort). Sept questions par ligne, comptées par moi :

| Ligne | Avant | Après |
|---|---|---|
| Urlaub ouvert, commence dans 3 jours | 2 | 5 |
| Urlaub ouvert depuis 5 jours | 2 | 5 |
| Urlaub refusé, sans motif | 2 | 5 |
| Urlaub refusé, avec motif | 3 | 4 |
| Vorschuss ouvert | 3 | 3 |
| Vorschuss refusé, sans motif | 3 | 4 |
| Tank eingereicht | 3 | 4 |
| Tankbeleg manquant | 3 | 5 |
| Beleg en vérification | 2 | 4 |
| Lohnabrechnung sans fichier | 3 | 4 |
| **Total sur 70** | **26** | **43** |

- **Pas atteint :** « Woher weiß die App das » n'est dit sur aucune ligne. Le Vorschuss ouvert ne dit pas ce qui arrive sans réponse : l'app ne le sait pas.
- Nombre = liste : Tank « Beleg offen 1 » et une ligne, « Meine Anfragen 4 » et quatre lignes.
- Touches jusqu'à la conversation : Antrag 2 → 1 ; Lohn 2 → 1 ; Tank refusé 2 → 2.
- Vitesse, ouverture de l'écran, médiane de 5, en ms avant → après. 390 : Anträge 528 → 534, Tank 529 → 538, Chat 576 → 577. 1440 : 527 → 528, 531 → 529, 626 → 581. Pas de ralentissement visible au banc ; vraie base pas mesurée.
- Images 390 et 1440, avant et après : `captures/ma3-info/`.

**Tests :** 431 fichiers voisins. Rouges restants : `r33-checkin-nur-am-schichttag` et `dossier-audit-1219-lot2` (ligne de DispoFaden.jsx), rouges aussi sans mes lignes. Quatre tests adaptés à la nouvelle phrase ou au nouveau chemin : `k3-ma-antraege`, `k3-ma-antraege-schirm`, `gespraech-termin-ma-client`, `_ma3-1223-zeilen`. La suite entière n'a pas été jouée. Tausch, Krank, Rückfrage et « Antworten » : vus ensuite à 360 et 1440, rien ne déborde, pas d'erreur.

## Réunion : `c4/ma-sachen-suite-1223` @ 1dda2986cdd (PRÊT À RELIRE)
Faite depuis `c4/app-entiere-suite-1223` @ 6081f00e6ca, avec les lots 4 et 5. Cette tête a avancé depuis ; toujours aucun conflit.
Neuf conflits réglés, les deux intentions gardées :
- Bande du Zwilling : une seule phrase, « nicht gelesen », pour une lecture tombée comme pour une source muette.
- Material : un seul bloc pour « pas lu » (celui d'A4), avec ma phrase et « – » à la place des nombres.
- Lohnabrechnungen du Profil : mon état (« Wird geladen … », « Erneut laden ») remplace celui de P7, qui reste dans App.jsx. Son test est adapté.
- Team : le chemin d'A5 vers la Disposition est gardé, le mien retiré.
- `chat/fadenBereit.js` est parti, `fadenZuerst.js` reste.

Ajouté après les lignes de MA-RECETTE :
- Tank : « Beleg offen, seit 5 Tagen » ; « Betrag noch nicht berechenbar » dit pourquoi et « Du kannst trotzdem anfragen. »
- Vorschuss : « wartet die Anfrage auf die Geschäftsführung oder die Lohnbuchhaltung » (les deux qui en ont le droit).
- Liste vide : « Tippe oben an, was du brauchst. Hier siehst du dann die Antwort. »
- **Erreur à moi corrigée :** le lot 5 écrivait « bei der Disposition » pour l'Urlaub ; ce n'est pas elle qui décide. C'est « beim Büro ».

**Tests :** 1 590 fichiers voisins (645 verts sur 648, puis 934 sur 942 ; un des miens, réglé depuis). Rouges restants : 4 fichiers sans navigateur ici ; `r33-checkin-nur-am-schichttag`, `dossier-audit-1219`, `dossier-audit-1219-lot2`, `faehigkeiten-1213`, `modul-verhalten-f5b-app-1213`, `q1-kapitel-1-1213`, rouges aussi sur la tête sans mes lignes. Après les derniers mots, seuls 1 070 tests du Mitarbeiter rejoués. Suite entière pas jouée.
**Écran :** 360, 390, 1440, serveur présent puis coupé ; bandes du bureau serveur coupé. Pas vus à l'écran : le texte de la liste vide et « Betrag noch nicht berechenbar ».
**Reste :** Vorschuss et Panne à 3 touches (menus du téléphone : CSS-TELEFON).

## Lot 6 : `c4/ma-sachen-suite-1223` @ f82a4e239da, tête 236f10d83c9 intégrée (PRÊT À RELIRE)
Au bureau, une lecture tombée ne montre plus « 0 » ni « keine ». Affichage seulement : aucun calcul, droit, clé ou migration.
**Une règle commune** dans `src/lib/planUngelesen.js` : `zahlOderStrich` (0 devient « – »), `leerSatz` (« Keine … » devient « Gerade ist nicht alles geladen. Hier kann etwas fehlen. »), `zahlenOhneNull` (tuiles du Zwilling). Sans lecture tombée, rien ne change ; un vrai nombre reste ; les phrases de recherche, de choix et de droits restent. La règle est large exprès : dès qu'une source quelconque est tombée, un 0 pourtant exact devient aussi « – ».
1. Pièces communes : tuiles et textes vides d'App.jsx, `KpiKachel`, `ZwillingBefund`.
2. Lohn : l'assistant ne dit plus « abschlussbereit » ni « der Monat kann abgeschlossen werden » ; il dit « nicht gelesen ». Au retour du serveur : 131 points graves au banc.
3. Finanzen, Statistik, Kosten, Fuhrpark (plus de « im Plan » vert), Material, Unterkunft, Projektierung, Abweichungen, Abwesenheiten, Aufgaben, Berichte, Notation, Tagesberichte, Cockpit.
4. Mitarbeiter, Anträge : la ligne dit aussi d'où vient l'entrée : « Von dir », « Vom Büro für dich », « Von der Baustelle » ; Vorschuss et Tausch « von dir gestellt am … ». La ligne commune de Z0 n'est pas montée : sur ces cartes la phrase est déjà visible sans ouvrir. Tank et Lohnabrechnung ne le disent pas encore.

**Retiré de la liste :** « 0 von 23 Konten mit Push » était vrai, le serveur avait répondu.
**Reste :** matrice des Tagesberichte (« 0 % » par personne), Cockpit « 0 geplant » et « Kette der Stunde: noch nichts fällig », « Noch kein Rechnungsausgang geladen », total de l'année dans la Kosten-Zuordnung (corrigé après la dernière mesure) ; Lage et GF-Cockpit (« Umfang: 0 Einsätze », « Noch keine Zahlen ») : pas touchés, chez S5 et S1. Heute, Plan, Team du Mitarbeiter : MA-1.

**Mesure :** 38 écrans, chefin, 1440, lectures en 500, avant et après ; 11 écrans sans panne, les vrais 0 sont là ; Lohn, Fuhrpark, Aufgaben aussi à 390, rien ne déborde. Images : `captures/ma3-null/`. Autres profils pas joués en panne. La carte Lohnabrechnungen du Profil avec la phrase de MA-2 n'a pas été revue à l'écran.
**Tests :** 65 fichiers rouges sur environ 4 000 joués, rejoués avec la tête sans mes lignes : mêmes rouges, 50 tests (navigateur absent, lignes épinglées d'autres lots). Un rouge de plus une fois, `w2-datenschicht` : fichier passager d'un autre test, vert seul. Nouveau test : `ma3-null-heisst-gelesen-1223`. Suite entière pas jouée.

## Lot 7 : `c4/ma-sachen-suite-1223` @ 53d37a35920, tête 236f10d83c9 intégrée (PRÊT À RELIRE)
1. **Cinq Meldungen en deux touches** (accord de CSS-TELEFON) : dans Team, sous la carte du jour, « Schnell melden » : Krank, Unfall, Panne, Tausch, Vorschuss. Chaque bouton ouvre le formulaire déjà là ; les anciens chemins restent. Panne sans véhicule : la carte « Mein Fahrzeug » vient à l'écran, avec « Dir ist gerade kein Fahrzeug zugeordnet. » Fichiers à part : `maTeamB1/SchnellMelden.jsx`, `schnellMeldungen.js`, `schnell-melden.css`, `lib/schnellStart.js`, `ma-profil/PanneSofort.jsx`.
2. **Durées** : « verspätet +549′ » → « verspätet · 9 Std. 9 Min. » ; aussi dans la liste du Mitarbeiter et au bureau (`dauerWort` dans `antraege/logic.js`).
3. **Pour la réunion** : `lib/planUngelesen.js` n'importe plus React ; `usePlanUngelesen` vient de `lib/planUngelesenHook.js`, même fichier que chez MA-1. Garder de chez moi `zahlOderStrich`, `leerSatz`, `zahlenOhneNull`.

**Écran :** les cinq ouverts à 360 et 1440 (conducteur) et à 360 (sans véhicule), Panne aussi à 390 ; une seule ligne à 360, 44 px de haut, rien ne déborde. Rien n'a été envoyé. Images : `captures/ma3-schnell/`. Les durées sont prouvées par le test, pas revues à l'écran.
**Tests :** 481 fichiers voisins, 20 tests rouges, les mêmes rejoués sans mon lot. Nouveau : `ma3-schnell-melden-1223`. Suite entière pas jouée. `t40-regel-graph-rein` reste rouge pour `urlaubAnteilig.js`, pas à moi.

## Lot 8 : `c4/ma-sachen-next-1223` @ d03056d4a67, tête `c4/app-gesamt-next-1223` d4aa082984e intégrée (PRÊT À REPRENDRE)
Affichage seulement : aucun calcul, droit, clé ou migration. Remplace `c4/ma-sachen-suite-1223`.
1. **Un vrai 0 reste un 0** quand c'est une autre lecture qui est tombée. `QUELLE` dans `lib/planUngelesen.js` dit de quoi un nombre est fait : plan, Anträge, Aufgaben, Abwesenheiten, Personal, Projektierung, Unterkunft, Abweichungen, Notation, Kosten, Rechnungen, Lohn. Chat, Brett, cloche et Verlauf ne changent plus un nombre. Les écrans sans source nommée (Kosten-Inventar, Wirtschaft, cartes du Zwilling) gardent la règle large.
2. **Restes des pannes** : Cockpit, matrice des Tagesberichte, Prüfassistent, Finanzen, Dokumente, Abwesenheiten, Ziele, GF-Cockpit, cartes du Zwilling, dont la liste d'ABNAHME-3 hors de la Lage.
3. **Unterkunft** : sans le plan lu, l'écran ne propose plus « Buchung beenden? » (preuve par test, pas revu à l'écran).
4. **Mitarbeiter** : Tank « Von dir gestern gestellt, wird geprüft », Lohnabrechnung « Vom Büro bereitgestellt am … ».
5. **D25** : toucher Team montre les chats, même après un formulaire laissé ouvert.

**Attention pour la suite :** ne pas écrire une clé en toutes lettres dans `planUngelesen.js`. `echtzeit-karte.mjs` prendrait ce fichier pour un lecteur, et chaque écran qui l'importe se rechargerait pour rien.

**Mesure, lectures en 500, 1440 :** Einsatzleiter, Verwaltung, Lohn, Fuhrpark, LN-Management et direction, mêmes écrans avec et sans panne. Certaines adresses ne s'ouvrent pas chez un profil : ces écrans-là ne sont pas mesurés. Les cinq profils ont été joués avant la réunion ; après elle, seulement Lohn (sur f488c3d6fc5) et le GF-Cockpit. Plan seul coupé : Einsatzleiter.
**Reste faux :** la Lage (fichiers de S5, liste envoyée) ; « Keine Woche vorhanden. » dans le LN-Management (fichier figé) ; « Umfang: 0 Einsätze » dans le GF-Cockpit (fichier figé) ; « 0 Wochen insgesamt » dans Stammdaten (fichier figé).

**Tests :** 4 489 fichiers sur f488c3d6fc5, puis 2 108 sur d03056d4a67. 50 rouges, dont 49 aussi sur ta tête ; le dernier (`regler-1213-schirm`) est vert joué seul. Suite entière pas jouée.

## Lot 9 : `c4/ma-sachen-panne3-1223` @ adf1f64717f (PRIS par COORD4)
LN-Management, « Umfang » du GF-Cockpit et compte des semaines des Stammdaten disent « nicht geladen / nicht gelesen » au lieu de 0. Vu à 1440 et 360, plan coupé puis lu. Lignes nommées dans `src/__tests__/_ma3-nicht-gelesen-1223.js`.

## Lot 10 : `c4/ma-sachen-lage-1223` @ da5e058c008, tête `c4/app-gesamt-next-1223` ab3cbbd9952 intégrée (REÇU ; remplacé par le lot 11, qui corrige aussi deux gardes rouges de ce lot : `n305` et `b3-das-zentrum-liest-nur-was-es-zeigen-darf`)
Affichage seulement : aucun calcul, droit, clé ou migration.
1. **La Lage en panne** : plan absent, « Keine offenen Aufgaben », « Heute zuerst », les compteurs, les portes (Anträge, Bestätigungen, Leistungsnachweise, Nachrichten), le soir, les Ketten, les tuiles du profil, le Leitstand et le Vorausblick. Chaque porte ne dépend que de sa propre lecture ; un nombre lu reste.
2. **Fahrgemeinschaft** : Probleme et Statistik. **Material** : Lager & Bestand. **Datencenter** : tuiles, compteur Dossiers, liste vide.
3. **Déjà justes, rien à changer** : tous les sous-écrans du Fuhrpark, de Tanken et de la Disposition (Wochenplan, Übersicht, Bilanz, Postfach, Notation, Tagesübersicht).

**Avec S5 :** fusionner sa branche entière donne environ 70 conflits hors de ce lot. Essai fichier par fichier sur la partie Lage : ce lot n'ajoute aucun conflit. Point 2 pas essayé avec sa branche.

**Mesure, lectures en 500 :** Lage à 1440 chez six profils, à 360 chez trois (direction, Einsatzleiter, Verwaltung). Fahrgemeinschaft et Material à 1440 et 360, Datencenter, Fuhrpark et Disposition à 1440, chez la direction seulement. Restent affichés et vrais : « Bleibt offen 0 » (liste de l'appareil) et « keine Momentaufnahme » dans la Wochenbilanz. Les fenêtres qui s'ouvrent depuis ces écrans ne sont pas mesurées.
**Tests :** 2 244 fichiers voisins, 17 rouges ; 16 sont aussi sur la tête sans ce lot. Le dernier (`kein-falsches-gruen-basis-km-1219`) a été rouge une fois dans la série, puis vert seul et vert avec les autres ; cause pas trouvée. Nouveau test : `lage-nicht-gelesen-1223`. Suite entière pas jouée.

## Lot 11 : `c4/ma-sachen-fenster-1223` @ c6736a6237b, tête `c4/app-gesamt-next-1223` 084f3df40cb intégrée (PRÊT À REPRENDRE, contient le lot 10)
Affichage seulement : aucun calcul, droit, clé ou migration.
1. **Fenêtres en panne** (Material, Tanken, Fuhrpark, Fahrgemeinschaft, Datencenter, Disposition) : environ 95 phrases « keine … », les « 0 » et les coches vertes d'une source non lue disent « – » ou « Gerade ist nicht alles geladen. Hier kann etwas fehlen. ». Chaque phrase suit sa propre lecture. La Quartalsbilanz ne dit plus « Kosten 0 €, kein Erlös » ni « 0 Tage geplant ».
2. **Krank** : après le retrait, seul « zurückgezogen » se lit (avant : « Eingereicht » et « noch nicht bestätigt » à côté). Un refus d'envoi se lit en pleine largeur au téléphone.
3. **Meine Unterschriften** : un document fini dit « Fertig unterschrieben. Du musst nichts mehr tun. », sans bouton mort ni « verkettete Version ». Le bureau garde ses phrases.
4. **Forme** : dates, nom du véhicule sur deux lignes, bouton du vocal rond.

**Mesure, lectures en 500, 1440 :** direction et Einsatzleiter, une fois sans et une fois avec la panne ; environ 500 fenêtres ouvertes. Celles qui n'existent plus en panne n'ont pas été comparées. La phrase de la Quartalsbilanz est prouvée par le test, pas revue à l'écran. Points 2 à 4 vus à 360, le document et le véhicule aussi à 1440.
**Tests :** 5 437 fichiers, 80 rouges, les mêmes sur la tête sans ce lot. Les derniers changements (Quartalsbilanz) : fichiers voisins seulement. Suite entière pas jouée.

## Lot 12 : le tout sur h98 (24.12.)
Branche `c4/h98-ma-sachen-1224` @ 6233dcfbf68, réunie avec `c4/h98-suite-1224` @ 55c4988151f. Pas encore rejugé par MA-RECETTE.
- S8, S9 Tanken (661f12af972) · S10 Fahrgemeinschaft au Profil (3f39785aca6) · S11 déjà juste · S12 bureau (7bd62b89a06, puis « STELLUNGNAHMEN (0 offen) », 6233dcfbf68).
- « Meine Unterschriften » : une lecture tombée se dit.
- Vu à l'écran, une lecture coupée à la fois : Tanken, Profil, Material, Anträge, chats à 360 ; Lage, Notation, Fahrgemeinschaft à 1440.
- Bancs : 266 fichiers, 5 173 verts, 32 rouges, les mêmes que sur la base. Chromium-headless ne démarre pas ici : non jugé.
- Remis à MA-1 : Stunden dit « 0 Einsätze » et « +0:00 h » quand les confirmations ne sont pas lues.
- Remis à SRV2 : chats tombés, environ 190 lectures d'un coup, reprises environ 15 s après.

## Lot 13 : matin du 24.12. (quatre branches, toutes dans FILE-LOTS-1224.md)
- `c4/h98-tunnel-1224` @ 2b83f130c30 : panne du serveur, nouvel essai après 2, 4, 8, 10 s, tout de suite au retour du réseau ou de l'app. App Mitarbeiter complète 6 à 8 s après le retour, 38 demandes par seconde au plus (138 avant). Clé `netz:lese_bremse_1224`, déjà allumée.
- `c4/ma3-ecrans-1224` @ 8a9d5909807 et `c4/ma3-tank-material-1224` @ c246dc4469d : ordre du Chef, écrans remis (inventaire : ECRANS-MA-3.md) ; « Abbrechen » vide le brouillon Kraftstoff.
- `c4/ma3-beleg-ehrlich-1224` @ 6bbe5a175eb (contient c246dc4469d) : J1 et J8 de MA-RECETTE. Vu dans l'app à 360, réseau coupé puis revenu : Urlaub, Krank, Gespräch, Sonstiges et Tausch disent « Noch auf deinem Telefon », puis la phrase normale à l'arrivée. Vorschuss, liste courte : prouvé par le test, pas vu à l'écran. 198 fichiers voisins verts après réunion avec h152.

## Lot 14 : 24.12., serveur en panne et Rückfrage (trois branches, toutes dans FILE-LOTS-1224.md)
- **Tankbeleg** (en production depuis 13:28, zug5) `c4/ma3-beleg-sicher-1224` @ 5a88c66025b (la même chose réunie avec zug3 : d9e453dce77), clé `tank:beleg_ausgang_1224` à allumer avec le lot. Serveur entièrement en 503, app fermée puis rouverte : le Beleg part seul, une fois, 12 s après le retour (390). Téléphone partagé (360) : l'autre personne ne voit rien et n'envoie rien ; il part quand la première se reconnecte. Une photo en attente porte maintenant son compte. Clé éteinte : perdu, comme aujourd'hui.
- **Meldungen** `c4/ma3-meldungen-panne-1224` @ fcbf5f41a99, sans clé. Arrivés seuls après le retour : Unfall 9 s (app fermée et rouverte), Schaden 8 s, Bautagebuch 6 s, signature PSA 12 s (360) ; Tagesbericht de l'Einsatzleiter 27 s (1440). Vu avant la réunion avec h198.
- **Rückfrage** `c4/ma3-rueckfrage-1224` @ 4f735eae4d3 (sur zug5), sans clé. Le serveur ne permet pas au Mitarbeiter de répondre dans l'Antrag. « Antworten » ouvre donc la bonne conversation : Lohnbuchhaltung pour un Vorschuss, Disposition pour un Tausch ; la liste dit « Rückfrage — wartet auf dich ». Vu à 360 et 390.
- **J1, le dernier reste** `c4/ma3-beleg-satz-1224` @ 811be327bb2, sans clé : sans réseau, le bandeau disait « Beleg gesendet » avant l'arrivée. Corrigé, vu à 360. Réseau lent (4 s par envoi) : « Beleg gesendet » et « Beleg erhalten » viennent après l'arrivée, rien à corriger.
- **Frein de lecture** 98f65b68e6d et 2b83f130c30 : déjà en production, plus rien à en tirer.
- **Vorschuss sans réseau et serveur en 503** (360) : gardé, « wartet auf Netz », arrivé en 1 s et 28 s. Rien à corriger.
- **Pas vu à l'écran, prouvé par essai :** remise de Material, Profil, canal et réactions du Chat en panne.

**Reste ouvert :**
- « Die Gesamtschleife ist noch nicht gelesen » reste environ 2 min après une panne, clé allumée ou éteinte (donné à Z2).

## Lot 15 : Josan-Assistent dans l'app du Mitarbeiter, au téléphone (24.12., ordre du Chef de 13:19)
Base c4/zug11-stand-1336, monde inventé, phrases tapées dans l'app : un Sakra qui conduit à 360, puis passager, nuit et compte tout neuf à 390.

**Vingt questions : 15 justes, 5 ratées.** Justes : demain, où, avec qui, qui monte, heures de décembre, Überstunden (renvoie au Blatt Stunden), Urlaub genehmigt, reste d'Urlaub, samedi, prochain jour libre, Unterkunft, Tankbeleg, argent (dit que la date n'est pas dans l'app), Material, Führerschein.
| Ratée | Josan répond | À qui |
|---|---|---|
| Was mache ich nächste Woche? | des passages de Handbuch | S1 |
| Muss ich heute noch etwas machen? | pas compris | S1 |
| Wer ist mein Chef auf der Baustelle? | des passages de Handbuch | S1 |
| Mit welchem Auto fahre ich morgen? | qui monte, pas le véhicule | S1 |
| Wann muss ich losfahren? | le trajet déjà fait ; l'heure seulement plus bas | S1 |
| en plus : Wen rufe ich an, wenn ich mich verspäte? | pas compris | S1 |
| en plus : Wo ist mein Leistungsnachweis? | les Nachweise du profil | S1 |

**Dix ordres : 4 compris, 6 ratés.** Compris : krank, morgen krank, Tankbeleg, Handschuhe. Ratés, tous à S2 : Urlaub vom … bis …, Vorschuss 200 €, später kommen, Abweichung, Nachricht an die Disposition, Schicht tauschen. S2 les fait dans c4/josan-auftraege-voll-1224.

**Corrigé ici**, `c4/ma3-josan-telefon-1224` @ 23a5e8f2fd3, sans clé, sans migration :
- « Melde mich für morgen krank » ouvrait la Krankmeldung à AUJOURD'HUI. Elle s'ouvre au jour dit. Pareil pour lundi, et pour Urlaub.
- « Ich brauche neue Handschuhe » : le mot est écrit dans le formulaire.
- Tankbeleg : l'onglet Tank s'ouvre, plus l'ancien Kraftstoff sous Anträge.
- Après un ordre, on ne voyait que « Ja, ausführen ». Le titre et le jour sont maintenant à l'écran. Une fois sur quatorze, l'ancien défilement est revenu ; cause pas trouvée, plus jamais revu ensuite.

**Ordres de S2 retapés dans l'app** (dc9e8ff4b, 360 et 390) : les six ratés marchent, avec un vrai « Ja », et la base inventée a bien reçu Krank, Urlaub, Vorschuss, message, Abweichung et Anliegen ; le Tausch complet dit « durchgeführt ». Restent chez lui : la phrase « Die Spur im Verlauf konnte nicht geschrieben werden » après chaque ordre, et « Kommt an : Teamleitung » pour les Handschuhe alors que ce sont Geschäftsführung et Administrator qui reçoivent la cloche. Pas vus : le Tankbeleg avec photo et « Ja, rückgängig machen ».

**Questions de S1 retapées dans l'app** (52cde28ba05) : 22 justes sur 22 à 360 (les vingt et les deux ajoutées) ; les sept corrigées sont justes aussi pour un passager et un compte tout neuf à 390. Restent de petites choses, envoyées à S1 : « 3 davon dringend » avant « 6 offen », « dringend » deux fois.

## Lot 16 : réseau lent, coupure au milieu, deux appareils (24.12., audit serveur F2)
`c4/ma3-netz-mitte-1224` @ 355ec52ffa6df42fa15480c6b30628893cc5cb80, clé `ma:zwei_geraete_1224` (éteinte), aucune migration. App montée à 360, 1,5 Mbit/s et 300 ms, monde inventé.

| Trouvé | Maintenant, clé allumée |
|---|---|
| Krank, Urlaub et Tankbeleg faits sur deux appareils : deux lignes | une seule |
| Zusage faite sur deux appareils : bloquée en file, sans fin | elle part |
| Avis d'arrivée du Team perdu pendant une coupure | gardé, renvoyé seul |
| Rien ne disait que c'était parti | « Alles gesendet. Deine Eingaben sind angekommen. », seulement après la réponse du serveur |
| App rouverte une heure après : l'écran de connexion ne disait rien | il dit que des saisies attendent ; tout part après la connexion |
| Index des fichiers écrit sans compte : garé pour toujours | jamais écrit sans compte |

Joué après correction : Bestätigen, Feierabend, Krank, Urlaub, Tankbeleg et Bautagebuch avec photo, message, Anwesenheit du Team ; app fermée puis rouverte, et deux appareils. Tout est arrivé une fois. Schicht starten : vu sur le bâti d'avant.
- « Hat gearbeitet » et « Tagesbericht » sont des écrans du bureau (Z3). Au téléphone j'ai joué « Präsenz deines Teams melden » et le Bautagebuch.
- Un message tapé deux fois reste deux messages.
- 390, clé allumée, clair et sombre : huit gestes, avec deux appareils et avec l'app fermée puis rouverte, tout arrive une fois. Images : bilder-ma3/01-leiste-390.jpg, 02-anmeldung-390.jpg. (Corrigé le soir : l'app du Mitarbeiter a une version sombre, par Profil, « Dunkel ». Mes deux images d'alors étaient toutes les deux claires.)
- Pas joué : la clé éteinte à l'écran (seulement par essai).

**Trouvé, pas dans ce lot :** deux Bautagebuch différents de la même Schicht sur deux appareils. Le plus ancien, parti après la coupure, remplace le texte et la photo du second sans un mot. Corrigé dans un lot à part, `c4/ma3-bautagebuch-zwei-1224`.

## Lot 17 : Bautagebuch écrit sur deux téléphones (24.12.)
`c4/ma3-bautagebuch-zwei-1224` @ a5e2dcb8d58ae624bd81fcf42ffca58a8a95711d, contient le lot 16, même clé `ma:zwei_geraete_1224`, aucune migration.

Avant d'envoyer la feuille, l'app relit l'entrée du jour et réunit les deux. Vu dans l'app à 360, monde inventé :
- premier téléphone sans réseau, le second écrit, le premier revient : deux textes et deux photos au serveur, et la feuille le dit ;
- deux téléphones avec réseau, Wetter différent : le plus récent reste, « Wetter: Regen statt sonnig. » ;
- feuille rouverte et une ligne corrigée : la correction remplace, rien en double ;
- feuille en attente, app fermée puis rouverte : partie seule, une fois, réunie avec ce qui était déjà là.

Limite : si les deux envois arrivent dans la même fraction de seconde, le dernier peut encore remplacer l'autre ; l'ancienne valeur reste dans `korrekturen`. Il faudrait le faire au serveur.

## Ordres de Josan au téléphone, rejoués (24.12., c4/josan-auftraege-voll-1224 @ 52e620991154, 360)
Tous justes, base relue après chaque « Ja » :
- « Ich bin seit gestern krank » : 23. au 24.12. ; « Ja, rückgängig machen » dit « Zurückgenommen », et la demande a changé dans la base (son statut n’a pas été relu).
- « Melde mich für morgen krank », puis « nein, am Montag » : la carte passe au 28.12.
- « Lade meinen Tankbeleg hoch: 40 € » : après « Ja », « Foto auswählen », et le Beleg est au serveur.
- Le même, réseau coupé pendant l'envoi : Josan dit « Noch nicht auf dem Server », et le Beleg part seul, une fois.

## Lot 18 : Stunden et Anwesenheit sans réseau (24.12.)
`c4/ma3-stunden-zwei-1224` @ 35a9aa8dd5a9409cea4c81ecd901b5e9d1f4d8c7, sur zug31, clé `ma:zwei_geraete_1224`, aucune migration.

Avant : un Mitarbeiter entre ses heures sans réseau ; pendant ce temps un collègue entre les siennes. Au retour du réseau, sa saisie restait bloquée sur le téléphone, pour toujours. Pareil avec deux téléphones.
Maintenant, vu dans l'app à 360, monde inventé :
- un collègue a écrit entre-temps : les deux saisies sont au serveur ;
- le premier téléphone, plus ancien, revient après le second : la saisie la plus récente reste ;
- le premier téléphone est le plus récent : sa saisie remplace l'ancienne, et l'app dit « Alles gesendet. Du hattest zweimal eingetragen, es gilt deine neuere Eingabe. »
- en cas de doute (pas d'heure de saisie), rien n'est remplacé : la saisie reste en attente, comme avant.

Essais : 21 pour la règle, 156 fichiers du magasin. Deux rouges (`praefixliste`) sont aussi sur zug31 sans ce lot. La grande série n'a pas été jouée pour ce lot.

## Lot 19 : Leistungsnachweis et Material, sans réseau et sur deux téléphones (24.12.)
`c4/ma3-ln-zwei-1224` @ 0e2795239f9ee786b3bb3ab779d4e002808c4884, contient le lot 18, clé `ma:zwei_geraete_1224`, aucune migration. Vu à 360, monde inventé.
- LN sans réseau : arrive seul, une fois. (J'avais annoncé un refus : c'était mon banc, qui bloque le service worker. En vrai, l'outil PDF est déjà sur le téléphone.)
- LN de deux téléphones : le plus récent reste, dans les deux ordres. Avant, le plus ancien gagnait en silence. Accepté par le bureau : il reste (par essai seulement).
- Material zurückbringen : arrive seul ; si les deux téléphones rendent tout, le serveur refuse le second et le total reste juste. Deux retours partiels du même nombre restent deux : le bureau voit les deux photos et décide.
- Verlust melden, Übergabe annehmen : partent seuls au retour du réseau.
- Pas joué : une Übergabe acceptée sur un téléphone et refusée sur l'autre ; 390.

## N7, gestes du Mitarbeiter par Wily (24.12., 360, base relue)
Avec réseau, après « Ja » : Krank, Urlaub, Schicht bestätigen, Ist-Zeiten, Abweichung, Tausch, Material nicht erhalten, Vorschuss, message à la Dispo, Verspätung, Leute anfragen : tout est écrit. Le retour marche partout où la carte le propose, sauf « Material nicht erhalten », refusé par le serveur : migration écrite, numéro demandé.
Réseau coupé au moment du « Ja » : avant, rien ne partait et il fallait redire oui. Maintenant l'ordre attend sur le téléphone, la carte dit « wartet auf Netz », et il part seul, une fois. Joué pour les dix gestes, à 360 et 390, aussi app fermée puis rouverte et sur un autre onglet : base relue, tout est arrivé une fois. Pas pour le Tankbeleg (il faut choisir une photo).

## Branches poussées, essais en cours (24.12, 20:00)
- `c4/ma3-wily-ja-netz-1224` @ 0a96b9aa34c0 (contient les lots 18 et 19), clé `ma:zwei_geraete_1224` : le « Ja » sans réseau.
- `c4/ma3-material-zurueck-1224` @ 2fc16fd3e5e1 (sur zug32), migration 20261224010200 : reprendre sa propre annonce « Material nicht erhalten », tant que le Lager n'a pas remis l'article (ce contrôle est dans l'app). Essai avec la base : Mitarbeiter, collègue, Lager, inverse : verts.
- `c4/ma3-bautagebuch-stand-1224` @ ba42ac8db84b (sur zug32), migration 20261224011400, clé `ma:zwei_geraete_1224` : deux Bautagebuch envoyés dans la même fraction de seconde, aucun ne remplace l'autre. Essais du client et de la base : verts.
- `c4/ma3-wily-gesten-1224` (sur 4354c6fbc7f de MA-1) : « Schicht ist ok, ich komme » confirme, en six langues ; un ordre à qui il manque un nombre dit « Es fehlt noch etwas » au lieu de « so nicht möglich ».

## Soir du 24.12 : tous les lots
| Lot | Tête | À savoir |
|---|---|---|
| Material « nicht erhalten » reprise | 86a4d8e05f6 | migration 20261224010200 |
| Bautagebuch, même seconde | bb49dae3a77 | migration 20261224011400 ; joué par essai avec la base, pas à l'écran |
| PSA sur deux téléphones | 8fea2100d94 | le premier téléphone restait bloqué pour toujours |
| « Ja » à Wily sans réseau | 111a05c8d0b | « Vor Ort » et « Feierabend » gardent l'heure du geste |
| Gestes de Wily | 5512d28e625 | sur la branche de MA-1 |
| Wily au micro, la journée | 1406bce8c57 | sur le précédent |

Les six se fondent ensemble sur zug33 (9819ec171f8) sans conflit ; c'est ce bâti-là que j'ai joué.

## Saisies du téléphone, réseau coupé (ordre de COORD, 17:33)
| Saisie | Coupure | App fermée puis rouverte | Deux téléphones |
|---|---|---|---|
| Stunden, Anwesenheit | arrive une fois | oui | la plus récente reste |
| Tankbeleg, Krank, Urlaub | arrive une fois | oui | une seule ligne |
| Leistungsnachweis | arrive une fois | oui | le plus récent reste |
| PSA bestätigt | arrive une fois | oui | une seule reste |
| Schaden avec photo | arrive une fois, photo attachée | oui | deux Meldungen, chacune une fois |
| Photo dans le chat | arrive une fois | oui | deux messages restent deux |
| Material : retour, Verlust, Übergabe | arrive une fois | retour : oui | total juste ; Übergabe acceptée ici et refusée là : la première réponse reste, l'autre téléphone le lit (lot 21) |
| Kontrollbogen, signature | arrive une fois, avec l'heure du geste | oui | une seule signature |
| Checkliste, signature | arrive une fois, avec l'heure du geste | oui | une seule signature |

## Journée à 360 sur zug33
Six écrans, Mitarbeiter et Sakra, clair et sombre : aucun débordement, aucune erreur, aucun « nicht gelesen ». Au micro : quinze phrases, voir le lot « Wily au micro ». Deux questions données à MA-1 : « Welche PSA brauche ich? », et la phrase inconnue qui cite les questions du bureau.

## Lot 21 : une Übergabe à laquelle un autre téléphone a déjà répondu (24.12.)
`c4/ma3-uebergabe-sagt-1224`, sur le train 34. Sans réseau, la personne touche « Alles annehmen » ; entre-temps, un autre téléphone refuse. La première réponse arrivée reste, c'est juste. Mais le premier téléphone ne le disait jamais : la carte disparaissait et le refus restait caché. Maintenant l'écran Material montre l'article, « Deine Antwort zählt nicht: „Alles angenommen“. Es gilt die Antwort, die zuerst da war: „Abgelehnt“. », avec « Verstanden ». Joué à deux téléphones à 360, et la carte à 390. Rien ne change pour qui n'est pas dans ce cas.

## Plan senden, téléphone hors ligne, bureau, renvoi (demande de COORD)
Joué de bout en bout au banc (bureau 1440, téléphone 360), monde inventé :
1. semaine pas envoyée : « 15 / 15 haben den Plan noch nicht erhalten » ; envoi : 14 partent, 1 est retenu pour un Nachweis abgelaufen, et l'écran le nomme ;
2. le téléphone est coupé : Kommunikation → Bestätigungen montre la personne, « 5 offen · Plan gesendet vor 1 min » ;
3. « Alle erinnern » : « Stufe 2 · 1× erinnert » ;
4. l'heure du lundi change : « Änderung an 3 », exactement les trois de cette Schicht ; le renvoi ne va qu'à eux ;
5. le téléphone revient : le lundi à la nouvelle heure, les trois messages chacun une fois, « Wochenplan bestätigen » ; les cinq réponses sont dans la base et le bureau passe à 1/15.
Rien à réparer. À savoir : le bureau voit qui n'a pas répondu, pas si le téléphone est coupé. Au banc, le bureau s'est mis à jour en revenant sur la fenêtre ; le canal en direct n'existe pas au banc, donc pas jugé.

## Lot 22 : les sept phrases laissées par MA-2 (24.12.)
`c4/ma3-sieben-reste-1224`, sur le train 34. Quatre étaient déjà bien répondues (les trois « wer schuldet einen Beleg » nomment la personne ; « kriegen wir den Auftrag gestemmt » dit si des Leute sont frei). Trois réparées : « is am caddy noch was kaputt gemeldet », « GSM-R 7 verloren gegangen, bitte vermerken », « schreib den mitfahrern dass es morgen um fünf losgeht ».
Défaut trouvé en plus : « sag den Mitfahrern, dass … » envoyait l'heure du plan et perdait les mots dictés. Maintenant ils partent : « Bitte beachten, dass es morgen um fünf losgeht ».

## Les boutons du Mitarbeiter dits à Wily (24.12., branche `c4/ma3-wily-knoepfe-1224`, a59b7276a8c)
Compte : 62 boutons et gestes de l'app du Mitarbeiter. Une carte : 14 au départ, 22 après le premier morceau, **61 maintenant**. Le 62e, « Ich kann morgen nicht arbeiten », demande d'abord « Bist du krank? », comme avant.
Dans ces 61, dix ouvrent le bon endroit au lieu d'écrire : signer, photographier le Leistungsnachweis, déposer un document, changer la langue, le réveil, confirmer un Aushang ou une Aufgabe. C'est la main de la personne qu'il faut.

| Ce qu'on dit | Ce qui part après le « Ja » |
|---|---|
| Krankenschein gilt bis 30.12. | la photo, sur la Krankmeldung ouverte ; plus long, elle est prolongée du lendemain ; sans elle, une Krankmeldung jusqu'au jour dit |
| Meine Stunden vom Dienstag sind falsch · Am Montag … der Tag fehlt | la Reklamation ou la Nachmeldung |
| urlaub doch nicht, mach weg den antrag | son propre Antrag, tant que personne n'a décidé |
| Ich kann am Samstag arbeiten · keine Zeit | la Verfügbarkeit, avec retour |
| Tankgeld, Anfrage zurück, Beleg verloren, Notfall · Material annehmen, ablehnen, zurück, verloren | les dépôts des feuilles Tank et Material |
| Panne, Schaden · Auto für morgen · Heizung kaputt · Arbeitsunfall | Fuhrpark, Unterkunft, Verbandbuch |
| neue Telefonnummer, Adresse, Notfallkontakt | sa ligne des Stammdaten, avec retour |
| sag Linus … · schreib meinem Team … · Eva ist nicht da · Problem: … | privater Chat, chat de la Schicht, Anwesenheit, Disposition |

Joué au téléphone, 360 px, monde inventé : 16 phrases, 14 « Ja » qui écrivent juste dans la base du banc. Le banc a montré deux défauts, réparés : l'heure lue deux fois arrêtait le « Ja » d'un accident ou d'une panne ; une Rückgabe déjà partie était proposée une seconde fois. Tankgeld sur une Baustelle sans adresse exacte : Wily le dit et envoie à la feuille Tank.
Essais : 5 464 verts ; cinq fichiers rouges parce que des fichiers docs manquent dans l'arbre de travail, pareils sans ce lot.

## Suite : la tête 6588d11730d (24.12., 23:50, sur c4/zug40-stand-2306)
La ligne de `unterwegs.js` réglée dans le train 40 est vérifiée avec les 62 boutons : chacun donne sa carte ou ouvre son endroit, sauf « Ich kann morgen nicht arbeiten », qui demande d'abord « Bist du krank? ».

**Pourquoi certains boutons ouvrent l'écran au lieu d'écrire**

| Bouton | Pourquoi |
|---|---|
| Leistungsnachweis | il faut la photo du papier signé, sur la bonne Schicht |
| PSA unterschreiben, Unterweisung | il faut la signature du doigt |
| Dokument einreichen | il faut le fichier et la date d'expiration |
| Wecker | c'est le réveil du téléphone ; l'app donne seulement le fichier de l'agenda |
| Aushang gelesen, Aufgabe erledigt, PSA vollständig | faits dans le lot suivant : ils s'écrivent maintenant |
| Sprache | l'app n'existe qu'en allemand ; Wily le dit, au lieu d'envoyer au profil |

**Sans réseau (téléphone, 360 px, clé `ma:zwei_geraete_1224` en plus)**

| Dit sans réseau | Pendant la coupure | Au retour |
|---|---|---|
| Verfügbarkeit, Problem, Telefonnummer, Reklamation | rien n'est écrit, « Kein Netz » s'affiche | tout arrive en base |
| Nachricht an Kollege, an das Team, Unfall, Unterkunft | pareil | tout arrive |
| Krankenschein avec photo | la photo est choisie au « Ja » et gardée | la Krankmeldung part avec son fichier |
| Panne, Material (la lecture manque) | la phrase devient un message à la Disposition | le message arrive |

**Phrases neuves** : 238 écrites à la main (dialecte, allemand cassé, corrections en cours de phrase, ordre sans verbe, 3e personne, sécurité). 201 trouvent leur carte du premier coup ; les autres reçoivent surtout une question juste ou « Meinst du … oder … ? ». Une déclaration qu'aucun geste ne reconnaît devient une carte « Nachricht an das Büro », jamais une réponse fausse.
Joué au téléphone sur cette tête : 6 phrases, 5 justes et écrites en base ; « i kann am samstag schaffe » lisait le plan, réparé au lot suivant.
Essais : 5 473 verts, 7 rouges. Rejoués sans ce lot : audit-schirm (5 écrans), styles.js 21 440 lignes et trois listes « kraftstoff » de ma2-sprache sont rouges pareil sur le train 40 ; « I'm done with this company » est à MA-1 ; un essai du Glossar et trois fichiers vt-lns ne trouvent pas leurs docs dans l'arbre ; regles-ecran-app-1219 n'est pas jugé : il lisait l'historique git en ligne sans finir, je l'ai arrêté.

## Les phrases du Mitarbeiter, trois séries neuves (25.12., tête 9727c462887, sur c4/zug42-stand-0010)
Quatre fautes étaient déjà en ligne :

| Dit | Avant | Maintenant |
|---|---|---|
| Ich bin seit dem 4. Januar krank | Krankmeldung pour l'année d'après | le jour dit, jusqu'à aujourd'hui |
| Ich habe am 5.1. von 7 bis 15 Uhr gearbeitet (jour passé) | l'année d'après, ou la Schicht d'aujourd'hui | la Schicht de ce jour |
| Ich kann am Montag nicht kommen | « du kommst heute nicht », et les deux boutons perdaient le lundi | lundi, aussi dans les deux boutons |
| Sakra kommt eine Stunde später | « ich komme später » : la personne se déclarait en retard | un message au bureau |

Règle générale ajoutée : qui **annonce** quelque chose reçoit une carte, plus un renseignement, plus « Dann melde ich nichts ». Une question reste une question.
Nouveau à la voix : Aushang gelesen (avec retour), Checkliste et petite Aufgabe, « Meine PSA ist vollständig » (avec retour, fonction de MA-TELEFON).

**Mesure avant réparation**, sur des phrases écrites sans regarder le code :

| Série | Phrases | Bonne carte | Bonne question | Ratées |
|---|---|---|---|---|
| 25.12., la deuxième | 72 | 46 | 12 | 14 |
| 25.12., la quatrième | 58 | 39 | 5 | 14 |

Le but de 95 sur 100 n'est donc pas encore tenu sur des phrases jamais vues. Après réparation, ces phrases passent, mais elles sont maintenant connues : seule une série neuve ou l'examen de Z0 dit le vrai chiffre.

Joué au téléphone, 360 px, vraie porte du serveur au banc : Aushang, Checkliste, PSA, Krankmeldung du 22.12. au 2.1., Verfügbarkeit, heures corrigées d'hier, message, Problem : huit écritures justes. « Ich kann am Montag nicht kommen » : bonne réponse.
Essais : 5 590 verts, 13 rouges à la grande série ; deux étaient à moi, réparés depuis. Les autres sont rouges pareil sur le train 42 sans ce lot (dix), ou cherchent un fichier docs absent de l'arbre.
**Le train 42 ne se construit pas** : 461 fichiers dans assets/, limite 460 dans public/sw.js. Signalé à COORD à 00:39 ; ce lot n'ajoute aucun fichier.

## Mots clairs et phrases restantes (25.12., tête 7fd37efae955, sur c4/zug43-stand-0045)
| Rappel du Mitarbeiter | Avant | Maintenant |
|---|---|---|
| Krankenschein | AU-Bescheinigung fehlt noch | Dein Krankenschein (AU) fehlt noch ; « Bitte schick ein Foto vom Krankenschein. » |
| Schicht | Neue Schicht zugewiesen — bitte bestätigen | Neue Schicht für dich. Schau sie dir an und sag Ja oder Nein. |
| Tanken | Tankbeleg fehlt — bitte einreichen | Dein Tankbeleg fehlt ; combien il a reçu, et quoi envoyer |
| Material | Material-Rückgabe fällig | Bitte gib das Material zurück ; Bring es bitte ins Lager. |

Une cinquantaine de titres ; ce qui n'est pas dans la table reste mot pour mot. Seul l'affichage du Mitarbeiter change (`src/modules/notifications/klareWorte1225.js`) : en base, rien ; au bureau, rien. **Reste** : l'avis qui s'affiche sur l'écran verrouillé du téléphone garde l'ancien texte, il est écrit par le serveur (push-dispatch).
Wily : « lädt gerade nicht » au lieu de « ist gerade nicht gelesen », « Arbeitszeit (Ist-Zeit) », « Schutzausrüstung (PSA) ».

Les 14 ratées par genre : nouvelle racontée sans ordre 5, chose prise pour une personne 3, jour sans mois 3, question courte 2, auto pris pour chantier 1. Réparées.
Mesure avant réparation, séries neuves : 49 phrases → 34 justes ; 43 phrases → 35 justes ou bonne question.
**Examen de Z0 sur le 43, sans IA : 27 justes sur 60.** C'est le vrai chiffre. Suite en cours, les deux cartes dangereuses d'abord (la question « mon Krankenschein est arrivé ? » et « voici la photo du médecin » ouvraient une nouvelle Krankmeldung).

## Examen de Z0 sur le train 43 (25.12., tête f48ac52509a)
Les 61 phrases ratées rejouées. Lues maintenant par le sujet, puis le jour, sans regarder l'ordre des mots (`voll1224/maFrage1225.js`).

| Genre | Avant | Maintenant |
|---|---|---|
| Question ou photo du Krankenschein | nouvelle Krankmeldung pour aujourd'hui | « Ist mein Krankenschein angekommen? », ou envoi de la photo |
| Krank, Schein kommt morgen | malade demain | malade aujourd'hui |
| Dates et heures en lettres | pas lues | 08.02. bis 19.02., bis 18 Uhr, morgen um 4:30 |
| Jour demandé | aujourd'hui | le jour dit ; pour des heures, le dernier de ces jours |
| Autre Baustelle, G25, SiPo-Ausweis | la sienne, d'autres Nachweise | « steht nicht in deinem Plan / Profil », et qui le sait |
| Kleinwagen 8 abîmé | carte sur sa propre voiture | message au bureau |

Ce que l'app ne sait pas, et Wily le dit : le salaire d'un autre, l'argent de la firme, la pointure, où se garer, pourquoi le salaire a baissé, si les vêtements sont arrivés.
Phrases à deux demandes (« heute keiner holt mich, ich fahr mit eigene auto, sag <Kollege> … ») : Wily dit « Das sind zwei Sachen. Womit soll ich anfangen? » avec deux boutons (93ce8fdbc99). Le montant du Feiertagszuschlag est dit (3c2a88736c7).
Ces phrases sont maintenant connues : seul le prochain examen de Z0 dit le vrai chiffre.

## Examen neuf de Z0 (25.12., 02:39, tête du 43) : 17 justes, 5 bonnes questions, 27 fausses sur 60
But non atteint. Ordre : les 12 cartes dangereuses (véhicule nommé remplacé par celui du jour, Feierabend au lieu d'Urlaub, stumm sans heure), puis le reste.

## Réparation (25.12., 2ca04b35cf5)
Les 37 phrases ratées de Z0 sont relues une par une : toutes ont maintenant la bonne carte ou une réponse honnête.
Deux listes neuves écrites par moi (70 et 71 phrases), lues avant réparation : environ 50 justes sur 70 dans chacune. Réparées depuis. Le vrai chiffre reste celui d'un examen neuf ; 95 sur 100 n'est pas prouvé.
Restent sans réponse sûre : Weihnachtsgeld, Betriebsferien, première Baustelle après Neujahr, heure de la Heimfahrt.


## 25.12. — Teamleiter, « krank » au bureau, phrases d'apprentissage
- Fait : c4/ma3-wily-lesen-1225 adab4c284b2 (À poser). Bureau : « krank », Urlaub sans jours et Material ouvraient un formulaire qui n'existe pas dans ce profil et disaient « durchgeführt » ; réparé pour tous les profils du bureau.
- 656 phrases écrites (ordre de COORD) : 525 dans scripts/wily-lernsaetze-1225/saetze-ma3.json pour MA-1, 131 tirées au sort pour Z0 (bilder-ma3/pruefung-lernsaetze-ma3-1225.json).
- Reste chez le Teamleiter : « wer hat morgen führerschein » non connu ; « funkgerät kaputt » propose Einsatzleitung ou Materialwirtschaft (il n'a pas le droit de l'écrire lui-même).
- Sans réponse dans l'app : Weihnachtsgeld, Betriebsferien, heure du retour.
- Accidents (oui de COORD) : fe06c35dd84, règle large notfall1225.js. Reste : « ich gehe blut spenden morgen » donne 112 de trop chez l'ouvrier.
- Accidents en fr, en, tr, pl, ro et sans réseau : 51bb32f6293 (À poser). Pas joué : application ouverte à froid sans réseau ; voix étrangère sur un vrai téléphone.

**25.12., 07:55** ① fausses alarmes 112 : rendu, 60ce2878bcd. ② gestes en cinq langues : mesuré (110 phrases, environ 45 mal lues), en réparation dans maStimme/handelnSprachen.

**25.12., 10:10** L'allemand seul (ordre du Chef) : ② cinq langues retiré, gardé de côté au sha b8d65a728f3. Rendu 0d645da81c1 : allemand parlé des chantiers, Mitarbeiter (maBau1225.js) et Teamleiter (teamBau1225.js), retour des heures réparé.
Restes : AZK (l'app ne calcule pas le solde) ; numéro de l'Aufsicht (pas dans l'app) ; « Trag 8 Stunden ein und zeig die Summe » et autres deuxièmes demandes (garde de Z0) ; « wer hat noch nicht angemeldet von meine Leute » (pas le droit) ; Teamleiter : le Bautagebuch ne s'écrit pas encore par une phrase.

**25.12., 11:35** Cloche qui restait au bureau après Rückgängig (S5) : pas de migration. Le refus vient du banc, qui n'a pas notifications = tables et notifications:kv = aus. Avec ces deux valeurs de la carte, toutes les cloches se retirent ou se changent. Numéro 20261224019400 rendu. 3e lot allemand rendu : 8360130985c. En cours : liste neuve de 100 phrases (spr6, tls6), les trous se réparent dans un 4e lot.

**25.12., 12:35** 4e lot rendu : 19c567afe0e. « ich / mein » au bureau pour tous les profils, boutons « Ja, fragen » réparés, 23 phrases de Z0. Restes, Wily le dit : créer un compte, réunir deux fiches, état du Push d'une autre personne, droit de lecture seul sur un domaine, solde AZK, numéro de l'Aufsicht, écrire le Bautagebuch par une phrase.

**25.12., 13:45** 5e lot rendu : e28cf744dfc. Danger sur place avant tout, constatations du Teamleiter vers le bon service, santé d'un collègue jamais dans une tâche, listes neuves spr8 à spr10 et tls8 à tls10 (environ 330 phrases). Trouvé dans le train 51 : deux phrases de la qualité mal lues (« wo muss ich noch gucken ob die maßnahme was gebracht hat », « wer is zuständig für die abweichung am Gleis Beispiel ») ; pas de mon travail.

**25.12., 14:10** 6e lot rendu : aa72bf9a31d. Mesure honnête avant réparation, listes neuves écrites par moi : Mitarbeiter environ 75 bonnes sur 95, Teamleiter environ 40 sur 58. Réparées depuis ; le vrai chiffre vient du prochain examen de Z0. Restes, Wily le dit : heure des trains, règles de la maison, Winterreifen, qui remplace qui, nombre de pièces sur le chantier, date de l'Abnahme. Le Bautagebuch ne s'écrit pas encore par une phrase chez le Teamleiter.

**25.12., 15:00** Comparaison 17.12. / train 53, quatre profils à 390 : une vraie perte, remise (8e290cab925, Kraftstoff). Tout le reste est jugé dans ECRANS-REVENIR-1225.md. Suite : 12 phrases de Z0 (A-COTE-176B.md) et 7 lignes de S5 (REPERTOIRE-RATES-1225.md).

**25.12., 18:10** 7e lot rendu : 7e858f096918 (c4/ma3-teamleiter-1225). Teamleiter en peu de mots (tlAuftrag1225, tlBuehne1225, tlWorte1225), 28 Aufträge Mitarbeiter (maReichB1225). Défauts du banc de Z0 réparés : Loch/Lage, plan et lit, heures et montants perdus, Bautagebuch, baustelle dite par son mot. Trouvé : la maladie d'un autre devenait celle de celui qui parle, fermé. À faire : rejouer le banc, jouer « Ja » et « Rückgängig », liste 7 du Teamleiter (45 phrases neuves).

**25.12., 20:30** 8e lot rendu : 7794e5be884f (c4/ma3-teamleiter-1225), réuni avec S5 3061a05cd619 et Z0 a2a5a5a415bd. Nouveaux fichiers : tlKarten1225, tlMehr1225, tlAlltag1225, maAlltag1225. Les phrases étiquetées pour l'entraînement : src/__tests__/ma3-1224/tl-karten-1225.txt, tl-karten2-1225.txt, tl-karten3-1225.txt. À faire : « kannst du den jungs … stecken » ne passe pas dans l'app montée alors que l'essai la lit ; listes suivantes à l'aveugle.

**25.12., 21:20** 7794e5be884f à 931f5d5ad819 : j'avais écrasé voll1224/maAlltag1225.js (il existait déjà). Réparé en 64ecbd592088 : l'ancien fichier est revenu, le mien s'appelle maBitten1225.js. 29 phrases de plus (fautes de frappe, dialecte) dans tl-karten5-1225.txt et tlVier1225.js. Grande série en cours sur 64ecbd592088.

**25.12., 22:00** 9e lot rendu : 004968fdeddb, remplace 7794e5be884f. Listes : tlVier1225.js, maBitten1225.js, essais tl-karten5-1225.txt et ma-alltag-1225.test.js. Avant de créer un fichier : regarder si le nom existe déjà.

**25.12., 22:30** Tête finale du lot : ece10d1fa50b (remplace 004968fdeddb). Reste : 38 phrases de MA-3b, presque toutes envoyées à la Disposition au lieu de leur carte ; le Teamleiter à l'aveugle, environ 1 sur 3 encore à côté ; « zimmer mit wem » montre l'Unterkunft, pas le nom.

**26.12., 00:35** e3763a0ebc73 : les deux points de SMART-1 réparés (k436, questions sans point d'interrogation), « Ja, fragen » pour les Verträge. SMART-1 prépare la règle commune « Freitag » dit un vendredi, sur le modèle de heuteOderWoche.

**26.12., 02:55** 9227fd364f6d (c4/ma3-smart1-1226) : mon lot et celui de SMART-1 réunis, la règle « Freitag » et les mots coupés par la dictée passent avec mes phrases.

**26.12., 05:50** 608c91ee5b6f (c4/ma3-saetze-1226) : les 60 phrases neuves par profil (Teamleiter, Sakra, Mitarbeiter) sont jouées et réparées, déposées dans wily-examen/SAETZE-MA3-1226.tsv. Reste : « rücken kaputt » juste après « Warum möchtest du tauschen? » peut encore être lu comme la raison ; 37 phrases de MA-3b.

**26.12., 09:00** bff217842fb8 (c4/ma3-gefahr-1226) : lot DANGER, Kind krank, Kunde sperren, 13 classes, rappels, réuni sur zug63c. Vieux essais dont l'attendu a changé : ma-sagt-1226.txt (4 lignes, danger au lieu de « Problem »), tl-karten4-1225.txt (2 lignes), wily-kurzdeutsch-1224 (1) et wily-kurzdeutsch2-1224 (23 lignes, 112 d'abord), notfall-1225 (le texte commence par le 112 au lieu d'être égal), ma-reich (accepte aussi l'avertissement), buehne-werte-1225 (option « draussen »). En cours : les 11 pertes sur la carte (voll1224/ganzeSache1226.js).

**26.12., 09:20** 4c6402d774fd (c4/ma3-gefahr-1226 et c4/ma3-ganze-sache-1226) remplace bff217842fb8 : réuni avec zug64. Alarme : ni outil qui manque, ni panne, ni langue étrangère ; les 11 pertes sur la carte (voll1224/ganzeSache1226.js) ; réponses honnêtes (maFrageNeu1226.js : fremdnachweis, sperrzeit, fahrtkosten). Reste : les fautes des 50 phrases aveugles, par cause.

**26.12., 10:30** 0d447bdf11f9 (c4/ma3-ganze-sache-1226, sur zug65-stand-0940). Mesure à l'aveugle, phrases écrites par un autre, avant réparation : 1re liste environ 25 bonnes sur 50, 2e liste environ 30 sur 50. Réparées ensuite, par cause :

| Cause | Avant | Maintenant |
|---|---|---|
| Heure corrigée dans la phrase | 4:30 au lieu de 16:30 | la bonne heure, le bon jour |
| Nom dans un récit | personne absente aujourd'hui | message au Büro, phrase entière |
| Deux souhaits d'Urlaub | Storno proposé | une question |
| Une chose dite en deux morceaux | coupée en deux | une seule carte |
| Question prise pour un ordre | heures en plus, mahnung | réponse ou question |
| Fête sans date | lue comme aujourd'hui | la date |
| Sans nom (« den Neuen ») | Feierabend | « Wen meinst du? » |
| Mots de dialecte | non lus | erinner mi, um achte, aufdaucht, san hi, inner Werkstatt |

Reste connu : « fast vom Zug erfasst, schon gemeldet? » donne d'abord le 112 ; « erinner mich nach Feierabend » sans Schicht ce jour-là demande l'heure ; un nom inconnu du Teamleiter dans une phrase de plan reçoit « kann ich noch nicht ».
Grande série sur 4c6402d774fd : 11 964 verts, 9 rouges : 6 de a4-fragen-1226, rouges aussi sur zug64 sans mon travail ; 1 fichier du catalogue, refait dans ce sha ; 1 délai dépassé (deux séries en même temps) ; 1 connu (manuel absent chez moi).

**26.12., 11:15** 90f642626e59 (c4/ma3-ganze-sache-1226), à la place de 0d447bdf11f9. Troisième liste à l'aveugle, plus dure que les deux premières : environ 22 bonnes sur 50 avant réparation. Appris : un résultat juste dans l'essai peut encore être retenu par la garde des cartes dans l'app ; jouer dans l'app montée. Reste connu : reprendre un Feierabend touché par erreur (Wily montre le bouton), effacer une photo par une phrase, « heute früher frei » répond par l'horaire.
