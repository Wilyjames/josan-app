# Schalter · `dokumente:schon_unterwegs_streng` — eine Fassung, die das Haus verlassen hat, wird nicht an ihrer Stelle überschrieben

A.l-revue-b, 11.11.2026. Entscheid A.chef-lib (11.11.2026) zu den Befunden n°39 und n°41.
Zweig `a/l-revue-b-1111`. Ein Schalter für ZWEI Türen, weil es EINE Frage ist.

Code: `src/lib/dokument/schonUnterwegsStreng.js` (`strengAktiv`), gelesen von
`src/lib/dokument/ablage.js#korrigieren` und `src/lib/dokument/kontrolleErfassenTuer.js`.
Die Frage selbst hat nur einen Körper: `src/lib/dokument/vertrauen.js#istUnterwegs`.

Bänke:
- `src/lib/dokument/__tests__/l-revue-b-als-gesendet-friert-den-inhalt-ein.test.js` (EIN und AUS, 6 Fälle)
- `src/lib/dokument/__tests__/l-revue-b-kontrolle-erfassen-nach-dem-versand.test.js` (EIN und AUS, 6 Fälle)

Umlegen darf nur A, erst Staging, dann Prod.

## Warum

Konzept LN digital §3.3 und §6.1: „Jede Korrektur nach diesem Versand erzeugt eine Folgeversion, auch ohne
Unterschrift … ein schon übermitteltes PDF bleibt so auffindbar, wie es gegangen ist.“ Zwei Türen lasen
„die Fassung ist unterwegs“ enger als dieser Satz:

- **n°39 · `korrigieren`** sah nur die Verteilmarke (`verteilt`). Die Geste „Als gesendet markieren“ geht aber
  über `zustand(id, Z_GESENDET)`, und `zustandSetzen` setzt KEINE Verteilmarke. Eine Korrektur überschrieb
  deshalb an ihrer Stelle eine Fassung, die der Manager eben als versandt erklärt hatte: das Blatt beim
  Empfänger und die gespeicherte Fassung trugen dieselbe Versionsnummer und verschiedene Inhalte.
- **n°41 · `kontrolleErfassen`** lehnt den unterschriebenen und den geschlossenen Bogen ab, und ihr Kopf
  verspricht „es braucht eine neue Version“ — den VERSANDTEN Bogen sah sie nicht an. Die Erfassung eines
  schon beim Kunden liegenden Bogens schrieb sich an ihrer Stelle um.

Die zweite Tür NIMMT damit eine Geste, die Bildschirme heute gehen. Nichts wird ohne Schalter genommen:
deshalb dieser Schalter, Standard **AUS** — und AUS verhält sich das Haus genau wie vor n°39 und n°41.

## Was der Schalter tut

| | AUS (Standard, kein Eintrag) | EIN |
|---|---|---|
| `korrigieren`, Fassung nur als versandt ERKLÄRT (`Z_GESENDET`, keine Verteilmarke) | wie bisher: Korrektur an ihrer Stelle, Freigabe wird zurückgenommen | **Folgeversion** (`neueVersion`), gekettet, ohne Unterschriften, Freigabe, Verteilmarke, Umlauf |
| `korrigieren`, Fassung VERTEILT (`versenden`, `teilen`) | Folgeversion (unverändert) | Folgeversion (unverändert) |
| `korrigieren`, Entwurf | an seiner Stelle (unverändert) | an seiner Stelle (unverändert) |
| `korrigieren`, zweite Korrektur derselben Fassung | — | Refus `schon_nachfolger` (die Kette gabelt nicht) |
| `kontrolleErfassen`, Bogen unterwegs (verteilt ODER `gesendet`/`zurück`/`unterschrieben`/`abgelehnt`) | wie bisher: die Erfassung wird geschrieben | **Refus** `schon_unterwegs` (`zustand`, `verteilt` genannt); der Bildschirm führt zu einer neuen Version |
| `kontrolleErfassen`, Entwurf / eingefroren / Inhalt unterschrieben | unverändert | unverändert |
| alles andere (Rechte, Formen, Spuren, PDF) | unverändert | unverändert |

Es wird KEIN Recht vergeben und KEIN Recht entzogen. Keine gespeicherte Zeile wird verändert.
Kein neuer Refus-Text: `schon_unterwegs` und `schon_nachfolger` stehen schon in `DOKUMENT_REFUS`.

Wert unlesbar, Karte abwesend, Import fehlgeschlagen = **AUS**, nie ein Fehler. EIN-Wort: `"an"`
(die Karte `read_from` kennt nur dieses, `backendFlag.js#schalterAn`).

## Vorbedingung

Der Code dieses Zweigs ist in Produktion. Ohne ihn ändert der Eintrag nichts.

## Einschalten (A, erst Staging)

```sql
update public.app_config
   set value = value || '{"dokumente:schon_unterwegs_streng": "an"}'::jsonb
 where key = 'read_from';
```

Prüfen, in der App, auf einem erfundenen Bogen: „Als gesendet markieren“, dann eine Korrektur —
es entsteht eine zweite, gekettete Fassung, und die erste trägt ihren Inhalt unverändert.
Die Karte wird alle 5 Minuten neu gelesen; kein Deployment nötig.

## Zurück

```sql
update public.app_config set value = value - 'dokumente:schon_unterwegs_streng' where key = 'read_from';
```

Der Eintrag verschwindet, das Haus verhält sich wieder wie vor n°39 und n°41. Schon entstandene
Folgeversionen bleiben, wie sie sind — sie sind gültige Fassungen, und eine Kette wird nicht zurückgedreht.

## Was dieser Schalter NICHT ist

Er hat nichts mit den Lesungen in `ablage.js` zu tun, die fragen „soll das schon gespeicherte Blatt behalten
werden, statt es neu zu fabrizieren?“ (`exportieren`, `versenden`). Dort zählt `archiviert` mit, und sie
bleiben unverändert und ungeschaltet. Zwei Fragen, zwei Lesungen; der Name jeder sagt es.
