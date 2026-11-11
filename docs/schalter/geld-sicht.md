# Geld-Sicht (`geld_sicht.<Teil>`): Beträge gehen nur an Profile mit dem Recht

Stand: Lot J, 11.11.2026, Zweig `a/lot-j-geld-sicht-1111`. Migrationen `20261111109000_geld_sicht_rechte.sql`, `20261111109100_geld_sicht_schalter.sql`. Client `src/lib/geldSicht.js`. Bänke: `src/__tests__/lot-j-geld-sicht/geld-sicht-pglite.test.js` (Server), `geld-sicht-client.test.js` (Verhalten im Client).

Regel des Inhabers für dieses Lot: **kein Recht wird ohne seine Entscheidung entzogen.** Alles, was einem Profil weniger liefert als heute, steht hinter einem Schalter. Standard ist AUS. AUS heißt: Verhalten wie heute, byte-gleich (Bank: „AUS = vorher“, Konto für Konto).

## Die vier Schalter

Jeder Schalter ist ein Wert in `app_config.read_from`. Fehlt er oder steht etwas anderes als `"ein"`, ist er AUS.

| Schalter | Was EIN bewirkt | Wo | Wer bekommt dann weniger |
|---|---|---|---|
| `geld_sicht.material` | Die Beträge des Mietmaterials (Preis, Nebenkosten, Kaution, Endkosten, Mietschein — auch in der Audit-Spur der Mietvorgänge) verlassen den Server nur noch für Profile mit dem Recht `material.miete_geld` — und für Profile, die Mietvorgänge schreiben dürfen (`schreiben.material`): wer einen Mietvorgang anlegt oder eine Rückgabe bestätigt, muss lesen, was er schreibt. Alle anderen Dispo-Profile erhalten `state:material` ganz, nur ohne diese Felder. | Server (Lesematrix + Part) | Jedes Dispo-Profil ohne `material.miete_geld` und ohne `schreiben.material`. Heute: Teamleiter, QM, Verwaltung, Einsatzplaner, Statistiker, Kraftstoff, LN-Management, Unterkunft, Fahrgemeinschaft, Projektmanager. |
| `geld_sicht.vorschuss` | Der Betrag eines fremden Vorschusses folgt dem Recht `antraege.vorschuss_betrag_sehen` statt `lohn.betraege_lesen` (Server), und Bildschirm, Suche, Warteschlange und Glocke fragen dasselbe Recht (Client). | Server + Client | Server: niemand, solange die Saat steht — sie wird beim Einspielen aus den Rollen gelesen, die `lohn.betraege_lesen` an diesem Tag tragen (ohne die Einsatzleitung, G40); dieselben Rollen tragen also beide Rechte. Client: jedes Profil ohne das Recht — heute sehen alle außer der Einsatzleitung den Betrag *auf dem Schirm*, wenn der Server ihn liefert. |
| `geld_sicht.potenzial` | Die Glocke „Entscheidung nötig“ (Statistik) nennt das Potenzial in € nur noch, wenn das Empfänger-Profil die Rentabilität öffnen darf (`ansicht.rentab`). Die Glocke selbst kommt weiter an. Der Verlauf-Eintrag „Entscheidung vorgeschlagen“ trägt dann keinen Betrag mehr. | Client (beim Absender) | Empfänger ohne Rentabilität. Heute: Einsatzleitung, Verwaltung, Kraftstoff, Fuhrpark. |
| `geld_sicht.doku` | Ein Geld-Buch (Wirtschaftsbuch der Statistik; Lohnbuch in der vollen Fassung) lässt sich nicht mehr an einen Empfänger ohne Beträge-Recht senden. Das Lohnbuch geht weiter in der Fassung „ohne Beträge“ an den Teamleiter (Entscheidung ③, unverändert). | Client (Sende-Tür) | Teamleiter: bekommt das Wirtschaftsbuch nicht mehr zugesandt. |

Der Mitarbeiter ist von keinem Schalter betroffen: seine Part von `state:material` enthält seit 20261110110100 kein Mietmaterial, und seinen eigenen Vorschuss liest er immer.

## Was die Migrationen ohne Schalter tun (nur Hinzufügen)

- `material.miete_geld` in `role_permissions` für administrator, geschaeftsfuehrung, lohn, materialwirtschaft, einsatzleiter — genau die Profile der bisherigen Liste `MIETE_GELD_ROLLEN`. Der Bildschirm fragt ab jetzt das Recht; die Liste ist Saat und Rückfall vor der Migration.
- `antraege.vorschuss_betrag_sehen` für administrator, geschaeftsfuehrung, lohn.
- Eine entschärfte Lesezeile für `state:material`, die Regel der Part, die Funktionen `geld_sicht_an`, `geld_sicht_abgleichen` und der Auslöser `trg_95_geld_sicht_abgleich` auf `app_config`.

Kein bestehendes Recht wird entzogen, keine bestehende Funktion neu definiert.

## Reihenfolge: zuerst Staging, dann Prod

1. Code ausliefern (der Client läuft vor und nach den Migrationen gleich).
2. Migration `20261111109000`, dann `20261111109100`.
3. Prüfen, dass nichts scharf ist:

```sql
select public.geld_sicht_abgleichen();
-- {"material": false, "vorschuss": false, "vorschuss_recht": "lohn.betraege_lesen", "geaendert": {alles 0}}
select rolle from public.role_permissions where permission = 'material.miete_geld' order by 1;        -- 5 Rollen
select rolle from public.role_permissions where permission = 'antraege.vorschuss_betrag_sehen' order by 1;  -- 3 Rollen
```

4. Entscheidung des Inhabers je Profil einholen (Liste unten). Erst danach einen Schalter umlegen.

## Einen Schalter umlegen (ein Befehl, kein Deploy)

```sql
update public.app_config set value = value || '{"geld_sicht.material": "ein"}'::jsonb where key = 'read_from';
select public.geld_sicht_abgleichen();   -- zur Kontrolle: "material": true, geaendert alles 0 (der Auslöser hat schon abgeglichen)
```

Für `vorschuss`, `potenzial`, `doku` denselben Befehl mit dem jeweiligen Namen. Der Server wirkt sofort. Die Browser lesen die Karte spätestens nach 5 Minuten neu (betrifft `vorschuss` auf dem Schirm, `potenzial`, `doku`).

Wer vorher ein Profil ausnehmen will, gibt ihm im Rechte-Schirm (oder per SQL) das Recht, bevor er umlegt:

```sql
insert into public.role_permissions (rolle, permission) values ('teamleiter', 'material.miete_geld') on conflict do nothing;
```

### Probe nach dem Umlegen (Staging, zwei Konten)

- `material`: als Teamleiter Material → Mietmaterial öffnen. Die Vorgänge stehen da, Beträge zeigen „—“. Im Netz-Tab enthält die Antwort zu `state:material` kein `preis`, `nebenkosten`, `endkosten`, `anhangId` in `miete`. Als Materialwirtschaft: alles wie vorher. Als Fuhrpark einen Mietvorgang anlegen und eine Rückgabe bestätigen, dann als Materialwirtschaft prüfen: Preis, Nebenkosten, Mietschein und Endkosten stehen da.
- `vorschuss`: als Verwaltung Anträge öffnen: Vorschuss sichtbar, ohne Betrag. Als Lohn: mit Betrag. Als Mitarbeiter: eigener Betrag sichtbar.
- `potenzial`: in der Statistik eine Entscheidung mit Potenzial für die Einsatzleitung vorschlagen; die Glocke der Einsatzleitung nennt Problem und Vorschlag, keinen Betrag.
- `doku`: Statistik-Dokumentation an den Teamleiter senden: Meldung „Dieses Buch enthält Beträge …“, nichts wird gesendet. An die Geschäftsführung: geht.

## Rollback: Schalter aus (sofort)

```sql
update public.app_config set value = value - 'geld_sicht.material' where key = 'read_from';
select public.geld_sicht_abgleichen();   -- "material": false
```

Danach liest jedes Profil wieder wie vor dem Umlegen (Bank „RETOUR“). Es geht nichts verloren: der Schalter ändert nur, was gelesen wird.

## Bekannte Grenzen (vor dem Umlegen lesen)

- **Fuhrpark schreibt Mietvorgänge (`schreiben.material`), trägt aber `material.miete_geld` nicht.** Er liest die Zeile deshalb auch bei `geld_sicht.material = ein` ganz, wie heute: sonst ginge beim Anlegen der Preis und der Mietschein verloren, und die Endkosten einer Rückgabe würden ohne Preise gerechnet (Bank: „Fuhrpark saisit une location neuve“, „Fuhrpark confirme une Rückgabe“). Sein Bildschirm zeigt die Beträge weiter als „—“. Soll auch der Fuhrpark die Beträge nicht mehr erhalten, muss zuerst entschieden werden, wer Mietvorgänge anlegt und Rückgaben bestätigt — das ist eine Entscheidung des Inhabers, kein Schalter.
- **`potenzial` und `doku` wirken im Browser des Absenders.** Ein Gerät mit altem Code (PWA im Cache) sendet bis zu seinem Update wie vorher. Der Server prüft diese beiden Wege nicht.
- **Die Glocke eines neuen Vorschuss-Antrags** wird im Browser des Mitarbeiters geschrieben; für sie gilt dasselbe.
- **Schon zugestellte Glocken und schon gesendete Dokumente** bleiben, wie sie sind. Kein Schalter ändert gespeicherte Daten.
- **Das Wirtschaftsbuch im Archiv** (Dokumentation → Archiv) bleibt für den Teamleiter lesbar: er trägt heute `statistik.select`, `rentabilitaet.select` und `ansicht.rentab`, liest die Zahlen also auch direkt in der Statistik. `geld_sicht.doku` sperrt nur das Zusenden. Soll er die Zahlen gar nicht sehen, ist das eine Entscheidung über diese drei Rechte, nicht über diesen Schalter.

## Entscheidungen des Inhabers, Profil für Profil

| Frage | Betroffene Profile | Heute | Bei EIN |
|---|---|---|---|
| Mietmaterial-Beträge (`geld_sicht.material`) | Teamleiter, QM | erhalten die Beträge im Netz, der Schirm zeigt „—“ | erhalten sie nicht mehr |
| | Verwaltung, Einsatzplaner, Statistiker, Kraftstoff, LN-Management, Unterkunft, Fahrgemeinschaft, Projektmanager | erhalten die Beträge im Netz (der Wächter der Glocke liest `state:material`) | erhalten sie nicht mehr |
| | Fuhrpark (schreibt Mietvorgänge) | erhält die Beträge im Netz, der Schirm zeigt „—“ | unverändert (siehe Grenze oben). Entscheidung: wer erfasst Mietpreise und bestätigt Rückgaben? |
| Vorschuss-Betrag (`geld_sicht.vorschuss`) | Teamleiter, Verwaltung und alle übrigen außer Einsatzleitung | Server liefert ihn nicht (nur Administrator, GF, Lohn); der Schirm würde ihn zeigen | Schirm, Suche, Glocke folgen dem Recht |
| | Einsatzleitung | nie (G40) | nie, auch mit dem Recht |
| Potenzial € in der Glocke (`geld_sicht.potenzial`) | Einsatzleitung, Verwaltung, Kraftstoff, Fuhrpark | Betrag in der Glocke | Glocke ohne Betrag |
| Geld-Buch zusenden (`geld_sicht.doku`) | Teamleiter | bekommt das Wirtschaftsbuch ganz, das Lohnbuch ohne Beträge | Wirtschaftsbuch nicht mehr; Lohnbuch ohne Beträge wie bisher |

## Stand der Entscheidungen (Delegation des Inhabers vom 10.11.2026)

Der Inhaber hat delegiert: offene Fragen werden nach der vorsichtigsten Empfehlung entschieden (ändert am wenigsten, was ein Profil sieht und kann; verliert keine Daten; lässt sich leicht zurücknehmen). Beim Inhaber bleibt alles, was einem Profil etwas nimmt, das es heute sieht.

**ENTSCHIEDEN nach Empfehlung:**

| Frage | Entscheidung | Verworfene Alternative |
|---|---|---|
| Wer erfasst Mietpreise und bestätigt Rückgaben (Fuhrpark)? | Es bleibt wie heute: wer `schreiben.material` trägt, schreibt Mietvorgänge und liest dafür die ganze Zeile. Kein Recht gegeben, keines entzogen. | Dem Fuhrpark `material.miete_geld` geben (er sähe die Beträge dann auch auf dem Schirm) oder ihm das Erfassen nehmen (Entzug). |
| Einsatzleitung und Vorschuss-Betrag | Nie, auch nicht mit dem neuen Recht (G40, Entscheidung des Inhabers vom 09.11., bleibt). | Das neue Recht könnte G40 überstimmen. |
| Welche Bücher sperrt `geld_sicht.doku`? | Nur Wirtschaftsbuch und Lohnbuch in voller Fassung — die beiden, die der Audit nennt. | Auch Tankbuch, Fahrzeugakte, Belegungsbuch, Personalbuch sperren (nähme mehr Profilen mehr). |
| Wirtschaftsbuch im Archiv und Rentabilität für den Teamleiter | Unverändert lesbar: er trägt die Rechte dafür. | Serverseitig aus dem Archiv nehmen (wäre ein Entzug und nähme dem Statistiker sein eigenes Archiv). |
| Saat der neuen Rechte | `material.miete_geld` = die fünf Profile der bisherigen Liste; `antraege.vorschuss_betrag_sehen` = die Träger von `lohn.betraege_lesen` am Tag des Einspielens, ohne die Einsatzleitung (im Repo: Administrator, Geschäftsführung, Lohn). Beide Rechte stehen mit Namen und Erklärung im Rechte-Schirm (Zeile in `rechte_katalog`). | Weitere Profile in die Saat (würde etwas geben, das niemand entschieden hat). |

**FÜR DEN INHABER (alle vier Schalter bleiben AUS, bis er entscheidet):**

- `geld_sicht.material` umlegen: Teamleiter, QM, Verwaltung, Einsatzplaner, Statistiker, Kraftstoff, LN-Management, Unterkunft, Fahrgemeinschaft, Projektmanager erhalten die Mietbeträge dann nicht mehr.
- `geld_sicht.vorschuss` umlegen: der Betrag auf Schirm, Suche und Glocke folgt dann dem Recht.
- `geld_sicht.potenzial` umlegen: Einsatzleitung, Verwaltung, Kraftstoff, Fuhrpark erhalten die Glocke dann ohne Betrag.
- `geld_sicht.doku` umlegen: der Teamleiter bekommt das Wirtschaftsbuch dann nicht mehr zugesandt.
- Dem Teamleiter die Rentabilität selbst nehmen (`statistik.select`, `rentabilitaet.select`, `ansicht.rentab`): Entzug von Rechten, kein Schalter dieses Lots.
- Dem Fuhrpark die Mietbeträge im Netz nehmen: setzt voraus, ihm das Erfassen der Mietvorgänge zu nehmen (Entzug).
