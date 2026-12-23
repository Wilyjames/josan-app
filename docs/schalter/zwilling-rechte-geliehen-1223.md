# `zwilling:rechte_geliehen_1223` — die Rechte-Tabelle beim Öffnen nur einmal lesen (23.12.2026, SRV2-SCHNELL)

Ort: `public.app_config`, `key = 'read_from'`, Eintrag `"zwilling:rechte_geliehen_1223"`. Nur `"an"` schaltet ein; **geliefert: aus** (fehlt).

**Warum**: der Worker, der « Was jetzt bei dir liegt » rechnet, hat einen eigenen Speicher. Er las beim Öffnen `role_permissions` und `rechte_katalog` noch einmal, obwohl die Seite beides gerade gelesen hatte.

| aus (heute) | `"an"` |
|---|---|
| der Worker liest die ganze Tabelle und den Katalog selbst | die Seite leiht ihm ihre Tabelle beim Start; hat sie sich bis zur ersten Rechnung geändert, noch einmal |

Verliehen wird nur, was diese Seite vollständig vom Server gelesen hat und was gerade gilt: nie der Stand aus dem Gerät (ohne Netz), nie die Teiltabelle eines Mitarbeiters, nie ohne Katalog, nie nach dem Abmelden. Sonst liest der Worker wie heute.
Ändert jemand ein Recht, liest der Worker wie heute neu am Server.
Kein Recht ändert sich: der Server prüft jede Lesung des Workers weiter selbst.

**Auch im Planspiel** (K7): sein Worker bekam die Tabelle schon geliehen, las sie beim Öffnen aber trotzdem noch einmal ganz (drei Anfragen), weil sie aus dem Gerät stammen konnte. Mit `"an"` und derselben Bedingung (vollständig vom Server, gilt gerade) entfällt das. Sonst wie heute.

**Reihenfolge**: App, dann Schlüssel. Keine Migration.

**Rückweg**: Schlüssel entfernen, wirkt beim nächsten Öffnen.

**Empfehlung: an.**

**Probe**: `src/modules/zwillingNeu/kern/__tests__/rechte-geliehen-1223.test.js`.
