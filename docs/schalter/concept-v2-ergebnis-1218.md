# concept:v2_ergebnis_1218 — V2 · écran « Ergebniskontrolle » (R9.3 ; plan 1217, fenêtre V2)

**Clé** : `read_from["concept:v2_ergebnis_1218"] = "an"` — AUS par défaut. Lue par `src/modules/v2/ansicht/ergebnis/schalter.js`
(`v2ErgebnisAn`). Clé AUS, absente ou autre chose que « an » → `V2ErgebnisTor` rend `null` et le module de l'écran n'est pas chargé
(chargement paresseux `faul`) → app identique à l'octet.

**Composant et lien** : `V2ErgebnisTor` (`src/modules/v2/ansicht/ergebnis/ergebnisHost.jsx`), ancre `v2.ergebnis` (`ERGEBNIS_ANKER`).
Le choix « Ergebniskontrolle » de la Steuerung (D2-1, fenêtre P) y mène par ce lien. Aucune ligne dans les fichiers V1 épinglés,
ni dans App.jsx, AssistentFrage.jsx, ni dans les fichiers gardés par ecrans-echt-1218.

**Contenu** : trois cartes sur la copie fictive (`beispiel.js`, bandeau « Kopie · alle Daten erfunden ») —
- **Beweisstufen** (`gedaechtnis/beweis.js`) : six étapes, chacune avec icône + mot ; barre « nach dem Nachfassen bestätigt ·
  außerhalb des Eingriffs · weiter offen » (bilanz `offenVorher`) ; « gemessen, nicht zugeschrieben ».
- **Wochenkette** (`gedaechtnis/wochenLauf.js`) : maillon « zu prüfen » quand l'ancienne méthode et la méthode alignée divergent,
  décisions qui s'appuient dessus, hypothèse de décalage calculée à part.
- **Lektion** (`gedaechtnis/lektionPruefung.js`) : groupes comparés par population, contrôle de charge, règle « keine Kontrollgruppe ».
Lecture réelle (`echt`) non branchée : chaque valeur affiche « nicht gelesen » (`data-nicht-gelesen`), jamais 0.

**⚠ Ne PAS allumer** avant qu'une lecture réelle du dossier, de la chaîne et des leçons n'alimente l'écran (aujourd'hui copie seule).

**Rückweg** : clé absente ou ≠ "an" → rien n'est rendu, rien n'est chargé.

**Profil** : jedes Profil, das die Zwilling-Steuerung sieht (Recht = Ansicht „plan“ des Profils); kein eigenes Recht.

**Preuves** : `ergebnis/__tests__/ergebnis-1218.test.jsx` (5) et `ergebnis-1218-chromium.test.js` (4, captures 390 et 1280, hell et
dunkel, dans `docs/v2-1217/ergebnis/captures/`), verts en UTC et Europe/Berlin.

## Ergänzung K-FICHES (compte 3, 19.12.2026)
**Empfehlung: aus** — Die Fiche selbst sagt « Ne PAS allumer », solange nur die Kopie das Bildschirm speist (allumage E5).
- **Standardwerte** : Keine einstellbaren Werte: die Clé schaltet nur ein oder aus.
- **Lohn/Projekte : manuell, auf Wunsch des Chefs.**
