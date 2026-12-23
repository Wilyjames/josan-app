# A4-RESSOURCEN : Fuhrpark, Fahrgemeinschaft, Kraftstoff, Material, Unterkunft (23.12.2026)

**Lot 1 : 17 défauts trouvés, 17 corrigés dont un chez P1. Le plus gênant : la consommation réelle des véhicules (« von Tank zu Tank »), qui signale une fuite ou des kilomètres privés, ne s'affichait jamais.**

Mesures : app montée sur le banc `planspiel-abnahme-1222` (monde inventé, clés de la prod H96), base 630a1ddafe2 (h96e), branche `c4/app-a4-ressourcen-1223`. Aucune clé neuve, aucune migration : ce sont des erreurs certaines.

| # | Défaut | Preuve avant | Correction | Preuve après | État |
|---|---|---|---|---|---|
| 1 | Kaution : « 1.250 » tapé devient 1,25 € | Vraie saisie : « Eingezahlt · 1,25 € », `a4/kaution-1250-vorher.jpg` | Faite par **P1-PROJEKTE** (0fe716b8cd8), pas refaite ici | **Pas rejoué à l'écran** : à voir sur la tête réunie | FAIT (P1) |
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

**« 1.250 » ailleurs, vraies saisies relues dans la base :** Kfz-Kosten 1250, Mietmaterial 1250 : justes. Bußgeld et Kraftstoff (Beleg korrigieren, Teilbelege, Meine Anfragen) passent par le même champ (`ZahlFeld`) que les Kfz-Kosten ; **pas rejoués un par un**. Mettre `zahlAusDe` derrière ce champ serait une erreur : il rend déjà 1.125 pour 1,125.

**Pas un défaut, vérifié :** `zahl()` du Fuhrpark lirait « 12.500 » comme 12,5, mais ses neuf champs passent tous par `ZahlFeld`. `geldZahl()` de l'Unterkunft compare des montants déjà enregistrés.

**Pour d'autres :**
- 403 sur `planbar_medizinisch` pour Fuhrpark, Fahrgemeinschaft et Material (SRV1).
- « Dein Gewicht in der Gesamtschleife » : pendant quelques secondes « Bei dir 0 Std. von 22 Fälle », deux unités mêlées, puis « 6 Fälle von 40 Fälle » (Z1).
- « JOSAN denkt mit » dit « Hier ist nichts zu entscheiden » sous « Rückgaben prüfen (1) », Material-QR (Zwilling).
- Prognose : les chiffres de la bande changent selon le profil (Zwilling).

**Essayé et juste :** Kraftstoff, « Annehmen » et « Ablehnen » : motif obligatoire, puis une question qui répète la personne et les montants ; 1.250,00 € relus dans la base. Mietmaterial et « Als Vertrag übernehmen » : enregistrés. Unterkunft, Bedarf, « zuweisen » : enregistré, et une maison pleine est annoncée (« 3 Köpfe auf 2 Betten »).

**À trancher :** « zuweisen » un mercredi inscrit la personne depuis lundi, donc des nuits déjà passées. Faut-il commencer à aujourd'hui ?

**Pas encore regardé :** les autres boutons qui écrivent (Beleg prüfen, Rückzahlung, Zuordnung de la dépense, Ausgabe, Verlust, Zahlungen, Fahrt anlegen, Übergabe-Protokoll), le côté Mitarbeiter, les autres profils, les cloches, la vitesse, la coupure du réseau. « Optimierung » propose de réunir des maisons de chantiers différents : à vérifier.
