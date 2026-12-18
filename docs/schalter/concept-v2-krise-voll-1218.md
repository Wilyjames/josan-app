# concept:v2_krise_voll_1218 — V2 · la crise complète : écran 16:40, chronologie, Belastungsprobe (concept 9.4–9.6, 10.3 ; plan 1217, V2-TERRAIN LOT 4)

**Clé** : `read_from["concept:v2_krise_voll_1218"] = "an"` — AUS par défaut. Effective seulement avec `concept:v2_ecran_krise_1217`
(onglet « Szenarien » de la Zwilling-Steuerung) et sur la copie (`concept:v2_echte_daten_1217` AUS). Lue par
`src/modules/v2/ansicht/krise/schalter.js` (`kriseVollAn`) ; montée par `src/modules/v2/ansicht/V2Krise.jsx` (ligne `return datenWahl(…)`
complétée : `kriseVollDazu(<Inhalt />)`).

**Rückweg** : clé absente ou ≠ "an" → `kriseVollDazu` rend `<Inhalt />` lui-même : l'écran Krise d'aujourd'hui, à l'octet.

**Profil** : celui de l'écran Krise (Zwilling-Steuerung, onglet Szenarien) ; aucun nom de personne, des rôles seulement.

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
