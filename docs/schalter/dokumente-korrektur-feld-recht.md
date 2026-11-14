# Schalter `read_from["dokumente:korrektur_feld_recht"]` — die Korrektur-Anfrage « feld » unter dem Recht « dateien »

A18 (42) · M2.a2-droits, 14.11.2026. Keine Migration, kein Edge, nur Client (`src/lib/dokument/ablage.js`, `korrekturAnfordern`).

## Was sich ändert

| Zustand | Bürokonto **ohne** « dateien » (z. B. Matrix entzogen) | Bürokonto **mit** « dateien » | `mitarbeiter` (kein Profil der Matrix) | Art `kunde` / `papier` |
|---|---|---|---|---|
| AUS (Standard, `prod`/`staging` = null) | darf « feld » anfragen (wie bisher) | darf | darf | unverändert |
| EIN (`"an"`) | **Ablehnung** `keine_berechtigung` | darf | darf (die Wache schweigt, torwache.js) | unverändert |

Die Anfrage « manager » war schon vorher unter « dateien » (`wacheManager`) ; EIN stellt « feld » daneben.

## Einschalten / Ausschalten

- EIN : `read_from["dokumente:korrektur_feld_recht"] = "an"` (über die App-Konfiguration, erst Staging, dann Prod).
- AUS : den Schlüssel entfernen oder auf einen anderen Wert setzen — sofort wie vorher, ohne Deploy.

## Bank

`src/__tests__/a18-1114/korrektur-feld-unter-dateien.test.js` (5 Fälle ; Mutant ohne die Klausel → ② rot).

Kein Eintrag in `ETAT-CIBLE.json` : keine Migration liest den Schlüssel (t12 verlangt die genaue Deckung).
