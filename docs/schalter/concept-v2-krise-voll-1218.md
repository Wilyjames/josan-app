# concept:v2_krise_voll_1218 — V2 · la crise complète : écran 16:40, chronologie, Belastungsprobe (concept 9.4–9.6, 10.3 ; plan 1217, V2-TERRAIN LOT 4)

**Clé** : `read_from["concept:v2_krise_voll_1218"] = "an"` — AUS par défaut. Effective seulement avec `concept:v2_ecran_krise_1217`
(onglet « Szenarien » de la Zwilling-Steuerung) et sur la copie (`concept:v2_echte_daten_1217` AUS). Lue par
`src/modules/v2/ansicht/krise/schalter.js` (`kriseVollAn`) ; montée par `src/modules/v2/ansicht/V2Krise.jsx` (ligne `return datenWahl(…)`
complétée : `kriseVollDazu(<Inhalt />)`).

**Rückweg** : clé absente ou ≠ "an" → `kriseVollDazu` rend `<Inhalt />` lui-même : l'écran Krise d'aujourd'hui, à l'octet.

**Profil** : wie der Bildschirm Krise (Zwilling-Steuerung, Reiter Szenarien) ; keine Personennamen, nur Rollen.

## Ce que fait la clé (étude V2-1 §16 Lot D partie 1 ; E1-336 à E1-352)
- **Entscheidung um 16:40** (`entscheidungsBild`) : « A und B bleiben geschützt. Für C fehlt noch: Bett-C und eine neue Freigabe. » ;
  P1 neu : 48 Std., 480 € modellierte Mehrkosten, +160 € gegenüber dem Plan ohne C, +15 € gegenüber der ersten Entscheidung ;
  Freigabe 470 € um 10 € überschritten ; Schon erreicht / Offen / Rückzug jetzt ; **double coût** selon le Storno du Mietwagen
  (nicht gemessen · kostenlos → 320 € / 160 € vermeidbar · 90 € fällig → 410 € / 70 €) ; quatre **Befehle** sur la copie :
  Kosten prüfen · Freigabe anfragen · P2 neu prüfen (560 €) · Rückzug vorbereiten (`ablehnen` : A+B bleiben, V-L bereits gebucht).
- **Verlauf des Dossiers** (`dossierOeffnen` + `chronik`) : un dossier `ent-…`, quatre événements sources, chaque Zusage avec sa Stelle (le concept ne nomme que la Disposition pour E-A ; les autres « nicht festgelegt ») et sa Frist (spätestens Dienstbeginn = gueltigBis du mandat),
  16:00 → Di pas à pas (« Zusage erfasst » / « Weiter » : rien n'est enregistré), état partiel 16:25, « eine Handlung ist noch kein
  Ergebnis » 17:00, 32 Std. nachgewiesen von 48 Std.
- **Belastungsprobe** (`stresstest`, `expositionPruefen`, `ablehnen`) : E-A sagt ab · Mietwagen fällt weg · Bett + Funkgerät · S1 · V-R · C abgelehnt ;
  plans « veraltet », « nicht anwendbar ».

**Prix** : ceux de l'exemple du concept, marqués « Testdaten » et nommés à l'écran (« Beispielpreise aus dem Konzept (Testdaten), keine Preise
aus der App »). L'app n'a pas de prix pour le renfort ni la location (lot H) : sur données réelles, cet écran n'apparaît pas.
Bandeau « Simulation · keine Änderungen am Einsatzplan ». Rien n'est réservé, demandé, envoyé ni écrit. Aucune migration. Paie : rien lu.
Pupitre (P) et Stopp : non touchés.

## Einstellung (plan 1217, compte 2 §2bis — C2-KRISE, concept 9.1–9.6)
**Empfehlung: an** — zusammen mit `concept:v2_ecran_krise_1217` (sonst unsichtbar). Nichts ist vom Benutzer einzustellen ; jede
Vorgabe steht im Code, mit Quelle :
- Frist jeder Zusage : spätestens Dienstbeginn Mo 14.12., 22:00 (= `gueltigBis` des Mandats) — concept 9.5 (16:12, « limite de
  validité ») ; `src/modules/v2/ansicht/krise/uebung.js` (`FRIST`, `BEDINGUNGEN`).
- Verantwortliche Stelle : Disposition für E-A — concept 9.5 (16:20) ; die anderen « nicht festgelegt » (der Konzepttext nennt sie nicht, nichts erfunden).
- Freigabe (Mandat) : 470 € — concept 9.5 « Exemple de mandat » (Testdaten) ; Überschreitung → neue Freigabe, erreichte Schritte bleiben.
- Rückfall : P0 (A+B) erlaubt — concept 9.5 (16:12) ; Rückzug jetzt 320 € + Storno des Mietwagens.
- Storno des Mietwagens : « nicht gemessen » (Vorgabe, nie 0) ; die zwei Annahmen des Konzepts 9.6 : kostenlos (320 € / 160 €) · 90 € fällig (410 € / 70 €).
- Preise : Beispielpreise aus concept 9.1 und 9.5 (E-A 320 €, E-B 400 €, V-L 90 €, Bett 55 € → 70 €), als « Testdaten » benannt.
- Signale : keine — alles auf der Kopie, nichts wird gesendet ; kein Eintrag in `signalPlan.js` nötig.
- Lohn/Projekte : manuell, auf Wunsch des Chefs — kein Lohn gelesen ; über den Auftrag C entscheidet die Leitung von Hand
  (die vier Befehle bereiten nur vor, sie nehmen nichts an und lehnen nichts ab).
