# `netz:draht_qe_1202` — Schalter `netz:draht_qe_1202` (Client + Edge) — die Verbindungen QE1, QE2, QE4, QE5, QE6

02.12.2026, M9, Los „netz-liens-qe“. **Keine Migration.** Standard **AUS** (Schlüssel fehlt in `read_from`).

## Warum
Die Leitung hat Q-E mit „oui“ beantwortet (PROPOSITION-QE §4, SAISIE-QE-QR §6): fünf **vorgeschlagene** Verbindungen zu den
neuen Abläufen E2 `qm_jahresbewertung`, E4 `altfall_klaerung` und E5 `projekt_wochenstatus`. Am Bildschirm
„Verbindungen (Stufe)“ kann man eine Verbindung nur **entscheiden**, nicht anlegen: sie muss im Katalog des Codes stehen
(`src/lib/zwilling/drahtVorschlaege.js`). Dieses Los legt sie dort an — als Vorschlag. **Nichts startet**, bevor die Leitung
„Ja“ sagt.

## Die fünf Verbindungen
Die Ids folgen der Form des Servers (`^[A-Z][0-9]{2,3}$`, CHECK von `tagesbericht_draht_entscheidungen`): „QE1“ würde dort
abgelehnt. Am Bildschirm also:

| QE | Id | von | nach | wenn | Stufe |
|---|---|---|---|---|---|
| QE1 | **S98** | `kalender:jaehrlich` | `qm_jahresbewertung` | im Januar, am 1. Werktag | **1** (vorgeschlagen war 2) |
| QE2 | **S99** | `kalender:woechentlich` | `projekt_wochenstatus` | jede KW am 1. Werktag, solange das Großprojekt läuft; am Projektende ausschalten („Nein“) | **1** (vorgeschlagen war 2) |
| QE4 | **F22** | `ende:qm_jahresbewertung` | `prozess_verbesserung` | Maßnahme beschlossen | 1 |
| QE5 | **F23** | `ende:projekt_wochenstatus` | `nachtrag` | Mehrleistung erkannt (`nachtrag#1` bleibt bei der Einsatzleitung) | 1 |
| QE6 | **F24** | `ende:altfall_klaerung` | `prozess_verbesserung` | Ursache liegt in einem Ablauf | 1 |

- **Stufe**: alle fünf auf **Stufe 1** (Vorschlagen; Obergrenze `STUFE_FREIGEGEBEN`, keine `schutz`-Marke). QE1 und QE2 waren für
  Stufe 2 gedacht; der Bildschirm erlaubt höchstens Stufe 1, und die Stufen 2/3 sind am Server nicht freigeschaltet. Der
  Übergang auf 2 kommt später über die Steuerung, nach Simulation. `netz:stufen_1201` bleibt **AUS** und wird hier nicht berührt.
- **QE3 gibt es nicht**: S20 (`glocke:machbarkeit_angenommen`) startet `neue_baustelle` bereits (ein Fakt, ein Auslöser).

## Was der Schalter tut
- **AUS (Schlüssel fehlt, „aus“ oder jeder andere Wert als „an“)**: `drahtKatalog(false)` gibt `DRAHT_VORSCHLAEGE` selbst zurück
  (dasselbe Objekt). Katalog, Bildschirm „Verbindungen“, die Texte der Vorschläge und der Zwilling (`netzLauf`, der Lauf der
  Edge-Funktion) sind wie gestern, Byte für Byte — auch wenn am Server schon ein „Ja“ für S98…F24 steht (die Zeile erscheint
  dann, wie heute jede unbekannte Entscheidung, unter `verwaist`).
- **AN**:
  - **Client** (`netzDrahtQeAn()` in `src/modules/tagesbericht/netzVorschlaege.js`, über `schalterAn`): die fünf Zeilen stehen
    am Bildschirm „Verbindungen (Stufe)“ (Gruppen S und F, Marke „neu“, Stand „offen“, „Ja“ → „Ja, Vorschlagen erlauben“ = Stufe 1);
    die Bedingung eines Vorschlags mit Id S98…F24 wird angezeigt.
  - **Edge `netz-vorschlaege`**: liest bei jedem Lauf die Karte `read_from` (wie `ks-schaetz-waechter`; Lesefehler = AUS) und
    gibt `drahtKatalog(qeAn)` an `netzLauf`. Eine QE-Verbindung erzeugt erst dann Vorschläge, wenn (1) die Leitung „Ja“ gesagt
    hat und (2) die Abläufe unter genau diesen Ids existieren.

## Ablauf noch nicht angelegt
`verdrahten` verwirft eine Verbindung, deren Ziel- oder Quell-Ablauf fehlt (`draht_ziel_unbekannt` für S98/S99,
`draht_quelle_unbekannt` für F22–F24). Sie bleibt **inert**, auch nach „Ja“, bis der Ablauf unter dieser Id existiert; die
anderen Befunde und der Fingerabdruck des Netzes ändern sich nicht. Am Bildschirm wird sie trotzdem gezeigt (Name = lesbare Id),
damit die Leitung in der Reihenfolge der SAISIE arbeiten kann. Kein Banc verlangt, dass der Ablauf existiert: die Bancs auf
`DRAHT_VORSCHLAEGE` (48 Prod-Abläufe, je ein Start, keine unbekannte Quelle) sehen die QE-Zeilen nicht.

**Achtung Id**: wird der Ablauf mit einem anderen Namen zuerst gespeichert (z. B. `qm_jahresbewertung_2` oder die lange Form),
bleibt die Verbindung für immer inert. Dann diese Fiche und die Zeile im Katalog anpassen (ein Code-Los).

## Offene Punkte (kein Code)
- **Abteilung**: keine neue Abteilung angelegt.
- **Anker „fest“**: am Bildschirm gibt es kein Feld dafür; nichts gesetzt.
- **Zweite Frist** (Aufgabe 8, P5): der Bildschirm nimmt nur eine; nichts gesetzt.
- **Stufe 2** für QE1 / QE2: später, über die Steuerung, nach Simulation (nicht über diesen Schalter).
- **QE2 Projektende** (⚑ P1): die Leitung schaltet S99 mit „Nein“ aus, sobald das Großprojekt endet.
- **QE5** (⚑ P4): `nachtrag#1` bleibt bei der Einsatzleitung.

## Einschalten (M3)
1. Edge-Funktion `netz-vorschlaege` neu verteilen (Staging zuerst) — ohne Neuverteilung liest die alte Fassung den Schlüssel nicht
   und schlägt keine QE-Verbindung vor (sicher: AUS).
2. `update public.app_config set value = value || '{"netz:draht_qe_1202": "an"}'::jsonb where key = 'read_from';`
3. Die Leitung legt E2, E4, E5 an (SAISIE §3), dann „Ja“ für S98, S99, F22, F23, F24.

## Rücksprung
`value - 'netz:draht_qe_1202'` (nie DELETE): sofort AUS, Katalog und Bildschirm wie gestern; die Entscheidungen bleiben am Server
gespeichert und erscheinen unter `verwaist`. Keine Migration, keine Inverse.

## Bank
- `src/lib/zwilling/__tests__/netz-draht-qe-1202.test.js` — AUS identisch (Katalog, Sicht, Texte, `netzLauf`); AN: die 5 auf Stufe 1,
  ohne Kreis (`verdrahten`, `netzPruefen`), QE3 fehlt; fehlender Ablauf = inert; die Edge liest den Schlüssel.
- `src/modules/tagesbericht/__tests__/netz-draht-qe-1202.test.jsx` — der Bildschirm AUS / AN.
