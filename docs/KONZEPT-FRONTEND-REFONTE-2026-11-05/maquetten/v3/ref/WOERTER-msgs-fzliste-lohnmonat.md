# Wörter-Inventar — msgs · fzliste · lohnmonat
Source : code du dépôt josan-app (lu le 05.11.2026 par un agent de lecture). Mots allemands tels quels ; notes en français. Les montants marqués * sont inventés pour l'illustration ; tout le reste vient du code ou des données de démo.
Menu NAVG : `src/legacy/App.jsx:3459` (KOMMUNIKATION → `["msgs","Mitteilungen"]`), `:3470` (FUHRPARK → `["fzliste","Fahrzeugliste"]`), `:3476` (LOHN → `["lohnmonat","Lohn-Monat"]`).
Bande Zentrale commune (`src/modules/gemeinsam/ZentraleBand.jsx:29-45`, montée `App.jsx:5683`) : « Ressort · {n} Module », titre, satz, puis une carte par module (label du menu + `unter`). Textes dans `src/modules/gemeinsam/zentralen.js`.

---

## 1. `msgs` — Kommunikation › Mitteilungen

### Kopf
| Élément | Mot exact | Source |
|---|---|---|
| Menu | Mitteilungen | App.jsx:3459 |
| Bande Zentrale (compacte : msgs ∈ EIGENER_KOPF) | Kommunikation — « Mitteilungen, Bestätigungen, Anträge und Abwesenheiten — alles, was mit dem Team gesprochen wird. » ; carte msgs : « Chat, Posteingang, Schwarzes Brett. » | zentralen.js:118-121, 225 |
| ModulKopf ueber | Kommunikation | mitteilungen/components/MitteilungenZentrale.jsx:209 |
| ModulKopf titel | Mitteilungen | idem |
| ModulKopf satz | calculé : « Alles beantwortet — niemand wartet. » ou « {n} ungelesene Nachricht(en) · {n} offene Anfrage(n) · am dringendsten: {titel} · {Name} ({wartet seit}) » | MitteilungenZentrale.jsx:107-118 |
| Anneau (kennzahl) | {n} wartet / warten | MitteilungenZentrale.jsx:210 |
| Gestes de tête | aucun (pas d'`aktionen`) | — |
| Sélecteur de semaine | WeekPicker (Vorherige Woche / Woche wählen / Nächste Woche) | App.jsx:5545 |

### Bereiche (ModulBereiche, dans l'ordre)
| # | titel | unter | Reiter (sous-libellé) |
|---|---|---|---|
| 1 | Anfragen der Mitarbeiter | Was ein Mitarbeiter von dir erwartet — nach Dringlichkeit, mit einem Klick erledigt. | Eine Schlange für alles |
| 2 | Nachrichten | Baustellen-Chat, Posteingang der Abteilung, Mitteilungen und Schwarzes Brett. | Chat · Posteingang · Brett |
Source : MitteilungenZentrale.jsx:27-33. Pastille = nombre « offen ». Quand « anfragen » est actif, tout ce qui suit la Zentrale est masqué (styles/mitteilungen.js:15).

### Bereich « Anfragen » — Schlange
- Chips de filtre (role=tablist « Art der Anfrage »), chacun avec son compteur : **Alle** · **Nachrichten** · **Abwesenheiten** · **Anträge** · **Kraftstoff** · **Material** · **Leistungsnachweise** · **Unterkunft** · **Stellungnahmen** (seuls ceux du profil s'affichent ; aujourd'hui avec emoji 💬 🌴 📝 ⛽ 📦 ✅ 🏠 🗣 → icônes au trait dans la maquette) — warteschlange.js:40-47, MitteilungenZentrale.jsx:219-228.
- Recherche : label « Mitarbeiter suchen », placeholder « Name oder Baustelle … » (MitteilungenZentrale.jsx:229-233).
- Champs d'une ligne : avatar (initiales) · Name (ou « Ohne Namen ») · chip d'art (Nachricht / Abwesenheit / Antrag / Kraftstoff / Material / LN / Unterkunft / Stellungnahme) · « Dringend » · pastille ungelesen · titel · detail · « wartet {seit} » · Baustelle · KW (MitteilungenZentrale.jsx:120-147).
- Gestes par ligne (le premier en primaire) : **Antworten**, **Archivieren** (Nachricht) · **Lesen** (Mitteilungen) · **Entscheiden** / **Umsetzen** (Anträge) · **Zuordnen** (Unterkunft) · **Bewerten** (Stellungnahme) · **Öffnen** (Kraftstoff/Material/LN, libellé fourni par le module) — warteschlange.js:135-263.
- Titres de ligne générés : « an {Abteilung} » / « Nachricht », « 1 ungelesene Mitteilung » / « {n} ungelesene Mitteilungen », « Unterkunft prüfen », « Braucht eine Unterkunft », « … · genehmigt, Umsetzung offen ».
- État vide : « Alles beantwortet — niemand wartet. » + « Jede Antwort ist ein Dienst am Nächsten. Danke. » ; filtré : « Nichts Offenes in dieser Auswahl. » + « Filter zurücksetzen, um die ganze Schlange zu sehen. » + bouton **Alle zeigen**.
- Notes (`mz-hinweis`, pas `hint`) : « Noch nicht gelesen: {Posteingang, Mitteilungen, …} », « Für dieses Profil ist keine Anfrage-Quelle freigegeben. »

### Bereich « Nachrichten » — trois blocs empilés
**a) BAUSTELLEN-CHAT** (chat/components/DispoChatFaeden.jsx:163-195)
- Titre de section : BAUSTELLEN-CHAT ; sous-titre « Ein Faden pro Baustelle dieser Woche — derselbe Faden, den das Team auf dem Handy liest. »
- Carte de fil : Baustelle · « {n} neu » · statut « aktiv » / « archiviert » · méta (date, heure, jours, « {n} Tage », « {n} Mitarbeiter ») · chips des Rufnamen (+n) ; repli « Archiv » (n).
- Fil ouvert : « ‹ Zurück », placeholder « Nachricht an das Baustellen-Team … » ou « Antwort an den Mitarbeiter … », bouton envoyer ; note « Sichtbar für alle, die auf dieser Baustelle geplant sind — dein Name steht an der Nachricht. »
- hint : « Diese Woche ist niemand eingeplant — es gibt noch keinen Faden. » ; « Noch keine Nachrichten in diesem Baustellen-Team — schreib die erste! »

**b) Posteingang der Mitarbeiter** (chat/components/DispoPosteingang.jsx:131-210)
- Kopf : « Posteingang der Mitarbeiter » + « {n} ungelesen » / « Alles gelesen. »
- Boutons : **Posteingang** · **Archiv** (n) ; filtre Abteilung **Alle** + {Abteilung} ; select « Mitarbeiter » → « Alle Mitarbeiter ».
- Ligne : Name · « zuletzt geantwortet » / « wartet auf Antwort » · « {n} Nachrichten » · dernier texte (ou « Datei ») ; geste **Archivieren** ou **Wieder öffnen**.
- hint : « Noch keine Nachricht von einem Mitarbeiter an deine Abteilung. » / « Von diesem Mitarbeiter liegt hier nichts Offenes. » / « Keine archivierte Unterhaltung. » / « Für dieses Profil ist kein Posteingang hinterlegt. »

**c) MsgsView** (App.jsx:13735-13843)
- Ligne de sujets (si profil partiel) : « Sichtbare Themen für deine Rolle: … »
- Chips de sujet : **Alle** · Allgemein · Problem · Lohn · Kraftstoff · Material · LN (lib/roles.js:1007), chacun avec son compteur de non lus ; bouton **An ALLE** (direction).
- SCHWARZES BRETT (anschlaege/components/SchwarzesBrett.jsx:326-502) : « SCHWARZES BRETT », sous-titre « Aushänge & Ankündigungen für alle oder gezielte Gruppen — mit Lesebestätigung. » ; formulaire « Titel des Anschlags », « Text der Ankündigung … », « Zielgruppe », « Gültig bis », « Datei anhängen », **Veröffentlichen** ; par Aushang : « bis {Datum} », Bearbeiten, Löschen, « {x}/{n} gelesen · {y}/{m} Disposition », « gelesen ✓ » / **gelesen & verstanden ✓**, « {n} ohne Lesebestätigung », **Erinnern** ; vide : « Noch keine Anschläge. » ; compact : « ＋ Aushang erstellen ».
- Liste de personnes : recherche placeholder « Mitarbeiter suchen … » ; item = avatar, Name, dernier texte (« Du: … »), date, point de sujet, badge ; vide « Keine Treffer. »
- Panneau vide : « Wähle links eine Person » + « Der Verlauf und das Eingabefeld erscheinen hier, sobald du jemanden auswählst. » (MitteilungenChatTeile.jsx:29-32)
- Fil : Name · « {Tel} / kein Telefon · {n} Nachrichten » ; bulle : auteur (« Disposition »), chip de sujet, heure, « bearbeiten », « löschen », « (bearbeitet) » ; vide « Noch keine Nachrichten — schreib die erste. »
- Saisie : placeholder « Bitte MA wählen » / phrase d'invitation par sujet / « Antwort geht in den Faden von {Name} … » ; select de sujet ; bouton envoyer (icône).
- Notes : « Eigene Nachrichten kannst du 30 Minuten lang bearbeiten oder löschen. »
- hint : « Für dieses Profil sind keine Mitarbeiter-Themen freigegeben — die Mitteilungen der Mitarbeiter laufen über die zuständigen Profile. Aushänge am Schwarzen Brett und der Showroom stehen dir offen. » (App.jsx:13784)

### Kennzahlen
| Label | Ce que c'est |
|---|---|
| {n} wartet/warten (anneau) | total de la Schlange (zahlen.gesamt) |
| pastille Bereich « Anfragen » | idem |
| pastille Bereich « Nachrichten » | ungeleseneNachrichten |
| compteurs de chips | nombre par art / par sujet |
(Aucun `Kpi`.)

### Lignes d'exemple (démo `src/lib/demoData.js:231-236`, `:225-230`)
| Qui | Art / sujet | Texte | Origine |
|---|---|---|---|
| Timon Neuber | Mitteilung · Allgemein (non lu) | « Alles bereit für morgen — Material vollständig. Danke! » | démo |
| Fabian Nack | Mitteilung · Lohn (non lu) | « Frage zur letzten Abrechnung — Nachtzuschlag fehlt? » | démo |
| Milan Alder | Mitteilung · Kraftstoff (non lu) | « Tankkarte 2 funktioniert nicht an der Aral. » | démo |
| Dorian Hellmann | Antrag Urlaub, eingereicht → **Entscheiden** | « Urlaub: Familienfeier » | démo |
| Brett | Aushang (Geschäftsführung) | « Sicherheitsunterweisung am Montag 08:00 im Lager — Teilnahme Pflicht. » | démo |
Note : le regroupement exact en lignes de la Schlange (par exemple « 1 ungelesene Mitteilung · Timon Neuber ») est déduit de warteschlange.js:183.

---

## 2. `fzliste` — Fuhrpark › Fahrzeugliste

### Kopf
| Élément | Mot exact | Source |
|---|---|---|
| Menu | Fahrzeugliste | App.jsx:3470 |
| Bande Zentrale | **Fuhrpark** — « Fahrzeuge, Fahrer, Übergaben, Fristen und Versicherung an einem Ort. » ; carte fzliste « Alle Fahrzeuge, Status und Stammdaten. » + 10 autres cartes : Auto ↔ Mitarbeiter, Übergabe-Protokolle, Fahrzeugpostfach, Führerscheine, ADAC, TÜV & Wartung, Ereignisse, Fahrten je Fahrzeug, Versicherung, Kfz-Kosten | zentralen.js:32-47 |
| ModulKopf | aucun | — |
| Onglets / seg2 | aucun (chaque écran Fuhrpark est une entrée de menu) | FuhrparkBereich.jsx:2318-2334 |

### Sections (dans l'ordre, FuhrparkBereich.jsx:466-527)
1. **WAS DER FUHRPARK UNNÖTIG KOSTET** ({n}), seulement s'il y a des propositions. Ligne : chip Kennzeichen/Baustelle · texte → empfehlung · « {€}/Monat ».
2. **EINSTELLUNGEN — VERBRAUCH (AUTO & BUS)** : champs « Auto l/100 km » (placeholder 8), « Bus l/100 km » (placeholder 12) ; bouton **Verbrauch speichern** (:126-170).
3. **FUHRPARK — FAHRZEUGE** ({n}) : bouton **＋ Fahrzeug hinzufügen**.

### Champs d'une carte (FahrzeugKarte, :195-240)
| Champ | Mot / forme |
|---|---|
| Titre | {Kennzeichen} · {Name} (icône auto/bus) |
| Statut (chip) | verfügbar · unterwegs · Werkstatt · stillgelegt (logic.js:24-29) |
| ADAC | ADAC (title « ADAC-Nr. … · bis … ») |
| TÜV | « TÜV {Datum} » + « · abgelaufen » ou « · {n} Tage » |
| Verbrauch | {x} l/100 km (+ « (Einstellung) » / « (Standard) ») |
| Fahrer | Name « · seit {Datum} » / « niemand zugeordnet » / « … · nicht mehr vorhanden » |
| Halter | Halter: … |
| Versicherung | Versicherung: … |
| Notiz | … |
| Effizienz | « Effizienz: Wirtschaftlich / In Ordnung / Prüfen / Unwirtschaftlich / Noch keine Bewertung » · « {n} Punkte » · raisons · « nicht gemessen: … » |
| Gestes par ligne | **Bearbeiten** · **Löschen** (confirmation « Fahrzeug wirklich löschen? » → « Ja, Fahrzeug löschen », mot « LÖSCHEN », « Grund (Pflicht) ») |

Formulaire (Ajouter / Modifier) : Kennzeichen, Bezeichnung (z. B. VW Caddy), Fahrzeugtyp, Status, TÜV bis, Eigener Verbrauch l/100 km (leer = Einstellung/Standard), Hat ADAC-Schutz, ADAC-Nr. (optional), ADAC gültig bis (optional), Notiz (optional) ; boutons **Fahrzeug speichern** / **Abbrechen** ; titre « Fahrzeug bearbeiten ».

### Filtres / recherche / période
Aucun sur fzliste. Le mois de l'Effizienz est le mois courant, implicite et non affiché.

### Kennzahlen
Aucun `Kpi`. Seuls compteurs : « ({n}) » dans les titres de section. Pour la scène de la maquette, les trois chiffres du Ressort Fuhrpark : « 4 Fahrzeuge », « 1 TÜV ≤ 30 Tage », « 1 in der Werkstatt » (comptés sur la démo) ; ce qui n'est pas compté s'écrit « nicht gemessen ».

### Bannières `hint`
- « Vorschläge aus den eigenen Zahlen des Fuhrparks — entschieden wird hier, nicht automatisch. » (:472)
- « Leer = Standard (Auto 8 · Bus 12). Ein eigener Wert am Fahrzeug hat immer Vorrang. » (:166)
- « Noch keine Fahrzeuge — lege das erste an. » (:509)
- « TÜV-Ampel: grün > 30 Tage · orange ≤ 30 · rot ≤ 7 oder abgelaufen. Frühere Erinnerung (J-60/J-30) im Menü „TÜV & Wartung“. » (:525)
- Lecture seule : « Nur-Lese-Zugriff: Du siehst den kompletten Fuhrpark, kannst aber nichts ändern. » (:2340)
- Erreur : « Der Fuhrpark konnte nicht geladen werden — die Liste ist also nicht unbedingt leer. » (:2287)

### Lignes d'exemple (démo `src/modules/fuhrpark/repository.js:1788-1810`)
| Kennzeichen · Name | Typ | Status | TÜV | Verbrauch | Fahrer | Notiz |
|---|---|---|---|---|---|---|
| GG-JS 214 · VW Caddy | auto | verfügbar | dans 420 j (vert) | 7,5 l/100 km | Dorian Hellmann | — |
| GG-JS 305 · Opel Corsa | auto | verfügbar | dans 21 j (orange, « · 21 Tage ») | 6,8 l/100 km | Fabian Nack (avant : Milan Alder) | — |
| GG-JS 88 · VW Crafter (Bus) | bus | verfügbar | dans 240 j | Einstellung (12,5) | Timon Neuber | — |
| GG-JS 152 · MB Sprinter (Bus) | bus | Werkstatt | dans 150 j | Einstellung/Standard | niemand zugeordnet | Getriebeschaden — Werkstatt Rodgau, Teil bestellt |
Les dates de TÜV sont relatives à « aujourd'hui » dans la démo.

---

## 3. `lohnmonat` — Lohn & Gehalt › Lohn-Monat

### Kopf
| Élément | Mot exact | Source |
|---|---|---|
| Menu | Lohn-Monat | App.jsx:3476 |
| Bande Zentrale | **Lohn & Gehalt** — « Der Lohn von der automatischen Berechnung bis zur Abrechnung. » ; cartes : Lohn (automatisch) « Lohn-Monat, Nachweis, Büro, Abzüge, Klärung, Konditionen. » · **Lohn-Monat « Der Monat je Mitarbeiter. »** · Lohnabrechnungen « Die Lohnabrechnungen. » · Stundenlöhne « Stundenlöhne und Sätze. » | zentralen.js:88-95 |
| ModulKopf | aucun | — |
| hint LohnBetragHinweis (profils sans droit montants) | « Beträge je Person nur für Lohn, Geschäftsführung und Administrator — diese Ansicht zeigt sie Ihnen nicht. » | lohn/components/LohnBetragHinweis.jsx:4-12 ; App.jsx:5878 |
| hint LohnZustaendig | « **Lohn-Monat** — Zuständig hier: Unteransicht derselben Berechnung » | App.jsx:14239-14244 ; lohn/einheit.js:88-89 |

### Segments `.seg2` (App.jsx:16670-16679)
1. **Alle Mitarbeiter** · 2. **Mitarbeiter-Verlauf** · 3. **Zuschläge & Feiertage** · 4. **Zeiterfassung**

### Barre d'outils (onglet Alle Mitarbeiter)
- Sélecteur de mois : ‹ {Monat JJJJ} › (`.mp`, App.jsx:16660-16662 ; absent dans « Zuschläge & Feiertage »).
- Case à cocher : « nur Erfolgreich / Ausfall bezahlt ».
- Recherche : placeholder « Mitarbeiter suchen … ».
- Boutons : **CSV exportieren** · **DATEV-Export** (title « Eine Zeile je Mitarbeiter und Lohnart — für das Lohnbüro/DATEV ») · **Drucken** ; sans droit d'export : hint « Export nur für die Lohnbuchhaltung ».

### Table principale — Sec « LOHN-GRUNDLAGE {MONAT} — ALLE MITARBEITER » (App.jsx:16690-16836)
Sous-titre : « Kalendermonat · Grundlohn = Netto-Stunden × Stundenlohn je Funktion · Zuschläge nach den Regeln (Tab oben). Storniert & Ausfall (unbezahlt/offen) zählen nicht · Ausfall (bezahlt) = Grundlohn ohne Zuschläge. Zeile anklicken = alle Einsätze. »
| Mitarbeiter | Einsätze | Netto h | Grundlohn | Zuschläge | Brutto € | abgerechnet | (▾/▴) |
- Puces dans la cellule Mitarbeiter : « {n}× ohne Satz », « ausgeschieden {Datum} », « Abw. bez. {€} », « {n}× Nicht bestätigt ».
- abgerechnet = case à cocher (✓).
- Ligne dépliée : « {Tag} {Datum} · {Baustelle} · {Wirkung} » | Funktion | « von-bis · Netto » | Grund (ou « kein Satz ») ; détail du taux « {€}/h · fest / geerbt / eigen / Ausgangswert ».
- Ligne totale : **Summe** | Einsätze | Netto h | Grundlohn | Zuschläge | Brutto.
- Bloc « Schichten nicht bestätigt — Lohn vorläufig » (lignes avec « – »).
- Vide : « Keine Einsätze in diesem Monat. »

Seconde section — Sec « LOHN-FREIGABE (LO) — OFFEN IM {MONAT} » : sous-titre « Baustellen-Tage ohne LO-Haken: hier prüfen und direkt freigeben — Kernaufgabe der Lohnbuchhaltung. » ; ligne : Tag Datum · Baustelle · Kunde · KW · bouton **LO setzen ✓** ; vide « Alle Tage des Monats sind LO-freigegeben. »

### Onglet Mitarbeiter-Verlauf
- Select Mitarbeiter + bouton **Lohnabrechnung als PDF**.
- Sec « WOCHEN-VERLAUF — {NAME} » (« Alle Wochen, in denen der Mitarbeiter gearbeitet hat. ») : **Woche | Einsätze | Netto h | Zuschläge | Brutto €**.
- Sec « {MONAT} IM DETAIL — JEDER EINSATZ MIT ZUSCHLÄGEN » (« Aktive Regeln: … — einstellbar im Tab „Zuschläge & Feiertage“. ») : **Datum · Baustelle | Funktion | Uhrzeit · Netto | Satz | Grund | {une colonne par Zuschlag} | Gesamt** ; « Summe {Monat} » ; « Mindestvergütung 8 h (Aufstockung) » ; geste « Sonderfall setzen/aufheben ».

### Kennzahlen
Aucun `Kpi`. Les montants agrégés sont dans la ligne **Summe** (Einsätze, Netto h, Grundlohn, Zuschläge, Brutto). Pour la scène de la maquette : « 5 Mitarbeiter », « 93:00 h netto »*, « 1 929,25 € brutto »* (sommes des lignes d'exemple ci-dessous, inventées), « 1/5 abgerechnet ».

### Bannières `hint`
- LohnBetragHinweis et LohnZustaendig (voir ci-dessus).
- LohnAusgleichHinweis : « bereits ausgezahlt » / « Ausgleich Vormonat », texte calculé (components/LohnAusgleichHinweis.jsx:16).
- « Häkchen „abgerechnet“ = Monats-Abschluss je Mitarbeiter (gespeichert). Fehlende Stundenlöhne unter „Stundenlöhne“ ergänzen. » (App.jsx:16859)
- « Export nur für die Lohnbuchhaltung » (:16687)
- Onglet Zuschläge, lecture seule : « Nur lesen — Zuschlagssätze ändert nur, wer das Recht „Zuschlagssätze bearbeiten“ hat. » (lohn/zuschlagSaetze.js:66)
- kombiLohnHinweis (conditionnel, :16889).

### Lignes d'exemple
Les taux viennent de la démo (`src/lib/demoData.js:343-347`). **Les heures et les montants sont INVENTÉS** pour illustrer.
| Mitarbeiter | Einsätze | Netto h | Grundlohn | Zuschläge | Brutto € | abgerechnet |
|---|---|---|---|---|---|---|
| Bertil Bornemann (325 BÜP 20,00 €/h) | 3* | 22:30* | 450,00 €* | 36,00 €* | 486,00 €* | ☐ |
| Dorian Hellmann (100 SI 19,50 €/h) | 2* | 20:30* | 399,75 €* | 18,40 €* | 418,15 €* | ✓ |
| Fabian Nack (150 SA 19,00 / 100 SI) | 3* | 26:00* | 494,00 €* | 22,10 €* | 516,10 €* | ☐ |
| Milan Alder (std 16,50 €/h) | 1* | 8:00* | 132,00 €* | – | 132,00 €* | ☐ |
| Timon Neuber (300 SAS 21,00 €/h) | 2* | 16:00* | 336,00 €* | 41,00 €* | 377,00 €* | ☐ |
\* = inventé. Baustellen de la démo pour les lignes dépliées : Kaiserslautern Hbf, Mannheim Rbf, Karlsruhe Gbf, BÜ Wiesloch, Speyer Bf (demoData.js:90-130).
