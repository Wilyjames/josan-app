# concept:v2_ecran_mz_1217 — V2 · « Mein digitaler Zwilling » pour le bureau (concept 10.4 ; plan 1217, fenêtre V2-MZ)

**Clé** : `read_from["concept:v2_ecran_mz_1217"] = "an"` — AUS par défaut (absente).
Lue par `src/modules/v2/ansicht/mz/schalter.js` (`v2MzAn`) ; montée au-dessus de « Mein digitaler Zwilling »
via le relais `src/modules/v2/ansicht/mz/host.jsx` `mitV2Mz`, posé par `src/modules/tagesbericht/index.js` (lignes 15 et 19 complétées, aucune ligne ajoutée) ; MeinZwilling.jsx reste à l'octet.

**Profil** : jeder Büro-Profil mit der Ansicht „mein_zwilling“ (`src/modules/tagesbericht/schalter.js:338`, Schlüssel zwilling:mein_zwilling_1205) ; der Server filtert (tagesbericht_mein_zwilling_lesen) ; Inhalt je Profil nach `src/modules/v2/ansicht/mz/modell.js` REGELN.

**Rückweg** : clé absente ou ≠ "an" → le relais rend l'écran d'hier (même type, mêmes props) : rien n'est lu, rien
n'est calculé, l'écran est identique à l'octet.

## Ce que fait la clé (concept 10.4, 11.1–11.3)
- En tête de « Mein digitaler Zwilling » : le rôle exercé aujourd'hui, la suppléance reçue, jusqu'à trois actions
  prioritaires (les urgentes — limite à moins de 6 Std. ou passée — restent toujours en tête), la liste complète repliée.
- Six blocs : Meine Aufgaben heute · Heute in Vertretung · Im Blick behalten · Keine eigene Aufgabe offen (avec le
  périmètre vérifié) · Noch nicht vollständig geprüft (source et « Erneut prüfen ») · « n Std. betroffen, weitere Bedingung offen ».
- Une règle par profil (`mz/modell.js` REGELN) : UN profil agit par résultat, verbe métier (Posten besetzen, Fahrzeug
  bestätigen, Bett prüfen, Material bereitstellen, Nachweise prüfen, Kundenzusage klären…), heure limite utile = début de
  la Schicht, résultat attendu.
- Verdicts : les MÊMES que la Lage et le Wochenplan (même id du kern) ; copie fictive, ou réel avec
  concept:v2_echte_daten_1217 (module anschluss, `datenWahl`).
- Détail selon le rôle : planification et direction voient les raisons de personnel ; les autres métiers leurs raisons
  seulement. Le motif privé d'une absence ne sort jamais (filtré pour tous).
- Passation et retour (11.3) : `passationAnlegen` / `rueckkehr` du moteur szenario ; la paie n'est jamais transférée.

Rien n'est écrit, envoyé, réservé ni affecté. Paie : rien lu, rien écrit. Aucune migration.

## Ergänzung K-FICHES (compte 3, 19.12.2026)
**Empfehlung: an** — Allumage-Reihenfolge der V2-Bildschirme (… Selbst, MZ, Terrain); nur mit concept:v2_echte_daten_1217 AN.
- **Standardwerte** : Keine einstellbaren Werte: die Clé schaltet nur ein oder aus.
- **Lohn/Projekte : manuell, auf Wunsch des Chefs.**
