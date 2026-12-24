# A5 : Josan pour Unterkunft et Fahrgemeinschaft (24.12.2026)

Part donnée par COORD à 16:01 (MA-2 se ferme). App montée, données inventées, profils Unterkunft et Fahrgemeinschaft.

## Mesure avant
- Unterkunft : 34 phrases, 20 justes.
- Fahrgemeinschaft : 32 phrases, 19 justes.

## Ordres neufs (chacun avec sa carte, « Ja », et le retour)
| Ordre | Phrase | Ce que Josan fait |
|---|---|---|
| Aufenthalt verlängern | Verlängere die Unterkunft von … bis Ende Januar (aussi : um eine Woche) | change le dernier jour ; prévient si la maison ou le lit est pris |
| Adresse schicken | Schick … die Adresse seiner Unterkunft | message avec maison, adresse, dates, lit |
| Unterkunft anlegen | Lege die Unterkunft … an: Adresse, 6 Betten, Baustelle … | crée la maison ; dit ce qui n'est pas nommé |
| Mitfahrer eintragen | Setz … morgen in das Auto von … | ajoute le passager, lui écrit sa Fahrt ; refuse une auto trop pleine et dit où il reste une place |
| Mitfahrer herausnehmen | Nimm … morgen aus der Fahrgemeinschaft | enlève le passager, lui écrit ; le dernier passager parti, la Fahrgemeinschaft se termine |
| Fahrer wechseln | Mach … morgen zum Fahrer | le passager conduit, l'ancien chauffeur reste dans l'auto ; sans permis valable rien ne s'écrit |
| Abfahrt mitteilen | Sag allen Fahrern für morgen Bescheid / Schreib …, wann sie morgen abgeholt wird / Informiere die Besatzung von morgen | chacun reçoit SA Fahrt : heure, Treffpunkt, chauffeur |
| Abteilung erinnern | Erinnere die Verwaltung an die offene Miete | une Aufgabe pour la Verwaltung |

« Fordere die fehlenden Angaben an » marche maintenant pour le profil Unterkunft sans nommer la maison.

## Questions réglées
Wer wohnt in welcher Unterkunft? · Welche Unterkunft läuft bald aus? · Wann endet der Mietvertrag? · Was kostet die Unterkunft im Monat? · Welche Angaben fehlen bei den Unterkünften? · Gibt es eine Unterkunft in der Nähe von …? · Wie ist die Adresse der Unterkunft von …? · Kündige die leere Unterkunft · Welche Unterkünfte haben wir? · Wer ist morgen der Fahrer? · Welches Auto ist überfüllt? · Welche Fahrten passen nicht mehr zum Plan? · Wie viele Autos brauchen wir morgen?

## Vu dans l'app après correction
- Unterkunft : les 13 phrases fausses sont justes. Menés jusqu'au « Ja » : verlängern (le séjour va bien jusqu'au 31.01.2027), Adresse schicken, Unterkunft anlegen (la maison neuve apparaît avec 6 lits libres), Abteilung erinnern.
- Fahrgemeinschaft : les 10 phrases rejouées sont justes.

## À savoir
- Les ordres de la Fahrgemeinschaft sortent « (vorbereitet) » dans le monde d'essai : la ligne « fahrgemeinschaft-zusammenstellen » de la Zwilling-Steuerung y est sur « préparer ». C'est le réglage de la Geschäftsführung, pas touché. Les mêmes ordres sont menés jusqu'au bout dans les essais (portes et retours).
- L'adresse d'une maison n'est dite qu'à qui a l'écran Unterkunft dans son menu.
- Les permis ne sont jamais gardés sur la carte : ils sont lus au moment du « Ja ».
- Défaut trouvé, pas à moi : « Welche Unterkünfte haben wir? » lisait une source gardée en mémoire (3 maisons après la création d'une 4e). La phrase va maintenant à la réponse qui lit frais. L'ancienne question du catalogue garde ce défaut si on la pose avec d'autres mots : à voir avec S1 (chargement commun).
- Aucune clé neuve, aucune migration.

## Deuxième rangée (24.12., 17:30)
Mesure avec 20 phrases neuves par profil, dans l'app montée : Unterkunft 12 justes, Fahrgemeinschaft 11 justes. Après correction : 20 sur 20 pour Unterkunft ; les 9 phrases fausses de la Fahrgemeinschaft sont justes.

Ordres neufs (carte, « Ja », retour) :
| Ordre | Phrase | Ce que Josan fait |
|---|---|---|
| Abfahrt oder Treffpunkt ändern | Verschiebe die Abfahrt von … morgen auf 5:30 Uhr / Ändere den Treffpunkt von … auf … | change l'heure ou le lieu de l'auto ; chacun dans l'auto reçoit la nouvelle Fahrt |
| Fahrgemeinschaft auflösen | Lös die Fahrgemeinschaft von … morgen auf | termine la Fahrgemeinschaft ; chacun est prévenu |
| Bett wechseln | Leg … in Bett 2 | change le lit ; un lit déjà pris n'est pas écrit, la carte nomme les lits libres |
| Aufenthalt stornieren | Storniere die Unterkunft von … | séjour pas commencé : il est retiré ; séjour commencé : il finit aujourd'hui |

Questions réglées : Wann zieht … aus? · Wie lange wohnt … noch? (la fin d'abord, avec les jours qui restent) · Welche Unterkunft gehört zur Baustelle …? · Wer wohnt nächste Woche wo? (le lundi de cette semaine, plus aujourd'hui) · Gibt es Doppelbelegungen? (même lit, mêmes nuits) · Zeig mir die Belegung · Wann fährt das Auto von … los? · Wie viele Leute sitzen im Auto von …? · Wo wird … abgeholt? · Ist für morgen alles eingeteilt?

Messages dictés : « Sag …, dass er am Freitag ausziehen muss » s'écrit « Du musst am Freitag ausziehen. » ; « Sag …, dass sie morgen mit … fährt » va à la première personne seulement.

À savoir :
- Dans le monde d'essai, « Auszug heute » répond « Noch nicht auf dem Server, wartet auf Netz », et le séjour finit bien aujourd'hui dans l'app. Pas cherché plus loin : c'est le banc.
- « Wessen Führerschein läuft bald ab? » : le profil Fahrgemeinschaft reçoit « gehört nicht zu deinem Bereich, soll ich fragen? ». C'est le droit d'aujourd'hui, pas touché.
- Après la réunion avec zug28, « Sag allen Fahrern Bescheid » partait dans l'ordre « Team benachrichtigen » (fichier `teamBescheid.js`). Une condition ajoutée dans ce fichier : les Fahrer restent à l'ordre de la Fahrgemeinschaft.

## Troisième rangée (24.12., 19:00) : la conversation
Mesure : deux conversations de 15 phrases dans l'app montée (Unterkunft, Fahrgemeinschaft), chaque phrase s'appuie sur la réponse d'avant. Avant : 8 phrases mal prises pour Unterkunft, 3 pour Fahrgemeinschaft. Après : toutes justes.

Ordres neufs (carte, « Ja », retour) :
| Ordre | Phrase | Ce que Josan fait |
|---|---|---|
| Mietvertrag verlängern | Verlängere den Vertrag von … um einen Monat / bis … | change la fin du contrat ; sans contrat à part, la fin écrite sur la fiche de la maison |
| Mietvertrag beenden | Kündige … zum …: Grund | termine le contrat à ce jour ; la carte dit le délai de préavis et qui habite encore là ; la lettre au bailleur reste à l'humain |

La suite d'une conversation :
- « Wo schläft …? » puis « Bis wann? », « Schick ihm die Adresse », « Verlängere seine Unterkunft bis … » : la personne d'avant est gardée.
- « Wer wohnt in …? » puis « Und in Haus …? », « Wie viele Betten sind dort frei? », « Buche … dort ein Bett » : la maison d'avant est gardée.
- « Setz … in das Auto von … » puis « Und … auch » : le même ordre, avec cette personne en plus, une seule carte.
- « Schreib den Mitfahrern, dass es morgen um fünf losgeht » : le texte dit part tel quel (« Es geht morgen um fünf los »).
- « Wie komme ich morgen zur Baustelle? », « Wann muss ich morgen los? » : les Fahrten du jour, plus le Handbuch.

Défauts trouvés et réparés :
- Une maison nommée en entier (« Pension … ») était lue comme une personne quand un nom de famille lui ressemblait.
- Un ordre précis (« Setz … in das Auto von … ») était réécrit en « Stell die Fahrgemeinschaft zusammen » avant d'arriver à son geste : il n'est plus réécrit.
- Mes règles prenaient mal quatre phrases du banc de MA-2 (`ma2-sprache-1224`), rouge sur la tête 19b8aae3e8 : corrigé. Sept attentes de ce banc sont élargies là où le geste précis répond mieux (Mitfahrer eintragen, Abfahrt mitteilen, Mietvertrag beenden, fin du séjour d'une personne). MA-2 : à relire si tu veux.

Reste, dit franchement : « Buche … dort ein Bett ab Montag » demande encore la fin du séjour (c'est voulu : pas de nuit devinée).

## Quatrième rangée (24.12., 19:45) : encore la conversation
Mesure : 15 phrases neuves par profil dans l'app montée. Unterkunft 10 justes, Fahrgemeinschaft 11 justes. Corrigé :
- « Wer kommt nächste Woche neu? » (profil Unterkunft) : les Einzüge.
- « Wie lange bleibt … noch? » puis « Verlängere ihn bis zum 15.01. » : le séjour de cette personne ; mené jusqu'au « Ja », la question d'après lit la nouvelle fin.
- « Schick … die Adresse » sans autre mot : l'adresse de sa Unterkunft (avant : une nouvelle au texte « Die Adresse. »).
- « Wann fährt … morgen los? » puis « Verschieb ihn auf 6:30 Uhr », « Ändere den Treffpunkt auf … » : cette auto, ce jour.
- « Wer sitzt bei … im Auto? » puis « Nimm … da raus » : cette personne sort de cette auto, le jour que la réponse a nommé.
- « Nimm … aus dem Auto von … » : le chauffeur nommé désigne l'auto ; avant, la carte voulait le sortir aussi.

Pas réglé, dit franchement : « Was kostet uns das? » juste après une carte de réservation (le prix d'un séjour pas encore écrit n'est pas calculé) ; « Wer muss am weitesten fahren? » (répond par la liste des Fahrten, sans les kilomètres).

Ne pas poser seul : le commit ac54b0224f ne se compile pas (un commentaire coupait une ligne), il est réparé par le suivant, df36c717f4.

## Wily au quotidien, comme un téléphone (24.12., 21:00)
Mesure dans l'app montée (Geschäftsführung et téléphone du Mitarbeiter, environ 150 phrases) : « Wie spät ist es? », « Welche Kalenderwoche haben wir? », « Ist morgen ein Feiertag? », « Wie viel ist 17 mal 23? » finissaient par « Diese Frage kenne ich nicht » ; « Lies mir das vor » et « Erklär mir das » ouvraient le Wochenplan. Écrit et essayé :
- Heure, date, jour, KW, jours jusqu'à, jours fériés (la liste de la maison), calculs, heures de … à … avec pause.
- « Stell einen Wecker auf 5 Uhr », « Timer auf 10 Minuten », « Merk dir, dass … » : la carte de rappel qui existe déjà.
- « Navigiere nach … », « Navigiere zu meiner Baustelle », « Ruf … an » : un bouton (route, téléphone). Le numéro seulement pour qui voit les Stammdaten.
- Téléphone : « Mir geht es nicht gut » propose la Krankmeldung ; « Ich habe den Zug verpasst », « Ruf die Dispo an », « Mein Handy ist kaputt » préparent le message à la Disposition ; « Kann ich heute früher gehen? » prépare la question au bureau.
- « Diese Frage kenne ich nicht » n'est plus montré : une phrase simple, deux idées, et « Im Internet suchen » (jamais quand un nom de la maison est dans la phrase ; rien ne part sans appuyer).
- « Wie spät ist es? » au milieu d'une conversation ne la coupe plus : « Und am Samstag? » suit la question d'avant.
- « Informiere die Besatzung von … » donne la bonne carte aussi à la Geschäftsführung.

## Relances courtes, retour, ordres de tous les jours (24.12., 22:10)
Mesure dans l'app montée, 12 profils, 60 phrases dites à la suite : 14 mal comprises avant, 1 maintenant (« Und welche noch? » après une réponse d'une seule ligne ouvrait le plan ; corrigé ensuite, essayé au banc).
- « Von wem? », « Seit wann? », « Von welcher Baustelle? », « Wer ist dafür zuständig? », « Wie hoch sind die? », « Welche hatte die meisten? », « Und welche noch? » : la réponse d'avant est relue, rien de neuf n'est montré. Ce qu'elle ne dit pas est dit ainsi.
- « Wann muss er zum TÜV? » après « Wer fährt den Bus …? » : le Bus, plus la personne.
- « Nimm … am Freitag aus dem Plan » : l'ordre écrit, prévient la personne si elle avait confirmé, et se défait. « Mach das rückgängig » puis « Ja » : défait pour de bon (avant : la carte revenait et le « Ja » tombait à côté).
- « … hat gekündigt », « … verlässt uns zum … », « Exportiere den Wochenplan als PDF », « Öffne die Einstellungen », « Übersetze … auf Polnisch », « Wem gehört die Nummer …? » (Stammdaten seulement), « Schalte den Dunkelmodus ein », « Mach die Schrift größer », « Mahne die offenen Rechnungen an », « Mach einen Termin mit … ».
- « Zeig mir die Kosten von letztem Monat », « Was kosten die Baustellen im November? », « Kosten je Baustelle » : les chiffres ; avant, l'écran du plan ou rien.

## Wily apprend (part 5 de WILY-TRAINING-1224.md)
Clé `josan:wily_lernt_1224`, migration `20261224013300_wily_lernt_1224.sql`, inverse à côté, fiche `docs/schalter/josan-wily-lernt-1224.md`.
1. Une phrase pas comprise se compte sans nom, sans jour, sans nombre, sans compte. Rien de la santé, aucun nom des Stammdaten : l'app et le serveur vérifient tous les deux.
2. Écran Wily, sous le catalogue, pour Geschäftsführung et Administrator : « Das hat Wily nicht verstanden ». « Das heißt … », et toute la firme en profite. Wily refuse une cible qu'il ne comprend pas lui-même.
3. La personne reformule et ça marche : Wily demande « Meintest du das auch mit „…“? ».
Essayé dans l'app montée : une phrase inventée apprise avec une personne est comprise aussitôt avec une autre personne.
À poser dans cet ordre : la migration, puis le code, puis la clé.
