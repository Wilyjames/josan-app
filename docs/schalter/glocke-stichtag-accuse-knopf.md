# Runbook · Schalter `glocke:stichtag_accuse_knopf` — eine Notfall von vor dem 01.11 bekommt ihren Knopf « Zur Kenntnis genommen » zurück (P100 b3-2)

14.11.2026, Couloir RAPPELS. Befund : `coord/preuves-anrufen`, `PREUVE-B3.md:46` (06.11,
« mineur b3-2 : une Notfall d'avant le stichtag (01.11) n'a pas de bouton »). NICHT in Prod.
Regel : `src/modules/notifications/stichtag.js` (`STICHTAG_ACCUSE_SCHALTER`, `stichtagAccuseKnopfAn`,
die Marke `stichtagAccuse`) ; das Angebot des Knopfes in
`src/modules/notifications/logic.js#aktionenFuer`.
Bank : `src/__tests__/rappels-1114/p100-b3-2-notfall-avant-stichtag.test.js` (14 Klauseln).
KEINE Migration, keine Schreibung : die Marke lebt nur in der Kopie, die die Glocke liest, wie
`vorStichtag` seit dem 03.11.

## Der Fehler, gemessen — und er ist schlimmer als « kein Knopf »

Auf dem Kopf des Zuges, durch die Kette der Glocke (`alsGelesenVorStichtag`, dann `aktionenFuer`) :

| Notfall (ma_notfall, kritisch) | `istOffen` | Gesten |
|---|---|---|
| vom 28.10.2026 | false | **(keine)** |
| vom 05.11.2026 | true | `bestaetigen:ack`, `snooze:snooze` |

Der Zähler des Inhabers (« die Benachrichtigungen zählen ab dem 01.11.2026 ») setzt für eine kritische
Meldung `bestaetigt_am` — das holt sie aus dem Badge und aus « Zu erledigen », und das ist richtig. Aber
`aktionenFuer` liest DASSELBE Feld für die Quittung §5 (« die Pflicht-Lesequittung geht nie verloren ») :
eine Quittung, die NIEMAND gegeben hat, ließ also die einzige Geste verschwinden, die eine Notfall immer
tragen muss.

## Was der Schalter tut

AUS (Standard, und so fährt der Zug los; der Schlüssel fehlt heute in `read_from`) : der Schirm von heute,
Zeichen für Zeichen — mit seinem Fehler. Die Bank hält ihn fest (Klausel ②), damit er nicht unbemerkt
wiederkehrt.

EIN : eine kritische Meldung, deren Quittung die des Zählers ist (`stichtagAccuse`), trägt ihren Knopf
« Zur Kenntnis genommen » wieder. Ihn zu drücken schreibt eine ECHTE Quittung.

## Was sich NICHT ändert

* **Die ZAHL bleibt.** `istOffen` liest weiter `bestaetigt_am` und rendet false : Badge und « Zu erledigen »
  steigen um keine Einheit. Es kommt die GESTE zurück, nicht die Zahl. Die Regel des Inhabers hält.
* **« Erinnerung » (snooze) kommt NICHT zurück** : einen Eintrag von vor dem Zähler muss man nicht erinnern.
  Ohne Auftrag zu erweitern wäre Erfinden.
* **Eine ECHTE Quittung wird nie markiert** und ihre Zeile nie neu geschrieben (dieselbe Objekt-Identität) :
  sie bekommt keinen zweiten Knopf.
* **Was nicht kritisch ist**, bekommt keine fabrizierte Quittung und also auch keinen Knopf : eine `info`
  von vor dem Zähler hatte nie eine.
* Die Marke `stichtagAccuse` wird in BEIDEN Zuständen geschrieben — sie ist eine Auskunft, kein Verhalten.

## Anzünden

```sql
update public.app_config set value = value || '{"glocke:stichtag_accuse_knopf": "an"}'::jsonb where key = 'read_from';
```

## Löschen

```sql
update public.app_config set value = value - 'glocke:stichtag_accuse_knopf' where key = 'read_from';
```

Sofort : die Liste wird bei jeder Lesung der Glocke neu gebaut, es ist nichts gespeichert.
