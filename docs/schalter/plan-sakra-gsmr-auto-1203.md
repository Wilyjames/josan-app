# Runbook · Schalter `plan:sakra_gsmr_auto_1203` — eine Sakra hat immer ein GSM-R

03.12.2026, M9 (Los 9 « GSMR auto pour Sakra »). Nur Client, keine Migration. Neuer Schlüssel, Standard AUS.

Entscheid des Inhabers (über M3) : « 1 Sakra a toujours 1 GSMR ».

Code : `src/lib/sakraGsmr.js` (`SAKRA_GSMR_AUTO`, `sakraGsmrAutoAn`, `gsmrAutoAbgleich`, `sakraBild`, `gsmrJeSakraZeile`) und `src/hooks/useSakraGsmrAbgleich.js` (PlanEdit). Bank : `src/lib/__tests__/sakra-gsmr-1203.test.js`.

## Was der Schalter tut
- AUS (Standard, kein Eintrag, jeder andere Wert als `"an"`, Lesefehler) : nichts, Plan und LN wie bisher.
- EIN (`"an"`) :
  - **Plan** : für jede Sakra (Buchstabe « C » : Funktion 150, oder `perDay.lnwBuchstabe` = C ; `gsmrPflichtig` — Entscheidung M3 04.12 : SAS 300 und Sakra Weiche 175 NICHT, Frage an die Eigentümerin offen) eines Tages im Kasten (besetzte Zelle : `maId`, sonst Name ; eine Zelle nur mit Funktion, ohne Person, zählt nicht) eine automatische Materialzeile `{ tag, artikelId, name: "GSM-R", menge: 1, auto: <maId> }` — nur der Typ, keine Gerätenummer (die Dispo wählt das Gerät). `artikelId` ist der einzige GSM-R-Artikel des Inventars, sonst leer.
    - Verlässt die Sakra den Tag (entfernt, oder Funktion ohne Sakra), geht IHRE Auto-Zeile.
    - Eine manuelle Zeile (ohne `auto`) wird nie entfernt oder verringert.
    - Keine Doppelung : die GSM-R-Menge des Tages (manuell + auto, erkannt über die Namensregel des Katalogs) muss die Zahl der Sakra decken ; es wird nur das Fehlende ergänzt (2 Sakra + 1 manuelles GSM-R → +1 Auto-Zeile).
    - Abgeglichen wird nur ein Tag, dessen Sakra sich seit dem letzten Bild der Woche geändert haben (Hook in PlanEdit, schreibt über `mut` ; nur mit Plan- und Materialrecht, nie in einem abgeschlossenen Monat). Die erste Ansicht einer Woche schreibt nichts. Eine von Hand gelöschte Auto-Zeile bleibt gelöscht, bis sich die Sakra des Tages wieder ändern.
  - **Leistungsnachweis** (InfraGO und jede Vorlage mit Spalte `gsmr`, nicht FWD) : JEDE Sakra-Zeile des Tages trägt GSM-R = 1, nicht nur die von `sakraDesTages` gewählte. EG, Sh2 und Bemerkungen bleiben auf der Sakra-Zeile des Tages wie bisher. Eine Ausfall-Zeile bekommt kein Gerät.

## App.jsx
Zwei Zeilen, keine Einfügung (22520 Zeilen bleiben) : l.72 (Import am Ende des Imports von `kopieTuer.js`) und l.7655 (Aufruf `useSakraGsmrAbgleich` am Ende der Zeile, vor dem Rücksprung `if(!week)`, weil es ein Hook ist). Die Zeile `mut` (l.8052) bleibt unverändert. Bei AUS liest der Hook nur den Schalter und schreibt nie.

## Warum nicht in ETAT-CIBLE.json
Nur im Client gelesen.

## Einschalten
```sql
update public.app_config set value = value || '{"plan:sakra_gsmr_auto_1203": "an"}'::jsonb where key = 'read_from';
```

## Rücksprung
Eintrag entfernen. Schon geschriebene Auto-Zeilen bleiben als normale Materialzeilen im Plan stehen (sie tragen nur das Feld `auto`) ; der LN zeigt wieder nur die Sakra-Zeile des Tages.

## Revue M3 train2 (04.12)
- Nur der Posten, der die Sakra geändert hat, schreibt. Ein in Echtzeit EMPFANGENER Wechsel schreibt nichts: Ohne diese Regel hätte jeder offene PlanEdit mit Material-Recht dieselbe Woche N-mal geschrieben. Das Zeichen der lokalen Geste: Die Woche wartet oder fliegt in der Schreib-Warteschlange des Plans (`plan:schreiben:<tag>` im Eingabe-Register, `eingabeLaeuftFuer`). App.jsx ist unverändert.
- `tageVon` ist auf die Tage 0–6 begrenzt, die `matTagMonat` kennt.
- Banc: `sakra-gsmr-1203-crochet` (drei Posten, Empfang während einer lokalen Eingabe, Tag 8).

## SAS : ja, Eigentümerin 04.12
Wortlaut: « si dans son travail il en a besoin alors oui ». Lesart M3: Der SAS (300 Schaltantragsteller) beantragt die Abschaltung der Oberleitung und spricht vor Ort mit der Zentralschaltstelle und dem Fdl, also braucht er ein GSM-R.

Regel in `gsmrPflichtig` (`src/lib/sakraGsmr.js`):
- Mit getragenem Buchstaben: GSM-R, wenn ein ganzer Teil `C` (Sakra) oder `O` (SAS) ist (`C`, `O`, `C/…`, `O/…`).
- Ohne Buchstaben: Es zählt die abgerechnete Funktion (`abrechnungsCode`). Bei einem Paar oder einer Kombination ist das die ERSTE Funktion.
  - `150` oder `300` → GSM-R: `302 SAS/BE`, `SAS/BE`, `300 SAS / 250 BE`.
  - `BE/SAS` richtet sich nach BE → nein.
- Der `175` Sakra Weiche bleibt OHNE GSM-R, weil die Eigentümerin das nicht entschieden hat.

Plan (eine Auto-Zeile je SAS, nie doppelt zu manuellen Zeilen) und LN InfraGO (GSM-R = 1 auf jeder SAS-Zeile, nichts auf einer Ausfall-Zeile) folgen von selbst.

Der Schalter ist derselbe, `plan:sakra_gsmr_auto_1203`, in Prod schon AN: Die Änderung ist ab dem Einspielen sichtbar.

Kein Lohn-Leser liest die GSM-R-Spalte. Geprüft: kein Treffer für `gsmr` in lohn, abschluss oder Abrechnung.

Bänke: `src/lib/__tests__/sakra-gsmr-1203.test.js` mit C, O, C/O, 300 allein, 302 SAS/BE, BE/SAS, 175, Ausfall und Idempotenz.
