# Schalter `rechte:menue_erst_nach_tabelle` (FAUTE-A2-droits-04, 13.11.2026 — OUI M1 ; Bascule : M1 / propriétaire)

## Worum es geht
Solange `role_permissions` nicht gelesen ist (erster Login auf dem Gerät, langsames Netz, keine gemerkte Tabelle),
nimmt jedes Menü den Standard des CODES (`DISPO_ALLOW`, roles.js) — der Stand der Migrationen, nicht der Prod.
Gemessen (Foto 03.11) : der QM sieht dann Lohn, Lohn-Auto, Lohn-Monat, Löhne, Diagnose, GF-Cockpit, Koordination,
Alle Aufgaben, Finanzen, Rentabilität … bis die Tabelle da ist. Der Server maskiert die Beträge (kein Leck von Geld) ;
es ist ein Menü zu viel. Das Menü zu schließen ist ein RETRAIT de vue → Schalter, Standard AUS.

## Schalter
- `app_config.read_from["rechte:menue_erst_nach_tabelle"] = "an"` → EIN.
- fehlt / jeder andere Wert / Karte noch nicht gelesen → AUS (Standard, Prod) : wie heute, mot pour mot.
- Client : `ansichtOffen` (lib/rechteSpeicher.js) ; der Leser wird von data/backendFlag.js gesetzt
  (`setMenueSchalterLeser`), das Scheitern meldet lib/rechte.js (`rechteLesungFehlt`).

## Wer verliert was (EIN)
| Profil | solange die Tabelle nicht gelesen ist | danach |
|---|---|---|
| alle außer Administrator | keine Ansicht, die ein Recht braucht ; « Mein Konto » bleibt | die Tabelle urteilt, wie heute |
| Administrator (master) | wie heute (Standard) | wie heute |
- Lesung gescheitert (ohne gemerkte Tabelle) oder leere Tabelle → **der Standard von heute**, nie ein leeres Menü (Bedingung M1).
- Gemerkte Tabelle des Kontos (offline) → sie urteilt, wie heute.

## Grenzen (ehrlich)
- Der Schalter wird aus `read_from` gelesen ; kommt die Karte NACH der Tabelle, merkt man nichts (AUS-Verhalten in diesem Moment).
- Nach Abmelden + Anmelden im selben Tab ohne Neuladen : Standard bis zur Tabelle (wie AUS).
- Kein Server-Tor nötig : der Server urteilt ohnehin über jede Lesung.

## Einschalten / Zurück
Staging, Sonde (als QM erster Login : kein Lohn-Menü bis zur Tabelle ; mit gesperrtem Netz : Standard), dann Prod.
Zurück : Wert entfernen (Karte alle 5 min). Keine Daten werden geändert.

## Bank
`src/__tests__/m2-a2-droits/a2-droits-04-menue-erst-nach-tabelle.test.js` (7 Fälle ; rot auf ee18deeb2c : die EIN-Fälle).
