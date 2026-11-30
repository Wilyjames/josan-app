# Schalter `netz:testmodus_1201` — Netz-Motor erzwungen im Testmodus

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
