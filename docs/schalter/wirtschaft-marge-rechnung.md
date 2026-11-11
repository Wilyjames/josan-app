# Marge auf Rechnungen (`wirtschaft:marge_rechnung`)

Stand: Hotfix 11.11.2026, Zweig `m2/hotfix-marge-1111` (Basis `coord/train-ecrans-5`). Rechnung: `src/lib/geld.js` (Ende der Datei: `margeAufRechnung`, `margeRechnungAnwenden`, `eingangsZeile`, `anteilDerRechnung`). Schalter-Leser: `src/lib/margeRechnungSchalter.js` (`margeRechnungAn`). Bank: `src/__tests__/m2-hotfix-marge-1111/marge-auf-rechnung.test.js`.

Wunsch des Inhabers: **die Marge ist auf allen Schirmen dieselbe.** Wirtschaft trennt schon „fakturiert“, „eingegangen“ und „erbracht, noch nicht fakturiert“. Die Rentabilität rechnete dagegen mit dem Eingegangenen (`buildGeld` verteilt nur `eingNetto`). Beispiel: 10 000 € fakturiert, 7 000 € Kosten, Zahlung offen → bisher „Erlös 0 €, Gewinn −7 000 €“; mit dem Schalter „Marge auf Rechnungen 3 000 €“ und „noch zu kassieren 10 000 €“.

## Was EIN bewirkt

Zwei Lesarten, überall dieselbe Rechnung (`margeAufRechnung`):

- **Marge auf Rechnungen** = fakturiert netto (ohne Storno, Gutschrift abgezogen) − Kosten.
- **Noch zu kassieren** = fakturiert − eingegangen.

„Fakturiert“ einer Baustelle ist genau das „Erlöse fakturiert (in der Periode)“ von Wirtschaft: zugeordnete Zahlungseingänge + offene Rechnungen mit Rechnungsdatum in der Periode, nach dem Anteil des Rechnungsabgleichs (`anteile`). Eine Rechnung, die der Abgleich keiner Baustelle zuordnet, zählt wie in Wirtschaft für keine Baustelle („nicht zugeordnet“).

| Zustand | Rentabilität, Wirtschaft, Zahlen-Cockpit, GF-Cockpit, Kunden, Finanzen (Gewinn/Marge), Wirtschaftsbuch, PDF/Excel/CSV |
|---|---|
| AUS (Standard) | wie heute, byte-gleich: `margeRechnungAnwenden` gibt dasselbe Objekt zurück. Erlös = eingegangen. |
| EIN | Spalte „Erlös“ = fakturiert; Gewinn und Marge auf Rechnungen; neu je Zeile und in der Summe `eingegangen`, `zuKassieren`, `fakturiert`, `margeBasis: "rechnung"`. „Defizit“ und „Erlös fehlt“ folgen derselben Basis. Die Kosten bewegen sich um keinen Cent. |

„Erbracht, noch nicht fakturiert“ bleibt, wo Wirtschaft es schon zeigt.

## Wer sieht es

Jedes Profil, das heute Rentabilität, Wirtschaft, Zahlen-Cockpit, GF-Cockpit, Finanzen oder das Wirtschaftsbuch sieht. Der Schalter ändert keine Rechte und gibt niemandem einen neuen Betrag: er ändert nur, welche Erlös-Basis die schon sichtbaren Zahlen nehmen. „Noch zu kassieren“ steht dort, wo die Marge steht.

## Einschalten / Ausschalten (nur A)

Kein Server-Teil, keine Migration. Die Karte `read_from` ist für jede Sitzung lesbar.

```sql
-- EIN
update public.app_config set value = coalesce(value, '{}'::jsonb) || '{"wirtschaft:marge_rechnung":"ein"}'::jsonb where key = 'read_from';
-- AUS (Rückweg): der Schlüssel fällt weg, jede Zahl ist wieder die von vorher
update public.app_config set value = value - 'wirtschaft:marge_rechnung' where key = 'read_from';
```

Der Client liest die Karte alle 5 Minuten neu. Jeder andere Wert als `"ein"` ist AUS.

## Beweis

Bank `marge-auf-rechnung.test.js` (rot vor dem Hotfix, grün danach):

- ① Beispiel des Inhabers: 10 000 € fakturiert, 7 000 € Kosten, nichts eingegangen → Marge 3 000 € (30 %), zu kassieren 10 000 €.
- ② Schalter: absent / „an“ / `true` → AUS; „ein“ → EIN, gelesen über `readFromKarte`.
- ③ AUS: dasselbe Objekt; `firmenErgebnis` = Statistik von vorher, auf den Cent.
- ④ EIN, erfundene Baustellen: offen (10 000 / 0 / 10 000), teilbezahlt mit stornierter Rechnung (10 000 / 4 000 / 6 000, Storno 5 000 zählt nicht), Kosten ohne Rechnung (Marge nicht berechenbar, „Erlös fehlt“); Summe; Rechnung eines anderen Monats; Kosten unverändert.
- ⑤ Jeder Schirm liest dieselbe Funktion: Wirtschaft „fakturiert/eingegangen“ = die Zeile, Anteil-Regel aus `geld.js`, Rentabilität, `firmenErgebnis` (GF-Cockpit, Finanzen), Zahlen-Cockpit, Kunden, Wirtschaftsbuch.

## Grenzen

- `src/legacy/App.jsx` (Finanzen) liest Gewinn und Marge schon aus `firmenErgebnisse` und folgt damit dem Schalter; die Kachel „noch zu kassieren“ fehlt dort noch (Patch für A.chef-uniques im Bericht).
- Excel/CSV haben keine eigene Spalte „zu kassieren“; die Spalte „Erlös“ ist bei EIN „fakturiert“. Das PDF nennt „zu kassieren“ unter dem Gewinn.
- Die Reihenfolge nach Gewinn wird bei EIN neu sortiert (dieselbe Sortierung wie die Rentabilität).
- Projekte (Machbarkeit/Forecast) rechnen mit dem vereinbarten Projekt-Erlös, nicht mit Rechnungen; nicht Teil dieses Schalters.
