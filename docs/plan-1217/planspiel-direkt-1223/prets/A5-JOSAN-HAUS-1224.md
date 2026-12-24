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
