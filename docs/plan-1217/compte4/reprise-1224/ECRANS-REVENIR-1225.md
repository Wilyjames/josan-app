# ORDRE DU CHEF, 25.12.2026 ~09:15 · URGENT, passe avant tout le reste

Ses mots : « bcp decran ont ete mssquer ou casser par le css ds plusieursmodule..mm ds material..trop d ecran ont ete casser et masquer..mm ds le module ln kraftoß..c est le cas ds tte les modules..ces ecran la doivent urgemment revenir...javais demander un audit de fonction sans ecran ainsi que leur correction »

09:16–09:20, encore ses mots : « On pouvait par exemple changer les dates pour voir les changements dans chaque module. … Tout doit être remis comme c'était avant. … Dans tous les modules, il doit y avoir un inventaire des écrans qui ont été cassés et masqués. … Il doit y avoir une comparaison d'avant les CSS et après les CSS pour en déduire ce qui a été masqué. Il doit y avoir un audit profond des fonctions sans écran » · Leistungsnachweise : « On pouvait quitter de Kalenderwoche à Kalenderwoche … pour voir les Antrag et les Rückgabe. Pareil dans le module matériel » · « Ce n'est pas seulement dans les deux modules … j'ai demandé d'améliorer le CSS, mais pas de me bouleverser les écrans ».

**Référence : `de7348af1b2d` (en production le 17.12., avant tous les habillages).** À regarder d'abord dans chaque module : le changement de semaine et de date (WeekPicker de l'entête de page, KwSchalter, Ordnungsleiste), « Ausgabe und Rückgabe », les demandes, les listes et leurs filtres. Il ne suffit pas que le composant soit dans le code : il doit se VOIR et MARCHER à l'ouverture, sans clic de plus qu'avant.
**À chercher en premier comme coupables** : les enveloppes ajoutées dans le JSX (`<Kurz>`, `Platz1223`, `SecFalte`, `GanzUnten`, `EinBlock`, `ImBlock`, `LageZuerst`, `ReicheTafel`), qui replient ou déplacent ce qui était ouvert, puis les `css:…_1219` à `_1223` et les feuilles `*Ruhig1224.css`, `*Ruhig1225.css`.

## Précision de COORD, 09:40, après avoir monté les deux versions
1. **Les cartes du Zwilling en bas de page (`css:neu_unten_1221`) sont un ordre du Chef** (21.12. : « doivent être en bas de page, pour que ça n'encombre pas ce qui était déjà là »). Elles restent en bas. Ce qui doit être en haut, entier et ouvert : **l'écran d'origine**.
2. **La perte est plus vieille que le CSS** : les onglets ont été regroupés par paliers (`ui:entete_alle_1123`, `ui:zentrale_kopf_kompakt`, `ln:ordre_*` du 12.11., `ln:struktur_1203` du 03.12., les « Bereiche » du 03.11.). Un écran qui avait son onglet est devenu un sous-onglet, une puce ou un lien. **Deuxième référence : `b75e55d61fa` (02.11.2026), quand chaque écran avait son onglet.**
3. À rendre pour chaque module : la liste des onglets du 02.11., du 17.12. et d'aujourd'hui ; chaque écran du 02.11. redevient visible comme onglet sous la bande (la bande du haut ne change pas), avec son nom et son nombre. Rien de neuf ne part.
4. Material : « Ausgabe · Rückgabe » est devenu la puce « Material ausgeben & zurücknehmen » ; elle redevient un onglet, avec le choix de la semaine, de la Baustelle et de l'état. « Verlauf », « Bestand & Radar », « Lager-Abgleich », « QR-Verfolgung », « Lage & Analyse », « Material-Lage mit Verbrauch » : visibles sans chercher.
5. Changer la semaine en haut doit changer le contenu de CHAQUE onglet. Le jouer : semaine d'avant, d'après, retour.

## INVENTAIRE de COORD, 09:45 : 73 pages du bureau, 17.12. contre la production, chaque page déroulée jusqu'en bas
**Cause 2, la plus visible : les NOMS.** Le 25.12. à 02:32 (`klareWorte1225.js`, CSS-BUERO, d'après le mot « trop vague ») environ 200 boutons et onglets ont changé de nom : « Was wäre wenn? » → « Auswirkungen prüfen », « Woche (bearbeiten) » → « Materialplan der Woche », « Ausgabe · Rückgabe » → « Material ausgeben & zurücknehmen », « Dossiers » → « Akten », « Zu tun » → « Offene Nachweise ». **Repris dans le 47 : les noms d'avant reviennent partout.** Wily comprend les deux. Aucune fenêtre ne renomme plus un bouton ou un onglet sans un mot exact du Chef.
**Cause 3 : une règle de CSS** cachait la tête des tableaux vides (PSA, Schulungen, Medizinisch). Retirée dans le 47.
**Cause 4 : « Zwilling-Steuerung »** (11 onglets : Glieder, Szenarien, Vergleich, Selbstständigkeit, Übersicht, Dossier, Schwellen, Planspiel …) n'a plus d'onglet. JUMEAU-1 : montrer où est chacun dans la ville, sinon le remettre.
**À relire par la fenêtre du module** (reste après avoir enlevé les noms changés ; un titre peut encore n'être qu'un autre mot) :
```
lage: ['Alle in Ordnung', 'Danach nach freigegebenen Stunden', 'Deine Schritte nach Profil', '5. Nachgewiesen: nicht gemessen', '7. Bilanz: nicht gemessen', 'Ersatz einplanen', 'Planspiel · Ausnahmen', 'Abläufe zeigen', 'Abwesenheit ungeklärt 1']
assistent (non déroulée): ['FREI 14', 'ABWESENDE 4', 'ZU BEACHTEN', 'Antwort vorlesen', 'Gemeint : wer', 'Zeit : 25.12.2026', 'Alle zeigen (+2)', 'Warum?', 'Zur Quelle', 'Wochenplan öffnen', 'Wer kann am 2. Oktober von 22 bis 6 Uhr in Musterstadt die S', 'Bereite den LN der KW 40 für Musterbahn vor', 'Was fehlt für meine Schicht?', 'Welche Abweichungen sind offen?', 'Wer arbeitet am 2. Oktober?', 'Vergleiche Oktober mit September', 'Was wäre wenn Adel Muster ausfällt?', 'Gibt es Auffälligkeiten?', 'Frage an Josan']
entscheidungen: ['nicht gemessen 0']
gfcockpit: ['STEUERUNG — 🎯 Koordination · 🟡 beobachten', '5. Nachgewiesen: nicht gemessen', '7. Bilanz: nicht gemessen', 'Ersatz einplanen', 'Planspiel · Ausnahmen', 'Aufgaben ansehen', 'Ziele ansehen', 'Berichte lesen', 'Entscheidungen']
berichte (non déroulée): ['Zu „Digitaler Zwilling“']
todosall: ['Lage öffnen']
ueberwachung: ['Zuerst kontrollieren: Probeheim Strecke']
tagesberichte_team (non déroulée): ['Digitaler Zwilling', 'Urlaub', 'Krank']
mein_zwilling (non déroulée): ['Deine Schritte nach Profil', 'Heute keine eigenen Schritte oder Aufträge offen', 'Signale 6', 'Verteilung nach Katalog', 'Auch in deiner Liste', 'Mein Zwilling', 'Planspiel', 'Abläufe zeigen', 'Verteilung öffnen', 'Regler öffnen', 'Alles finden', 'Kleiner', 'Größer', 'Ganze Stadt', 'Vollbild', 'Schließen', 'Rundgang', 'Der Kreislauf', 'ZEICHEN', 'Was läuft?', 'Mein Platz', 'Was wäre, wenn?', 'Einstellen']
zwilling_regler: ['Jede beauftragte Stunde bis zur Bilanz bringen.', 'Ist gegen Soll, Glied für Glied', 'Schritte in ihrer Frist — die größte Lücke zuerst', 'Glieder', 'Szenarien', 'Vergleich', 'Selbstständigkeit', 'Übersicht', 'Dossier', 'Schwellen', 'Planspiel', '2 Geplant Einsatzleitung 98,2 % Soll 100 % 795 von 810 Std. ', '3 Bestätigt Einsatzleitung 93,5 % Soll 98 % 757,5 von 810 St', '4 Durchgeführt Einsatzleitung 88 % Soll 97 % 712,5 von 810 S', '5 Nachgewiesen LN-Management noch nicht erfasst Soll 90 % — ', '6 Freigegeben Lohnbuchhaltung 75,9 % Soll 95 % 615 von 810 S', '7 Bilanz Projektmanager nicht gemessen Soll 95 % — kein Verg', 'Leistungsnachweis: Anforderung bis Eingang 1 Schritt · 1 zu ', 'Austritt eines Mitarbeiters 3 Schritte · 2 zu spät · letzte ', 'Ablauf eines Nachweises: Erneuerung 2 Schritte · 1 zu spät ·', 'Neuer Auftrag: vom Angebot bis zum Baustellenstart (Ergänzun', 'Krankmeldung oder Absage: Ersatz und Folgen (Ergänzung zur K', 'Material- und PSA-Bestellung 1 Schritt · 0 zu spät · letzte ', 'Problem in der Unterkunft (Meldung eines Mitarbeiters) 1 Sch', '46 Abläufe ohne Schritte in den letzten 4 Wochen Altfall: Kl', 'Alle gemessenen Glieder halten ihr Soll.']
cockpit: ['ablehnen']
plan: ['Zuerst: Rechnung fehlt', 'Details', 'Frage an Josan', 'Rechnung fehlt Musterstadt Gbf +15 ›']
bilanz: ['NETTO H', '04 AUTO · KRAFTSTOFF Berechne …']
postfach: ['9 erwartete LN sind überfällig — jetzt nachfassen', 'Alle zeigen (13)']
notation (non déroulée): ['STELLUNGNAHMEN (0 offen) ＋ Erfassen']
fuel: ['Betrag €']
unbest: ['1 Schicht hält voraussichtlich nicht', 'Zuerst: Schicht nicht bestätigt', 'Risiko mittel Warum?', 'Risiko hoch Warum?', 'Schicht nicht bestätigt +2 ›']
antr: ['Zuerst: Schichttausch wartet auf Entscheidung', 'VORSCHAU 1 Profil betroffen Wirkung ansehen']
abwesenheiten: ['Zuerst: Abwesenheit ungeklärt', 'Abwesenheit ungeklärt +2 ›']
lohnauto: ['PRÜFASSISTENT · 2026-12 ⚠ 129 schwere Punkte offen', 'FUHRPARK-ABZÜGE (0)']
lohn (non déroulée): ['Mitarbeiter suchen …']
lohnmonat: ['Zuerst: Monat lässt sich so nicht abschließen', 'Monat lässt sich so nicht abschließen 2026-12 +1 ›']
projekte: ['Zuerst: LV-Budget fast ausgeschöpft — Nachtrag prüfen', 'LV-Budget fast ausgeschöpft — Nachtrag prüfen Projekt Übung ']
ln: ['LN fehlt Beispielhausen Bf +11 ›']
monat: ['NETTO H', 'IST H', 'FN FUNKTIONEN', 'BST TOP BAUSTELLEN']
finanzen: ['ERLÖS JE BAUSTELLE · DEZEMBER 2026', '⬇ EINNAHMEN', 'Jetzt berechnen', 'Einnahmen je Woche', 'EINNAHMEN', 'SELBST €/H → ZIEL']
qmcockpit: ['Zuerst kontrollieren: Probeheim Strecke', 'Ein Prüfer würde hier etwas finden +1 ›']
abweichungen (non déroulée): ['Zuerst: Neue Abweichung — bewerten', 'Neue Abweichung — bewerten Absperrung unvollständig (Übung) ']
dokumente: ['LÄUFT DEMNÄCHST AB (3)', 'Zuerst: Pflicht nicht gedeckt vor dem Einsatz', 'Pflicht nicht gedeckt vor dem Einsatz Probeheim Strecke +59 ']
schulungen: ['THEMA', 'ZEITRAUM (VON – BIS)', 'STATUS', 'BEZAHLT']
psakleidung: ['GRÖSSE', 'MENGE', 'LIEFERANT', 'DATUM', 'BETRAG', 'STATUS']
medizinisch: ['ZEITPUNKT', 'ZUGRIFF DURCH']
material: ['Zuerst: Bestand unter Mindestmenge — nachbestellen', 'Nachbestellen · Rottenwarngerät (Übung) +5 ›']
fzzuord: ['FÜHRERSCHEIN-DATENBANK (6/24)', 'Zuerst: Fahrzeug benötigt', 'Fahrzeug benötigt Beispielhausen Bf +3 ›']
fzprotokoll (non déroulée): ['STEUERUNG — 🚐 Fuhrpark · 🟡 beobachten', 'Aufgaben ansehen', 'Ziele ansehen', 'Berichte lesen', 'Entscheidungen']
fzpostfach (non déroulée): ['STEUERUNG — 🚐 Fuhrpark · 🟡 beobachten', 'Aufgaben ansehen', 'Ziele ansehen', 'Berichte lesen', 'Entscheidungen']
fzfuehrerschein (non déroulée): ['FÜHRERSCHEIN-DATENBANK (6/24)', 'STEUERUNG — 🚐 Fuhrpark · 🟡 beobachten', 'Aufgaben ansehen', 'Ziele ansehen', 'Berichte lesen', 'Entscheidungen']
fzadac (non déroulée): ['STEUERUNG — 🚐 Fuhrpark · 🟡 beobachten', 'Aufgaben ansehen', 'Ziele ansehen', 'Berichte lesen', 'Entscheidungen']
fzwartung (non déroulée): ['STEUERUNG — 🚐 Fuhrpark · 🟡 beobachten', 'Aufgaben ansehen', 'Ziele ansehen', 'Berichte lesen', 'Entscheidungen', 'TÜV eines Fahrzeugs läuft ab XX-UE 101 +2 ›']
fzkosten (non déroulée): ['Kosten je Fahrzeug: 0 € gemessen, 0 € vorhergesagt', 'STEUERUNG — 🚐 Fuhrpark · 🟡 beobachten', 'Aufgaben ansehen', 'Ziele ansehen', 'Berichte lesen', 'Entscheidungen']
speicher: ['SPEICHER-ÜBERSICHT Größen messen', '🗑 Alle empfangenen Uploads löschen', '↻ App-Cache leeren & neu laden']
stamm: ['Zuerst: Vertretung ohne Recht für den Ablauf-Schritt']
```

## Pourquoi les relevés d'avant n'ont rien vu
Ils comparent avec le 22.12. Or les habillages `css:v2_…_1219` à `_1222`, `css:neu_unten_1221`, `css:v2_quellen_unten_1221`, `css:v2_lage_…_1221` étaient DÉJÀ allumés ce jour-là. La référence était donc peut-être déjà abîmée. Et les relevés comptent des textes et des boutons, pas ce que l'œil voit.

## À faire, chacun ses modules
1. **Référence = la production d'AVANT le premier habillage** (le dernier état avant le 19.12., clés de ce jour-là ; `etude-v2/PROD-STAND-1218.md`), pas le 22.12.
2. Monter les deux, mêmes données inventées, CHAQUE onglet et sous-onglet, 1440 et 390, tous les replis fermés comme à l'ouverture. **Regarder les images à l'œil**, côte à côte.
3. Relever aussi par mesure : élément avec du texte mais `display:none`, `visibility:hidden`, hauteur 0, coupé par `overflow`, couvert par un autre, hors de la page, replié alors qu'il était ouvert, repoussé en bas de page alors qu'il était en haut.
4. Tout ce qui a disparu, est cassé, coupé ou replié sans un ordre écrit du Chef : **le remettre à l'écran, à sa place d'avant**. Un habillage qui casse perd : on corrige la règle, ou on dit la clé à éteindre.
5. Rendre ici (tableau dessous) : module · onglet · ce qui manquait · la cause exacte (fichier:ligne ou clé, date, sur quel ordre) · corrigé par · image avant et après. Un petit sha par module, tout de suite, sans attendre les autres.

| Fenêtre | Modules |
|---|---|
| A4 | Material (tous les onglets, QR compris) · Fuhrpark · Unterkunft · Fahrgemeinschaft |
| FONCTIONS-2 | Kraftstoff (tous les onglets) · Dokumente · Verwaltung · Kunden · Einstellungen |
| LOTS-RESTES | Leistungsnachweise (tous les onglets, Postfach, Versand) |
| FONCTIONS-1 | Lage · Wochenplan · Koordination · Durchführung · Projekte · Projektierung · Team |
| CSS-BUERO | Lohn · Abwesenheiten · Urlaub · Anträge · Personal · Stunden |
| Z2 | Finanzen · Kosten · Wirtschaft · Rentabilität · Statistik · Cockpit |
| Z1 | Stammdaten · QM · Audit · Tagesberichte · Arbeitsunfall |
| ZWILLING-SMART-2 | Bestätigungen · WhatsApp · Alle Aufgaben · Meine Aufgaben · Ziele · Überwachung · Berichte · Datencenter · Notation · Wochen-Übersicht · Wochenbilanz (n'étaient chez personne) |
| MA-TELEFON | toute l'app du Mitarbeiter et du Sakra |
| SMART-2 | Bestätigungen |
| JUMEAU-2 | Kommunikation : Postfach, Showroom, Aufgaben, Chat |
| Z3 | l'outil du point 3 dans `alle-schirme.mjs`, pour qu'aucune pose ne puisse plus cacher un écran sans que l'essai soit rouge |

## Rendus
| Module | Onglet | Ce qui manquait | Cause, depuis quand, sur quel ordre | Corrigé par | Images |
|---|---|---|---|---|---|
| Material (A4) | Lager & Bestand · Bestand & Radar, 1440 | L'inventaire n'avait plus son cadre : 28 articles à la suite, « Nachbestell-Radar » et « Rückgabe-Radar » 2 400 px plus bas | `src/modules/smart/schirm1225.css`, règle ② (max-height:none, CSS-BUERO, 25.12.) | 877b0a66590 : la règle ne vise plus Material ; la page fait 3 010 px, comme avant (3 033) | bilder-revenir-1225/material-bestand-1440.jpg |
| Material (A4) | Bestand & Radar, 1440 | ✎ et 🗑 de chaque article coupés à droite | `(Standardwert)` à côté du prix élargit le tableau | 877b0a66590, `src/modules/material/wieder1225.css` | la même |
| Material (A4) | Material-QR · Vorschläge, 390 | « Rückgabe-Prozess öffnen » et « Ablehnen » cachés dans une boîte de 62 % de l'écran | `src/styles/listenBox1224.js` (24.12., ordre des longues listes) | 877b0a66590 : jusqu'à dix Vorschläge, liste entière ; au-delà, une boîte où une carte tient avec ses gestes | bilder-revenir-1225/material-vorschlaege-390.jpg |
| Material (A4) | Verlauf, 390 | Le choix Tag · Woche · Monat · Jahr · Alle était coupé (déjà le 17.12.) | la barre d'outils à deux colonnes | 877b0a66590 : sa propre ligne, les cinq mots se voient | bilder-revenir-1225/material-verlauf-390.jpg |
| Material (A4) | Kalenderwoche, 1440 et 390 | Rien : essayé par des appuis, en tête de page et dans « Material ausgeben & zurücknehmen », la semaine ET le contenu changent | `scripts/josan-handeln-1223/kw-wechsel.mjs` | — | — |
| Fuhrpark (A4) | Auto ↔ Mitarbeiter · Fahrzeugliste · Protokolle · Führerscheine · Fahrten, 1440 | Les listes n'avaient plus leur cadre ; la suite de la page descendait jusqu'à 2 000 px plus bas | `schirm1225.css` règle ② (CSS-BUERO, 25.12.) | 0fa9291d5dd ; Auto ↔ Mitarbeiter 7 147 → 4 907 px (4 961 avant) | bilder-revenir-1225/fuhrpark-zuordnung-1440.jpg |
| Fuhrpark (A4) | Auto ↔ Mitarbeiter · Fahrzeugliste · Protokolle · Postfach, 390 | Les gestes des fiches cachés dans une boîte de 62 % | `listenBox1224.js` (24.12., ordre des longues listes) | 0fa9291d5dd, `src/modules/fuhrpark/wiederTelefon1225.css` : entières jusqu'à dix fiches, au-delà une boîte où une fiche tient | bilder-revenir-1225/fuhrpark-liste-390.jpg |
| Unterkunft (A4) | Entscheidung, 1440 | La liste sans cadre : 3 289 → 5 399 px | `schirm1225.css`, règle .uke-liste | 0fa9291d5dd : 3 088 px | bilder-revenir-1225/unterkunft-1440.jpg |
| Unterkunft (A4) | Baustellen-Adressen et Entscheidung, 390 | Champs et gestes cachés dans la petite boîte | `listenBox1224.js` | 0fa9291d5dd | bilder-revenir-1225/unterkunft-adressen-390.jpg |
| Fahrgemeinschaft (A4) | Fahrten et Nicht optimiert, 390 | Fiches enfermées dans la petite boîte | `listenBox1224.js` | 0fa9291d5dd ; au bureau rien ne manquait | bilder-revenir-1225/fahrgemeinschaft-1440.jpg |
| Fuhrpark · Unterkunft · Fahrgemeinschaft (A4) | Semaine, jour, période, 1440 et 390 | Rien : ◀ ▶ (Unterkunft · Woche), Tag · Woche · Monat · Alle (Fahrten) et le jour (Fahrgemeinschaft) essayés par des appuis, le contenu change | `scripts/josan-handeln-1223/zeit-wechsel.mjs` | — | — |
| Zwilling-Steuerung (JUMEAU-1) | Les onze onglets, 1440 et 390 | Aucun onglet à l'ouverture : tout l'écran était derrière « Alle weiteren Einstellungen » | `zwillingNeu/steuerung/Host.jsx`, clé `zwilling:ruhe_1224`, 24.12. | 38523ab49f8 : les onze en haut, ouverts ; dix noms du 17.12., le onzième « Digitaler Zwilling » (avant « Planspiel ») garde le nom donné par le Chef le 24.12. | planspiel-direkt-1223/prets/bilder-J1-NG/steuerung-*.png |

Gardé (A4) : le bloc Zwilling de ces quatre modules reste sous le travail, sur ordre écrit du Chef du 21.12. (« … doivent être en bas de page », clé `css:neu_unten_1221`). « Steuerung » (Fuhrpark) est là ; elle se remplit quand on descend jusqu'à elle, un relevé qui ne descend pas la croit absente.
| Tagesberichte (Z1) | Leitwerk · Entscheidungen & Abläufe, 1440 et 390 | Presque tout l'écran : Lage, « Was ist das hier? », Läuft gerade, Probleme, Einstellungen des Netzes, Steuerung, Verbindungen, Kanal und Ruhezeiten, Funktion einstellen, Autopilot (1 140 px au lieu de 5 357) | `TagesberichteTeam.jsx:469` et `:449`, clé `zwilling:nach_planspiel_1223` (23.12.) : la page neuve prenait la place, l'ancien écran était derrière « Vorschläge » | 4e4622d274d : ouvert à sa place, sans clic ; la page neuve (Laufend, Katalog, + Neu) après | bilder-revenir-1225/z1-leitwerk-ablaeufe-1440.jpg, bilder-revenir-1225/z1-leitwerk-ablaeufe-390.jpg |
| Tagesberichte (Z1) | Leitwerk · Übersicht, 1440 et 390 | Jahr · Monat · Woche avec ‹ ›, « Heute » et les Kennzahlen poussés 1 300 px plus bas (1 900 au téléphone) | `TagesberichteTeam.jsx:440`, bloc `V2Modi` posé en tête (Dienste, Ausfallpunkte, Optionen) | 4e4622d274d : le bloc vient après la page | bilder-revenir-1225/z1-leitwerk-uebersicht-1440.jpg |
| Stammdaten (Z1) | Stammdaten, 1440 et 390 | « Planung nach Vertrag » (Sperre An / Aus, Toleranz, Gezählt wird nach, Woche) tout en bas, 13 000 px plus loin | `src/lib/neuUnten1221.jsx`, clé `css:neu_unten_1221` (21.12., ordre « les ajouts en bas » : c'est un réglage, pas un ajout) | 34d3db4d920 : de nouveau en tête | bilder-revenir-1225/z1-stammdaten-1440.jpg |
| Tagesberichte (Z1) | Leitwerk, les 8 autres onglets ; Mein Tagesbericht Jahr, Monat, KW, Tag ; flèches ‹ › essayées | Rien | — | — | — |
| QM, Audit (Z1) | QM-Übersicht, Abweichungen & Maßnahmen (5 filtres), Audit-Mappe étape 1, 1440 et 390 | Rien. La bande « Zwilling » est en bas (ordre du 21.12.) ; les deux listes « Nachfassen » passent avant les Audit-Kennzahlen | — | — | — |
| Arbeitsunfall (Z1) | Verbandbuch (Personal · Medizin. Unterlagen), 1440 et 390 | Rien, vu avec une liste vide seulement | — | — | — |

Z1, laissé et à savoir : Stammdaten au téléphone replie chaque section sur une ligne (ordre du Chef du 24.12., huit écrans au plus ; « Alle öffnen » ouvre tout). Dans le Leitwerk au téléphone, le titre du bandeau foncé (« Ressort », nom, phrase) ne se voit plus : c'est l'en-tête, je n'y touche pas sans ordre. Les anciens Abläufe v1 ne se montrent plus (ordre de la Chefin, 17.12.). **Pas vu** : Audit-Mappe étapes 2 à 6, Verbandbuch avec des accidents, les formulaires ouverts des Abweichungen.
| Lage | Lage (1440 et 390) | La carte « Leitstand » avec le choix de la semaine (‹ KW 52 ›, « Frühere Woche ») était à 5 540 px au lieu de 373 | `lage/desktop1221.jsx:93`, clé css:v2_lage_desktop_ordre_1221, 21.12. L'ordre du Chef de ce jour (la page commence par la Kette) est gardé | d8226e149af : juste sous la Kette et ses tuiles ; semaines 52, 51, 50 jouées, le bouton ne bouge pas | images-fonctions-1/82 |
| Wochenplan | Wochenplan | « Abdeckung der nächsten Wochen », « Ablauf der nächsten Woche », « Gewohnheit der Woche » : repliés derrière une ligne | `wochenplanUnten1220.jsx`, clé fix:wochenplan_v2_unten_1220, 20.12. En bas = ordre du Chef ; repliés = pas d'ordre | 754925b115f : ouverts, à leur place en bas | images-fonctions-1/83 |
| Wochenplan | Tagesübersicht | Les 13 Ist-Zeiten avec « bestätigen / ablehnen » : repliées | `smart/IstWiePlan.jsx`, 24.12., aucun ordre | 169a26aab25 : ouvertes, chacune avec ses boutons | images-fonctions-1/84 |
| Koordination | Alle Aufgaben et Berichte (téléphone) | Une seule tâche sur 23 visible (une boîte de 500 px autour de toutes les Abteilungen) ; huit filtres repliés | styles.js .kf-liste, `mobilA.js`, `listenBox1224.js`, 24.12. ; filtres : 6dbff85188a, 24.12., aucun ordre | 05d14923718 : tous les groupes entiers ; seule une Abteilung de plus de huit tâches défile (ordre du 24.12. sur les longues listes) ; filtres ouverts, deux par ligne | images-fonctions-1/85 |
| Projekte | Projekt ouvert, « Soll » | « 2700,0 Std. » coupé dans son petit champ | l'unité écrite deux fois | b0512d9c2fb | |
| Wochenplan, Wochen-Übersicht, Wochenbilanz, Tagesübersicht, Koordination (6 onglets), Durchführung (2 onglets), Projekte (5 onglets et projet ouvert), Projektierung (2 onglets), Team | 1440 | Rien d'autre : les textes et les boutons du 17.12. sont là, parfois sous un autre nom | Regardé à l'œil, les deux versions montées avec les mêmes données inventées. Semaine d'avant, puis retour : Wochenplan, Wochenbilanz et Durchführung changent comme le 17.12. | | |

**Onglets de FONCTIONS-1 : 02.11. → 17.12. → aujourd'hui.** Koordination, Alle Aufgaben, Ziele, Überwachung, Berichte, Meine Aufgaben : là les trois fois. Wochenplan, Wochen-Übersicht, Wochenbilanz, Cockpit (« Tagesübersicht ») : là les trois fois. Durchführung : là les trois fois. Projekte : une page le 02.11., cinq onglets le 17.12. et aujourd'hui. Projektierung : n'existait pas le 02.11. Aucun écran de ces modules n'a perdu son onglet. Le choix de semaine de l'entête se montre sur les mêmes pages les trois fois.
Gardé exprès : au téléphone, une longue liste défile dans sa boîte (ordre du Chef, 24.12.).
Regardé aussi : Lage de la Einsatzleitung, du Teamleiter et de la Geschäftsführung (1440) ; Lage, Team et la saisie « Von Hand erfassen » de la Projektierung (390) : rien ne manque. Pas regardé : une Projektierung déjà enregistrée (le monde inventé n’en a pas).
| Koordination | Alle Aufgaben, 390 | huit filtres (Abteilung, Status, Quelle, Priorität, Mitarbeiter, Frist, erstellt ab) derrière un clic « Filter » | `FilterKnopf1224.jsx`, 6dbff85188a, 24.12., sans ordre du Chef | fait aussi par FONCTIONS-1 (05d14923718), sa version est gardée | images-zwilling-smart-2/43-ecrans-remis/todosall-390-* |
| Koordination | Berichte, 390 | Status, Abteilung, Sortierung derrière le même clic | le même | la même, 05d14923718 | images-zwilling-smart-2/43-ecrans-remis/berichte-390-* |
| Kommunikation | Bestätigungen, 1440 et 390 | rien ne manque ; « Vor Montag » : le nombre était enfermé dans une case blanche. Flèches de semaine et menu KW jouées aux deux largeurs : 53, 52, 51 | `BestaetigungRisiko.jsx:56`, le nombre est devenu un bouton sans son habit | 105220198c9 : un chiffre, toujours cliquable | images-zwilling-smart-2/43-ecrans-remis/bestaetigungen-*, vor-montag-* |
| Kommunikation, Koordination, Disposition | WhatsApp, Meine Aufgaben, Ziele, Überwachung, Datencenter, Notation, Wochen-Übersicht, Wochenbilanz, 1440 et 390, Chefin | rien ne manque : mêmes blocs, mêmes boutons (des mots changés : « TXT » → « Als Textdatei », « Dossiers » → « Akten ») | — | — | images-zwilling-smart-2/43-ecrans-remis/wa-*, ueberwachung-*, datencenter-*, todos-* |
| Tous | la bande « Zwilling · … » et les cartes du Zwilling | rien ne manque, tout est passé du haut au bas de la page | `css:neu_unten_1221` (`src/lib/neuUnten1221.jsx`), ordre écrit du Chef du 21.12. : « doivent être en bas de page ». Son mot du 25.12. dit « comme c'était avant » : **à trancher par lui**, éteindre cette clé suffit | — | les mêmes |
| Alle Aufgaben, Meine Aufgaben, Überwachung | longues listes, 390 | elles défilent dans leur boîte, avant elles s'ouvraient dans la page | `styles/listenBox1224.js`, ordre du Chef du 24.12., 00:51 | laissé | — |
| Leistungsnachweise | Ausgabe · Rückgabe | caché en 3e sous-onglet de « Woche » | clé ln:struktur_1203 (03.12.), LN_ZONEN dans lnStruktur.js | 8c436519071 : sa propre entrée, avec son nombre | images-ln-1225/ausgabe-rueckgabe-1712-heute.jpg |
| Leistungsnachweise | Nach Tag, Ohne LN (Zeitraum) | plus d'onglet du tout | même clé, NACH_AN dans lnStruktur.js | 8c436519071 : deux onglets de nouveau | images-ln-1225/nach-tag-1712-heute.jpg, ohne-ln-und-zu-pruefen-heute.jpg |
| Leistungsnachweise | tous | bandeau des autres semaines et carte du Zwilling plus en haut | même clé, `!strukturAn` dans LnManagementView.jsx | 8c436519071 : en haut de chaque onglet | images-ln-1225/telefon-1712-heute.jpg |
| Leistungsnachweise | tous les onglets, chefin, lnb, teamleiter, 1440 et 390 | mon retour du matin poussait chaque liste 800 px plus bas ; le 17.12., un onglet commençait par son contenu | bandeau et carte remis en haut partout (8c436519071) | en haut dans « Zu prüfen » et « Fehlend », sous le contenu ailleurs (LnHinweise.jsx, train 51) | images-ln-1225/ohne-ln-hier-heute.jpg |
| Leistungsnachweise | LNW-Vorbereitung, Nach Tag, Ohne LN, Dateien | boîte de 540 px : 2 LN préparés sur 4, 1 Kasten sur 6 et le haut de 22 jours visibles | la boîte commune des cartes (déjà le 17.12. pour LNW et Dateien) | entières au bureau ; au téléphone jusqu'à 30 lignes (ln-listen-ganz.css, train 51) | images-ln-1225/vorbereitung-1712-hier-heute.jpg |
| Leistungsnachweise | Postfach et ses vues, Rechnungen, Archiv ; quatre profils | rien ne manque. Verwaltung et Einsatzleitung n'ouvrent pas ce module, ni le 17.12. ni aujourd'hui | — | — | — |
| Rentabilität (Z2) | je Baustelle, je Kunde | Gewinn und Marge hors du cadre, il fallait pousser le tableau de côté | `smart/schirm1225.css` l. 97, première colonne à 22rem, et `statistik/geldRuhig1224.css`, 240 px ; 24. et 25.12., sans ordre du Chef | c4/z2-ecrans-1225 f68681a2646 : toute la ligne tient à 1440, mieux que le 17.12. | z2-bilder-1225/rentabilitaet.jpg |
| Cockpit (Z2) | Tagesübersicht | « Ist-Zeiten bestätigen » : la liste et ses boutons étaient repliés, le nombre parti du titre | `smart/IstWiePlan.jsx`, 24.12., sans ordre du Chef | c4/z2-ecrans-1225 f68681a2646 : liste ouverte, « (13) » dans le titre | z2-bilder-1225/tagesuebersicht.jpg |
| Cockpit (Z2) | Zahlen-Cockpit | le Leitstand et son changement de semaine étaient derrière cinq blocs plus neufs | `lib/neuUnten1221.jsx` : l'ordre à l'intérieur de `zwilling.gfcockpit-kette` n'était pas réglé, 21.12. | c4/z2-ecrans-1225 f68681a2646 : Leitstand d'abord, blocs neufs après ; Woche d'avant jouée | z2-bilder-1225/zahlen-cockpit.jpg |
| Berichte (Z2) | Alle Berichte, téléphone | Status, Abteilung et Sortierung repliés sous « Filter » | `components/FilterKnopf1224.jsx`, 24.12., sans ordre du Chef | c4/z2-ecrans-1225 f68681a2646 : ouverts, le bouton les replie. « Alle Aufgaben » a le même pli : à FONCTIONS-1 | z2-bilder-1225/berichte-390.jpg |
| Finanzen (Z2) | Kosten & Erlöse, les six onglets | la carte du Zwilling poussait les onglets et le choix Woche / Monat vers le bas ; « Woche » s'ouvrait sur la plus ancienne semaine (déjà le 17.12.) | `lib/neuUnten1221.jsx` : cet écran manquait dans la règle « en bas » du Chef ; App.jsx `selW` | c4/z2-ecrans-1225 f68681a2646 : onglets en premier, « Woche » = cette semaine ; au téléphone « Lohn fehlt » n'est plus coupé | z2-bilder-1225/kosten-erloese.jpg |
| Wirtschaft (Z2) | Wirtschaft | la carte « Defizite » poussait le choix de la Baustelle vers le bas | la même règle | c4/z2-ecrans-1225 f68681a2646 | — |
| Kosten-Zuordnung, Kostenmodell, Monat & Statistik (Z2) | tous | rien ne manque ; mois d'avant, d'après et « Gesamt » marchent | — | — | — |

**Z2, comment c'est vérifié** : neuf écrans, 17.12. et aujourd'hui, mêmes données inventées, 1440 et 390, page déroulée jusqu'en bas, chaque onglet, Tag, Woche, Monat, Quartal, Jahr et la flèche. Les six onglets de Controlling sont ceux du 02.11., aucun n'a été regroupé. « STEUERUNG » n'est pas perdu : il se remplit quand on arrive en bas (perf:nav_sofort_1223). Restent changés exprès : « Eingegangen » au lieu de « Erlös » dans Kosten & Erlöse (le nombre compte l'argent reçu, pas la facture), les listes longues dans leur boîte au téléphone (ordre du Chef), dix propositions au lieu de vingt dans Kosten-Zuordnung (chacune était deux fois), et la carte « Schein abgelaufen » en haut de la Tagesübersicht (Z3).
| App Mitarbeiter | Anträge | l'onglet du 02.11. ; l'écran existait encore, sans porte ni titre | barre refaite d'après la maquette, 07. et 08.11. | c227e13ec9c : onglet dans Team, ligne du menu du profil, titre | captures/premium-1224/ma-ecrans-revenir-390.jpg |
| App Mitarbeiter | Heute | « Deine Lage » (Heute, 7 et 30 Tage), seulement dans le menu du profil | décision de fenêtre du 09.11. | c227e13ec9c : ouverte dans Heute | captures/premium-1224/ma-ecrans-revenir-390.jpg |
| App Mitarbeiter | Profil | nom et « Meine Angaben » (ce qui manque, absences validées, jours déclarés) | maquette du profil, 08.11. | c227e13ec9c | — |
| App Sakra | Plan › Zeiterfassung | quatre noms changés | A2-TERRAIN, 23.12. | c227e13ec9c | — |
| App Mitarbeiter | Plan, Stunden, Team, Tank, Material, LN | rien depuis le 17.12. ; semaine et mois changent le contenu dans les deux sens (390, 360) | — | — | — |
| App Mitarbeiter | retirés exprès | « SAP-Nr. » et « Share-ID » du profil (ordre du 03.11. : ils sont dans la Schicht) ; « Stunden gesamt » du profil (comptait aussi l'avenir ; le total juste est dans Stunden) | — | pas remis | — |

**Onglets de Z1 : 02.11. → 17.12. → aujourd'hui.** Stammdaten, Speicher, System-Health : là les trois fois. QM-Übersicht, Abweichungen & Maßnahmen, Audit-Probe : là les trois fois. Medizin. Unterlagen (Verbandbuch) : là les trois fois. Dokumentation, Verlauf : là les trois fois. Leitwerk (10 onglets) et Mein Tagesbericht (Jahr, Monat, KW, Tag) : n'existaient pas le 02.11., là le 17.12. et aujourd'hui. Aucun onglet perdu.
**Semaine d'avant, d'après, retour (Z1), 1440, données inventées.** Leitwerk : Übersicht, Kalender, Vertretung et Ziele changent, et reviennent exactement au même contenu. « Berichte » : seule la période change, le monde inventé n'a aucun rapport écrit. Offene Berichte, Entscheidungen & Abläufe, Aufträge, Lernen, Einstellungen, Stammdaten, QM, Audit et Verbandbuch n'ont pas de flèche.
**Stammdaten, trouvé contre le 02.11. — geste pour COORD.** « Schreibrechte », « Alle Rechte » et « Module je Profil » étaient ouverts le 02.11. Aujourd'hui (et déjà le 17.12.) chacun ne montre que « Rechte anzeigen ». Cause : clé `stamm:rechte_zu` = "an" (12.11., décision de fenêtre). L'éteindre les rouvre tous les trois, vu sur le banc ; aucun code à poser, aucun droit ne change. Prix : la page d'un administrateur monte environ 4 500 textes et champs de plus.


### A4 · les onglets, trois dates (Précision de COORD, 09:40)
| Module | 02.11. | 17.12. (visibles à la fois) | Maintenant, 835e4644d1c |
|---|---|---|---|
| Material | 7 onglets et la puce Ausgabe · Rückgabe | 1 ou 2, selon le groupe de la bande | 9 : Woche (bearbeiten) · Ausgabe · Rückgabe (n) · Verlauf · Bestand & Radar (n) · Material-Lage mit Verbrauch · QR-Verfolgung · Lage & Analyse · Lager-Abgleich · Mietmaterial |
| Material-QR | 6 | 2 | 6 : Übersicht · Prüfung (n) · Vorschläge (n) · Bericht · Journal · Artikel |
| Unterkunft | 8 | 1 à 3 | 9 (Postfach en plus) |
| Fahrgemeinschaft | 5 | 1 ou 2 | 5 |
| Fuhrpark | 11 écrans dans la bande | 11 | 11, rien à remettre |

Cause : les règles « display:none » par groupe de `src/styles/modulPremium.js` (03.11., bundling des Bereiche) ; retirées. La bande du haut ne change pas. Image : bilder-revenir-1225/reiter-vier-module.jpg.

Semaine en haut, jouée dans chaque onglet de Material (avant, après, retour ; `scripts/josan-handeln-1223/kw-je-reiter.mjs`) : « Woche (bearbeiten) » et « Ausgabe · Rückgabe » changent. Verlauf, Bestand & Radar, Material-Lage, QR-Verfolgung, Lage & Analyse, Lager-Abgleich et Mietmaterial ne changent pas. **C'était exactement pareil le 02.11.**, mesuré sur b75e55d61fa avec les mêmes données : rien n'a été perdu ici. Le Verlauf et la QR-Verfolgung ont leur propre choix de période. Les rendre dépendants de la semaine serait du neuf : au Chef de dire. Unterkunft, Fahrgemeinschaft et Material-QR n'avaient pas de semaine en haut le 02.11. non plus.
| Kraftstoff (FONCTIONS-2) | les onze onglets sous la bande, 1440 | Huit onglets sur onze : un Bereich ouvert cachait les onglets des trois autres | `src/styles/modulPremium.js`, quatre règles `data-kf-gruppe`, 03.11.2026 (« Kraftstoff-Zentrale »), sans ordre du Chef trouvé | d118abb4281 : les onze se voient toujours, avec leur nom et leur nombre ; la bande du haut n'a pas bougé | captures/fonctions-2/kraftstoff-onglets-1440.jpg |
| Kraftstoff (FONCTIONS-2) | semaine du haut, 1440 et 390 | Changer la semaine en haut ne changeait que « Auswertung » (déjà le 17.12.) | l'en-tête ne passait pas sa semaine au Leitstand | d118abb4281 : une autre semaine change Postfach, Anfragen, Belege, Zuordnung, Rückzahlungen, Lexoffice (« KW 51: 3 von 7 · Alle Wochen zeigen »), Ausgabe, Verbrauch, Navigation, Bericht. Joué par des appuis : semaine d'avant puis retour dans chaque onglet ; semaine d'après et « Alle Wochen zeigen » dans le Postfach (7 → 3 → 7). La semaine en cours montre tout, comme avant. Einstellungen et Adressen n'ont pas de date | captures/fonctions-2/kraftstoff-semaine-390.jpg |
| Kraftstoff (FONCTIONS-2) | Postfach, Auswertung, Verlauf, 390 | listes coupées dans une boîte (8 lignes sur 22 vues) ; troisième onglet poussé hors de l'écran | `listenBox1224.js` (24.12.) ; noms plus longs (24.12.) | 3b85240c2e7 et ad06b6ccd6a : entières jusqu'à 30 lignes, un nom long passe à la ligne | captures/fonctions-2/kraftstoff-semaine-390.jpg |
| Dokumente (FONCTIONS-2) | Dokumente & Befähigungen, 390 | tableau des personnes (6 sur 24 vues) et registre des types (2 sur 19) dans une petite boîte | `listenBox1224.js`, 24.12. | 3b85240c2e7 : entiers comme le 17.12. | captures/fonctions-2/dokumente-390-1712-hier-heute.jpg |
| Verwaltung (FONCTIONS-2) | Schulungen, Bestätigungen, Kosten, PSA & Kleidung, Medizin. Unterlagen, Mein Konto, 1440 et 390 | Rien. Deux mots changés (« Läuft demnächst ab » → « Abgelaufen oder bald ablaufend ») ; un tableau vide ne montre plus sa ligne de titres | — | — | — |
| Kunden, Einstellungen (FONCTIONS-2) | Stammdaten (Kunden, Parameter, Rechte …), 1440 et 390 ; Dokumentation | Rien de plus que ce que Z1 a noté (repli au téléphone = ordre du 24.12.) | — | — | — |

**Onglets de FONCTIONS-2 : 02.11. → 17.12. → aujourd'hui** (lus dans le menu du code pour le 02.11.). Personal : les sept entrées sont les mêmes les trois fois. Stammdaten et Speicher : là les trois fois. Les quatre entrées de Lohn ont quitté « Verwaltung » pour leur propre entrée « Lohn », aucune n'est perdue. Urlaub regardé après la réunion avec le 48, 1440 et 390 : rien ne manque. Pas regardé : des tableaux de Schulungen, PSA et Medizin remplis (le monde inventé n'en a pas), l'app du Mitarbeiter avec la règle des 30 lignes.
| tout le bureau (CSS-BUERO) | « Anträge » ouvert directement | L'app restait sur « WIRD GELADEN », puis toutes les pages après | `src/components/FaulerBildschirm.jsx` : ab7296c4055 (25.12., 07:37) appelle `warte()` sans les props ; pas dans le stand 46 | e9c77255610, essai `faul-warte-props-1225` | — |
| Lohn (CSS-BUERO) | Lohn (automatisch) · Lohn-Monat, 1440 | 5 personnes visibles au lieu de 9 | `src/lib/feldPassung.js` : le bord qui évite de couper un bouton se coupait ligne après ligne depuis que les boutons sont plus hauts | voir CSS-BUERO.md | bilder-revenir-1225/lohn-1712-heute-1440.jpg |
| Lohn (CSS-BUERO) | Monatsabschluss, 1440 et 390 | « Was den Abschluss aufhält » et « Monat schließen » au fond d'un cadre qui défile | la boîte commune des cartes (déjà le 17.12., pas le 02.11.) | `lohnAutoZiele.css` | la même |
| Lohn (CSS-BUERO) | AZK-Einstellungen, 1440 | 11 personnes sur 24 | `.lange-liste`, fb1886f0140 (24.12., A4, lot 21) | `lohnAutoZiele.css` | la même |
| Lohn, Abwesenheiten, Urlaub, Anträge, Personal (CSS-BUERO) | 25 onglets et sous-onglets, trois versions (02.11., 17.12., aujourd'hui) | Rien d'autre : chaque titre, bouton et liste retrouvé ; changer le mois dans Lohn-Monat change le tableau et la Lohn-Freigabe. « Stunden » n'est pas une page : c'est « Zeiterfassung » dans Abwesenheiten et dans Lohn-Monat, les deux complètes | — | — | — |

## Kommunikation · JUMEAU-2, 25.12. (17.12. à gauche, aujourd'hui à droite ; 1440, direction ; images `prets/bilder-JUMEAU-2/komm-*`)
| Écran | Ce qui a changé | Verdict |
|---|---|---|
| Team (Showroom) | rien ne manque ; en plus « Personen warten auf Antwort » | là. Corrigé : ouvert par une cloche, il ne montrait que les non-lus et le bouton disait « Nur diese zeigen » ; il dit « Alle Chats zeigen » et le fait (f28cb269030) |
| Baustellen-Postfach | les cartes du Zwilling sont en bas (ordre du 21.12.) | là. Joué : Nach Zeitraum, Deckung, Eingang, Projekte, Rechnung, Tankbeleg, Foto, semaine d'avant, d'après, retour |
| WhatsApp | « 4 Personen jetzt erinnern » est devenu « Noch niemand zu erinnern », parce que ces 4 n'ont pas encore reçu le plan ; « Plan an alle senden » est juste dessous | là |
| Alle Aufgaben | cartes du Zwilling en bas ; Kalender et Liste marchent | là. La liste défile dans un cadre de 540 px, comme le 17.12. et le 02.11. |
| Mitteilungen (onglet du 02.11.) | retiré par ordre du propriétaire, 08.11., 23:52 : « Mitteilungen löschen partout, Team le remplace » | reste retiré |

**À 390, chefin, Einsatzleitung, QM et Unterkunft** (25.12., 13:00) : Postfach, Showroom, Aufgaben, WhatsApp. Aucun geste perdu. Les deux panneaux du haut (« Aufgaben nach Wirkung », « Erwartete Leistungsnachweise ») sont dans le bloc du bas « Hier wartet », ordre du 21.12. : ouvert, il a les mêmes lignes et les mêmes boutons (« Alle zeigen (17) », « Baustelle öffnen », « Warum? », « Was wäre wenn? »). Images `komm-*-390`. Les onze autres profils du bureau, relus à 390 : même résultat.

### La semaine et le mois dans chaque module (FONCTIONS-2, 25.12., suite de l'ordre « changer les dates pour voir les changements »)
Joué par des appuis dans l'app construite sur c4/zug50-stand-1132, données inventées, profil Administrator, 1440 ; les modules marqués ² aussi à 390. « Suit » = le contenu change avec la période d'avant et revient exactement le même au retour. L'en-tête ne montre la semaine que sur Wochenplan, Wochenbilanz, WhatsApp, Bestätigungen, Durchführung, Material, Kraftstoff, Leistungsnachweise, comme le 17.12. ; les autres modules ont leur propre choix dans la page, ou n'en ont pas.

| Module | Onglets | Choix | Résultat |
|---|---|---|---|
| **Abwesenheiten ²** | Zeiterfassung | aucun : la semaine gardée d'un autre écran, impossible d'en changer (déjà le 17.12.) | **corrigé, 75977d14d57** : ‹ KW ›, sous les onglets ; suit. Image captures/fonctions-2/abwesenheiten-semaine-avant-apres.jpg |
| Abwesenheiten | Übersicht | mois | suit |
| Bestätigungen (Kommunikation) ² | Alle, Noch nicht vollständig, Vollständig bestätigt | semaine en haut | suit |
| WhatsApp ² | la page et chaque personne | semaine en haut | suit |
| Durchführung ² (Stunden) | Durchführungs-Board, Zeiterfassung | semaine en haut | suit |
| Wochenbilanz ² | la page | semaine en haut | suit |
| **Finanzen (Kosten & Erlöse) ²** | Baustellen, Überblick, Rentabilität, Bericht, Stammdaten | Monat et Woche, avec leur liste | suit |
| **Finanzen ²** | Zeit & Trend | Monat et Woche | la table et la courbe montrent toujours tout ; le mois choisi est surligné, mais la semaine choisie ne se voyait pas : **corrigé, 4d51768bb0c**, une ligne donne ses heures et dit que la table et la courbe montrent tout. Image captures/fonctions-2/finanzen-trend-woche-avant-apres.jpg |
| **Finanzen ²** | la carte du Zwilling sous chaque onglet | l'année, toujours | elle écrivait « im gewählten Zeitraum » et mesurait l'année : **corrigé, 4d51768bb0c**, elle écrit « im Jahr 2026 ». Les chiffres ne changent pas (sur une seule semaine, la prévision disparaissait) |
| Controlling | Monat & Statistik ², Rentabilität je Baustelle ² (Tag, Woche, Monat, Quartal, Jahr), Zahlen-Cockpit (semaine et année) | dans la page | suit |
| Controlling | Kosten-Zuordnung, Kostenmodell, Wirtschaft | pas de période (les champs de date y sont des dates de saisie) | rien à suivre |
| Tagesberichte ² | Mein Tagesbericht : Jahr, Monat, KW, Tag, jour d'avant | dans la page | suit (Leitwerk : joué par Z1) |
| Koordination | Überwachung ² : Tag, KW, Monat | dans la page | suit |
| Koordination | Alle Aufgaben, Meine Aufgaben : calendrier | mois | le mois change ; aucune tâche en novembre dans le monde inventé. Les filtres de dates d'Alle Aufgaben filtrent la liste et le calendrier |
| Lage | les cartes | semaine | suit |
| Rechnungen (Baustellen-Postfach) | Leistungsnachweis, Zu tun, Nach Zeitraum, Deckung, Eingang, Projekte | semaine de la Baustelle | suit ; dans Eingang la première flèche passe de « Alle Wochen » à une seule semaine, « Alle Wochen » y ramène |
| **Rechnungen (Baustellen-Postfach) ²** | Rechnung, Tankbeleg, Foto | semaine de la Baustelle | changer la semaine ramenait à « Leistungsnachweis » : **corrigé, 1a8840e918d**, le choix reste pour la même Baustelle |
| Datencenter | Dokumente, Dossiers, Zu klären | les deux dates sont celles du « Nachweis-Paket » (un envoi à préparer), pas un filtre | les listes n'ont pas de période, comme le 17.12. |
| QM | QM-Übersicht, Abweichungen, Audit-Probe | pas de période ; Audit-Mappe : deux dates de l'étape 1 | rien à suivre |
| Dokumente, Urlaub, Anträge, Bestätigungen (Personal), Berichte, Koordination, Ziele, Wochen-Übersicht, Projekte, Notation, Verlauf, Cockpit | toutes | aucun choix de date, comme le 17.12. | rien à suivre ; la page n'affiche pas de semaine, il n'y a donc rien à y dire |

## La semaine dans chaque onglet daté (A4, 25.12., be83b40b06f)
Semaine en cours : rien n'est filtré. Autre semaine : l'onglet montre cette semaine et le dit ; « Alle Wochen zeigen » rend le reste. Sommes, soldes et alertes jamais filtrés.
- Material : Echtzeit, Prüfung, Journal, Bericht, Rückgaben, Verlauf, Baustellen, Miete, Verbrauch. Sans date (une phrase le dit) : Bestand, Lage, Abgleich, Artikel, Vorschläge.
- Fuhrpark (la semaine se choisit au-dessus de l'écran) : Auto ↔ Mitarbeiter, Übergabe-Protokolle, Ereignisse, Fahrten je Fahrzeug, Kfz-Kosten. Les autres écrans montrent l'état d'aujourd'hui, sans semaine.
- Unterkunft : Entscheidung, Baustellen, Verträge & Zahlungen (la Buchhaltung prend le mois de la semaine). Woche et Bedarf gardent leur propre semaine.
- Fahrgemeinschaft : « Tag » et semaine vont ensemble, dans les cinq onglets.
Joué au banc : 1440 px en clair ; 390 px, quatre écrans, deux clairs et deux sombres. Pas joué : les autres profils.


## Z3, 25.12. : TOUTES les règles qui cachent quelque chose, et l'essai avant / après
**Comment c'est mesuré** : l'app montée du 02.11. (b75e55d61fa), du 17.12. (de7348af1b2d) et d'aujourd'hui (train 51), mêmes données inventées, clés du 19.12. pour les deux premières et de la production du 24.12., 18:00 pour la nôtre. Administrator à 1440 et 390 (676 écrans et onglets, page déroulée jusqu'en bas), Mitarbeiter à 390. Pour chaque titre, bouton, onglet, champ et colonne : il se voit, il est replié, coupé, de hauteur 0, ou caché, et par quelle règle. Les autres profils tournent encore.
**Résultat** : sur environ 725 règles entrées depuis le 02.11., 14 règles neuves depuis le 17.12. cachent un titre, un bouton ou un champ sur un écran ouvert.

| Règle (fichier) | Écran | Ce qui est caché | Depuis, ordre | Verdict |
|---|---|---|---|---|
| `.ln-mgmt … .plan-toolbar>.btn-dark` (styles/lnModul.js) | Leistungsnachweise, Nach Tag, 1440 et 390 | « Fehlende anmahnen » | 03.11., sans ordre | **RETIRÉE**, 93a6ab328c7, vu à 1440 et 390 |
| `.ze-akt>[data-woanders]:disabled`, `ze-ruecknahme:disabled` (styles/langeTexte1223.js) | Zeiterfassung, 390 | « An den Nachweis », « An die LNW-Vorbereitung », « Monat abschließen », « Letzten Schritt zurücknehmen » | 24.12., sans ordre | **RETIRÉE**, 93a6ab328c7, mesuré |
| `.sec[data-sf=zu]` (StammFalten.jsx) | Stammdaten, 390 | le corps de chaque section | 24.12., ordre du Chef (huit écrans au plus) | gardée, « Alle öffnen » ouvre tout |
| `.v2e.v2t-nurtel`, `.wp-analyse [data-block=heute]` | Lage, Zahlen-Cockpit, Wochenplan, 1440 | la carte « Heute auf den Baustellen » | 18. et 24.12. ; faite pour le téléphone seul, n'existait pas le 17.12. au bureau | gardée |
| `.zn[data-ruhe] … ~ .zn-zeile>.zn-knopf` (mein/ruhe1224.css) | Mein digitaler Zwilling, 390 | le bouton des lignes 2 et suivantes | 24.12., version calme ; un appui sur la ligne ouvre le même geste | gardée |
| `.zp:has(planspiel.modul-link)` (kommRahmen.css) | Team, chat | « Im Digitalen Zwilling zeigen » | 24.12. ; le bouton faisait glisser la page et cachait l'en-tête du chat | gardée |
| `.maapp … ma-heute` (styles/ma-app.js) | Mitarbeiter, Heute | l'ancienne carte « Frage an Wily », la citation, l'ancienne porte Abweichung | 13.11., la page neuve les remplace | gardée, à regarder par MA-TELEFON |
| `.tel-filter-knopf` | Berichte, Alle Aufgaben, 1440 | le bouton « Filter » | 24.12. ; les filtres sont ouverts à côté | gardée |
| `.v2e-vgl-tabelle` / `-karten`, `pilot- thead`, `.ez-thema-wahl`, `.pl-zeichen` | Zwilling-Steuerung | un tableau au bureau devient des cartes au téléphone, et l'inverse | deux formes de la même chose | gardées |
| `data-pj-gruppe="…"` (styles/modulPremium.js:140 à 142) | Projekte | Register et Katalog quand l'onglet Projekte est ouvert | 03.11. ; ce sont les trois onglets, chacun s'ouvre en un clic | gardée |

**Déjà là le 17.12.**, vérifiées aussi : tableaux en cartes au téléphone (`.tbl-karten thead`), Tag / Woche du Wochenplan, listes du chat au téléphone, champs de fichier : ce sont les deux formes d'un même écran, rien de perdu.
**Page de la ville** (65 feuilles `seite/stil-*.css`, lues dans le code, pas montées) : 146 règles, presque toutes une icône ou un mot court. À regarder par LOTS-VILLE, car elles touchent un bouton : `stil-zz4-telefon.css` 94, 183 (zoom + et −), 184 (« Zurück »), 196 (« Geführte Tour » quand la bande est fermée) ; `stil-voll.css` 78, 87 et `stil-zz4-telefon.css` 15 (boutons du haut en Vollbild) ; `stil-voll.css` 105 (la légende hors Vollbild) ; `stil-zz3-modi.css` 339 (les sept gares dans l'Autopilot).

**Onglets 02.11. → 17.12. → aujourd'hui** (listes : `z3-inventar-1225/reiter-1440.txt`, `reiter-390.txt`) : Fuel, Material, Material-QR, Unterkunft, Fahrgemeinschaft, Finanzen, Lohn : tous là en un clic. Leistungsnachweise : 14 onglets le 02.11. ; aujourd'hui six entrées en haut et leurs sous-onglets, donc deux clics pour Präsenz, Rechnungen, Tankbelege, LNW-Vorbereitung, Postfach, Sakra-Kanal, Sakra-Qualität, Dateien, Verlauf, LN-Dossier, Klassisch (LOTS-RESTES). Team : « Team-Feed » et « Privat » n'existent plus depuis le 17.12. (JUMEAU-2).
**Liste brute** (`z3-inventar-1225/verwaltung-und-mitarbeiter-1712-heute.txt`) : par écran, ce qui se voyait le 17.12. et ne se voit plus. « weg » veut dire : ce mot n'est plus nulle part ; souvent le titre a changé, à vérifier par la fenêtre du module. À voir d'abord : Mitarbeiter › Team, les dix « … Direkt an die Abteilung » et « Ich bin da » ; Mitarbeiter › Heute, « Ich bin vor Ort » et « PSA & Kleidung bestätigen » (MA-TELEFON) ; Dokumente « LÄUFT DEMNÄCHST AB » (FONCTIONS-2) ; Koordination « ESKALATIONEN & RADAR » (FONCTIONS-1) ; Zahlen-Cockpit « MORGEN-DIGEST » (Z2) ; Leistungsnachweise « Postfach · Eingang » (LOTS-RESTES).

**L'essai avant chaque pose** (6 minutes pour l'Administrator aux deux largeurs) :
1. `node scripts/vor-der-pose/alle-schirme.mjs <clés.tsv> --inventar <dossier A> --dist <build de l'état d'avant>`
2. la même ligne sur la tête, `<dossier B>` ; 3. `node scripts/vor-der-pose/vergleich.mjs A B --voll` : rouge dès qu'une chose d'avant ne se voit plus.

## CSS-BUERO, 25.12., après-midi : les 15 modules du bureau, 17.12. contre le train 51
Comment : 63 écrans, chacun de leurs onglets ouvert par un appui, direction, 1440, mêmes données inventées, page déroulée en entier. Comparé : onglets, boutons, filtres, dates, colonnes, recherches, titres, et la hauteur visible de chaque liste. Outils : `css-buero-outils/crawl.mjs`, `cmp.py`. Image, 17.12. à gauche, aujourd'hui à droite : `bilder-revenir-1225/buero-15-module-1712-heute.jpg`. Branche c4/buero-dossier-1225, tête e774445b636, sur 9fb5515ccc9 (train 51).

| Module | Manque | Remis |
|---|---|---|
| Koordination | Entscheidungen : le filtre « nicht gemessen » n'était plus là quand il valait 0 (24.12.) | c9cd5533c8f : là, même à 0 |
| Koordination | Überwachung : 4 Abteilungen visibles sur 9 (déjà le 17.12.) | c9cd5533c8f : les neuf |
| Dokumente | Datencenter : gestes sur trois rangées, donc moins de documents à la fois ; champ de recherche plus étroit, phrase coupée | 71af7805e8a : deux rangées et « Prüfen » entier (coupé le 17.12.) ; recherche de 510 px, phrase entière |
| Statistik | Monat : 9 personnes visibles sur 15 (13 le 17.12.) | 4e49a5ae3af : les quinze |
| QM | Übersicht : le deuxième nombre de l'en-tête n'était plus là à 0 | e774445b636 : là, avec son mot d'aujourd'hui « Quellen nicht gelesen » |
| Planung, Lohn, Zeiterfassung, Urlaub, Personal, Verwaltung, Fuhrpark, Unterkunft, Kunden, Chat | rien : chaque onglet, bouton, filtre, date, colonne et recherche retrouvé | — |
| Einstellungen | rien dans les écrans (Mein Konto, Stammdaten, Speicher) ; « Einstellungen » du Zwilling n'existait pas le 17.12. | — |

**Mots changés depuis le 17.12. : d'où ils viennent, ce qui est fait**
| 17.12. | Changé en | D'où | Fait |
|---|---|---|---|
| Neue Anfragen von Mitarbeitern | Eingeplant, noch ohne Unterkunft | 14fb2c037bd, 23.12. ; décidé par COORD4, pas un mot du Chef | ancien nom remis, 25175be92a8 ; la deuxième ligne dit que la liste vient du plan |
| Führerschein-Datenbank | Führerscheine | ea6a605e3e5, 23.12., table des mots d'informatique ; aucun mot du Chef trouvé | ancien nom remis, 25175be92a8 |
| Parameter bearbeiten · Parameter speichern | Werte ändern · Werte speichern | la même table | anciens noms remis, 25175be92a8 |
| Reset | Passwort zurücksetzen | 67484970c31, 23.12., boutons anglais en allemand | gardé : mot étranger traduit (COORD) |
| App-Cache leeren & neu laden | App neu laden | ea6a605e3e5, 23.12. | gardé : mot étranger traduit |
| Netto h · Ist h · Σ h | Netto Std. · Ist Std. · Σ Std. | feuille des ordres 01-ORDRES-CHEF.md : « Std. », jamais « h » | gardé |
| Alle empfangenen Uploads löschen | Empfangene Uploads löschen | 2cff4978d21, 23.12. : le bouton n'efface plus les LN d'office | gardé, sinon il promettrait trop ; avec la case cochée il s'appelle de nouveau « Alle empfangenen … » |
| Josan-Assistent | Wily | le Chef | gardé |
**Pas regardé ici** : les autres profils au bureau (Z3 a joué l'Administrator), le téléphone (MA-TELEFON), Lage (Z1), et si les boutons font encore leur travail.

### « In diesen Kosten fehlt », joué mot par mot jusqu'à la Statistik (FONCTIONS-2, 25.12., 3828b0275d1)
Banc de l'app construite, données inventées, Rentabilität « Jahr » ; à chaque montant, la ligne « Summe » est lue avant et après. Liste sous la ligne : Administrator 1440, Geschäftsführung 390. Écrans ouverts par les mots : Administrator 1440.

| Mot | L'appui ouvre | La Statistik bouge | L'avertissement |
|---|---|---|---|
| Fuhrpark (véhicule, facture, réparation) | un champ par ligne ; le nom ouvre Kfz-Kosten avec ce véhicule | **avant : 0 €, le montant n'arrivait qu'à la saisie suivante ; maintenant tout de suite, au centime** | baisse |
| Versicherung | champ « Beitrag » ; le mot ouvre le formulaire | un mois de la prime (règle d'hier : la prime court sur sa période) | disparaît |
| Material, article sans prix | un champ par article ; le nom ouvre l'article, champ « Wert » | quantité sortie × prix. L'article comptait déjà au Standardwert (25 €) : un prix plus bas fait baisser les coûts. **La ligne le dit maintenant** | baisse |
| Material, location sans prix | un champ | jours × prix | disparaît |
| Unterkunft | un champ ; le nom ouvre la maison | le loyer du mois, au centime | baisse |
| Schulungen | un champ ; le nom ouvre la ligne | **avant 0 €, maintenant au centime** | disparaît |
| PSA commandée | un champ | compte à la livraison, la ligne le dit | baisse |
| PSA déjà livrée | **avant : aucun champ, aucune porte n'acceptait le montant ; maintenant un champ, et « Rückgängig »** | au centime, au jour de la commande | baisse |
| Lohnsätze | la personne, champ « Std. » | suit | baisse d'une personne |
| Kraftstoff | la semaine, bouton « berechnen » | selon les trajets | baisse. **Une semaine calculée avec des trajets sans route comptait 0 € et sortait de l'avertissement : elle est maintenant nommée, « Strecken (1 Woche mit Fahrten ohne Route) »** |
| Weitere Ausgaben | « Eigene Kosten », champ Betrag | pas joué jusqu'à l'enregistrement (la désignation est obligatoire, l'écran le dit) | — |
| Arbeitgeberanteile | — | pas joué : le taux légal 2026 est toujours là, le mot n'apparaît pas | — |

Le Statistiker lit les noms, sans champ : ses droits n'ont pas changé. Image captures/fonctions-2/kosten-fehlen-avant-apres.jpg.

### Z3, 25.12. : les trois questions de COORD (12:47)
**1. « Team-Feed » et « Privat »** : retirés le 07.11. (cb076a43c16), quand la page Team a remplacé le Showroom ; le Chef a ensuite fait de Team le seul lieu des messages (08.11., 23:52, App.jsx lignes 4624 et 6270). Rien n'est perdu : « Team-Feed » est la conversation « Ganzes Team », « Privat » ce sont les conversations avec une personne, les deux sont dans la liste à gauche, un clic. Les anciens messages du Showroom sont sous « Archiviert », « Archiv Showroom », lecture seule, deux clics. **Pas remis** : les remettre ferait deux boîtes pour les mêmes messages.
**2. Leistungsnachweise** : le rangement est un mot du Chef, 03.11. (f40af65adfb) : « optimise et réorganise tout le module … que le LN-Manager se retrouve facilement … n'oublie aucune fonctionnalité ». Les quatorze onglets existent tous, et la production du 17.12. avait déjà ce rangement. **Pas touché.**
**3. Les douze règles gardées** :

| Ce qui est caché | Où on le voit à la place | Mot du Chef |
|---|---|---|
| Stammdaten, téléphone : le corps de chaque section | un appui sur le titre, ou « Alle öffnen » | oui, 24.12. (huit écrans au plus) |
| « Heute auf den Baustellen », bureau (Lage, Zahlen-Cockpit) | les mêmes Schichten, mêmes identifiants, dans la liste de la Lage, sur la même page | non ; carte faite pour le téléphone, jamais au bureau, ni le 17.12. |
| La même, bureau (Wochenplan) | la liste de la Lage et le jour dans le Wochenplan | non ; même raison |
| Mein digitaler Zwilling, téléphone : le bouton des lignes 2 et suivantes | un appui sur la ligne fait la même chose | non ; rien de perdu |
| Team : « Im Digitalen Zwilling zeigen » | le Zwilling dans le menu ; le même bouton sur les autres pages | non ; il poussait l'en-tête du chat hors de l'écran |
| Mitarbeiter, Heute : l'ancienne carte « Frage an Wily » | le bouton rond de Wily, en bas | non ; déjà cachée le 17.12. (13.11.) |
| Mitarbeiter, Heute : l'ancienne citation et l'ancienne porte « Abweichung » | la carte de la Schicht sur la même page | non ; déjà cachée le 17.12. MA-TELEFON vérifie |
| Berichte, Alle Aufgaben, bureau : le bouton « Filter » | les filtres sont ouverts à côté | non ; rien de perdu |
| Zwilling-Steuerung : le tableau de comparaison (téléphone) ou ses cartes (bureau) | l'autre forme, au même endroit | non ; deux formes d'une chose |
| Zwilling-Steuerung, Pilot, téléphone : l'en-tête du tableau | chaque ligne dit son nom à côté de sa valeur | non ; même chose |
| Einstellungen, bureau : le choix du thème | la liste des thèmes, à gauche | non ; même chose |
| Projekte : Register et Katalog quand « Projekte » est ouvert | leurs propres onglets, un clic | non ; déjà ainsi le 17.12. |

Aucune des douze n'est à la fois sans mot du Chef et sans autre endroit : rien à remettre ici.

### Z3, 25.12., 14:52 : les 14 autres profils (17.12. contre le train 51, 1440 et 390)
Environ 4 000 écrans et onglets ouverts sur la tête, 0 faute. Une liste par profil : `z3-inventar-1225/<profil>.txt` (noms inventés).
- **Aucune règle CSS de plus** ne cache un titre, un bouton ou un onglet : les mêmes que chez l'Administrator.
- **Presque tout ce qui est « weg » a changé de nom** : « Netto h » → « Netto Std. », « Erlös je Baustelle » → « Eingegangen je Baustelle », « App-Cache leeren & neu laden » → « App neu laden », « Ergebnis » → « Ergebnis mit Plan », les lignes « # fehlt » du plan disent maintenant « Material fehlt » ou « Person fehlt ».
- **Une vraie perte, réparée** : QM, Entscheidungen : la recherche, les cinq filtres et les boutons de chaque carte n'étaient revenus le 24.12. que pour la direction et l'Administrator. Remis pour QM.
- **Les droits, pas l'écran** : QM « Ziel anlegen » (23.12., le serveur refusait déjà), « Matrix füllen » pour qui ne planifie pas, Teamleiter « Lohn automatisch » (à confirmer par MA-3, qui tient Teamleiter, Lohn, Verwaltung et Kraftstoff).
- **Voulu par le Chef** : Lage (23.12., 19:40 : la Lage connue en haut, le reste dans « Mehr zur Lage »), « Mein digitaler Zwilling » (la ville).
**L'essai avant une pose** ne rougit plus que pour une perte neuve : `vergleich.mjs A B --bekannt scripts/vor-der-pose/bekannt-1712.json`. Essayé à l'envers : la recherche retirée chez l'Administrator sort seule en rouge.
### La semaine et le mois avec les autres profils (FONCTIONS-2, 25.12., joué sur le train 51 avec mon lot des coûts)
App construite, données inventées, 1440 et 390. Dans chaque onglet : semaine ou mois d'avant, lecture, retour.

| Profil | Écrans joués | Résultat |
|---|---|---|
| Geschäftsführung | Wochenplan, Wochenbilanz, WhatsApp, Bestätigungen, Durchführung, Kommunikation, Kraftstoff, Material, Leistungsnachweise, Abwesenheiten, Monat & Statistik, Postfach | suit, revient |
| Einsatzleitung | Wochenplan, Wochenbilanz, WhatsApp, Bestätigungen, Durchführung, Material, Unterkunft, Fahrgemeinschaft, Abwesenheiten, Fahrten je Fahrzeug, Monat, Postfach | suit, revient |
| LN-Management | Leistungsnachweise, Wochenplan, Wochenbilanz, Monat, Postfach (WhatsApp, Bestätigungen, Durchführung ne sont pas dans son menu) | suit, revient |
| Lohn | Lohn (automatisch), Lohn-Monat, Lohnabrechnungen, Wochenplan, Wochenbilanz, Bestätigungen, Durchführung, Kraftstoff, Abwesenheiten, Monat, Postfach | suit, revient |
| Fuhrpark | Protokolle, Ereignisse, Fahrten, Kfz-Kosten, Fahrgemeinschaft, Auto ↔ Mitarbeiter, Wochenplan, Wochenbilanz, Monat, Postfach ; Fahrzeugliste n'a pas de date | suit, revient ; Protokolle et Kfz-Kosten sont vides dans le monde inventé, le contenu n'a donc pas pu être vu |
| Material | Material (tous les onglets), Wochenplan, Wochenbilanz, Monat, Postfach ; QR-Verfolgung (l'écran à part) n'a pas de date | suit, revient |
| Verwaltung | Unterkunft, Abwesenheiten, Kosten, Kfz-Kosten, Wochenplan, Wochenbilanz, Monat, Postfach ; Urlaub n'a pas de date | suit, revient ; Kfz-Kosten vide, comme plus haut |

- **Corrigé, 1fc5cafefb9** : Kraftstoff › Einstellungen n'a pas de date et ne le disait pas ; une autre semaine choisie en haut, il dit « Die Einstellungen gelten für alle Wochen. »
- Kraftstoff › Rückzahlungen et Lexoffice : le filtre est branché, mais leurs listes sont vides dans le monde inventé.
- Lohn-Monat : le bloc « Lohnkosten für die Statistik » a sa propre période, à côté du mois de la table, comme avant.

## MA-3, 25.12., 15:00 : Teamleiter, Lohn, Verwaltung, Kraftstoff, chaque onglet, 390, 17.12. contre le train 53
Comment : `alle-schirme.mjs --inventar` et `vergleich.mjs`, 481 écrans le 17.12., 510 aujourd'hui, 0 faute ; 832 différences lues, les écrans douteux ouverts côte à côte. Droits de production relevés le 22.11., données inventées. Pas vu sur un vrai téléphone.
| Module | Onglet | Ce qui manquait | Cause, depuis quand, sur quel ordre | Corrigé par | Images |
|---|---|---|---|---|---|
| Kraftstoff | Belege & Geld, Verbrauch & Bericht, Einstellungen, 390 (Kraftstoff, Lohn, Teamleiter) | L'alerte « Tankbelege FEHLEN » (avec les noms) et « Neu von Mitarbeitern » étaient tout en bas, environ 2 000 px plus loin | `src/styles/langeTexte1223.js:117`, `order:9`, adfaededc08, 24.12., décision de fenêtre, sans ordre du Chef | 8e290cab925 : de nouveau au-dessus des onglets, comme le 17.12. | bilder-revenir-1225/kraftstoff-alarm-1712-train53-remis-390.jpg |

Regardé et laissé, avec la raison :
- **Teamleiter, Lohn** : Hochladen, Erfassen, Speichern, Tag für Tag, Monatskalender, DATEV, CSV et « Lohn freigeben » ne sont plus offerts. C'est la décision du propriétaire du 14.11. (« Teamleiter et paie : lecture seule ») : le serveur refusait déjà ces gestes, l'app ne les montre plus (75d1e1b860a, 23.12.). Les tableaux à lire (Lohn-Monat, Nachweis, Mitarbeiter-Verlauf) sont tous là. Si le Chef veut que le Teamleiter exporte ou voie le calendrier du mois, c'est un droit à donner, pas un écran à réparer.
- **Teamleiter, Lohnabrechnungen « (–) »** : la liste n'est pas lisible pour lui ; avant, l'app écrivait « 0 », ce qui était faux.
- **Bande et cartes « Zwilling · … »** en bas de page : ordre écrit du Chef, 21.12. **Stammdaten** repliées : ordre du 24.12. **Verwaltung, Mein Tagesbericht** : les deux vieux Ablauf-Schritte ne se montrent plus, ordre de la Chefin, 17.12.
- **Seulement le mot a changé** : Finanzen (« Eingegangen je Woche », « Selbst €/Std. → Ziel »), Führerscheine, Dokumente, Postfach (« 9 Leistungsnachweise … fehlen »), Monat, Wochenbilanz.
- **Fausses alertes de l'outil** : onglets et boutons « coupés » de Kraftstoff, Lohn, Rentabilität et Team. La bande glisse jusqu'à l'onglet choisi, les tableaux sont des fiches au téléphone. Tous s'atteignent. « Mitarbeiter suchen … » (Lohnabrechnungen) est là aussi.

## CSS-BUERO, 25.12., 15 h : les 15 modules au TÉLÉPHONE (390, puis 360), 17.12. contre les trains 52 et 53
Comment : direction, mêmes données inventées, chaque onglet ouvert. Comparé : onglets, boutons, filtres, dates, colonnes, recherches, titres, puis les images côte à côte. À 360, un essai cherche dans 39 écrans les mots qui sortent de leur bouton. Tout est dans a2739870afb (c4/buero-dossier-1225, posé sur le train 53).

| Module | Manque ou défaut | Remis |
|---|---|---|
| Lohn | Lohn-Monat : « Einsätze » était la deuxième colonne, elle était passée derrière « Brutto » | ordre du 17.12. ; le nom reste en place. Comme le 17.12., « Brutto » se lit en glissant |
| QM (Verlauf) | les quatre comptes étaient 2 × 2, ils étaient empilés | 2 × 2 |
| Dokumente | Datencenter : les mots de deux rangées de filtres se touchaient | espacés (MA-TELEFON l'a aussi fait dans 732701b66ec ; les deux vont ensemble) |
| Dokumente | Baustellen-Postfach : « Leistungsnachweis » passait sur « Rechnung » | un mot par bouton, la rangée glisse |
| Fuhrpark | Kraftstoff : « Ausgabe · Rückgabe » et « Belege & Konten » passaient sur le voisin | pareil |
| Zeiterfassung | « An den Nachweis », « An die LNW-Vorbereitung », « Monat abschließen », « Letzten Schritt zurücknehmen » cachés | Z3, 93a6ab328c7, dans le train 53 |
| Planung, Koordination, Urlaub, Personal, Verwaltung, Unterkunft, Kunden, Statistik, Chat, Einstellungen | rien ne manque | — |

**Laissé** : le tableau « Zuständigkeit » de l'Audit-Probe est plus large qu'avant (chaque colonne garde la place d'un mot) et glisse, comme le 17.12. ; Koordination, Eskalationen (43 lignes) dans sa boîte, règle des plus de 30.
**Ouvert** : Stammdaten au téléphone fait 27 218 px, car les 24 fiches Mitarbeiter sont ouvertes ; l'ordre du 24.12. disait huit écrans au plus. À K7 ou MA-TELEFON.
**Essais** : styles, Verlauf, Datencenter, Lohn, parcours : 8 rouges, les mêmes 8 sans mon travail ; un neuvième (S18) rouge une fois sur trois, vert seul. La suite entière n'a pas tourné.
**Pas regardé** : les autres profils (Z3) et si chaque bouton fait encore son travail.

## Les quatre écrans qui étaient vides (25.12., après-midi, tête du 53)
Données inventées : `scripts/planspiel-abnahme-1222/welt-vier-1225.mjs` (`weltVier()`), sur deux semaines. Joué en master à 1440 et 390. Images `captures/fonctions-2/vier-*`.

| Écran | Vu | Résultat |
|---|---|---|
| Übergabe-Protokolle | 5 protocoles, un retiré, un long texte de dégât, un par QR | rien de cassé ; la semaine d'avant : « 2 von 5 » |
| Kfz-Kosten | 5 coûts, total 778,15 € | rien de cassé ; **la carte « Steuerung » en bas disait 124,25 €** : corrigé, c3795b2af1a, clé `gf:kachel_fuhrpark_ganz_1225` éteinte |
| Kraftstoff › Rückzahlungen | 2 ouvertes, 1 réglée | rien de cassé ; le « · » seul après 40,00 € sur l'image venait de mes données, corrigé |
| Kraftstoff › Lexoffice | 2 prêtes, 1 envoyée (écrite à la main) | rien de cassé ; regardé seulement, aucun bouton pressé |
| Kraftstoff › Einstellungen | semaine 51 choisie | « Die Einstellungen gelten für alle Wochen. » se lit dans les deux largeurs (`phrase-einstellungen-kw51-*`) |

À 390, ce qui dépasse à droite est la rangée d'onglets, qui glisse. La page ne dépasse jamais.
**Pas vu** : Lexoffice avec une ligne en erreur (la base la refuse sans validation d'une personne) ; les autres profils ; les boutons de ces écrans n'ont pas été pressés.

## A4, 26.12. : tout l'inventaire relu contre le train en ligne (ccdc2727b50, source be458bc4b7d)

Méthode : trois apps construites (17.12. de7348af1b2, 22.12. au soir c38833ce6b3, en ligne be458bc4b7d), même monde inventé, Administrateur, à 1440 et 390. Chaque onglet ouvert, chaque bouton, champ, titre et colonne relevé, puis comparé. Aucune écriture dans la vraie base. 564 écrans le 17.12., 668 aujourd'hui, 0 faute.

**Résultat : rien de perdu chez l'Administrateur.** Les commits de réparation cités plus haut sont tous dans be458bc4b7d.

| Ce qui « manquait » dans l'inventaire du 25.12. | Aujourd'hui |
|---|---|
| Lage : semaine choisie, étapes, exceptions | là ; « Ersatz einplanen » dit « Ersatz vorschlagen », « Planspiel · Ausnahmen » dit « Digitaler Zwilling · Ausnahmen » |
| Assistent | la page de Wily (maquette du Chef) ; « Frage an Josan » dit « Frage an Wily » |
| STEUERUNG et ses quatre boutons (Koordination, Fuhrpark) | là |
| Mein digitaler Zwilling, Zwilling-Steuerung | la ville remplace l'ancien « Planspiel » (maquettes du Chef) |
| « Zuerst: … » dans chaque module | là, avec des mots plus clairs (« Fahrzeug fehlt im Wochenplan », « Schichttausch offen ») |
| Bilanz, Monat : Netto h, Ist h | là, « Netto Std. », « Ist Std. » |
| Finanzen : Erlös, Einnahmen | là, « Eingegangen je Baustelle », « Eingegangen je Woche » |
| Lohn : Prüfassistent, Fuhrpark-Abzüge | là, « Prüfassistent · Dezember 2026 », « Abzüge aus Fuhrpark und Material » |
| Dokumente : Läuft demnächst ab | là, « Abgelaufen oder bald ablaufend » |
| Postfach : 9 erwartete LN | là, « … Leistungsnachweise von … Baustellen fehlen » |
| Speicher : les deux boutons | là, « Empfangene Uploads löschen », « App neu laden » |
| Mein Konto : Reset | là, « Passwort zurücksetzen » |
| Fuhrpark : Kfz-Kosten, Fahrten, Führerscheine | là ; le titre de Kfz-Kosten dit d'abord ce qui ne va pas, les chiffres sont dessous |
| Unterkunft : Übersicht, Bedarf, « auszieht heute » | là, « zieht heute aus » |
| Berichte der Teams : Urlaub, Krank | une seule colonne « abwesend », déjà ainsi le 22.12. |

**Réparé après la décision de COORD** :
- Fuhrpark › Auto ↔ Mitarbeiter au téléphone : « Zuordnen » se voit à côté du nom, sans glisser (c4/a4-zuordnen-1226 @ f4140f35669).
- Lage : le choix de la semaine est de nouveau au-dessus de la chaîne, 576 px à 1440 et 852 px à 390 (c4/a4-lage-woche-1226 @ 491bc5a93d5).
- Noms des boutons : NOMS-BOUTONS-A4-1226.md (compte5/reprise-1226).

**Profils Fuhrpark, Unterkunft, Kraftstoff, Fahrgemeinschaft, 22.12. contre aujourd'hui** : 727 écrans du 22.12. ouverts, 0 faute. Rien de perdu. Trois absences expliquées :
- « Mein Tagesbericht », étapes avec « Erledigt melden » (Fuhrpark, Unterkunft) : elles venaient des anciens Abläufe, effacés sur l'ordre de la Chefin (17.12., hotfix:alt_weg_1217). Une étape d'un Ablauf actuel garde ses boutons.
- « Matrix füllen » (Wochenplan) et « Noch aktuell » (Unterkunft) chez Fahrgemeinschaft : ce profil n'a pas le droit d'écrire là, le geste était refusé. Aucun droit n'a changé (75d1e1b860a pour le premier).
- « Krank (bestätigt) » dans Abwesenheiten chez Fahrgemeinschaft : une seule liste « Abwesend (Grund für dein Profil nicht sichtbar) ».

**Profils Mitarbeiter, Teamleiter, Einsatzleitung, QM, Material, LNB : 22.12. contre le train 67 (5066799f4a2, avec le lot Wily 4178fd75968)** : 1 329 écrans du 22.12. et 1 711 de la nouvelle version ouverts, 0 faute. Rien de perdu. Ce qui ne se voit plus, et pourquoi :
- Teamleiter, Lohn, refait avec ses trois droits de lecture (lohn.select, lohnsatz.select, lohn.saetze_lesen ; ils manquaient au banc, relevé du 22.11.) : les montants se lisent. Freigabe, Büro-Erfassung, Klärung anlegen, Hochladen : écriture, « LECTURE SEULE » (Chef, 14.11.). PDF, Excel, CSV, DATEV : « Export nur für die Lohnbuchhaltung », dit à l'écran.
- **Vraie perte, Teamleiter, Lohn-Monat** : « Was den Abschluss aufhält » et les points ouverts du mois avec leurs boutons. Depuis le 24.12. (0a905987ee5) il ne restait qu'une phrase. Remis : c4/a4-abschluss-1226.
- QM, « Ziel anlegen » : même raison, l'enregistrement était déjà refusé (e7885ad131e).
- QM et Einsatzleitung, « Dossier schließen » : le bouton gris laisse la place à la demande à qui a le droit (SchliessenLassen.jsx).
- Material, « Ausgabe · Rückgabe » : était un bouton à part, c'est un onglet, avec le nombre.
- Mitarbeiter : dix mots plus clairs, demandés le 25.12. (n° 90) ; liste dans NOMS-BOUTONS-A4-1226.md.
- Stammdaten au téléphone : sections repliées, noté comme ordre du Chef du 24.12. ; « Alle öffnen » ouvre tout.

**Lohn, Verwaltung, Projektmanager, Statistiker** : mêmes essais, 0 faute, rien de perdu. À savoir :
- Finanzen et Défizit, carte « … Baustellen laut Prognose im Minus » : elle était en haut chez Statistiker, elle est en bas, comme chez les autres profils (cartes du Zwilling en bas, `css:neu_unten_1221`).
- Rentabilität : la marque « Rot » dit « Rot · vorläufig » tant qu'un coût manque ; « Ergebnis » dit « Ergebnis mit Plan », « Prognose » dit « Prognose bis Projektende ».

**Limites** : l'outil compte comme visible ce qu'on atteint en glissant de côté. Les autres profils n'ont pas été rejoués aujourd'hui.
