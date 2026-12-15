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

## Lot 2 — passe générale : tuiles claires et CLIQUABLES

Consigne complémentaire (15.12) : chaque tuile chiffrée ouvre ce qu'elle compte, par un chemin qui EXISTE déjà
(`onGehZu` + `GLIED_VIEW` de q1Konzept/regelschleife.js, ou la carte de la même page) ; la tuile entière est un `<button>`
(focus visible, « … › » discret, `title` qui dit où elle mène) ; sans cible : désactivée, `title` « Nichts zu öffnen — … ».
L'étape 6 (Freigegeben → `lohnmonat`, paie) n'est JAMAIS une cible. Fichier : `src/modules/zwillingRegler/premium/kachelHf1214.jsx`.
Sans `onGehZu` (écran monté hors menu) : désactivée, « Nichts zu öffnen — dieses Modul ist nicht in deinem Menü ».

### Leitstand › Lage — les quatre tuiles du haut (`zustandKacheln`, via `Kennzahl`)

| Avant | Après | Klick → Ziel |
|---|---|---|
| Lücke der Woche · 200 Std. · beauftragt, aber nicht bis zum Ende der Kette | Fehlende Stunden diese Woche · 200 Stunden · beauftragt, aber noch nicht nachgewiesen | « Kette zeigen › » : met la carte « Kette der Stunde » en vue et ouvre le détail de l'étape qui coince (même page). 0 fehlend : désactivée « Nichts zu öffnen — es fehlen keine Stunden » |
| Engpass · Nachgewiesen · 180 Std. unter Soll | Hier hängt es gerade · Leistungsnachweis · 180 Stunden unter dem Ziel | « Zum Modul › » : le module de l'étape (`GLIED_VIEW` : Projekte, Plan, Unbestätigt, Durchführung, LN, Bilanz) ; étape 6 ou sans menu : l'étape dans la Kette. Aucune : désactivée |
| Bedingungen · 0 Std. · alle in Ordnung | Was die Arbeit blockiert · 0 Stunden · nichts blockiert | « Blockaden zeigen › » : la carte des blocages (même page) ; rien d'ouvert : désactivée « Nichts zu öffnen — alles erledigt » |
| Ausnahmen · 0 Std. · keine offene Ausnahme | Sonderfälle mit Handlungsbedarf · 0 Stunden · kein offener Sonderfall | « Sonderfälle zeigen › » : la carte des cas avec action (même page) ; aucun : désactivée |
| Keiner (Engpass) | Nirgends · kein Schritt unter dem Ziel | désactivée |

### Leitstand › Lage — « Wie schnell es vorangeht » (lot 1, rendu cliquable)

| Tuile | Klick → Ziel |
|---|---|
| Wartezeit, bis eine Schicht als erledigt bestätigt ist | « Zur Durchführung › » → `durchfuehrung` (title : « Öffnet die Durchführung: 6 warten noch ») ; non mesurée : désactivée |
| Wartezeit, bis der Leistungsnachweis da ist | « Zu den Leistungsnachweisen › » → `ln` |
| Wartezeit, bis der Leistungsnachweis geprüft ist | → `ln` |
| Geleistete Stunden (geschätzt) | → `durchfuehrung` |
| Stunden mit Leistungsnachweis (geschätzt) | → `ln` |

### Leitstand › Lage — « Kette der Stunde » (lot 1, rendu cliquable)

| Tuile | Klick → Ziel |
|---|---|
| Pastille « 3. Bestätigt 0 % (Ziel 95 %) » (une par étape mesurée) | le module de l'étape (`GLIED_VIEW`) — title « Öffnet „Bestätigung“: 0 % erreicht, Ziel 95 % » ; « 6. Freigegeben » : désactivée « Die Freigabe für den Lohn öffnest du im Lohnmodul. » (jamais un lien vers la paie) |
| Projet « beauftragt 440 Stunden · geplant 356 Stunden » | → `projekte` |
| « Noch ohne Leistungsnachweis · 949 Stunden » | → `ln` |

« Es fehlen gleich viele Stunden wie letzte Woche » (titre de tendance) : réduit à la taille de titre de bloc du kit (t-md).

### Cockpit (Abläufe · Netz)

Défilement : `zuSelektor` (même règle que `digzwLage#zuAnker` : jamais la Lage elle-même), focus posé sur la section.

| Tuile (texte inchangé) | Klick → Ziel |
|---|---|
| Lage « Abläufe · Netz » : wartet auf dich · 2 | « Zeigen › » → section « Wartet auf dich » du NetzCockpit (`[data-cockpit="warten"]`) ; 0 : désactivée « Nichts zu öffnen — keine Entscheidung offen » |
| Lage : Probleme · 1 | → `[data-cockpit="probleme"]` ; 0 : « Nichts zu öffnen — kein Problem » |
| Lage : laufende Abläufe · 2 | → `[data-cockpit="laufen"]` (« Läuft gerade ») ; 0 : « Nichts zu öffnen — gerade läuft nichts » |
| Lage : heute erledigt · 5 | désactivée : « Nichts zu öffnen — erledigte Schritte haben hier keine eigene Liste » |
| Bandeau du NetzCockpit (sans Lage) : Heute erledigt / Wartet auf dich / Probleme | les mêmes cibles, dans le NetzCockpit ; le bandeau n'est plus `aria-hidden` sous la clé (ce sont des boutons) |
| Autopilot : Wartet wirklich auf dich · 2 | → « Wartet auf dich » |
| Autopilot : Einspruch läuft · 1 | → la première carte « Einspruch möglich » (`[data-cockpit-autopilot="einspruch"]`) |

| Avant | Après (Autopilot) |
|---|---|
| Alles läuft von allein – nur der Lohn, Projekte, neue noch nicht eingestufte Abläufe und laufende Einsprüche warten auf dich. | Alles läuft von allein – nur deine eigenen Entscheidungen, neue noch nicht geprüfte Abläufe und laufende Einsprüche warten auf dich. (rien sur la paie) |
| Ohne Nein macht das Netz es nach 24 Std. selbst. | Ohne Nein macht das Netz es nach 24 Stunden selbst. |

### Mein Zwilling

| Avant | Après | Klick → Ziel |
|---|---|---|
| Bei dir · 2 · Aufgaben offen | Liegt bei dir · 2 · Aufgaben offen | ouvre le tiroir « Mein Zwilling » (geste existant) et met « Bei dir » en vue ; 0 : « Nichts zu öffnen — bei dir liegt nichts » |
| Beim Büro · 1 · in Bearbeitung | Liegt beim Büro · 1 · in Bearbeitung | le tiroir, sur « Beim Büro, zu dir » ; 0 : « Nichts zu öffnen — beim Büro liegt nichts zu dir » |
| Pastille d'une carte (« Meine Schritte » 3, « Meine Aufträge » 1, « Meine Signale » 2) | la même pastille, en bouton « 3 › » (≥ --tap) | met la liste de SA carte en vue (focus sur la première ligne) ; title « Zeigt die 3 offenen Schritte » |

### Hors lot

La carte Lexoffice du Kraftstoff (AUTO-GELD) et la carte Abdeckung (AUTO-PLAN) ne sont pas touchées.
