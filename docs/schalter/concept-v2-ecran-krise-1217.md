# concept:v2_ecran_krise_1217 — V2 · écran « Krise A · B · C » (concept ch. 09, 10.3 ; plan 1217, fenêtre V2)

**Clé** : `read_from["concept:v2_ecran_krise_1217"] = "an"` — AUS par défaut (absente).
Lue par `src/modules/v2/ansicht/schalter.js` (`v2KriseAn`) ; montée dans `src/modules/zwillingRegler/etape7/ReglerSeite.jsx`
(onglet « Szenarien » de la Zwilling-Steuerung, ligne existante complétée), au-dessus des scénarios d'aujourd'hui.

**Profil** : Zwilling-Steuerung (`zwilling_regler`) : Seite über `zwilling_regler_garde` ; Regeln nur die Leitung (Geschäftsführung, Administrator, `zwilling_regler_leitung`).

**Rückweg** : clé absente ou ≠ "an" → `V2Krise` rend `null` avant tout calcul : l'onglet est identique à l'octet.

## Ce que fait la clé (maquette `#krise`)
Sur l'état de référence FICTIF (`kriseWelt.js`), bandeaux « Simulation · keine Änderungen am Einsatzplan » et « Kopie » :
- Was passiert ist : SI de A et de B absents, V-B à l'atelier, nouvelle demande C (16 Std., 2 lits, 1 sûr).
- Was das bedeutet : 32 Std. fermes, 48 avec C, au plus 2 équipes complètes (`szenario/krise.js` `kriseVerstehen`).
- Drei Pläne : P0 / P1 / P2 (mêmes calculs que le Vergleich), coûts « nicht gemessen » sauf le lit ; Rückfall P0.
- Le lit de C : « zu bestätigen » (`ressourcen/betten.js`) ; « Booking », « Airbnb », « Suchfiche kopieren » = les outils
  EXISTANTS de l'Unterkunft (`suchLinks`, `suchFiche`), chargés seulement au clic (import dynamique). Josan ne réserve jamais.

Rien n'est écrit ni envoyé. Paie : rien lu.

## Einstellung (plan 1217, compte 2 §2bis — C2-KRISE, concept 9.1–9.3)
**Empfehlung: an** — Nichts ist vom Benutzer einzustellen ; jede Vorgabe steht im Code, mit Quelle :
- Ausgangslage : die fiktive Übung aus concept 9.1 (`src/modules/v2/ansicht/kriseWelt.js`), Nacht Mo 14.12. 22:00 → Di 06:00, je Posten 8 Std., Team R + SI unteilbar.
- Vergleichsbasis : P0 (A und B halten) — concept 9.3 « Écart contre P0 » ; die 320 € für A+B werden C nicht doppelt angerechnet.
- Bett C : 1 sicher, 1 « zu bestätigen » — concept 9.1 ; keine Nacht wird aus den Schichtzeiten abgeleitet.
- Signale : keine (nur Anzeige auf der Kopie) ; kein Eintrag in `signalPlan.js` nötig.
- Lohn/Projekte : manuell, auf Wunsch des Chefs — kein Lohn gelesen ; Annahme oder Ablehnung von C bleibt eine Entscheidung von Hand.
