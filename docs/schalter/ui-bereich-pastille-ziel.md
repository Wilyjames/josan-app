# Runbook · Schalter `ui:bereich_pastille_ziel` — die Pastille eines Bereichs öffnet den Reiter, der die Zahl TRÄGT (P100 G4)

14.11.2026, Couloir RAPPELS. Entscheidung : der PLAN hat Vorrang (M4, 12:05Z). Die Zeile « pas de
correctif » kam aus einem Audit (AUDIT-notifications.md:348), NICHT von den Entscheidungen des Inhabers.
Die FORM ist ebenfalls entschieden (M4, 13:54Z, DECISIONS-PROPRIETAIRE) : es ist **(b)**, eine
GEORDNETE LISTE — siehe « Was den Aufrufern bleibt ».
Regel (rein) : `src/modules/gemeinsam/modulBereiche.js#bereichZiel` und `#bereichZahl`
(`BEREICH_ZIEL_SCHALTER`).
Schirm : `src/modules/gemeinsam/ModulBereiche.jsx` — er ruft nur die zwei Pforten, er kopiert die Regel nicht.
Bank : `src/__tests__/rappels-1114/p100-g4-pastille-ouvre-l-onglet.test.js` (21 Klauseln).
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

EIN : der Klick öffnet den ERSTEN Eintrag der LISTE `zahlReiter[bereichId]`, dessen `n > 0` ist und dessen
Reiter verfügbar ist (`da(seg)`). Die Reihenfolge der LISTE gilt, nicht die von `segs` : der Aufrufer weiß,
welcher seiner Reiter zuerst drängt. Trägt kein Eintrag eine Zahl, oder ist jeder Träger verborgen :
`ersterReiterIn`, wie heute.

Drei Grenzen, jede mit ihrer Klausel in der Bank :
* ein Reiter, der NICHT zu diesem Bereich gehört, wird weder gezählt noch geöffnet — eine schlecht gefüllte
  Liste führt den Klick nicht aus seinem Bereich hinaus ;
* ein verborgener Reiter wird nie geöffnet — und seine Zahl geht AUCH NICHT in die Summe ein
  (Entscheid M4, 14:20Z) : eine Zahl, die man nicht erreichen kann, ist eine Zahl, die LÜGT. Pastille und
  Klick widersprechen sich damit nie : die Pastille ist null genau dann, wenn kein Träger sichtbar ist.
  Eine Zahl PRO BEREICH nennt keinen Reiter — dort greift `da(seg)` nicht, und es ändert sich nichts ;
* `n` zählt nur als echte Zahl > 0 (`"3"`, `NaN`, `−4` zählen nicht).

## Ohne Gefahr, auch vor den Aufrufern

Ohne `zahlReiter` nennt nichts einen Reiter — die Auskunft existiert nicht. Unter EIN fällt die Regel darum
auf den ersten Reiter zurück, und es ändert sich NICHTS, solange kein Aufrufer seine Liste gibt (Klausel ④
der Bank). Den Schlüssel im Voraus anzuzünden ist also wirkungslos, nie irreführend.

## Was den Aufrufern bleibt (nicht mein Couloir)

Die entschiedene Form (b) : eine GEORDNETE LISTE pro Bereich, als eigene Eigenschaft `zahlReiter` neben dem
heutigen `zahlen`. Die Pastille zeigt die SUMME der `n`.

```jsx
zahlReiter={{ pruefen: [{ seg: "pruefung", n: offenePruefungen.length }, { seg: "vorschlaege", n: vorschlaege.length }] }}
```

Das Beispiel von M4, Wort für Wort : `planung = [ { seg: "woche", n: knapp }, { seg: "ar", n: pruef } ]`.
`bereichZahl` liest weiter die heutige Form (eine Zahl pro Bereich) und rendet dieselbe angezeigte Zahl ;
ist eine Liste da, hat sie Vorrang. Der Schirm gibt `da` mit, damit die Summe keinen verborgenen Reiter
zählt : `bereichZahl(bereiche, b.id, zahlen, zahlReiter, da)`.

Betroffene Zeilen, Modul für Modul (Träger je Modul, M5, NICHT RAPPELS — selber Schlüssel) :
`src/modules/material/components/MaterialVerfolgung.jsx:830`,
`src/modules/material/components/MaterialModulKopf.jsx:46`,
`src/modules/fahrgemeinschaft/components/FahrgemeinschaftBereich.jsx:288`.
Bereiche mit nur EINEM Reiter (Fahrten, Probleme, Statistik) brauchen nichts : die Frage stellt sich dort nicht.

## Anzünden

```sql
update public.app_config set value = value || '{"ui:bereich_pastille_ziel": "an"}'::jsonb where key = 'read_from';
```

Reihenfolge : erst die Aufrufer (M5) geben ihre Listen, dann anzünden — vorher ändert EIN nichts.

## Löschen

```sql
update public.app_config set value = value - 'ui:bereich_pastille_ziel' where key = 'read_from';
```

Sofort : die Karte wird bei jedem Rendern neu gebaut, es ist nichts gespeichert.
