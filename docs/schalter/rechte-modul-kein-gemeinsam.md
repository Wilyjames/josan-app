# Schalter `rechte:modul_kein_gemeinsam` (FAUTE-A2-droits-06, 13.11.2026 — Bascule : propriétaire / M1)

## Worum es geht
« Module je Profil » (ModuleJeProfil.jsx, lib/rechteModule.js) : ein Schreib-Bereich, den mehrere Module teilen
(koordination ×4, fuhrpark ×11, verwaltung ×7, lohn ×4, bestaetigung ×2), ging NIE weg — auch nicht, wenn der
Administrator ALLE Module dieses Bereichs in derselben Vorschau auf « Kein » oder « Lesen » stellt. Jedes Modul sah
das andere noch schreibend ; nach Speichern standen die vier Koordinations-Module wieder auf « Schreiben ».
Den Bereich dann zu entziehen ist ein RETRAIT de droit → Schalter, Standard AUS.

## Schalter
- `app_config.read_from["rechte:modul_kein_gemeinsam"] = "an"` → EIN.
- fehlt / jeder andere Wert / Karte nicht lesbar → AUS (Standard, Prod) : wie heute, mot pour mot.
- Client : `vorschauBerechnen(drole, wahl, hat, { keinGemeinsam })` (lib/rechteModule.js) ; gelesen vom Bildschirm
  ModuleJeProfil.jsx über `schalterAn` (data/backendFlag.js).

## Was EIN ändert
- Ein Modul, das in DERSELBEN Vorschau auf « Kein » oder « Lesen » gestellt wird, zählt nicht mehr als Mit-Schreiber.
  Stehen alle Module eines Bereichs so, geht der Bereich weg (eine Zeile `an: false` an `rechte_setzen`).
- Unverändert : ein Modul, das weiter schreibt, hält den Bereich (Hinweis wie heute) ; Administrator, `unentziehbar`,
  KOPPLUNG_NIE, das Serverurteil von `rechte_setzen` (Journal, letzter Rolle, Selbstsperre).

## Einschalten / Zurück
- Ein : Eintrag in `app_config.read_from` (staging, Sonde, dann prod). Zurück : Wert entfernen (Cache 5 min).
- Keine Daten werden durch den Schalter geändert : er ändert nur, was die Vorschau dem Administrator vorschlägt.

## Bank
`src/__tests__/m2-a2-droits/a2-droits-06-kein-gemeinsam.test.js` (AUS = wie heute ; EIN = Bereich weg nur, wenn alle
Module ihn abgeben ; 3 von 4 = bleibt). Rot auf ee18deeb2c : die EIN-Fälle.
