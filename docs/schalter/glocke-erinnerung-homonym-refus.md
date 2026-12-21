# Runbook · Schalter `glocke:erinnerung_homonym_refus` — eine Erinnerung an einen DOPPELTEN Namen wird verweigert, nicht geraten (P100 m-S3b)

14.11.2026, Couloir RAPPELS. Befund : `audit-notifications` / `preuves-dt-p1`, m-S3b (« rappel refusé si
le nom désigne deux personnes »). NICHT in Prod, nie geschrieben.
Regel (rein) : `src/modules/notifications/logic.js#empfaengerMaAdresse` (`ERINNERUNG_HOMONYM_SCHALTER`).
Bank : `src/__tests__/rappels-1114/p100-m-s3b-homonymes.test.js` (14 Klauseln).
KEINE Migration : eine Client-Lesung von `read_from`, kein Server-Wächter. Steht NICHT in
`docs/schalter/ETAT-CIBLE.json`.

## Der Fehler, gemessen und lokalisiert

Der Assistent adressiert seine Erinnerung über einen NAMEN : die Pforte `empfaengerFuer(name)` soll
« ma:<id> » rendern (`src/lib/assistent/auftragLauf.js:196`, `src/modules/assistent/handeln.js:130`). Sie
wird an ZWEI Stellen in `src/legacy/App.jsx` gebaut — **Zeile 5977 und Zeile 6171** —, beide so :

```js
empfaengerFuer:(n)=>{const m=maByName(data.stammdaten,n);return m&&m.id?"ma:"+m.id:null;}
```

`maByName` ist ein `find` : es rendet IMMER den ersten Namensgleichen. Zwei « Thomas Müller », und die
Erinnerung geht an den anderen — mit der Sicherheit eines geglückten Versands. Es ist derselbe Fehler, den
der Kopf von `src/modules/einsatzsteuerung/logic.js` schon für die Kosten, das Bett und die Note nennt.

## Warum `maByName` NICHT angerührt wird

Drei Aufrufer hängen daran, zwei davon sind Geld-Pforten : `src/lib/lohn.js:246` (die Personalnummer der
Lohnzeile) und `src/modules/lohn/logic.js:179` (`zuschlaegeErlaubt` — WER Anspruch auf seine Zuschläge hat).
Sie verweigern zu lassen würde die Lohnrechnung brechen, um eine Glocke zu heilen. Das Haus hat schon die
richtige Pforte : `personDerZelle` rendet `eindeutig: false` und « Mehrere Mitarbeiter mit diesem Namen ».

## Was der Schalter tut

AUS (Standard, und so fährt der Zug los; der Schlüssel fehlt heute in `read_from`) : die Adresse des ersten
Namensgleichen, Byte für Byte wie heute — mit dem Fehler. Die Bank hält ihn fest (Klausel ②), damit er nicht
unbemerkt zurückkehrt. Beide Wege vergleichen die Namen GLEICH : `maByName` über `gleicherName` →
`namensSchluessel` = clean+Kleinschreibung, `maSuchen` über dasselbe `clean().toLowerCase()`. Das erste
Element eines `filter` ist das eines `find` ; Klausel ③ MISST das, sie nimmt es nicht an.

EIN : ein Name, der nicht EINE und nur eine Person bezeichnet, wird VERWEIGERT — `null`, nicht eine leere
Adresse, damit der Aufrufer es sieht. Auch verweigert : eine Zelle, deren Id auf niemanden mehr zeigt
(`quelle: "unbekannt"`) — der Rückfall auf den Namen wäre genau der Fehler, den dieser Schritt schließt.

## Was den Trägern bleibt : die zwei Zeilen von App.jsx

`src/legacy/App.jsx` ist eine JETON-Datei : ich schreibe sie nicht. Die zwei Zeilen liegen in
`travail/M4/lignes/T42/P100-mS3b.txt` (Datei · Zeilennummer · alte Zeile · neue Zeile), plus die
Erweiterung der bestehenden Import-Zeile 408. Solange sie nicht gesetzt sind, ändert sich nichts — und
Klausel ⑤ der Bank hält fest, dass App.jsx heute noch die alte Zeile trägt (sie wird rot, wenn gesetzt wird :
dann wird sie GEDREHT, nicht gelöscht).

## Anzünden

Erst die Zeilen von App.jsx, dann der Schlüssel : ohne die Zeilen liest niemand die Regel.

```sql
update public.app_config set value = value || '{"glocke:erinnerung_homonym_refus": "an"}'::jsonb where key = 'read_from';
```

## Löschen

```sql
update public.app_config set value = value - 'glocke:erinnerung_homonym_refus' where key = 'read_from';
```

Sofort : die Adresse wird bei jedem Auftrag neu berechnet, es ist nichts gespeichert.
