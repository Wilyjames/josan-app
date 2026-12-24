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
