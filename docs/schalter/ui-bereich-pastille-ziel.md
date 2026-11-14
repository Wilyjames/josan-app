# Runbook · Schalter `ui:bereich_pastille_ziel` — die Pastille eines Bereichs öffnet den Reiter, der die Zahl TRÄGT (P100 G4)

14.11.2026, Couloir RAPPELS. Entscheidung : der PLAN hat Vorrang (M4, 12:05Z). Die Zeile « pas de
correctif » kam aus einem Audit (AUDIT-notifications.md:348), NICHT von den Entscheidungen des Inhabers.
Regel (rein) : `src/modules/gemeinsam/modulBereiche.js#bereichZiel` und `#bereichZahl`
(`BEREICH_ZIEL_SCHALTER`).
Schirm : `src/modules/gemeinsam/ModulBereiche.jsx` — er ruft nur die zwei Pforten, er kopiert die Regel nicht.
Bank : `src/__tests__/rappels-1114/p100-g4-pastille-ouvre-l-onglet.test.js` (17 Klauseln).
KEINE Migration : eine Client-Lesung von `read_from`, kein Server-Wächter. Steht deshalb NICHT in
`docs/schalter/ETAT-CIBLE.json`.

## Der Fehler, gemessen

Ein Klick auf die Karte eines Bereichs öffnete `ersterReiterIn(bereiche, id, da)` — den ERSTEN Reiter des
Bereichs. Die Pastille aber zeigt eine Zahl, die aus einem ANDEREN Reiter desselben Bereichs kommen kann.
Das Beispiel steht im Depot, Material-QR (`MaterialVerfolgung.jsx:830`) :

```jsx
zahlen={{ pruefen: offenePruefungen.length + vorschlaege.length, ueberblick: kz.ueberfaellig || 0 }}
```

und `MATQR_BEREICHE.pruefen` hat ZWEI Reiter : `["pruefung", "vorschlaege"]`. Null Rückgaben zu prüfen und
drei Vorschläge des Radars : die Pastille sagt « 3 », der Klick öffnete « Prüfung » — leer. Die Zahl war
richtig, der Reiter war falsch.

## Was der Schalter tut

AUS (Standard, und so fährt der Zug los; der Schlüssel fehlt heute in `read_from`) : `ersterReiterIn`, genau
wie heute, und die Pastille zeigt dieselbe Zahl. Der Schirm ändert sich um kein Zeichen.

EIN : der Klick öffnet den ERSTEN VERFÜGBAREN Reiter (`da(seg)`), der eine Zahl > 0 trägt — in der Reihenfolge
der Tabelle `segs`, die die der Maquette ist. Trägt keiner eine Zahl, oder ist der Träger verborgen :
`ersterReiterIn`, wie heute.

## Ohne Gefahr, auch vor den Aufrufern

Eine Zahl, die PRO BEREICH gegeben wird, nennt keinen Reiter — die Auskunft existiert nicht. Unter EIN fällt
die Regel darum auf den ersten Reiter zurück, und es ändert sich NICHTS, solange kein Aufrufer seine Zahlen
pro Reiter gibt (Klausel ④ der Bank). Den Schlüssel im Voraus anzuzünden ist also wirkungslos, nie irreführend.

## Was den Aufrufern bleibt (nicht mein Couloir)

`bereichZahl` liest beide Formen und rendet IMMER dieselbe angezeigte Zahl : eine Zahl pro Bereich (heute),
ein Objekt `{ <reiter>: n }` unter dem Bereich, oder die Zahlen flach pro Reiter. Damit die Korrektur greift,
gibt ein Aufrufer seine Zahlen pro Reiter, z. B. :

```jsx
zahlen={{ pruefen: { pruefung: offenePruefungen.length, vorschlaege: vorschlaege.length }, ueberblick: { uebersicht: kz.ueberfaellig || 0 } }}
```

Betroffene Zeilen, Modul für Modul (Träger je Modul, nicht RAPPELS) :
`src/modules/material/components/MaterialVerfolgung.jsx:830`,
`src/modules/material/components/MaterialModulKopf.jsx:46`,
`src/modules/fahrgemeinschaft/components/FahrgemeinschaftBereich.jsx:288`.
Bereiche mit nur EINEM Reiter (Fahrten, Probleme, Statistik) brauchen nichts : die Frage stellt sich dort nicht.

## Anzünden

```sql
update public.app_config set value = value || '{"ui:bereich_pastille_ziel": "an"}'::jsonb where key = 'read_from';
```

## Löschen

```sql
update public.app_config set value = value - 'ui:bereich_pastille_ziel' where key = 'read_from';
```

Sofort : die Karte wird bei jedem Rendern neu gebaut, es ist nichts gespeichert.
