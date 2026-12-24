# A4-RESSOURCEN : Fuhrpark, Fahrgemeinschaft, Kraftstoff, Material, Unterkunft (23.12.2026)

**Lot 1 : 17 défauts trouvés, 17 corrigés dont un chez P1. Le plus gênant : la consommation réelle des véhicules (« von Tank zu Tank »), qui signale une fuite ou des kilomètres privés, ne s'affichait jamais.**

Mesures : app montée sur le banc `planspiel-abnahme-1222` (monde inventé, clés de la prod H96), base 630a1ddafe2 (h96e), branche `c4/app-a4-ressourcen-1223`. Aucune clé neuve, aucune migration : ce sont des erreurs certaines.

| # | Défaut | Preuve avant | Correction | Preuve après | État |
|---|---|---|---|---|---|
| 1 | Kaution : « 1.250 » tapé devient 1,25 € | Vraie saisie : « Eingezahlt · 1,25 € », `a4/kaution-1250-vorher.jpg` | Faite par **P1-PROJEKTE** (0fe716b8cd8), pas refaite ici | Rejoué sur la tête réunie : 1.250,00 €, `a4/kaution-1250-nachher.jpg` | FAIT (P1) |
| 2 | Material-QR : « Keine Rückgabe überfällig », et plus bas « Überfällig 1 » | `a4/mat-qr-vorher-*.jpg` | « 1 überfällige Rückgabe ist gemeldet und wartet auf die Prüfung » | `a4/mat-qr-nachher-*.jpg` | FAIT |
| 3 | Le point de cette ligne reste vert | Vu | Point orange | `a4/mat-qr-nachher-1440.jpg` (l'image à 390 montre encore le point vert, prise avant) | FAIT |
| 4 | Pendant le chargement, un panneau pouvait déjà dire « rien à signaler » (Material, Fuhrpark, Unterkunft, Fahrgemeinschaft, Kraftstoff) | Vu pour Material ; lu dans le code pour les autres | Le panneau attend que ses données soient lues | Test pour Material et Fuhrpark ; vu à l'écran pour Fahrgemeinschaft (vide, puis la phrase à 1,4 s) | FAIT |
| 5 | Material-QR, Echtzeit : les lignes du plan futur passent devant, la table s'arrête à 200 ; ce qui est vraiment dehors peut manquer | Vu ; lu dans le code | Le réel d'abord, puis le plan le plus proche ; « Weitere zeigen » par 60 | Test | FAIT |
| 6 | Unterkunft : « gedeckt 0 » pour un chantier dont l'équipe dort déjà sur place | 0, `a4/uk-baustellen-vorher-*.jpg` | Compte qui a déjà un lit | 3, 2 et 2, `a4/uk-baustellen-nachher-*.jpg` | FAIT |
| 7 | « Neue Anfragen » compte des jours déjà passés | 34 | À partir d'aujourd'hui | 32 | FAIT |
| 8 | « Unterkunft prüfen » à cause d'un jour passé, alors que la personne a un lit aujourd'hui | Vu | Le lit se juge à partir d'aujourd'hui | Test | FAIT |
| 9 | Unterkunft, Buchhaltung : une semaine à venir a déjà un « Ist » et un écart | Vu | « läuft noch », « noch nicht begonnen », nuits « gebucht » | Vu | FAIT |
| 10 | Kraftstoff : Prognose « 0,00 € » et « im Rahmen » quand aucun trajet n'a de prix | Vu | « nicht berechnet » | Test ; à l'écran, vu pour « noch nicht begonnen » seulement | FAIT |
| 11 | Fuhrpark : la carte compte des Fahrtage comme des personnes et garde les jours passés (« 5 Fahrer (21 Fahrtage) ») | Vu, TÜV & Wartung | Personnes distinctes, jours qui restent | « 2 Fahrer (18 Fahrtage) » | FAIT |
| 12 | Fuhrpark : « jede Fahrt hat ein verkehrssicheres Fahrzeug » sur Schaden et ADAC, alors que des TÜV manquent | Vu | La phrase ne parle que de son sujet et renvoie à la Fahrzeugliste | Vu | FAIT |
| 13 | Kfz-Kosten : « 0 € vorhergesagt » sans aucun coût mesuré | Vu | « Prognose noch nicht möglich » | Vu | FAIT |
| 14 | « 0 Dokument(e) », « 1 Belege », « Anfrage(n) », « 1 fehlen » | `a4/fz-postfach-vorher-*.jpg` | Singulier et pluriel justes | `a4/fz-postfach-nachher-*.jpg` ; « 2 Anfragen warten » vu | FAIT |
| 15 | Kraftstoff : « Tatsächlicher Verbrauch — von Tank zu Tank » n'apparaît jamais, et le Zwilling ne signale jamais un véhicule qui consomme trop. Le calcul cherchait une liste de Belege que l'écran ne reçoit pas | Deux pleins mis dans la base inventée (500 km, 90 €) : aucune section | Le calcul lit aussi les Belege rattachés aux Anfragen | Mêmes données : « 9 L/100 km, laut Fahrzeug: 7, +28,6 % », `a4/kf-tank-nachher.jpg` | FAIT |
| 16 | Material : « Rückgabe freigeben » est refusé (« bereits zurückgebucht ») alors que 4 pièces sont dehors et qu'il en rend 2. La sortie portait le nom de la personne, pas son numéro (receveur tapé à la main, ancienne ligne) | Vrai clic refusé ; test rouge avant | La sortie sans numéro se reconnaît au nom, comme à l'envoi de la Rückgabe. Un autre nom ou un autre numéro reste refusé | Rejoué à l'écran : « Rückgabe freigegeben », le mouvement est dans la base | FAIT |
| 17 | Zwilling, Rückgaben : le motif affiché est le code « alter », et la date (08.01.) est la fin du chantier, pas la sortie | Vu | La phrase du module, la date de sortie | Test ; pas rejoué à l'écran | FAIT |

**Lot 2 : 10 défauts de plus, tous corrigés. Les boutons qui écrivent, et le côté Mitarbeiter.**

| # | Défaut | Preuve avant | Correction | Preuve après | État |
|---|---|---|---|---|---|
| 18 | Fuhrpark « Zuordnen » et Unterkunft « zuweisen » : un mercredi, la personne est inscrite depuis lundi. Un Bußgeld de lundi propose alors le mauvais conducteur | Vu : clic le 23.12., en base « von 21.12. » | Clé neuve `ressourcen:zuweisen_ab_heute_1223`, **éteinte** : commence aujourd'hui | Test, et à l'écran clé allumée dans la base inventée : « 23.12.2026–25.12.2026 », en base « von 23.12. » | FAIT |
| 19 | 24 boutons ✎ sans nom (Führerscheine), et ✎, 🗑 des Ereignisse, du Fahrzeugpostfach et des Fahrten | Compté à l'écran | Nom et infobulle | À l'écran : « Führerschein bearbeiten: Alba Testmann » | FAIT |
| 20 | Mitarbeiter, « Mein Material » : « Alles sauber zurück. » au-dessus de « 10 Teile bei dir » | Vu, 390 | Cette phrase seulement si tout est lu et rendu ; sinon « Noch nicht alles zurück. » | À l'écran : « Noch nicht alles zurück. » | FAIT |
| 21 | Mitarbeiter, Rückgabe, Mitnehmen, Übergabe : pourquoi le bouton est gris n'était que dans l'infobulle, invisible au doigt (« 1,5 », champ vide) | Vu | Le motif s'écrit sous le formulaire | Tests | FAIT |
| 22 | Kraftstoff, Prüfung d'un Tankbeleg parmi plusieurs : même défaut, « Vor der Entscheidung den Beleg öffnen » | Vu | Le motif s'écrit à côté des boutons | Tests | FAIT |
| 23 | Kraftstoff : « Berechnung folgt (offline eingereicht) » pour une demande envoyée en ligne, route introuvable | Vu | « Kilometer noch nicht berechnet » | Tests | FAIT |
| 24 | « Tank diese Woche: 0,00 € für 1 Tag(e) » quand le montant n'est pas connu | Vu | « Betrag noch nicht bekannt für 1 Tag », ou « mindestens … » | Test | FAIT |
| 25 | Fahrgemeinschaft, Statistik : « 0,00 € · 0 km » pour des trajets sans distance connue | Vu | « nicht berechnet », « 2 Fahrten ohne Strecke » | À l'écran | FAIT |
| 26 | Fahrten : « ↩ Name » ne dit pas ce qu'il fait | Vu | « ↩ Name aussteigen » | À l'écran | FAIT |
| 27 | Fahrt löschen : la question montre la date « 2026-12-23 » | Lu dans le code | 23.12.2026 | À l'écran | FAIT |

**Lot 3 : 12 défauts de plus, trouvés en appuyant sur les boutons.**

| # | Défaut | Preuve avant | Correction | Preuve après | État |
|---|---|---|---|---|---|
| 28 | Fahrgemeinschaft, Zwilling : « Alle Fahrgemeinschaften … passen » alors qu'un trajet du jour est au statut « Problem » (TÜV dépassé) | Vu | « 1 Fahrgemeinschaft hat ein offenes Problem », ligne orange | À l'écran, et test | FAIT |
| 29 | Fahrgemeinschaft, carte « Problem » : le motif n'est écrit nulle part sur la carte | Vu | « ⚠ Problem: TÜV abgelaufen … » | À l'écran : `a4/fg-problem-*.jpg` | FAIT |
| 30 | Lager-Abgleich : « Absperrbake (Übung) → Absperrbake (Übung) », proposé 5 fois. Le nom est bon ; il manque le lien vers l'article | Vu | « Artikel noch nicht verbunden », bouton « Verbinden » | À l'écran : `a4/mat-abgleich-*.jpg` | FAIT |
| 31 | Lager-Abgleich : « Warnleuchte verfügbar 2 », pendant que le Bestand dit 8. Le 2 est ce qui reste après la planification | Vu | « reicht · danach noch 2 Stück » | À l'écran, même image : « reicht · danach noch 2 Stück » | FAIT |
| 32 | QR-Verfolgung : filtre « absperrung », le code et non le nom | Vu | « Absperrung » | À l'écran | FAIT |
| 33 | Unterkunft, Entscheidung : une personne logée cette semaine est dite « Angaben fehlen » ou « Unterkunft prüfen », sans un mot sur son lit | Vu | « Pension Probe: Bett für … von … Tagen, ohne Bett ab … » | À l'écran : « Pension Probe: Bett für 3 von 10 geplanten Tagen, ohne Bett ab 29.12.2026 », `a4/uk-teilbett-*.jpg`, et test | FAIT |
| 34 | Unterkunft : « Leerstand 1,96 € » dans l'Übersicht, « Leerstand 0,00 € » dans la Buchhaltung. Deux calculs, un seul nom | Vu | La Buchhaltung dit « Häuser ohne eine einzige Nacht im Monat » | À l'écran | FAIT |
| 35 | Unterkunft, Optimierung : propose de réunir deux maisons de chantiers différents sans le dire | Vu | « verschiedene Baustellen: …, … » | À l'écran, et test | FAIT |
| 36 | Kraftstoff, Zuordnung : « aus der Schicht des Mitarbeiters » pour des trajets sans Schicht ; la Baustelle vient du but du trajet. Ce faux motif s'enregistrait | Vu | « aus dem Ziel der Fahrt, ohne Schicht » | À l'écran : `a4/kf-zuordnung-*.jpg`, et test | FAIT |
| 37 | Fuhrpark : après « Zuordnen », la voiture reste « niemand zugeordnet » et « frei », car la période a une fin | Vu : XX-UE 107 attribuée du 23 au 25.12. | « kein fester Fahrer · bis 25.12.: Name » | À l'écran, sur les trois pages : `a4/fz-befristet-1440.jpg`, et test | FAIT |
| 38 | Suite du n° 18, clé allumée seulement : la ligne restait ouverte à cause de lundi, et « Zuordnen » se proposait encore | Vu | Le jugement commence aussi aujourd'hui (Fuhrpark et Unterkunft) | À l'écran (Fuhrpark) : « 6/6 gedeckt » ; test pour les deux modules. Unterkunft pas rejouée à l'écran | FAIT |
| 39 | Fahrten : « 🚫 Schicht findet nicht statt » alors que la Schicht a lieu ; seules une ou plusieurs personnes du trajet n'y sont pas prévues | Vu | « Passt nicht zum Plan — … nicht mehr eingeplant » | À l'écran | FAIT |

**Essayé et juste (lot 3) :** Fahrgemeinschaft : « Neue Fahrt » enregistrée ; trop de places, permis absent, TÜV dépassé et deuxième voiture sans motif sont refusés avec la raison. « durchgeführt » écrit, « ändern », « Problem melden », « beenden », « Fahrer wechseln », « wieder aktivieren » demandent bien leur motif. Material : nouvel article avec « 1.250 » pièces à « 1.250,50 » : 1250 et 1250,5 en base, valeur du Lager juste ; supprimer un article annonce les 2 pièces encore dehors. Rückzahlungen et Lexoffice : lus, vides ; rien envoyé.

**Lot 4 : 12 défauts de plus. Le plus gênant : quand une lecture tombe, quatre écrans disaient « rien » au lieu de « pas lu ».**

Panne simulée sur le banc : caches vidés, le serveur répond 500 sur la seule donnée du module.

| # | Défaut | Preuve avant | Correction | Preuve après | État |
|---|---|---|---|---|---|
| 40 | Mitarbeiter, « Mein Verlauf » : une perte se lit « mitgenommen » | Vu | « als Verlust gebucht », « als Schaden gebucht » | À l'écran : `a4/ma-verlust-390.jpg` | FAIT |
| 41 | Unterkunft : un loyer payé 101 € pour 1 € dû dit seulement « bezahlt » | Vu | « bezahlt », « 100,00 € zu viel » | À l'écran : `a4/uk-zuviel-*.jpg` | FAIT |
| 42 | Übergabe-Protokoll : la Schadensskizze demande de « signer avec le doigt » | Vu | Mots propres au dessin | Test | FAIT |
| 43 | Übergabe-Protokoll : dix champs sans nom pour un lecteur d'écran | Compté | Nommés | Test | FAIT |
| 44 | Material, lecture tombée : « nicht im Lagerbestand angelegt » pour chaque article, « Keine Rückgabe überfällig », « Keine eingereichte Rückgabe wartet » | Vu | Rien n'est affirmé ; « Konnte nicht geladen werden · Erneut laden ». Vaut aussi pour le Wochenplan, qui lit le même Lager (pas ouvert dans cet état) | À l'écran (Material), et test | FAIT |
| 45 | Mitarbeiter, « Mein Material », même panne ou pendant le chargement : « Gerade ist kein Material bei dir », quatre zéros | Vu, 390 | « Dein Material konnte nicht geladen werden. Es kann also noch etwas bei dir sein. », « — », bouton « Erneut laden » qui remet la liste | À l'écran, bouton essayé : `a4/ma-material-ungelesen-390.jpg` | FAIT |
| 46 | Unterkunft, même panne : le Zwilling dit « 0 Unterkünfte erfasst, nichts zu prüfen », tout le monde est compté « ohne Unterkunft », et « ✓ Kein offenes Problem » | Vu | Ces blocs se taisent, le bandeau dit la panne | À l'écran ; l'onglet Bedarf : test | FAIT |
| 47 | Fahrgemeinschaft, même panne : « Alle Fahrgemeinschaften … passen » | Vu | Le panneau se tait, le bandeau dit la panne | À l'écran | FAIT |
| 48 | Fahrgemeinschaft, sans aucune panne : la carte « Vorschläge · echte Daten » dit toujours « nicht gelesen » si on ouvre l'écran directement. Elle attendait une donnée déposée par une vue V2 | Vu, Einsatzleiter et Fahrgemeinschaft | Elle montre ce que l'écran a lu | « 1 Vorschlag … 24.12.2026 · Testdorf BÜ » : `a4/fg-echt-*.jpg` | FAIT |
| 49 | Même carte : « Fuhrpark nicht gelesen » alors que c'est la proposition qui n'a pas de véhicule | Vu | « der Vorschlag nennt kein Fahrzeug » | Test | FAIT |
| 50 | Nouvel article sans nom : « Name ist Pflicht », le champ s'appelle « Bezeichnung » | Vu | « Bezeichnung ist Pflicht » | Test | FAIT |
| 51 | Unterkunft, cloche « Noch aktuell? » : « Seit 168 Std. nicht mehr nachgefragt » | Vu | « Seit 7 Tagen ». Le texte change, donc ces cloches repartent une fois | Tests ; pas revu à l'écran | FAIT |

**Reste, petit :** dans la panne n° 46, le titre dit encore « Gemeldete Probleme (0 offen) » au-dessus de « Konnte nicht geladen werden » ; dans la n° 47, « Vorschläge (0) » au-dessus du même message.

**Revu à l'écran après correction :** n° 17, 21 (`a4/ma-grund-390.jpg`) et 23 (`a4/kf-km-1440.jpg`). N° 22 et 24 : tests seulement.

**Panne, déjà juste :** Fuhrpark et Kraftstoff disent « nicht gelesen » sans rien compter. Réseau coupé : « Du siehst zuletzt geladene Daten ».

**Autres profils ouverts :** Teamleiter, Einsatzleiter et Geschäftsführung sur ces écrans (première page seulement) : aucune erreur visible, aucun « undefined » chez la Geschäftsführung. L'Einsatzleiter voit le Fuhrpark en lecture seule : bandeau, et bouton gris.

**Vitesse, sur le banc :** ouvrir un de ces écrans prend 0,3 à 1,7 s. Le vrai serveur et un vrai téléphone ne sont pas mesurés.

**Essayé et juste (lot 4) :** article à 1.250 pièces et 1.250,50 € ; perte de 99 refusée, de 1 enregistrée (10 → 9) ; Zahlung 0,40 et 1.250 ; einquartieren (lit déjà pris : averti, maison pleine et nom vide : refusés) ; Übergabe-Protokoll signé en entier, 50.120 km lus 50120.

**Cloche : une alerte kritisch n'est plus cachée** (confié par COORD4, branche `c4/a4-glocke-kritisch-1223` @ 86deff3feb5, sur h96i 7bed6130f5b, sans clé)

| Avant | Maintenant | Preuve |
|---|---|---|
| Les cloches non lues du même signal et du même jour devenaient une ligne, la première arrivée, sans le dire. Deux TÜV kritisch : un seul visible. L'Absperrbake à 0 : nulle part | kritisch garde sa ligne. Les autres font une ligne, la plus urgente en tête, « und N weitere », qui s'ouvre | `a4/gl-fuhrpark-*.jpg`, `a4/gl-material-*.jpg` ; banc rouge 5 sur 5, puis vert |
| Lire la ligne marquait lues celles que personne n'avait vues | Lire une cloche ne marque qu'elle | Relu dans la base après un clic |

**Trois décisions de COORD4, faites** (branche `c4/app-a4-ressourcen-1223` @ 829d873f873, réunie avec `c4/app-entiere-tete-1223` @ 6e4abeff5d9)

| Décision | Fait | Preuve |
|---|---|---|
| Unterkunft le même jour, avec choix de la date (clé `ressourcen:zuweisen_ab_heute_1223`) | Champ « Einzug am » : aujourd'hui proposé, se change dans la semaine du plan. Qui n'a plus de Schicht ce jour-là n'est pas inscrit, son nom est dit | 25.12. choisi, 25.12. relu dans la base ; `a4/uk-einzug-*.jpg` |
| « Eingeplant, noch ohne Unterkunft » | Titre changé, et la phrase quand il n'y a personne | À l'écran : (32) |
| « durchgeführt » seulement après le départ | À 14:30, le trajet de 22:00 est gris : « Abfahrt ist heute um 22:00 Uhr — erst danach … ». La porte refuse aussi | À l'écran, et test |

**Kaution rejouée sur la tête réunie :** « 1.250 » tapé, 1.250,00 € affiché, 1250 dans la base : `a4/kaution-1250-nachher.jpg`.

**Base inventée :** corrigé dans `scripts/planspiel-abnahme-1222/woche.mjs` : les trajets portent maintenant « Bestätigt », comme dans l'app ; ceux des jours passés sont « durchgeführt ». Leurs boutons et la Statistik ne sont plus vides.

**Chaîne entière du Kraftstoff jouée, base relue à chaque pas :** le Mitarbeiter demande ; 50,50 € accordés avec un motif ; il envoie le Beleg (45,50 €, « 50.120 » lu 50 120 km) ; Kraftstoff ouvre le Beleg, corrige à 44,25 €, ferme. Compte : −6,25 €. Juste. Rückgabe du Mitarbeiter avec photo : envoyée, 4 pièces en Prüfung.

**« 1.250 » ailleurs, vraies saisies relues dans la base :** Kfz-Kosten 1250, Mietmaterial 1250 : justes. Bußgeld et Kraftstoff (Beleg korrigieren, Teilbelege, Meine Anfragen) passent par le même champ (`ZahlFeld`) que les Kfz-Kosten ; **pas rejoués un par un**. Mettre `zahlAusDe` derrière ce champ serait une erreur : il rend déjà 1.125 pour 1,125.

**Pas un défaut, vérifié :** `zahl()` du Fuhrpark lirait « 12.500 » comme 12,5, mais ses neuf champs passent tous par `ZahlFeld`. `geldZahl()` de l'Unterkunft compare des montants déjà enregistrés.

**Pour d'autres :**
- 403 sur `planbar_medizinisch` pour Fuhrpark, Fahrgemeinschaft et Material (SRV1).
- « Dein Gewicht in der Gesamtschleife » : pendant quelques secondes « Bei dir 0 Std. von 22 Fälle », deux unités mêlées, puis « 6 Fälle von 40 Fälle » (Z1).
- « JOSAN denkt mit » dit « Hier ist nichts zu entscheiden » sous « Rückgaben prüfen (1) », Material-QR (Zwilling).
- Prognose : les chiffres de la bande changent selon le profil (Zwilling).

**Essayé et juste :** Kraftstoff, « Annehmen » et « Ablehnen » : motif obligatoire, puis une question qui répète la personne et les montants ; 1.250,00 € relus dans la base. Mietmaterial et « Als Vertrag übernehmen » : enregistrés. Unterkunft, Bedarf, « zuweisen » : enregistré, et une maison pleine est annoncée (« 3 Köpfe auf 2 Betten »).

**Pas encore regardé :** les cloches des autres profils, les sous-pages chez Teamleiter, Einsatzleiter et Geschäftsführung, les profils Verwaltung, Lohn, QM et Projektmanager, la vitesse sur un vrai téléphone, et deux phrases de l'Unterkunft à revoir : « auszieht heute » (mauvais allemand, cité par beaucoup de tests) et « 5 Tage in Folge täglich hin und zurück » pour quelqu'un qui a un lit cette semaine-là.

## Lot 5 · INFO-STANDARD sur les cinq modules (ordre du Chef, 14:05)
Branche `c4/app-a4-ressourcen-1223` @ 6f5f9925472. Clé neuve, **éteinte** : `ressourcen:info_1223` (fiche `docs/schalter/ressourcen-info-1223.md`). Éteinte : comme avant. Aucune migration, rien n'est écrit en plus.

Une cause = une ligne. La ligne dit quoi, quand, ce que ça coûte, et porte un bouton. « Alles dazu » donne les sept réponses.

**Même base inventée, clé éteinte puis allumée**

| Écran | Avant | Maintenant |
|---|---|---|
| Fuhrpark, titre | « 3 Fahrer brauchen eine Entscheidung vor der Schicht (22 Fahrtage) » | « 22 von 60 Fahrtagen der nächsten 8 Wochen sind nicht gesichert, der erste heute » |
| Fuhrpark, liste | 6 lignes, dont 3 pour la même voiture sans TÜV | 3 lignes, une par cause |
| Fuhrpark, une ligne | « Linus Tannreich · XX-UE 101 · TÜV abgelaufen → Vorschlag: XX-UE 107 » | « XX-UE 101 · TÜV abgelaufen · seit 17.12. — Linus Tannreich: 13 Fahrtage vom 23.12. bis 08.01. ohne zulässiges Fahrzeug » + bouton « XX-UE 107 für Linus Tannreich, 23.12.–25.12. » |
| Material | « Handlampe · 1 von mindestens 6 · 5 Stück fehlen zum Mindestbestand » | « Handlampe · 1 da, Mindestbestand 6 — Für Probeheim Strecke fehlen 3 Stück ab 24.12. », en premier parce que c'est demain |
| Unterkunft | 7 lignes, une par personne, « Bett bezahlt und leer: 2 Nächte ab 26.12. » | 3 lignes, une par maison, avec les noms et le prix estimé |
| Fahrgemeinschaft | « Problem gemeldet, noch nicht geklärt » (l'app savait pourquoi) | « TÜV abgelaufen … — 3 Personen haben am 23.12. keine sichere Fahrt » + « Fall öffnen und klären » |
| Kraftstoff, Belege manquants | seulement la bande « 2 Tankbelege FEHLEN » et les noms | une ligne en plus : « 2 Tankbelege fehlen · seit 6 Tagen (17.12.) — 2,00 € Tankgeld ohne Nachweis für die Buchhaltung » |
| Kraftstoff, demandes sans trajet calculé | « Abweichung nicht gemessen », sans dire qui ni pourquoi | « Enno Sandmark, Linus Tannreich · 2 Anfragen ohne Vergleich mit dem Plan — 2 Personen warten auf das Tankgeld », avec la raison |
| Kraftstoff, premier écran | les 2 demandes en double ; la première à traiter sous le bord | « Neu von Mitarbeitern » commence replié s'il n'y a que ces demandes ; un nouveau Beleg le laisse ouvert |

**Les sept réponses, comptées à la lecture** (mon jugement, dix lignes)

| Lignes | Avant : fermée / ouverte | Maintenant : fermée / ouverte |
|---|---|---|
| Fuhrpark (3) | 4 / 4 | 5 / 7 |
| Material (2) | 1 / 2 | 5 / 7 |
| Unterkunft (3) | 3 / 4 | 5 / 7 |
| Fahrgemeinschaft (1) | 2 / 3 | 6 / 7 |
| Kraftstoff (1) | pas de ligne dans le panneau | 4 / 7 |

- **Nombre = sa liste** : les nombres du Fuhrpark, de Material, de l'Unterkunft et de la Fahrgemeinschaft s'ouvrent sur leurs noms ; égalité contrôlée par test, et à l'écran pour un nombre du Fuhrpark (2 = 2). Les trois nombres du Kraftstoff ne sont pas cliquables.
- **Clics** : donner une autre voiture, un bouton par cause au lieu d'un seul pour tout l'écran ; ouvrir le cas Fahrgemeinschaft, 1 clic au lieu de chercher l'onglet « Probleme ».
- **Bouton essayé** : « XX-UE 107 für Arvid Brachfeld, 31.12. » n'inscrit que le 31.12. et les jours non assurés passent de 22 à 21. Avant, il prenait toute la semaine, même les jours où sa voiture était en règle.
- **Vitesse** : réouvrir un écran prend 0,31 à 0,34 s avec et sans la clé, sur le banc.
- **390** : rien ne dépasse. Images `a4/info-*`.

**Défauts corrigés au passage, sans clé**

| Avant | Maintenant |
|---|---|
| « Tatsächlicher Verbrauch » parlait de litres « getankt ». L'app ne les connaît pas : elle divise le montant par le prix réglé | « Liter: geschätzt, Belegbetrag geteilt durch den eingestellten Literpreis », le prix affiché, « ≈ » devant le chiffre, et la période (premier et dernier Beleg). **Vu en test seulement** : la base inventée n'a pas deux pleins pour une voiture |
| « GEMELDETE PROBLEME (0 offen) » et « VORSCHLÄGE (0) » au-dessus de « konnte nicht geladen werden » | « nicht gelesen » |
| « ↩ auszieht heute » | « ↩ zieht heute aus » |

**Fichiers hôtes :** `KraftstoffLeitstand.jsx`, `UnterkunftBereich.jsx` et `FahrgemeinschaftBereich.jsx` ne changent pas ; les panneaux prennent les Verträge et les Probleme déjà lus par l'écran, sans lecture de plus.

**Reste :** deux répétitions, parce que ces fichiers sont épinglés : la bande rouge du Kraftstoff au-dessus de la nouvelle ligne, et le manque de matériel dit aussi dans l'alerte Engpass et dans « Bestand ». L'app ne sait pas si du matériel est déjà commandé (aucun écran pour l'écrire).

## Lot 6 · les listes (suite d'INFO-STANDARD)
Même branche @ 48f0c874c89, même clé `ressourcen:info_1223`, éteinte.

| Écran | Avant | Maintenant |
|---|---|---|
| Fahrzeugliste, chaque carte (clé) | ni km-Stand ni défauts | « Übergabe am 13.11.2026 · 48.200 km · Tank 1/2 · Mängel: Kratzer … », ou « Noch kein Übergabe-Protokoll: km-Stand und Mängel nicht bekannt » |
| « Eingeplant, noch ohne Unterkunft » (clé) | « (32) » : une ligne par personne et par semaine | « (13 Personen) », la première nuit d'abord, « bis 08.01. · KW 52, 53, 1 ». Image `a4/info-ohne-unterkunft-390.jpg` |
| Carte d'une voiture en Werkstatt (**sans clé**) | « Unwirtschaftlich · −25 Punkte · kaum genutzt » | « Nicht bewertet · steht in der Werkstatt ». La liste des véhicules inutiles suivait déjà cette règle |

Vu à l'écran à 1440 et 390 : les deux premiers, avec un protocole inventé posé dans la base du banc. La carte Werkstatt : par test seulement.

**Führerschein absent : tranché, voir lot 7. Ce qui suit est l'ancienne question.** COORD2 (14:46) écrit « pas saisi = rappel fort, ne bloque pas ». Le code porte l'ordre inverse du Chef : « pas de Zuordnung sans permis valable », 07.08., confirmé le 26.08. Aucun autre papier du conducteur trouvé qui bloque dans Fuhrpark ou Fahrgemeinschaft.

**Reste :** la raison du besoin de lit est dite en mots courts (« Adresse fehlt »), pas en phrase ; les sous-pages chez Teamleiter, Einsatzleiter et Geschäftsführung.

## Lot 7 · stock libre, Führerschein, voiture bloquée
Même branche @ daf0bf16a5c. **Sans clé** : ce sont des erreurs, et l'ordre de COORD4 pour le Führerschein.

**1 · Mindestbestand : le stock libre (« frei »), plus le total.** Libre = au dépôt, sans ce qui est sorti ni ce qui est défekt.

| Endroit | Avant | Maintenant |
|---|---|---|
| Tableau, Nachbestell-Radar, Zwilling, cloche (écran et serveur), Bestellvorschlag, livre du Material, Assistent | libre | inchangé, déjà juste |
| Material-Postfach | total | libre : « 4 Stück von mindestens 6 (8 draußen) » |
| Chiffre de l'onglet « Lager & Bestand » | libre ; total si les mouvements manquaient | libre ; « nicht gelesen » si les mouvements manquent. Aucun écran n'est dans ce cas aujourd'hui |
| Planspiel, intérieur du dépôt et liste des constats | total | libre |
| Planspiel, `modell1222/domaenen/material.js` | total | **pas touché** : C2 l'a corrigé dans `c2/stufe4-1223`, pas encore dans la suite @ bbc89628a69 |

`repository.js:146`, cité par C2, était juste : ses quatre appels lui donnent déjà le libre. La PSA garde son total : une remise le diminue.
Monde inventé : 5 articles avec un Mindestbestand ; **3 sont dessous au lieu de 2, donc 1 article change**. Banc `a4-mindest-frei-1223` : 3 rouges sur 4 avec l'ancien code, 4 verts maintenant.

**2 · Führerschein pas enregistré : le refus reste.**

| Avant | Maintenant |
|---|---|
| « Lücke in der Akte — im Fuhrpark unter „Führerscheine“ eintragen, dann erneut zuordnen. » | « In der Akte ist keiner eingetragen. Fuhrpark oder Geschäftsführung können ihn im Fuhrpark unter „Führerscheine“ eintragen, danach geht es weiter. » |
| Fahrgemeinschaft : « … hinterlegen (Wortlaut 170). » | la même phrase, sans le numéro interne |
| message qui disparaît, aucun bouton | la phrase reste sous le choix du conducteur, avec « Führerschein eintragen: Name » : numéro, Klasse, date, Speichern |

Le bouton n'apparaît qu'avec le droit « Führerscheine pflegen ». Essayé à l'écran dans « Auto ↔ Mitarbeiter » : enregistré, le refus disparaît, rien ne déborde à 390. Dans le protocole de remise : par test seulement. Dans la Fahrgemeinschaft : la phrase, pas le bouton (fichier épinglé).

**3 · Fahrgemeinschaft : « Alle … passen » alors que la voiture du jour n'a plus de TÜV.** Le Zwilling ne regardait que le plan. Il dit maintenant « Fahrzeug gesperrt » et la raison. Si le Fuhrpark n'est pas lu, il dit que le TÜV n'est pas vérifié. Vu chez Einsatzleiter et Geschäftsführung : 3 trajets, le premier aujourd'hui.

**Sous-pages chez trois profils** (Fahrgemeinschaft, Unterkunft, Material, Kraftstoff et le menu) : aucun « undefined », aucune page vide.
- Teamleiter : l'entrée « Controlling » s'ouvre, mais le serveur lui refuse `lohnkosten_je_baustelle` (403). Domaine Finanzen, pas touché.
- Geschäftsführung : quatre lectures en échec sur mon banc (`admin-accounts`, `ln-mail`, `papierkorb`, `josan_rueckmeldung_lesen`). Pas cherché si c'est le banc ou l'app.

**Reste :** les fonctions à 3 clics (faites, voir lot 8), la raison du besoin de lit, les profils Verwaltung, Lohn, QM et Projektmanager.

## Lot 8 · deux clics au plus
Branche courte `c4/a4-direkt-zu-1223` @ 08230a2c844, posée sur `c4/zwilling-neu-socle-1223` @ 7eff5570717 : la rangée « Direkt zu » de Z0, avec mes trois modules. Même clé, `ui:direkt_zu_1223`, éteinte. Trois fichiers changés.

Compté avec l'outil de RECETTE, plus un clic par bouton « Direkt zu » :

| Module | Fonctions à plus de 2 clics, avant | Avec la clé | Ce qui reste |
|---|---|---|---|
| Kraftstoff | 22 | 0 | – |
| Material | 15 | 4 | le bouton qui replie une Baustelle, une fois par Baustelle |
| Fuhrpark | 31 | 31 | 25 lignes des panneaux du Zwilling (résumés d'autres modules, faits du jour) ; 6 choix dans la liste des conducteurs |

**Fuhrpark : le nombre ne bouge pas.** Chaque onglet était déjà à deux clics. Le défaut était la distance : « Aktueller Fahrer » est 3 175 px plus bas que l'écran d'arrivée. « Fahrer wechseln », « Wer noch ein Fahrzeug braucht » et « Übergabe unterschreiben » y mènent directement.

- Les 17 boutons : 15 cliqués un par un au dernier état du code de saut, chacun arrive au bon endroit, en 0,1 à 1,2 seconde. Les 2 derniers ajoutés (« Fahrten und Kosten je Fahrzeug », « Wochenrückblick und Export ») : vus par le compteur seulement.
- Un défaut du saut corrigé : dans le Fuhrpark, une boîte qui débordait un peu arrêtait le défilement, et la page restait en haut. Vaut aussi pour les modules de Z0 ; leurs boutons n'ont pas été recliqués un par un.
- Rien ne déborde à 1440 et 390. Images `a4/direkt-zu-1440.jpg` et `a4/direkt-zu-390.jpg`.
- À 1440 la bande fait 153 px de haut, trois rangées de boutons. Pour les fenêtres CSS, si c'est trop.
- La bulle « Neue Benachrichtigung » couvre un bouton de la bande tant qu'elle est là. Pour A5.

## Lot 9 · le téléphone dit la même chose que le bureau
Branche `c4/app-a4-ressourcen-1223` @ d54c448a97a, posée sur `c4/app-gesamt-1223` @ 58e6160136e. Sans clé, sauf la ligne 5.

| # | Avant | Maintenant | Preuve |
|---|---|---|---|
| 1 | Voiture au TÜV expiré : « Fahrt bereit » chez le conducteur et chez le passager (M2 de C2-UEBUNG) | « Fahrzeug gesperrt », le kennzeichen, la raison, et « Im Team fragen » | vu à 390 avec deux personnes du banc, avant et après |
| 2 | Même trajet, Schicht du Plan et Profil : « Bestätigt — gute Fahrt! », « du fährst » | la même phrase rouge | vu à 390, après seulement |
| 3 | Le conducteur d'une voiture nommée par la Fahrgemeinschaft lisait « noch kein Fahrzeug » | le kennzeichen de cette voiture, ou « eigenes Auto » | test |
| 4 | Ville, Material : un article comparait tout ce que la maison possède au Mindestbestand | le stock libre, comme l'app ; lignes de `c2/stufe4-1223` mot pour mot | test |
| 5 | Unterkunft : une personne sur la liste sans lit, sans dire pourquoi | la raison, une fois par Baustelle (clé `ressourcen:info_1223`) | vu à 1440 et 390 ; la raison par personne : test |
| 6 | « 5 Tage in Folge täglich hin und zurück » comptait aussi les jours avec un lit | seulement les jours sans lit | test, rouge avant, vert après |
| 7 | QM (lecture seule) voyait le formulaire d'une offre de logement, sans rien pouvoir enregistrer | le formulaire n'apparaît plus ; « Nur Lesen » reste | test |

**Une seule règle, un seul fichier :** `fahrgemeinschaft/wagenDerFahrt1223.js`. Le bureau, « Dein Stand », le Plan, le Profil, l'assistant et la ville le lisent. TÜV et atelier se jugent au jour du trajet. Fuhrpark pas lu : « Fahrzeug noch nicht bekannt », ni vert ni rouge. Voiture privée : rien n'est jugé. Aucun droit ajouté : le Mitarbeiter lisait déjà le TÜV des voitures.

**Quatre profils, au banc, à 1440, première page de chaque écran :**
- Verwaltung : Unterkunft s'ouvre, rien à corriger. Les adresses du Fuhrpark et des Fahrgemeinschaften ramènent à la Lage.
- Lohn : Kraftstoff seulement, rien à corriger.
- QM : les cinq modules, en lecture seule. « Nachfassen » marche et c'est voulu. Corrigé : ligne 7.
- Projektmanager : aucun de mes modules.

**Teamleiter dans Controlling : je me suis trompé, il n'y a pas de vide.** Le serveur refuse bien `lohnkosten_je_baustelle` (403), mais l'écran affiche un Lohn : il le calcule lui-même. Pour un profil sans Lohnsätze, le code écrit déjà « Lohn nicht sichtbar ». Rien changé.

**À trancher par COORD4 ou le Chef :** au banc, le Teamleiter reçoit les Lohnsätze de chaque personne, alors que le serveur lui refuse la somme par Baustelle. Les deux droits se contredisent. Je n'ai touché à aucun droit et je n'ai pas vérifié la vraie base.

**Reste :**
- Le texte rouge du Plan est collé à droite : une règle CSS générale `.r`. « Du hast abgesagt » a le même défaut. Pour les fenêtres CSS.
- « Verbrauch speichern » est désactivé chez QM mais garde l'air actif. Pour les fenêtres CSS.
- Kraftstoff : la barre rouge des Tankbelege répète la ligne du dessous. Le fichier est figé, pas touché.
- Material : un même manque se lit dans l'alerte et dans le Bestand.
- M6 de C2-UEBUNG (à midi, « sonst fällt deine Fahrt weg » pour un trajet fini) : pas touché.

Images : `a4/tel-fahrer-vorher-390.jpg`, `a4/tel-fahrer-nachher-390.jpg`, `a4/tel-mitfahrer-vorher-390.jpg`, `a4/tel-mitfahrer-nachher-390.jpg`, `a4/tel-plan-nachher-390.jpg`.

## Lot 10 · quelqu'un part avec une voiture
`c4/app-a4-ressourcen-1223` @ bd2d66f3c3e. Sans clé, sans migration.

**Avant :** la Verwaltung retirait un Mitarbeiter, sa voiture devenait « frei », et le Fuhrpark n'apprenait rien.

**Maintenant :**
- **Cloche au Fuhrpark, une par voiture :** « Fahrzeug und Schlüssel zurückholen: XX-UE 101 ». Elle donne la personne, depuis quand elle avait la voiture, sa dernière et sa prochaine Fahrt planifiées. Un clic mène aux Übergabe-Protokolle.
- **Liste des Protokolle :** « noch nicht zurück: Linus Tannreich » au lieu de « frei ».
- **Formulaire :** il s'ouvre sur Rückgabe, avec le nom de la personne partie.
- **TÜV échu :** la Rückgabe se signe quand même. Avant, le bouton était fermé, même pour un conducteur encore en poste.
- **Fin :** la cloche tombe quand le Protokoll est signé ou que quelqu'un d'autre reçoit la voiture.

**Ce que l'app ne sait pas, et la cloche le dit :** où la voiture est garée, et qui va la chercher. Aucun champ n'existe pour cela. Le « jusqu'à quand » est la prochaine Fahrgemeinschaft avec cette voiture ; s'il n'y en a pas, la cloche demande de fixer un jour.

**Prouvé au banc, du premier clic au dernier :** retrait par la Verwaltung, cloche vue par le Fuhrpark à 390, Rückgabe signée, cloche partie. Aucun message à la personne. Le cas « quelqu'un d'autre reçoit la voiture » : par test.

**Reste :**
- La cloche va au profil Fuhrpark. Je ne l'ai pas vue chez Administrator, Geschäftsführung et Einsatzleiter. Sans personne au profil Fuhrpark, qui la reçoit ? Question pour A5.
- Une voiture au nom de quelqu'un sans période de Zuordnung enregistrée : la cloche part, mais ne tombe pas seule.
- « Auto ↔ Mitarbeiter » et les propositions de voiture libre ne montrent pas encore « noch nicht zurück ».

Images : `a4/austritt-glocke-390.jpg`, `a4/austritt-rueckgabe-390.jpg`.

## Lots 11 et 12 (23.12., 126a09275b0 et a364c14583d)

**1. Une voiture pas encore rendue ne se dit plus libre.** « noch nicht zurück: Linus Tannreich » dans la Fahrzeugliste et « Auto ↔ Mitarbeiter », vu à 1440 et 390. Dans le Fahrzeugbedarf et chez le Zwilling, elle passe en dernier avec cette raison : prouvé par test, pas à l'écran.

**2. « Ist zurück, ohne Protokoll ».** Une personne partie ne signe plus. Le Fuhrpark peut dire que la voiture et la clé sont là, après une question. La mention et la cloche tombent, qui l'a dit et quand reste écrit. Même droit que le Protokoll. Joué au banc à 390.

**3. Une voiture au nom de quelqu'un sans période de Zuordnung.** Son départ laisse maintenant une trace sur la fiche. La mention s'affiche et la cloche tombe comme pour les autres. Prouvé par test.

**4. Cloche quand personne n'a le profil Fuhrpark.**
- Titulaire absent : la Vertretung recevait déjà sa copie. Rien à changer.
- Aucun compte : la Vertretung était sautée, l'Administrator seul recevait. Corrigé dans `zwilling_glocke_ziele`, une condition, migration **20261223530000 avec son retour, pas posée** (COORD2).
- Prouvé au banc : sans compte, Material la reçoit ; sans Vertretung, l'Administrator ; le retour rend le corps d'hier, même empreinte.
- La règle vaut pour toutes les cloches rattachées au catalogue, pas seulement celle-ci.

**5. Material : un manque se dit une fois** (clé `ressourcen:info_1223`). « Fehlt 8 Stück · Testdorf BÜ · ab 25.12. » reste dans la Materialprüfung. La carte du dessus ne le répète plus, elle dit où regarder et garde le nombre.

**6. « Material » ou « Fuhrpark » responsable, dans le Planspiel.**
- Cause : ce jour-là le Fuhrpark est absent au banc, Material le remplace. La direction, Material et Fuhrpark ont le droit de voir cette absence, les autres non.
- Le bon mot est « Fuhrpark ». Pour qui voit l'absence : « Materialwirtschaft (für Fuhrpark) ». La page l'écrit déjà ainsi quand une passation arrive en direct, mais pas à l'ouverture.
- Fait côté app : le cas porte maintenant `fuer`. Aucun droit ne change.
- **Reste, page du compte 2** : dans `fallBau`, remplacer `wer: PN[f.wer] || 'Der Zwilling'` par `wer: (PN[f.wer] || 'Der Zwilling') + (f.fuer && PN[f.fuer] ? ' (für ' + PN[f.fuer] + ')' : '')`. Avant cela, rien ne change à l'écran.

**7. « Verbrauch speichern » bloqué** : déjà gris, curseur interdit, chez Einsatzleiter et Kraftstoff. Rien à corriger.

Images : `a4/austritt-zuordnung-390.jpg`, `a4/austritt-ist-zurueck-390.jpg`.

## Lot 13 : l'ordre de 19:40 au bureau, sur téléphone (23.12., 22656d40838)

Clé neuve `ressourcen:platz_1223`, éteinte. Jusqu'à 40rem de large seulement ; au bureau rien ne change. Base : `c4/app-gesamt-next-1223` @ 6a34d38bd87.

**Mesuré à 360 × 780, clé éteinte puis allumée, mêmes données inventées :**

| Écran | Hauteur avant | après | Mots, premier écran avant | après | Ce qu'on voit sans défiler |
|---|---|---|---|---|---|
| Fahrzeugliste | 5 398 px | 2 302 | 108 | 128 | 0 voiture, puis 5 |
| Auto ↔ Mitarbeiter | 21 341 px | 4 213 | 132 | 126 | le Bedarf, puis aussi le début de la semaine |
| Übergabe-Protokolle | 5 579 px | 2 631 | 133 | 130 | 1 voiture, puis 5 et le début d'une 6e |
| TÜV & Wartung | 3 528 px | 1 973 | 139 | 122 | les 2 TÜV pressés, sans l'explication devant |
| Material | 5 031 px | 4 613 | 107 | 129 | l'alerte « Materialprüfung » apparaît |
| Kraftstoff | 4 182 px | 2 755 | 117 | 115 | pareil ; les demandes viennent plus bas, une ligne chacune |

Sur la Fahrzeugliste, il y a plus de mots qu'avant, mais ce sont des voitures au lieu de réglages.

- Une voiture, une demande de Kraftstoff = une ligne ; la toucher ouvre la carte entière, avec les mêmes boutons.
- Réglages, Führerscheine, « Alle TÜV-Termine », Postfach du Material, Rückgaben : une ligne fermée. Explications : « So funktioniert es », en bas de leur bloc.
- Fahrzeugbedarf commence sur « nur offene » ; la case remet tout.
- Rien n'est retiré. Menu et barre du bas inchangés. La recherche ouvre la ligne qu'elle vise : joué. Une demande ouverte montre « Annehmen » et « Ablehnen » : vu, pas cliqué.
- Tourner le téléphone ne ferme rien et ne perd aucune saisie.

**Kraftstoff, la répétition** (clé `ressourcen:info_1223`) : la bande rouge garde le nombre et le lien. Les noms, le montant et le jour sont dans la ligne du Zwilling. Trois bancs surveillaient ce texte ; ils portent un complément nommé. Aucun ne protégeait un calcul ou un droit.

**Reste :**
- Material : les Baustellen de la semaine (350 à 510 px chacune) et la barre du haut sont dans `src/legacy/App.jsx`, fichier gelé. C'est presque toute la hauteur qui reste.
- Kraftstoff : la Hochrechnung du mois est encore avant les demandes.
- Les autres onglets du Fuhrpark (ADAC, Versicherung, Kfz-Kosten, Ereignisse, Fahrten), Unterkunft et Fahrgemeinschaft : pas faits.

Images : `a4/platz-vorher-oben-nachher-unten-360.jpg`, `a4/platz-offen-360.jpg`, `a4/platz-kraftstoff-suche-360.jpg`.

## Lot 14 : la même règle sur Material (semaine), Unterkunft, Fahrgemeinschaft et le reste du Fuhrpark (23.12., 8ba9fd00e91)

Même clé `ressourcen:platz_1223`, éteinte. Jusqu'à 40rem de large. Base : `c4/app-gesamt-next-1223` @ ab3cbbd9952.

**Hauteur à 360 × 780, avant puis après, mêmes données inventées :**

| Écran | Avant | Après | Une ligne = |
|---|---|---|---|
| Material, Woche | 4 613 px (lot 13) | 2 192 | la semaine, puis une Baustelle |
| Unterkunft, Entscheidung | 8 672 px | 4 049 | une Baustelle sans lits ; une décision avec son état |
| Fahrgemeinschaft | 3 830 px | 2 464 | une proposition ; une Fahrt décidée, le problème en rouge |
| Fahrten je Fahrzeug | 28 858 px | 2 442 | une voiture : Fahrten, km, € |
| ADAC | 2 655 px | 1 534 | une voiture : son ADAC |
| Fahrzeugpostfach | 3 005 px | 2 324 | une voiture ; la toucher ouvre son Postfach directement |
| Ereignisse | 1 478 px | 1 377 | un événement ; une Panne dit son étape |
| Versicherung, Kfz-Kosten | 1 346, 2 378 px | 1 304, 2 336 | rien à plier au banc, l'explication en bas |

- **Material** : « 6 Baustellen diese Woche · bei 2 fehlt Material ». « fehlt » = le Lager ne suffit pas ; « prüfen » = article non créé ou unité qui ne va pas. Rien de signalé : le nombre de positions, jamais « alles da ». Une semaine passée ne signale rien.
- **Unterkunft** : la ligne compte toutes les personnes de la Baustelle ; sans la clé, la liste reste coupée à huit.
- **Défaut du lot 13, corrigé** : clé allumée, « Direkt zu : Fahrer wechseln » ne trouvait plus son bouton, caché dans une ligne fermée. « Direkt zu » ouvre maintenant cette ligne, et elle seule. **Ne pas allumer la clé sans ce lot.**
- **Fahrgemeinschaft, une seule liste** (ordre de COORD4) : la carte « echte Daten » devient la ligne « 1 Vorschlag ab heute », qui mène à la section. L'état et la dernière analyse sont dans chaque proposition ; celles des autres jours ont une ligne qui ouvre leur jour. Pas lue : la carte le dit, comme avant. « Bestätigen » joué au banc jusqu'au bout. « Ja, übernehmen » **pas joué** : sur 13 essais, les données du banc ne forment aucun groupe ; même message avec et sans la clé, fichier inchangé, ses tests verts.
- Clé éteinte, rejoué : Material sans aucun pli, hauteurs d'avant retrouvées (Fahrgemeinschaft à 21 px près).
- `App.jsx` : 4 lignes changées, aucune ajoutée, nommées dans les bancs. Ma liste retirée, le fichier est la base à l'octet.

**Reste :**
- Material, ligne ouverte : le tableau se lit encore en glissant de côté.
- Kraftstoff : la Hochrechnung du mois reste avant les demandes.

Images : `a4/platz-zwei-vorher-nachher-360.jpg`, `a4/platz-material-woche-360.jpg`, `a4/platz-fahrgemeinschaft-360.jpg`, `a4/platz-fg-eine-liste-360.jpg`.

## Lot 15 : les deux restes, et « Ja, übernehmen » joué (23.12., 79381961d62)

Même clé `ressourcen:platz_1223`, éteinte. Pas de migration.

- **Material, Baustelle ouverte** : chaque position est une fiche avec le nom de ses champs ; aucun champ ne sort plus de l'écran à 360. Joué : quantité changée et enregistrée, ligne ajoutée. `App.jsx` : 2 endroits, nommés ; ma liste retirée, il est la base à l'octet.
- **Kraftstoff** : « Kosten diesen Monat » (3,00 € · geschätzt 4,04 €, lisible fermé) et « Zusammen bearbeiten » viennent après les demandes.
- **« Ja, übernehmen », joué jusqu'au bout** (chefin, 360) dans un monde inventé : lundi 28.12., trois personnes à la même Baustelle, sans Fahrgemeinschaft. Rückfrage « 1 Gruppe · 2 Fahrzeuge », Ja, « 1 Vorschlag » enregistré, puis « Bestätigen ». Rejoué clé éteinte le 29.12. jusqu'à l'enregistrement : mêmes mots. La troisième personne reste hors du groupe ; elle a un lit dans une Unterkunft, donc sans doute un autre départ.
- **Trouvé, pas touché** : Fahrgemeinschaft et Einsatzleiter voient « Szenario A … » et reçoivent « Dafür fehlt dir das Recht » après l'avoir touché. Le refus du serveur est juste ou non : à décider. Si le droit reste ainsi, le bouton ne devrait pas leur être offert (`zwillingRegler/q6/FgSzenarioUebernehmen.jsx`).

Image : `a4/platz-drei-360.jpg` (Material avant et après, Kraftstoff, Ja, übernommen).

## Lot 16 : le bouton du Szenario suit le droit (23.12., 8fd04c0f34c)

- Fahrgemeinschaft et Einsatzleiter voyaient « Szenario A … », puis lisaient « Dafür fehlt dir das Recht ». Le bouton ne leur est plus offert ; chefin l'a toujours. Si la question du droit reste sans réponse (panne), il reste et le serveur juge.
- Reste ouvert, pour le Chef : faut-il donner ce droit à ces deux profils ? Aujourd'hui : non.

## Lot 17 : une source qui n'est pas lue n'est pas une source vide (24.12., 7ebba436372)

**Trouvés 14 · réparés 14 · restants 0** (1 écriture fausse, 13 phrases fausses). Une lecture à la fois mise en panne, sur dix écrans, Einsatzleiter.

- **Écriture fausse, la plus grave** : seule la semaine en cours n'est pas lue, quelqu'un ouvre « Fahrgemeinschaft ». Le contrôle du jour passait chaque trajet confirmé du jour sur « Problem » et prévenait la Dispo et les passagers que le chauffeur était absent. Joué au banc : 3 trajets changés avant, 0 après ; aucun avis après.
- Même jugement sur un plan incomplet : les veilleurs du Material (Rückgabe fällig), de l'Unterkunft (Kandidaten, Bedarf) et deux cloches du Fuhrpark. Lu dans le code, pas provoqué un par un au banc. Ils attendent que le plan et les personnes soient lus, puis encore 5 secondes.
- Personnes non lues : « nicht mehr vorhanden », « Mitarbeiter nicht in der Stammliste », « Zugeordnet an — », « Führerschein-Datenbank (0/0) », « Einträge ohne Mitarbeiter », « Keine Kontaktdaten hinterlegt », « Angaben fehlen (11 …) », « Adresse nicht gefunden ». Maintenant : « Name nicht gelesen », ou « Konnte nicht geladen werden » avec « Erneut laden ».
- Plan non lu : « 0/0 gedeckt », « Niemand hat … „Auto“ », « Jedes geplante Fahrzeug hat … », « 0 Stück pro Tag erwartet », « 7 Fahrgemeinschaften müssen neu zusammengesetzt werden ». Maintenant : ces cartes se taisent, le bandeau du plan le dit.
- Boutons qui refusent après le clic (Teamleiter et QM, 14 écrans) : 0 trouvé. Fahrgemeinschaft aussi : 0. En cours : Unterkunft, Material, Kraftstoff, Fuhrpark, Verwaltung.

## Lot 18 : personnel non lu, personne n'est « nicht mehr vorhanden » (24.12., b3d3fa799d9)

Tous les écrans du Chef parcourus avec cette seule lecture en panne. **Trouvés 14 · réparés 12 · restants 2** (paie, pour Z4 : Postfach « Keine Mitarbeiter-Akte », Lohn « ohne Satz » 0,00 €).
- Wochenplan (3 phrases), Bilanz, WhatsApp, Unbestätigt, Anträge, Notation, Josan (2), Verwaltung (2 : le choix de la personne, les Kosten). L'écran dit « Name nicht gelesen ».
- Une liste vide sans panne déclarée compte aussi comme non lue.

## Lot 19 — Ouvrir une page écrit quelque chose (24.12., c4/oeffnen-schreibt-1224 @ 90ed6f06a2f, base c4/h98-essai-1224 @ b57a84fab94)

Banc : Chefin ouvre l'accueil, la Lage, la Rentabilität et le Plan sans rien toucher ; une source illisible à la fois ; on compare les magasins et les faits du serveur.

**Ce que l'ouverture écrit quand tout est lu** : conf2 et planungsfaelle (une personne absente encore « bestätigt »), verwaltung (types de document standard), notifv2, smart-bilanz (photo de la semaine), lohnkosten (dépôt pour la Statistik), anschlaege, fahrgemeinschaften et leurs problèmes ; et par les portes du Zwilling : faits, préavis, semaine close, prévision, photographie du jour, Ausfall, Aufträge du catalogue.

| Trouvé | Avant | Après |
|---|---|---|
| Semaine en cours illisible : le serveur ferme des faits vrais, pour tous | 2 fermés (« LN fehlt », « Abwesenheit ungeklärt ») | 0 |
| Anträge illisibles : idem | 1 fermé | 0 |
| Photo de la semaine (Lage) prise avec une lecture tombée ; elle ne se refait jamais | prise | elle attend |
| Photo de la semaine, même sans panne : prise pendant que la liste se remplit | 48 sujets sur 113 | 113 sur 113 (10 s sans changement) |
| Prévision de la semaine suivante, semaine close, photographie du jour (écrites une seule fois) | écrites | elles attendent |
| Lohnkosten déposées pour la Statistik avec une semaine manquante | pas de garde | rien n'est déposé, l'écran dit « Nicht abgelegt » ; aucun calcul touché |

**Déjà protégé** : Verwaltung (`h3SicherGelesen`), semaines du Leitstand, Fahrgemeinschaft, Material, Unterkunft (lot 17).
**Pas encore regardé** : les autres profils, et les cloches (notifv2) source par source.
**Une règle pour tous** : `nichtAllesGeladen()` (lib/planUngelesen.js) avant toute écriture qui ferme, fige ou photographie ; dans un écran, `useAllesGelesen()` (lib/quellenGelesen1223.js), qui repart 5 s après le retour.

Boutons (chasse « un bouton refuse après le clic ») : unterkunft, material, kraftstoff, fuhrpark, verwaltung parcourus, 0 refus vrai.

## Lot 20 — Feuilleter le plan fermait des faits ; les cloches (24.12.)
| Trouvé | Avant | Après |
|---|---|---|
| Passer à la semaine suivante dans le plan, sans panne : faits de cette semaine fermés au serveur pour tous | 8 (4 LN fehlt, 3 Rücklauf zu prüfen, 1 Abwesenheit ungeklärt) | 0 |

Règle : quand la semaine ouverte n'est pas celle d'aujourd'hui, les règles de la semaine ne sont pas mesurées (lib/offeneWoche1224.js). L'écran montre toujours sa semaine.
**Cloches** (Chefin, 12 écrans, 15 sources en panne l'une après l'autre) : 0 fausse cloche. **Autres métiers** : teamleiter, qm, einsatzleiter : 0 fait fermé à tort en panne ; fahrgemeinschaft reste à passer.

## Lot 21 — 24.12., pages trop longues au téléphone

Mesuré dans le grand monde inventé (120 personnes), téléphone 360 px, but 6 240 px (8 écrans).

| Page | avant | après |
|---|---|---|
| Unterkunft › Unterkünfte / Übersicht / Woche | 62 197 | 4 862 |
| Fahrgemeinschaft › Fahrten | 32 049 | 3 349 |
| Unterkunft › Verträge & Zahlungen | 26 474 | 5 367 |
| Lohn (automatisch) › AZK-Einstellungen | 13 097 | 4 303 |
| Fuhrpark › Wochenrückblick | 7 229 | 6 118 |

Les pages demandées, déjà bonnes grâce à la boîte commune : fzzuord 6 183, material 6 027, lohnauto 5 879, fuel 5 205, matverfolgung 5 105, unterkunft 4 719, fzwartung 3 898, fzprotokoll 3 712, fzliste 3 617, fzfahrten 3 391, fahrgemeinschaft 3 342, fzpostfach 3 027, fzfuehrerschein 2 736, fzereignis 2 464, fzadac 2 339, fzversicherung 1 956.
Au bureau (1440 px) : les mêmes onglets passent de 8 400–20 300 à 2 500–3 900 px (Wochenrückblick 4 807 → 4 863, inchangé en pratique).

Cause : une règle de mise en page du téléphone ouvrait toutes les listes de Material, Unterkunft et Kraftstoff ; cinq listes n'avaient pas de boîte. Titre, recherche et formulaire « Neu » restent dehors. Aucune donnée, aucun calcul touché.

Trouvé en route dans la tête commune (c4/h98-naechste-1224 @ 9e23fe3b6a8) : `scripts/lib/css-kritisch-1221.gen.json` contenait des marques de conflit (illisible, donc feuille de style entière au démarrage). Réparé et renouvelé.

## Lot 23 — écritures pendant une panne de lecture (24.12.)

**c4/h98-listen-ressourcen-1224 @ 93448ab07b5** (contient les lots 21 et 22). Aucune clé, aucune migration.

- **Faux Aufträge** : la lecture de la Verwaltung tombe → 24 ordres « Funktion fehlt » pour des gens dont la fonction est connue. Après : 0. Ce qu'un déclencheur trouve pendant qu'une lecture tombe ne part plus ; le passage suivant relit (`src/lib/vernetzung/lauf.js`, une seule place pour tous les déclencheurs).
- **Auftrag déjà là redemandé** : quand un passage n'avait qu'un seul fait, il ne vérifiait pas s'il existait. Il vérifie.
- **Heures d'un cas** (`zwilling_messung_stunden_setzen`) : rien ne part si le plan n'est pas entièrement lu.
- **« Nachweis läuft ab »** : l'événement attend que tout soit relu.

Script de RECETTE (panne-schreiben.js), deux tours sans panne d'abord : Chefin 3 → 1, Verwaltung 1. Il reste `zwilling_vorwarnung_melden`, corps vide : l'app n'envoie aucune donnée, le serveur juge ses propres cas.
Une lecture en panne à la fois, monde inventé : Fuhrpark, Unterkunft, Fahrgemeinschaft, Material (semaine, Stammdaten, Fuhrpark, Unterkunft) et Kraftstoff (semaine, Stammdaten) : 0 cas fermé ; aucune cloche fausse chez Fuhrpark (semaine), Fahrgemeinschaft, Material et Kraftstoff ; cloches de l'Unterkunft non comparées.
Bancs voisins : 735 verts, 2 rouges déjà là avant (kette-v4, schutz-v3).
