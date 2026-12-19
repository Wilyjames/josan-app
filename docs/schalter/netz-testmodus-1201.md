# `netz:testmodus_1201` — Schalter `netz:testmodus_1201` — Netz-Motor erzwungen im Testmodus

01.12.2026, M9. Migration `20261201001000_netz_motor_grund.sql` (`netz_motor_testmodus`). Standard AUS.

## Was der Schalter tut
- **AN**: der Motor rechnet alles und schreibt jede Aktion als `simuliert` ins Journal (`netz_motor_aktionen`, Schlüssel
  `sim:…`) — **nichts** wird ausgeführt: keine Glocke, kein Start, kein Schließen, keine Weitergabe; wartende Aktionen bleiben
  liegen; `netz_motor_entscheiden(id,'ja')` → 55000. Der Lauf verfolgt beobachtete Dossiers weiter (nur Buchführung).
- **AUS (fehlt)**: die Einstellung `testmodus` entscheidet — sie ist **standardmäßig wahr**. Echter Betrieb braucht also
  ausdrücklich `testmodus: false` (Leitung, versioniert) UND diesen Schlüssel nicht an.
- Simulation zeigt die vorgeschlagenen Stufen (ohne `netz:stufen_1201`), Schutz §7 bleibt auf 1.
- Zurück aus dem Testmodus: `echt_seit` = jetzt; nichts aus der Simulationszeit wird nachgeholt.

## Einschalten / Rücksprung
```sql
update public.app_config set value = value || '{"netz:testmodus_1201": "an"}'::jsonb where key = 'read_from';
```
Rücksprung: `value - 'netz:testmodus_1201'`. Inverse: siehe `netz-motor-1201.md`.
## Bank
`src/lib/zwilling/__tests__/netz-motor-1201-pglite.test.js` ④ ⑨.

## Nachbesserung (Los „netz-motor-2“, 20261201001400, 01.12.2026)
- **R2**: im Testmodus wird ein verfolgter Schritt *blind* geschlossen — die Aktion `sim:schliessen:vorgang:<id>` (simuliert) ist der
  simulierte Zustand, der echte Schritt bleibt `offen`. Danach: simulierte Weitergabe (`sim:weitergeben:<id>`, Empfänger = Träger
  des Tages der nächsten Funktion, keine Glocke), der nächste Schritt eines Dossiers wird beobachtet, seine Eskalation simuliert
  (Empfänger berechnet). Keine Glocke, kein echtes Schließen, keine echte Aktion.
- Zurück in den echten Betrieb (**R3a**): Eskalation ab null ab `echt_seit`; wartende Glocken-Aktionen von davor → `hinfaellig`.
Bank: `src/lib/zwilling/__tests__/netz-motor-2-1201-pglite.test.js` (R2, R3a).

## Nachbesserung 3 (Los „netz-motor-3“, 20261201001600, 01.12.2026)
- Vorbehalte A und B (blockierten `testmodus: false`): „nein“ auf ein Schließen lässt den Schritt offen (neu vorgeschlagen nur bei
  neuer Tatsache; beenden nur mit `nicht_mehr_verfolgen`); eine Unterbrechung > 2 h setzt nichts mehr zurück — nur der echte
  Start (testmodus → false) beginnt die Leiter neu (R3a), ohne Einsprüche oder Weitergaben zu verlieren.
- Simulation (H): Stufe-1-Erinnerungen „würde vorgeschlagen“ blockieren den Aufstieg wie echt; Zähler `vorgeschlagen` und
  `wuerde_laeuten` getrennt von `glocken` (0). Simulierte Weitergabe zählt nicht in `neu` (F). Plafond pro Empfänger und Tag
  auch simuliert (C). Details: `netz-motor-1201.md`, „Nachbesserung 3“.

## Gewollter Schnitt: echt → Test → echt (Nachbesserung 4, 01.12, M9)

Der Wechsel echt → Testmodus → echt eröffnet eine **neue Epoche** (`20261201001600` ⓐ, Zeilen 250–257: im Test wird
`echt_seit` geleert, beim Zurück in den echten Betrieb neu gesetzt; R3a): die Eskalationsleiter beginnt von vorn ab dem neuen
`echt_seit`, wartende Erinnerungen und Starts von davor werden `hinfaellig` (Weitergaben bleiben), nichts aus der Testzeit
wird nachgeholt. Das ist **gewollt**: wer in den Testmodus geht, nimmt den Motor aus dem echten Betrieb; beim Zurückkommen
läutet nicht die ganze Leiter von gestern auf einmal. Einsprüche und Ablehnungen bleiben für die ganze Episode des Schritts
gültig (netz-motor-3 B). Eine bloße Unterbrechung (Schlüssel aus/an, Ausfall > 2 h) ist dagegen **kein** Schnitt.

## Nachbesserung 6 (Los „netz-steuerung-6“, 01.12, M9)
Le réglage `testmodus: false` exige désormais la clé `netz:echtbetrieb_freigabe` = « an » (décision écrite de la
propriétaire ; sinon 55000, `20261201003900`). Fiche `netz-echtbetrieb-freigabe-1201.md`. Retour arrière du moteur :
moteur ET testmodus éteints avant les inverses 003500 / 003600 / 004000 (`netz-motor-1201.md`, « Nachbesserung 6 » (5)).

## Ergänzung K-FICHES (compte 3, 19.12.2026)
**Empfehlung: aus — gesperrt** (verriegelte Clé, Regeln der Fenster: nie einschalten).
