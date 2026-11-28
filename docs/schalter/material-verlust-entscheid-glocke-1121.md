# Runbook · Schalter `material:verlust_entscheid_glocke_1121` — die Entscheidung über eine Verlustmeldung klingelt beim Mitarbeiter

21.11.2026, M8.material (Nacht 20→21.11). Nur Client, keine Migration. Entscheidung M6 (gcc4), Urteil M6 (btie) : neuer Schlüssel, Standard AUS.

Befund : « Verlust melden » im Mitarbeiter-Bereich (Volet MA von H-MAT-VERLUST). Der Mitarbeiter meldet einen Verlust, das Büro entscheidet (« Übernehmen » / « Ablehnen »). Beim Mitarbeiter klingelte nichts : er erfuhr das Ergebnis nur, wenn er das Blatt « Verlust melden » wieder öffnete.

Code : `src/modules/material/verlustNachtraeglich.js` (`VERLUST_ENTSCHEID_GLOCKE`, `verlustEntscheidGlockeAn`, `verlustMaEntschiedenNotif`) ; `src/modules/material/repository.js` (`verlustMaMelden`, `verlustMaEntscheiden` — Zeilenzahl unverändert) ; `MaterialMaBereich.jsx` und `VerlustMaMelden.jsx` reichen die `maId` durch.
Bänke : `src/modules/material/__tests__/m8-nacht-verlust-entscheid-klingelt-beim-mitarbeiter.test.jsx` (beide Stellungen, offline, alte Meldungen) ; `src/__tests__/h-mat-verlust/m8-nacht-verlust-entscheid-glocke-pglite.test.js` (Server, alle Migrationen, Glocken-Weg der Produktion).

## Was der Schalter tut
- AUS (Standard, kein Eintrag, jeder andere Wert als `"an"`) : wie heute, Byte für Byte — die Meldung trägt kein Feld `maId`, nach der Entscheidung wird keine Glocke gesendet, die Glocke an das Büro behält die Priorität « hoch ».
- EIN (`"an"`) :
  - eine NEUE Meldung trägt die `maId` des Mitarbeiters (ein Feld mehr im Eintrag, sonst nichts) ;
  - nach der Entscheidung des Büros bekommt dieser Mitarbeiter eine Glocke, die seinen Reiter Material öffnet :
    - « Verlustmeldung übernommen » (info) ;
    - « Verlustmeldung abgelehnt » (wichtig), mit dem Grund der Ablehnung in Klammern ;
  - der Text nennt Artikel, Menge und Baustelle — keinen Betrag ;
  - die Glocke wird im HINTERGRUND gesendet : die Entscheidung des Büros wartet nie darauf (offline, totes Netz).
  - die Glocke an das Büro bei der Meldung (« Verlust gemeldet (MA) ») trägt die Priorität « wichtig » statt « hoch » (« hoch » gehört nicht zum Vokabular info / wichtig / kritisch ; die Glocke liest es schon als « wichtig »).
- Meldungen ohne `maId` (alle, die vor dem Einschalten entstanden sind) : keine Glocke, kein Fehler.
- Kein neues Recht, kein neuer Bildschirm.

## Voraussetzung
`material:verlust_nachtraeglich` = `an` und `material.ma_verlust_melden` = `ein` (sonst gibt es keine Meldung des Mitarbeiters).

## Einschalten
```sql
update public.app_config set value = value || '{"material:verlust_entscheid_glocke_1121": "an"}'::jsonb where key = 'read_from';
```
Lokal zuerst, dann Staging, dann Produktion (M6).

## Probe vor dem Einschalten in der Produktion
In Staging, mit einem Mitarbeiter-Konto und einem Material-Konto :
1. der Mitarbeiter meldet einen Verlust ;
2. das Büro lehnt mit Grund ab : die Glocke des Mitarbeiters zeigt « Verlustmeldung abgelehnt » mit dem Grund ;
3. zweite Meldung, das Büro übernimmt : « Verlustmeldung übernommen » ;
4. eine Meldung von vor dem Einschalten entscheiden : keine Glocke, kein Fehler.

## Rücksprung
Eintrag entfernen (oder ein anderer Wert als `"an"`). Nichts ist zu reparieren : das Feld `maId` in schon geschriebenen Meldungen bleibt stehen und wird nicht mehr gelesen.

## Nachtrag 28.11.2026 (APP-AUDIT MAT)
Mit `"an"` nimmt die Entscheidung des Büros (`verlustMaEntscheiden`, übernommen oder abgelehnt) zusätzlich die
Aufgaben-Glocke `mat-verlust-ma:<Meldung>` an `dispo:material` zurück — dieselbe Regel wie « Material-Rückgabe prüfen »
(`material:rueckgabe_pruefung_glocke_1121`). Vorher blieb sie nach der Entscheidung bei allen Materialverwaltern offen.
AUS : nichts wird zurückgenommen. Banc : `src/__tests__/app-audit-mat/verlust-ma-glocke-weg.test.js`.
