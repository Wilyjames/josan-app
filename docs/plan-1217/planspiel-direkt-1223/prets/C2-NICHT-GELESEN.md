PRÊT · app_config pas lue : aucun automate n'écrit · c2/fix-app-config-ungelesen-1223 @ 0c42e57d161692585df71fbea52a003617962004 · base 95cbba9b7a7, contient 84bcfdff1c5 (COORD4)

## Suite du 23.12. après-midi (ordre COORD2 13:12)

**PRÊT · lot 1, D10 à D16, les maisons** · c2/planspiel-haeuser-zahlen-1223 @ 686f9cc203a2d85f1e6edbec387e5ba0f3973c60. Le nombre d'une pièce = les choses que sa phrase nomme, chacune une fois. La phrase les dit : « Jetzt: 2 Fahrzeuge und 1 Führerschein. Geprüft und gültig: 5 Führerscheine. » Règle à un seul endroit : `direkt/form/raumInhalt.js`. Vérifié pour les 22 maisons (`scripts/planspiel-direkt-1223/raeume-zahlen.mjs`) et lu dans l'app montée pour 6 maisons.
**PRÊT · lot 2, « Entfernung nicht gelesen » et « Kosten nicht gelesen »** · même branche @ 08eb541a181582f19111359a71a6371933b8598d, et trois fichiers de la page sur le bus : `seite/kosten.js`, `seite/nehmen.js`, `seite/teile/b9-sim.js` (page à reconstruire). L'ordre n'importe pas : sans le lot 2, la page dit « nicht gelesen » comme avant.
**La cause, en production (comptages seulement)** : la distance n'est pas « pas lue », elle n'existe pas. Aucune Baustelle n'a d'adresse, la table des distances est vide ; 88 personnes sur 104 ont une adresse de départ. Seules les Tankanfragen donnent des kilomètres. La page dit maintenant « Entfernung fehlt: für die Baustelle ist keine Adresse eingetragen ». **Pour C2-EINSTELLEN** : sans adresses des Baustellen, ni distance, ni temps de route, ni coût complet.
**Tests** : 6001 verts dans planspielFassung et planspiel1215 (2 rouges parce que les fichiers changeaient pendant la course ; rejoués, verts), puis 158/158 à Berlin.


**La cause** : quand `app_config` tombe, `schalterAn` répond « non » à tout. `ln:auf_kommando` et `dokument:nachfuehren_auf_kommando`, allumées en production, retiennent justement « Wochenplan (automatisch) ». Non lues, elles passaient pour éteintes, et l'automate écrivait au nom de la personne connectée.
**La réparation** : une seule porte, `src/lib/automatikTor.js`. Tant qu'aucune carte n'a été lue, aucun automate n'écrit ; il repart seul quand la carte arrive. Les clés déjà lues gardent leur valeur si une relecture tombe. Les gestes d'une personne passent toujours. Liste complète : `docs/plan-1217/AUTOMATIK-TOR-1223.md`.
**Derrière la porte** : toutes les sentinelles de la coque (Material, Fuhrpark, Kraftstoff, Abwesenheit, Unterkunft, Koordination, Übertrag), alertes d'échéance, types standard, dossiers, absences, photo hebdomadaire du Bilanz, bascule du Schwarzes Brett, Autopilote Ressourcen, bande du Zwilling, Kraftstoff, Fahrgemeinschaft, Statistik, Projektierung. `komm_autopilot` ne fait que lire côté navigateur : rien à retenir.
**Ce qui va plus loin que 84bcfdff1c5** : `planFolger.js` et `nachfuehrenAufKommando.js` restent ceux de COORD4. En plus, App.jsx relance le passage du plan dès que la carte arrive.

**Essai de C4-ABNAHME-3** (`ohne-schalter.mjs`) : avant 9 documents, 9 lignes au Verlauf, 5 lots de cloches ; après 0, 0, 0.
**503 au démarrage, retour, 503 pendant l'usage** (`scripts/automatik-tor-1223/app-config-503.mjs`, 14 écrans) : chefin, verwaltung, kraftstoff, lohn, einsatzleiter, unterkunft, material en 1440 ; chefin et mitarbeiter en 390. 0 document, 0 cloche, 0 ligne au Verlauf. Au retour, les 6 documents attendus naissent seuls, sans recharger.
**À savoir sur cet essai** : 2 démarrages de chefin sur 12 ont montré une écriture d'état isolée (`anschlag_lesungen`, puis `verwaltung`), jamais revue ensuite. Explication la plus probable : une écriture que l'ancienne page avait laissée sur l'appareil. Le mécanisme est prouvé (`HALTEN=1`), et les appels automatiques de ces deux écritures sont tous derrière la porte ; ces deux cas-là n'ont pas pu être rejoués.
**Tests** : 2763 fichiers voisins joués ; les rouges de ce lot sont corrigés, puis 238 fichiers touchés rejoués en UTC et Berlin. Restent 3 rouges qui ne viennent pas de ce lot (fichiers de planspielFassung et leitstandPremium) : `b6bis-wa-leser-garde`, `k713-1215`, `k436-gemeldet`.

**Production, comptages seulement, rien changé ni effacé** : les deux clés sont allumées depuis le 16.11.2026 au moins. Depuis, 7 documents portent « Wochenplan (automatisch) » : 4 LNW-INFRAGO le 12.12.2026 à 00:45, puis 2 Baustellen-Checklisten et 1 LNW-INFRAGO le 19.12.2026 à 15:34. Pour ceux du 19.12, c'est presque sûrement cette panne ; ceux du 12.12 peuvent avoir été commandés. Aucun lot de cloches anormal. **Le Chef décide de ce qu'on en fait.**

**Reste connu** : après une panne au démarrage, les automates repartent au plus 5 minutes après le retour (rythme de relecture d'`app_config`). Pendant la panne, le geste d'une personne écrit encore par l'ancien chemin, comme avant.

**Lot A, lectures tombées : FINI** · c2/direkt-gefallen-1223 @ e6786feab439691da8a616659638485339e59583 (sur 504e3d03fb2). Deux lectures muettes trouvées et corrigées : `rpc/tagesbericht_stand` et `rpc/planspiel_signale_zahlen` (ses nombres disaient déjà « nicht gelesen », la tête de page ne la nommait pas). Les 112 lectures coupées une par une à fc5d9900d3c : seule la seconde restait muette ; corrigée, puis rejouée seule : 0 muette, au premier temps comme au second. App montée au sha final, 1440 et 390 : 46/46. 885/885 en UTC et Berlin.

---

PRÊT · Teile `folgen` (ROH, VORG), `wochenwelt` (WO, KO, FUNKNAME), `signale` (SIGNALE) + `nichtGelesen.js` · c2/direkt-signale-1223 @ 0fbbeb5693f · égalité 3/3, monde plein et monde sans cas · 23 + 23 + 70 ms
PRÊT · la page dit « nicht gelesen » pour chaque partie manquante : `seite/abnahme/ausfall.mjs` 18/18 (1440), `ausfall-direkt.mjs` 10/10, `pruefen-direkt.mjs` 223/223 sur la page réunie du 23.12.
ANCIEN ÉTAT (voir Lot A en tête) · une lecture tombée n'est plus un zéro : `direkt/gefallen.js` · c2/direkt-gefallen-1223 @ 297cc70f8f4, sur h96b @ 95cbba9b7a7 · 881/881 en UTC et Berlin

**Épreuve dans l'app montée** (`ausfall-app.mjs`, 1440 et 390, clés fassung_1223 et v2_fahrzeug_kette_1223) : 34/34. Trois sources coupées pendant que la ville est ouverte : la page nomme la source, garde l'ancienne valeur, donne son heure, revient seule en 9 à 33 s. Deux coupées dès la première ouverture : « nicht gelesen », aucun 0 en haut de la page.
**Épreuve des lectures** (`ausfall-lesungen.mjs`) : les 111 lectures coupées une par une, 0 muette. Joué avant les deux dernières retouches (relance seule dans le même passage, `rest`), pas rejoué en entier depuis.
**La règle** : `frisch.js` (K7) garde les clés `app_state`, `gefallen.js` les tables et les fonctions serveur. Le Teil n'est pas livré, il est relu seul. Un voisin qui calculait au même moment recommence aussitôt, seul. Une fonction absente (404) est nommée sans rien retenir. Un droit retiré efface aussi l'ancienne valeur.
**Reste** : `zwilling_messung_lesen` tombée est nommée, mais le profil de la Leitung dit encore « keine bereit » au lieu de « 1 bereit », et `client_fehler_uebersicht` laisse un compte à 0 dans `stunde`. Cela vient des calculs de l'app, pas des Teile.
**Risque connu** : une fonction serveur qui échoue tout le temps garde sa partie sur l'ancienne valeur, ou absente, aussi longtemps qu'elle échoue.

**À poser par COORD2** : migration `20261223010000_planspiel_signale_zahlen_1223` (dans la branche, avec son inverse). Une fonction, lecture seule, réservée à Geschäftsführung et Administrator, qui rend des nombres seulement. Sans elle, les 117 signaux s'affichent, et leurs nombres disent « nicht gelesen ».
**Pourquoi** : le script se connectait avec chaque profil et lisait la base sans droits. Une session de l'app ne voit que sa propre Glocke et ses propres faits.
**Écarts voulus** : non lu = `null` (le script rendait 0) ; fait d'ensemble sans nombre = `null` ; Worker de l'app pour `folgen` ; l'essai sur une Schicht choisie à la main dans a8 disparaît, il ne livrait rien.
**Besoins** : AS (`appstand`), EIN (`eingang`). `signale` ne dépend de personne, ni de FILES ni de FAELLE.
**C2-ROUGES-SUITE** : votre branche porte `signale` d'avant 0fbbeb5693f (états « gesperrt » compris depuis) ; à reprendre.
**C2-PLAN-DESIGN, C2-PS-KONZEPT-ENTSCHEIDUNG-2** : dans `rest`, laisser passer `q.offen` et `S.offenGesamt` à `null`, et nommer dans `D2.ng` chaque partie non lue. La page ne remplit d'une forme vide que ce qui y est nommé.
**K7** : quand les Schalter ne sont pas lus, l'Autopilot dit encore « Er führt aus, was seine Stufe erlaubt ». À dire autrement.
**La règle, et ce que la page doit dire par livraison** : `NICHT-GELESEN-REGEL.md`.
**Pour prouver l'égalité d'un script sans navigateur** : `scripts/planspiel-direkt-1223/skript-bank.mjs` (joue `ausfuhr/*.js` tels quels et les Teile, même base inventée, vrais droits).
Tests : 18/18 du dossier ; 507 tests voisins (migrations, signale1216, propagation) verts en UTC et Berlin. Non essayé sur la vraie base.

## 23.12., 15:10 · mots simples, maisons parlantes, adresses

| Lot | Où | État |
|---|---|---|
| Titres des 705 Abläufe | `c2/worte-1223` @ 7b086cf97af | livré |
| Maisons : cause, Dran, Nächster Schritt, Frist ; distances comme le moteur | `c2/info-1223` @ a2be14ff851 (contient le précédent) | livré, 5910 verts, 5 rouges déjà sur c0a636e28fb |
| Page : environ 90 phrases | bus ca41710ab60 | livré, contrôles 02, 08 verts à 1440 ; 07 = 77/78, voir plus bas |
| Adresses proposées, un oui humain par adresse | `c2/adressen-1223` @ 380eadbcaf5, clé `stammdaten:adress_vorschlag_1223`, AUS | livré, essayé dans l'app montée à 1440 et 390 |
| 65 phrases de l'app sans mot d'informatique | `c2/worte-app-1223` @ 522467f3d40, clé `fix:klartext_1223`, AUS (contient les trois branches ci-dessus) | livré, 5 rouges déjà sur la base |
| h96e-tete du compte 4 repris sur h96k, et pièces vides | `c2/leere-raeume-1223` @ 50a043c9ade (contient tout ce qui précède, base h96k 58eb38969ba) | livré, voir ci-dessous |

Test 07, « keine internen Wörter » de la Vorschau : 78/78 avant la fusion des nouvelles vues, 77/78 après. À regarder par C2-PREMIUM-MODI.
Non contrôlé : 390, et la lecture des vraies données après ces changements.

### Pièces vides, avant et après (ville d'essai, 144 pièces, 62 vides)

| Ce que dit une pièce vide | Avant | Après |
|---|---|---|
| rien du tout | 2 | 0 |
| un mot creux (« Gerade hält hier keine Schicht. », « noch nichts ») | 18 | 0 |
| seulement l'état (« Keine Maßnahme läuft. ») | 38 | 0 |
| « nicht gelesen », sans dire quoi faire | 4 | 0 |
| l'état, puis ce qui remplit la pièce ou quoi faire | 0 | 62 |

Le nombre de pièces vides ne change pas : ce qui n'existe pas dans l'app n'est pas inventé. Quand l'app connaît la suite, la pièce la donne (« Als Nächstes: … am 24.12.2026 ») : journée de travail, Sakra, documents, factures, signaux. Les 144 pièces ont leur phrase, donc aussi celles qui sont vides en production et pas ici. Le relevé des 65 pièces de production n'a pas été refait.
Fichier : `direkt/form/leerGrund.js`. Page : sur grand écran la phrase ne s'affiche plus deux fois et ne cache plus le dessin (`seite/teile/c1-haus.js`).
« für dein Profil nicht sichtbar » : la phrase reste tant que le droit manque. Quand le serveur ouvre la source, la pièce prend d'elle-même la phrase normale, sans rien changer ici.

### Retour de C2-PLAN-ABNAHME (15:52)

- QM : une « Abweichung » n'est plus rangée sous « Leistungsnachweis fehlt ». Elle a sa cause, sa suite et son geste ; l'Unfall aussi.
- Material : quatre causes nommées (Bestand zu klein, fehlt auf der Baustelle, noch draußen, defekt oder verloren). « Anderer Grund » dans les maisons, monde inventé : 7 avant, 0 après.
- « Seit wann, ist nicht eingetragen » : 40 lignes sur 151 avant, 33 après ; la page prend maintenant le jour que la chose nomme elle-même. Les 33 qui restent n'ont aucun jour dans l'app.
- Kraftstoff : « Anfrage ablehnen » n'est plus proposé seul, l'autre choix est dit.
- Fuhrpark, Unterkunft, Kraftstoff qui ouvrent sur ce que fait le Zwilling : pas fait.

### Essais

App : planspielFassung 1130 essais, 8 rouges sur h96k avant moi (worker-profil 7, kern-seite 1) ; kern-seite est réparé, les 7 de worker-profil restent. `einstellen` : 8 sur 8 rejoué seul, sur h96k comme ici ; à froid il frôle sa limite de 20 s et peut tomber sur une machine chargée. planspiel1215, zwillingRegler (dossiers `__tests__`, messung, leitstand) et stammdaten : 6564 verts, 5 rouges ; quatre sont les rouges connus d'ablaeufe-v2 et katalog1217, le cinquième (nombre de lignes d'App.jsx) est rouge aussi sur h96k. Après la dernière retouche (« ablehnen »), seuls les 31 essais voisins ont été rejoués.
Page à 1440 : 02 26/26, 07 78/78, 08 95/95. À 390 : seulement les pièces vides, 4 maisons, rien ne dépasse.
Pas joué : la vraie base, Berlin, l'app montée.

### Chaque nombre dit de quoi il parle, lot 1 (page seule)

- Titres des bâtiments : « 8 stehen still » devient « 8 stehen still, 7 Schichten, 1 Fahrzeug » ou « 50 Schichten warten ». Titres relevés : 199, sans nom : 0. Pareil dans la liste « nach Ursache » et sous la pièce au téléphone.
- « Geht es auf? 12 offen » devient « 12 Bedingungen, zuerst klären: … ».
- Reste : les réponses de l'app à « An 13 Stellen », les petits nombres sous les pièces, « seit / Stand » par nombre (aujourd'hui l'heure est dite une fois, en haut).
- Contrôles à 1440 : 08 95/95, 25-stellen 18/18, 27 38/38 ; 28 478/478 joué juste avant la dernière retouche. 23-stadt 26/28 avec mes données de la veille ; comparaison avec la page d'avant en cours.

### c4/h96e-tete-1223 @ e971cd3e9a1, repris sur h96k

Huit conflits réglés. Une clé tombée ne touche que les maisons qui en dépendent ; elles gardent la dernière valeur du jour avec son heure ; aucun Fall n'est annoncé disparu. Règle jointe : une photo, un dossier ou une statistique non lus ne ferment pas une maison à la première ouverture, elle nomme le trou. Vient aussi avec : `fix:controlling_jahreslohn_1223`, éteinte.

### Dix réponses de maisons, avant et après (monde inventé)
| Maison | Avant | Après |
|---|---|---|
| Fuhrpark | Geht nicht weiter: 2 Fahrzeuge. Noch offen: 5 Fahrzeuge und 1 Führerschein. | … Zuerst XX-UE 101: Der TÜV ist seit 17.12.2026 abgelaufen, das Fahrzeug darf nicht fahren. Dran: Fuhrpark. Nächster Schritt: Neues TÜV-Datum eintragen. … Noch zu tun: Übernahme-Protokoll aufnehmen (4 Fahrzeuge) … |
| Wochenplan | … 1 vergangene Schicht hat noch ein Problem. | … 1 vergangene Schicht ist nicht abgeschlossen (Leistungsnachweis: abgelehnt). Zuerst Beispielhausen Bf: Abwesend: Dario Beispiel (betrifft 3 Schichten). Dran: Einsatzleitung. Nächster Schritt: Ersatz einteilen. Frist: 23.12.2026. |
| Einsatzleitung | 7 von 22 Schichten kommen nicht weiter | … + la première cause, qui, geste, Frist |
| Sakra | 4 Nachweise offen. | 4 Leistungsnachweise fehlen oder gelten nicht. … |
| Berichte | 14 Tage aus früheren Wochen offen. | Aus früheren Wochen fehlt für 14 Tage noch ein gültiger Nachweis. … |
| Material | Geht nicht weiter: 2 Artikel für Baustellen. | … Es fehlen 3 Stück: 4 gebraucht, 0 auf der Baustelle, 1 frei im Lager. … |
| Statistik | Noch offen: 18 Kostenposten und 6 Baustellen. | Noch zu tun: Vorschlag übernehmen (18 Kostenposten), Leistung abrechnen (3 Baustellen) … |
| QM | Noch offen: 1 Abweichung. | Noch zu tun: Abweichung bewerten (1 Abweichung). |
| Anträge | Noch offen: 2 Abwesenheiten und 1 Antrag. | Noch zu tun: Abwesenheit entscheiden (2 Abwesenheiten) und In Prüfung nehmen (1 Antrag). |
| Verwaltung | Geht nicht weiter: 1 Dokument. | … Abgelaufen, seit 5 Tagen vorbei · 2 Schichten dieser Woche betroffen. Dran: Verwaltung. … |

### Champs qui manquent (pour qui ajoute les champs côté app, C2-INFO-FAELLE)
| Objet | Il manque | Effet aujourd'hui |
|---|---|---|
| Führerschein « läuft bald ab » | le jour : la règle du domaine interdit de le montrer (« jamais le numéro ni la date ») | la ligne ne dit pas jusqu'à quand |
| Kosten d'une Baustelle | quelle sorte de coût manque, dite sans jamais parler de paie | « Noch nicht alle Kosten erfasst, das Ergebnis kann noch schlechter werden » |
| Nachweis fehlt / Tagesbericht offen | « seit wann » en jours et le dernier rappel envoyé | la ligne donne la date, pas l'attente |
| Zusage fehlt | l'heure où la demande est partie | pas de « gefragt um … » |
| Abwesenheit « gestellt » | les Schichten touchées si on accepte | la suite n'est pas dite |
| Panne, Werkstatt | jour de retour prévu | « steht nicht bereit » sans « bis » |
| Kostenposten « Vorschlag » | la raison du Vorschlag | on voit le Vorschlag, pas le pourquoi |

### Adresses : ce que l'app peut faire seule
Compté en production (des nombres seulement) : 243 Baustellen, aucune avec adresse. Sur les 69 qui ont eu des Schichten ces 60 derniers jours, **41 peuvent recevoir une proposition** : 30 par une Tankanfrage (15 avec une seule adresse, 14 avec plusieurs, donc un humain choisit), 10 par un lien de carte dans le Treffpunkt, 7 par une adresse avec PLZ dans le Treffpunkt. Une Baustelle peut avoir plusieurs sources.
Les 28 autres : aucune adresse nulle part, il faut la saisir.
Le reste existe déjà : une seule porte d'écriture (`mitBaustellenAdresse`), le droit vérifié par le serveur, la mesure d'une distance par seconde et sa source (`state:distanzmatrix`).
Donc : proposition, un oui par adresse, point sur la carte, puis distances des personnes déjà planifiées là. Fiche de la clé : `docs/schalter/stammdaten-adress-vorschlag-1223.md`.

### Écrans Zwilling du compte 4 (Z1, Z3, Z4) : mots à changer, phrase proposée
Relevé dans `zwillingRegler`, `zwillingMa`, `zwillingZustand`, `tagesbericht`. Le même mot revient dans plusieurs fichiers : une ligne = une règle.
| Aujourd'hui | Proposé | Où (exemples) |
|---|---|---|
| Einstellungen des Netzes · Erweitert: Einstellungen des Netzes | Was der Zwilling selbst tun darf | ablaeufeNeu/schalter.js:40, cockpitFuenf/schalter.js:37, eineSeiteRueckbau/schalter.js:52 |
| Entscheidungen des Netzes · Entscheidungen des Motors | Vorschläge des Zwillings, die auf dich warten | ablaeufeNeu/schalter.js:38, tagesbericht/netzLeitung.js:24 |
| Der Motor schlägt nur vor. Jede Entscheidung gilt für genau eine Aktion und wird mit Ihrem Namen als „ich“ vermerkt. | Der Zwilling schlägt nur vor. Dein Ja gilt für genau diese eine Aktion, mit deinem Namen. | netzLeitung.js:25 |
| Testmodus: der Motor führt nichts aus. | Der Zwilling probiert nur: Es geht nichts hinaus. | netzLeitung.js:26, 32, netzSteuerung.js:233, 353, 362 |
| Vom Netz geschlossen · Das Netz hat den ersten Schritt geöffnet, der Träger ist benachrichtigt. | Vom Zwilling abgeschlossen · Der erste Schritt läuft, die zuständige Person hat eine Meldung bekommen. | q2rest/ereignisStart.js:49, 52 |
| Netz: Erinnerung nach Fristablauf · an die Vertretung · an die Leitung | Frist vorbei: Erinnerung · danach an die Vertretung · danach an die Leitung | leitstand/fristenWirken.js:161 à 164 |
| Mein Regelkreis · Dein Platz im Regelkreis · Gesamter Regelkreis | Meine Ziele · Deine Aufgabe dabei · Alle Ziele | etape4/ProfilRegelkreis.jsx:76, premium/RegelkreisPremium.jsx:34, leitstand/Leitstand.jsx:156 |
| Soll je Regelkreis · Tempo des Regelkreises · Totzeit je Regelkreis | Ziel je Bereich · Wie schnell reagiert wird · Wartezeit bis zur ersten Reaktion | eineSeite/SollZiele.jsx:109, conceptReste/PremiumReste.jsx:221, 236 |
| Kein Hebel im Katalog: dieses Ziel wird nicht geregelt. | Für dieses Ziel kann der Zwilling nichts tun. Es wird nur angezeigt. | leitstand/ProfilZieleVoll.jsx:104, 146 |
| Zeilen im Katalog · Im Katalog · Katalogzeile ohne Empfänger | Aufgaben · In der Liste · Aufgabe, für die niemand zuständig ist | premium/VerteilungPremium.jsx:34, reglerPremium/SzenarienPremium.jsx:31 |
| Der Zwilling verteilt den ganzen Katalog neu … | Der Zwilling verteilt alle Aufgaben neu … | etape7/ReglerSeite.jsx:354, SzenarienPremium.jsx:136 |
| Die Quelle hat in diesem Durchlauf nicht geantwortet, nichts wird angenommen. | Diese Angabe war gerade nicht zu lesen. Es wird nichts angenommen, der Zwilling liest gleich noch einmal. | conceptReste/warum.js:83, etape5/gesten.js:47, verhalten/diagnoseZwilling.js:43 |
| Die Funktionen des Netzes sind nicht gelesen, nichts simuliert. | Die Aufgaben sind gerade nicht zu lesen, deshalb ist nichts gerechnet. | etape5/WasWaerePanel.jsx:190, leitstand/ReglerF2b.jsx:228 |
| Server nicht erreicht: Ergebnis nur auf diesem Gerät · Ohne Serverprüfung · vom Server geprüft | Keine Verbindung: Das Ergebnis steht nur auf diesem Gerät · Noch nicht geprüft · Geprüft | leitstand/ReglerF2b.jsx:353, 354 |
| Ereignisse des Servers nicht gelesen · Server-Liste mitgelesen | Die letzten Ereignisse sind nicht gelesen · Liste ist aktuell | conceptReste/BandReste.jsx:117, RegelkreisFrische.jsx:57 |
| Diese Stellschraube hat noch keine Quelle auf dem Server. | Für diese Einstellung gibt es noch keine Zahlen. | q6/HebelRejeu.jsx:15, reglerPremium/VergleichPremium.jsx:47 |
| Der Start durch Ereignisse ist auf dem Server noch nicht eingerichtet. | Der Zwilling startet hier noch nichts von allein. | VergleichPremium.jsx:51 |
| Parameter bearbeiten | Werte ändern | leitstand/ziele.js:92 |
| Wartet auf dein Ja (Stufe 3) · Läuft selbst nach der Einspruchsfrist (Stufe 4) | Wartet auf dein Ja · Läuft von allein, wenn bis dahin niemand widerspricht | vernetzung/auftragText.js:4, 5 |
| Netz: Obergrenze für … · Katalog: Obergrenze … | Höchstens erlaubt: … | vernetzung/schutzText.js:3 à 8 |
| Stufen 2 und 3 sind am Server noch nicht freigeschaltet … | Der Zwilling darf hier noch nicht selbst handeln. Du siehst, was er tun würde. | tagesbericht/NetzSchutzListe.jsx:67, NetzSteuerung.jsx:316 |
| Berechnet vom Zwilling im Browser, nicht vom Server … | Auf diesem Gerät gerechnet, noch nicht gespeichert. | netzSteuerung.js:45, schrittSteuerung.js:63 |
| Kennung … ungültig · Funktion: keine freie Kennung | Dieser Name geht nicht: nur kleine Buchstaben, Ziffern und _ · Dieser Name ist schon vergeben | tagesbericht/ablauf.js:51, demo.js, stammOps.js:94 |
| Rechenkern (Kontinuität) · Die Lesefunktion ist auf diesem Server noch nicht eingespielt. | Rechnung der App · Diese Angabe ist noch nicht eingerichtet. | v2/ansicht/zwilling/Kontinuitaet.jsx:63, echt.js:48 |
| Dieselbe Kennung wie in Lage und Wochenplan. | Derselbe Fall wie in Lage und Wochenplan. | v2/ansicht/mz/V2MeinZwilling.jsx:79, V2WochenplanBand.jsx:51 |
| Vom Ausführer der Vernetzung erledigt | Vom Zwilling erledigt | v2/ansicht/ausfuehrung/stand.js:33 |
Titres d'Abläufe : passer par `klarName()` (`planspiel1215/host/plan1222/heute/worte.js`), qui tient les 705 titres. Les ids ne changent pas.

---

## LAGE KLAR, le message du Chef de 16:15 (23.12, soir)

PRÊT · la Lage sans « nicht gemessen » · c2/lage-klar-1223 @ 81dc765cf204cc2df33fa524fdc4bfcecaf13360 · base reprise/c2-h98-1223 @ dd54a2380d2 · sans clé (un défaut) · images avant et après : `captures/lage-klar/` (1440 et 390)

| Mots sur la Lage (banc) | 1440 avant | 1440 après | 390 avant | 390 après |
|---|---|---|---|---|
| nicht gemessen | 15 | 1 | 11 | 1 |
| noch keine Zahlen | 1 | 0 | 1 | 0 |
| Nichts zu öffnen | 1 | 0 | 1 | 0 |
| nicht gelesen | 8 | 0 | 8 | 0 |
| Rückgabe nicht gelesen | 1 | 0 | 1 | 0 |

Le « nicht gemessen » qui reste est dans le menu (« Nach Nutzung ordnen », App.jsx), pas dans la Lage. « Avant » compté sur 029389d24a4, « après » sur la page réunie avec h98.

**415 et 1.155,6, la cause** : la Lage compte les Schichten finies depuis lundi, le Planspiel la semaine entière. L'écran le dit maintenant : « Bis jetzt zählen nur beendete Schichten: … Ganze Woche: … ».

### Reste ouvert
- « 5. Nachgewiesen » : après une première visite, la Lage montre une estimation (« ≈ … (geschätzt) ») au lieu de « 0 Std. ». Déjà ainsi avant ce lot.
- Une seule fonction pour les heures de la semaine entière, lue par la Lage et par le Planspiel : pas faite. L'égalité des deux nombres n'est pas vérifiée.
- Tableau Lage / Planspiel / module (Baustellen, Schichten, Engpass, LN fehlt, Tankanfragen, Absagen, Personen ohne Antwort) : pas fait. La réserve « mindestens » n'est pas accordée avec C2-ANTWORTEN.
- Le compte des mots en production se mesure après la pose.
- Fuhrpark « Im Einsatz » : 4 véhicules dont l'Übernahme n'est pas signée sont rangés sous « Versicherung, TÜV oder Werkstatt » (stau.js, raum-lage.js). Vu par C2-PLAN-ABNAHME.
- LN-Management, Tagesberichte : « Am längsten seit 21.12. » au-dessus de personnes avec « 22 Tage offen ».
- Kraftstoff « Angefragt » : le premier geste est encore « Anfrage ablehnen » seul. « Geld freigegeben » : « Außerdem geführt, ohne offene Aufgabe: 1 Fahrzeug » ne se comprend pas.
- Material (`domaenen/material.js`) : « Bestand reicht nicht » propose « Ausgabe buchen » ; « Nachbestellen » propose « Bestand anpassen » ; « Auf der Baustelle » et « Rückgabe prüfen » ne disent pas la conséquence.
- « Chaque nombre dit quoi, d'où, de quand », la comparaison 23-stadt et compte4/SUITE-1223.md : pas repris.
