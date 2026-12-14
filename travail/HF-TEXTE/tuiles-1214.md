# Tuiles du Zwilling — textes avant → après (clé `hotfix:texte_1214`)

Consigne de la propriétaire (15.12.2026) : « des mots compréhensibles dans les tuiles ». Une tuile = un chiffre et une phrase
courte qu'un chef de chantier comprend sans formation. Les textes ne changent que clé AN ; clé AUS : le texte d'aujourd'hui,
octet pour octet (vérifié contre la base ccb6a8debb). Ni WORTLAUT 489, ni paie. Données des exemples : inventées.

## Lot 1 — Leitstand › Lage : « Kette der Stunde » et « Tempo des Regelkreises »

Fichier des mots : `src/modules/zwillingRegler/leitstandPremium/lageHf1214.js` (`LAGE_WORT`, `lw()`).
Composants (lignes complétées, aucune ajoutée) : `ketteReste1214/KetteResteKarte.jsx`, `kettePremium/VertragListe.jsx`,
`conceptReste/PremiumReste.jsx`, `leitstandPremium/TotzeitKlar.jsx` (fenêtre AUTO-KOMM), `q6/Beobachter.jsx`.

### Chiffres et unités

| Avant | Après |
|---|---|
| 1784,7 Std. (limite 24 Std.) | 74 Tage (limite : 1 Tag) — une seule unité par ligne, Tage dès 48 Stunden |
| 79,5 Tage | 80 Tage — entier dès 10, une décimale en dessous |
| 440 Std. · 948,8 Std. | 440 Stunden · 949 Stunden |
| ≈ 3.015,7 Std. geschätzt | ca. 3.016 Stunden (geschätzt) |
| ≥ 0 Std. | mindestens 0 Stunden |
| 150 SA · (100 SI, 325 BÜP, 350 HBÜP, 375 HIB) | Sakra · (Sicherungsposten, Bahnübergangsposten, Hilfs-Bahnübergangsposten, Hilfsbediener) |
| 2. Geplant 100 % / Soll 100 % | 2. Geplant 100 % (Ziel 100 %) |
| Soll 440 Std. · geplant 356 Std. | beauftragt 440 Stunden · geplant 356 Stunden |
| 4. Durchgeführt (Beobachter) | Geleistete Stunden |
| 5. Leistungsnachweis eingegangen (Beobachter) | Stunden mit Leistungsnachweis |

### Lignes d'attente (ex-« Totzeit »)

| Avant | Après |
|---|---|
| Totzeit · Schicht → Durchführung festgestellt | Wartezeit, bis eine Schicht als erledigt bestätigt ist |
| Totzeit · Schicht → Leistungsnachweis eingegangen | Wartezeit, bis der Leistungsnachweis da ist |
| Totzeit · Leistungsnachweis → geprüft | Wartezeit, bis der Leistungsnachweis geprüft ist |
| älteste wartet 79,5 Tage — über Grenze (3 Tage) | Die älteste wartet schon 80 Tage — erlaubt: 3 Tage |
| Median 4 Tage — über Grenze (3 Tage) | Meist dauert es 4 Tage — erlaubt: 3 Tage |
| im Rahmen (24 Std.) | Im Rahmen — erlaubt: 24 Stunden |
| Median 5,3 Std. aus 4 · 90 %: 11 Std. | üblich 5,3 Stunden · 9 von 10 bis 11 Stunden · 4 erledigt |
| noch keine abgeschlossene Messung | noch keine erledigt |
| 12 warten | 12 warten noch |

### Phrases (table `LAGE_WORT`, mot pour mot)

| Avant | Après |
|---|---|
| Ampel, Vertrag, LN-Schritte und Quellen | Wo die Stunden stehen: vom Auftrag bis zum Nachweis |
| Glieder gegen Soll | Jeder Schritt im Vergleich zum Ziel |
| Soll | Ziel |
| Nicht gemessen | Noch ohne Zahlen |
| Noch kein Glied gegen ein Soll gemessen. | Noch kein Schritt mit Zahlen. |
| Grün: im Soll · Orange: knapp darunter · Rot: unter Soll. | Grün: Ziel erreicht · Orange: knapp darunter · Rot: deutlich darunter. |
| Gemessen wie die Kette der Stunde | Zeitraum |
| Soll je Projekt und Funktion | Beauftragte Stunden je Projekt und Funktion |
| Kein Soll aus dem Vertrag gelesen — das erste Glied zählt mit dem Wochenplan. | Keine beauftragten Stunden gefunden — gezählt wird nach dem Wochenplan. |
| LN-Schritte | Leistungsnachweise: wo sie stehen |
| Ohne LN-Dokument | Noch ohne Leistungsnachweis |
| Für diesen Zeitraum ist hier noch nichts erfasst. | Für diesen Zeitraum ist noch nichts eingetragen. |
| Die LN-Schritte sind nicht gemessen. | Zu den Leistungsnachweisen gibt es noch keine Zahlen. |
| Quelle | Daten aus |
| Quelle und Stand je Glied | Woher die Zahlen kommen |
| nicht gemessen | noch keine Zahlen |
| Messung veraltet | Zahlen veraltet |
| keine sichere Zahl, bis neu gemessen wird. | keine sichere Zahl, bis neue Daten kommen. |
| Der Wochenplan ist nicht gelesen — Vertrag, LN-Schritte und Quellen erscheinen, sobald er da ist. | Der Wochenplan ist noch nicht geladen — die Zahlen erscheinen, sobald er da ist. |
| Funktionen ohne Soll | Funktionen ohne beauftragte Stunden |
| Anteilig nach Arbeitstagen des Projektzeitraums im gemessenen Zeitraum — geschätzt. Projekte ohne Soll zählen mit dem Wochenplan. | Anteilig nach Arbeitstagen im Zeitraum (geschätzt). Projekte ohne beauftragte Stunden zählen nach dem Wochenplan. |
| Über dem Soll geplant | Mehr geplant als beauftragt |
| kein Verlust, aber mehr als beauftragt. | kein Verlust, aber mehr als bestellt. |
| Noch nicht nachgewiesen — aus der LN-Prüfung | Noch ohne Leistungsnachweis — laut Prüfung |
| Ohne Meldung der Assistenten | Ohne Hinweis |
| Zuständig: LN-Management. Die Meldungen erklären die offenen Stunden — sie ändern weder Ist noch Verlust. | Zuständig: LN-Management. Die Hinweise erklären die offenen Stunden — sie ändern keine Zahl. |
| Tempo des Regelkreises | Wie schnell es vorangeht |
| Tendenz der Lücke | Fehlende Stunden im Vergleich zur Vorwoche |
| Lücke wächst | Es fehlen mehr Stunden als letzte Woche |
| Lücke schrumpft | Es fehlen weniger Stunden als letzte Woche |
| Lücke gleichbleibend | Es fehlen gleich viele Stunden wie letzte Woche |
| Noch keine Tendenz | Noch kein Vergleich möglich |
| Lücke je Woche | Fehlende Stunden je Woche |
| Prognose nächste Woche | Erwarteter fehlender Anteil nächste Woche |
| Erst ab zwei gemessenen Wochen. | Erst ab zwei Wochen mit Zahlen. |
| Festgestellte Lücke; was noch nicht erfasst ist, zählt nicht. | Gezählt wird nur, was schon bestätigt ist. |
| Totzeit je Regelkreis | Wartezeiten |
| Totzeit noch nicht messbar: Durchführung und Leistungsnachweise sind nicht gelesen. Es wird nichts angenommen. | Wartezeiten noch nicht bekannt: Durchführung und Leistungsnachweise sind nicht geladen. Es wird nichts angenommen. |
| Über der Grenze trägt die Schätzung die Schleife, bis die Messung eintrifft. | Dauert es länger als erlaubt, wird geschätzt, bis die echten Zahlen da sind. |
| Beobachter — geschätzter Ist-Stand | Geschätzter Stand, solange Zahlen fehlen |
| Durchgeführt | Geleistete Stunden |
| Leistungsnachweis eingegangen | Stunden mit Leistungsnachweis |
| keine Schätzung | keine Schätzung möglich |
| Durchführung auf diesem Gerät nicht gelesen | Durchführung auf diesem Gerät nicht geladen |
| untere Grenze aus eingegangenen Leistungsnachweisen | mindestens so viel laut Leistungsnachweisen |
| noch in der Totzeit | noch in der Wartezeit |
| die Totzeit ist noch nicht gemessen — ohne sie keine Schätzung | die Wartezeit ist noch nicht bekannt — ohne sie keine Schätzung |
| noch zu wenig Verlauf | noch zu wenig Erfahrung |
| Quelle auf diesem Gerät nicht gelesen — es wird nichts angenommen. | Daten auf diesem Gerät nicht geladen — es wird nichts angenommen. |
| Eine Schätzung ist keine Messung: sie zählt nicht in Lücke und Engpass und wird ersetzt, sobald die Messung eintrifft. Freigegeben (Lohn) wird nicht geschätzt. | Eine Schätzung ersetzt keine echten Zahlen: sie zählt bei den fehlenden Stunden nicht mit und verschwindet, sobald die Zahlen da sind. |

Restent tels quels (déjà clairs, ou données lues et non textes d'écran) : « Kette der Stunde » (nom de la section),
les noms des étapes (Beauftragt, Geplant, Bestätigt, Durchgeführt, Nachgewiesen, Freigegeben, Bilanz), les sources lues
(« Wochenplan (alle Schichten, auch Ausfälle) »…), « geschätzt ».

## Lot 2 — passe générale (Lage, Leitstand, Cockpit, Mein Zwilling)

À venir dans le second sha (la carte Abdeckung est chez AUTO-PLAN).
