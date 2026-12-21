# Runbook · Schalter `material:charge_glocke_1121` — « Material übernommen », wenn die Last eines Mitarbeiters STEIGT

21.11.2026, M8.material (Nacht 20→21.11, Ablösung 3, n°81). Nur Client, keine Migration. Neuer Schlüssel, Standard AUS. Gestapelt auf `m8/nuit-material-rueckgabe-glocke-1121` (6966f5fd80).

Befund : Vier Gesten buchen Material AUF einen Mitarbeiter, ohne dass er es erfährt :
1. `annahmeKorrigieren` — das Lager korrigiert seine Antwort nach OBEN (z. B. Teilannahme 1 → alles 4) ;
2. `uebergabeBestaetigen` — der Empfänger eines Transfers nimmt nur teilweise an oder lehnt ab : der Rest geht strittig zurück auf den ABSENDER (Zeile `transfer_strittig`) ;
3. `fehlschlagVerbuchen` — die Ausgabe eines Transfers schlägt fehl : alles geht strittig zurück auf den Absender ;
4. `annahmeKorrigieren` — das Lager korrigiert die Annahme eines Transfers nach UNTEN : der Rest geht strittig zurück auf den Absender.

Code : `src/modules/material/repository.js` (Z. 144 : `CHARGE_GLOCKE`, `chargeGlockeAn`, `chargeGlocke` ; je ein Aufruf am Ende der bestehenden Glocke der vier Gesten — Zeilenzahl unverändert, 3754).
Bänke : `src/__tests__/m8-nuit-1121/material-charge-glocke.test.js` (vier Gesten, Zeuge der Karten, Richtung der Korrektur, stumme Tür / Tür, die wirft) ; `src/__tests__/m8-nuit-1121/material-charge-glocke-pglite.test.js` (Server, Weg TABELLEN : Glocke vom Lager-Konto an `ma:<Id>`).

## Was der Schalter tut
- AUS (Standard, kein Eintrag, jeder andere Wert als `"an"`) : wie heute, Byte für Byte — keine Glocke bei diesen vier Gesten.
- EIN (`"an"`) : die BESTEHENDE Glocke « Material übernommen » (`material_ausgegeben`, wichtig, « <Artikel> · <Menge> · <Baustelle> — bitte Rückgabe im Blick behalten. », öffnet « Mein Material ») geht an den Mitarbeiter, dessen Last steigt. Dieselbe Kennung je Position × Person wie bei der Ausgabe, mit dem Zeitpunkt der Buchung (`seit`) : sie läutet erneut, auch wenn eine frühere schon gelesen ist. Die Geste wartet nie auf die Glocke.
- Kein neuer Text, kein neues Recht, kein neuer Bildschirm. Die Glocken an das Lager bleiben unverändert.

## Bekannte Grenze
Geste 2 läuft fast immer in der Sitzung des EMPFÄNGERS (ein Mitarbeiter). Eine Glocke eines Mitarbeiters an `ma:<einen anderen>` verweigert der Server (`glocke_senden`, 42501, außerhalb der bekannten Sachverhalte). Darum sendet Geste 2 die Glocke NUR aus einer Büro-Sitzung ; aus einer Mitarbeiter-Sitzung wird nichts versucht (kein verweigerter Aufruf). Der Absender erfährt den strittigen Rücklauf dann weiter nur über « Mein Material ». Abhilfe wäre ein Server-Sachverhalt (Migration) — nicht Teil dieses Loses.

## Einschalten
```sql
update public.app_config set value = value || '{"material:charge_glocke_1121": "an"}'::jsonb where key = 'read_from';
```
Lokal zuerst, dann Staging, dann Produktion (M6).

## Probe vor dem Einschalten in der Produktion
In Staging, mit einem Lager-Konto und einem Mitarbeiter-Konto :
1. das Lager legt Material für den Mitarbeiter ab ; der Mitarbeiter nimmt nur einen Teil an ;
2. das Lager korrigiert die Annahme auf « alles » : der Mitarbeiter hat die Glocke « Material übernommen » mit der vollen Menge.

## Rücksprung
Eintrag entfernen (oder ein anderer Wert als `"an"`). Nichts ist zu reparieren ; schon gesendete Glocken zieht der Material-Wächter zurück, sobald die Position nicht mehr beim Mitarbeiter liegt.
