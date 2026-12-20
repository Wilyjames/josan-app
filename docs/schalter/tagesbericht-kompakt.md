# tagesbericht:kompakt

**Schlüssel:** `app_config.read_from["tagesbericht:kompakt"]` — nur der Wert `"an"` schaltet ein; fehlend, `"aus"` oder jeder andere Wert = **AUS**. Wirkt nur zusammen mit `read_from["tagesbericht:modul"] = "an"`.
**Art:** **Client- und Server-Schlüssel** (Migration `20261126100000_tagesbericht_kompakt.sql`, `public.tagesbericht_kompakt_an()`), deshalb auch in `ETAT-CIBLE.json` (Wert `null`). Kein neues Recht, keine neue Ansicht, kein Menü.
**Leser:** `src/modules/tagesbericht/schalter.js` → `tagesberichtKompaktAn()`; `components/TagEditor.jsx`, `ThemaKarte.jsx` (`felder`), `ZielBezugWahl.jsx` (`nurGesetzt`), `GeplantBlock.jsx`, `VorschlagPanel.jsx` (`kompakt`); Server: `tagesbericht_tag_schreiben`.
**Auftrag:** Eigentümerin, 26.11.2026: „Enlève les cases Zielbezug & Hindernisse et Geplante Tätigkeit… tu peux laisser une case de Geplante jusqu'à la fin du Tagesbericht.“

## AUS

„Mein Tagesbericht“, „Tagesberichte · Team“ und der TagEditor wie gestern, **byte-gleich** (Bank `kompakt-aus-empreintes.test.jsx`, Abdrücke vor dem Lot). Der Client schickt kein `geplant` im Tag; der Server schreibt die neue Spalte nie; `tagesbericht_tag_json` gibt `geplant` nur aus, wenn die Spalte gefüllt ist — leer: das JSON von gestern.

## AN (`"an"`, und `tagesbericht:modul` = `"an"`)

- **Je Aufgabe nur noch „Erledigt — was genau? Ergebnis?“.** „Geplante Tätigkeiten“ und „Zielbezug & Hindernisse“ einer Aufgabe erscheinen nur noch, wenn sie **schon Text haben** (alter Tag, Entwurf, nicht gespeicherte Eingabe); sie werden unverändert mitgeschickt, nie geleert.
- **„Bezug zu Ziel“ und „Hindernis“** (Schlüssel `tagesbericht:ziele`) werden nicht mehr angeboten; ein schon gesetzter Bezug/Hindernis eines Tages bleibt sichtbar (`ZielBezugWahl nurGesetzt`).
- **Ein einziges Feld „Geplante Tätigkeiten — Was steht als Nächstes an? Bis wann?“ am Ende des Tagesberichts**, nach der letzten Aufgabe, für den ganzen Tag: `tagesbericht_tage.geplant` (≤ 20000 Zeichen). Gleicher Entwurf (lokal, offline), gleiche Pause, gleiches Speichern, gleicher Konflikt (PT409), gleiches Diktat (`tagesbericht:diktat`).
- Gesten, die bisher an das „Geplant“ einer Aufgabe **anhängten** — „Noch offen“ (Schnell-Block, Vorschlag), Josan „In den Tagesbericht“, Wochenvorrat „In Geplant übernehmen“ — hängen an das Geplant des Tages an, wenn das der Aufgabe nicht gezeigt wird.
- **„Seit deinem letzten Bericht“** (Schnell) und **Vorschlag**: neuer Tag = Geplant des Tages (Punkte ohne Aufgabe: „Erledigt bei …“ wählt die Aufgabe, „Noch offen“, „Entfällt“/„Weg“); alter Tag = Geplant je Aufgabe wie gestern.
- **Lesen** (GF, Kalender, eigener vergangener Tag): leere Geplant-/Zielbezug-Felder einer Aufgabe werden nicht mehr gezeigt; das Geplant des Tages steht am Ende — **auch bei AUS**, sobald es existiert (Daten gibt es nur, wenn unter AN geschrieben). Auskunft (Art. 15, „Meine Daten“) zeigt es; Schwärzen (Art. 17): `tagesbericht_text_schwaerzen(feld "geplant", thema_id null)`.
- Server: ein **neuer Text** in `p_tag.geplant` nur bei `tagesbericht_kompakt_an()`, sonst `42501 Geplant des Tages ist ausgeschaltet` (nichts geschrieben); `null` (leeren) und der unveränderte Text immer; fehlt der Schlüssel `geplant` im Tag, bleibt der Wert des Tages. Zukünftiger Tag: kein Text (22023). Geändert/geleert: in `korrekturen` nur die Tatsache, nie der Inhalt.
- **„Erfasst“** (Vorbehalt R2 k97p): ein Tag, der **nur** das Geplant des Tages hat, gilt überall als erfasst — `tagesbericht_tag_erfasst` (also Soll-Tage, Stand, Erinnerungen), `nachgetragen` in `tag_schreiben`, `tagesbericht_team.n_geplant` (+1, Cockpit/Kalender), Client `logic.tagErfasst`.
- **Reihenfolge-Wächter** (Vorbehalt R1 k97p): antwortet der Server ohne `geplant`, obwohl ein Text gesendet wurde (Server ohne `20261126100000`), bleibt der Text im Entwurf auf dem Gerät, unter dem Feld steht „Geplant für den Tag nicht gespeichert — der Server kennt dieses Feld noch nicht. Der Text bleibt auf diesem Gerät.“, der Stand bleibt „Nicht gespeichert“. Nie stiller Verlust.
- Ein Geplant/Zielbezug einer Aufgabe, das beim Öffnen des Tages Text hatte, bleibt sichtbar, auch wenn es geleert wird (N6).

## Vergangene Tage

Nie umgeschrieben. Ihre `geplant` / `zielbezug` / `ziel_id` / `hindernis_art` je Aufgabe bleiben und werden überall gelesen wie gestern (Lesen, Kalender, eigener Tag, Auskunft).

## Was nicht mehr gefüllt wird (GF sieht es)

- **Ziele** (Tab „Ziele“ in Tagesberichte · Team): „Zielbezüge im Zeitraum“ je Funktion (Zielkarten) und die **Hindernis-Tafel** samt Auszügen bekommen keine neuen Einträge (kein neuer `ziel_id` / `hindernis_art`, kein neuer Zielbezug-Text). Messpunkte, Meilensteine, Ja/Nein, Entwicklungsziele, Zielgespräch-Protokoll: unverändert (von Hand). Server von Ziele: unverändert.
- **Cockpit / Status-Spiegel**: Spalte „geplante Einträge“ zählt das Geplant des Tages als 1 (`n_geplant`).
- **Lernen**: wiederkehrende Texte werden nur noch aus „Erledigt“ erkannt (das Geplant des Tages hat keine Funktion).
- Übergabe, Vertretung, Ablauf, Josan: lesen kein Geplant — keine Wirkung.

## Beweise

`kompakt-reserven.test.jsx` (R1 Wächter, R2 erfasst im Client und in der Demo, N2 „Meine Daten“) · `src/modules/tagesbericht/__tests__/kompakt-aus-empreintes.test.jsx` (AUS byte-gleich, 8 Karten × 12 Bildschirme; Wächter: AN ändert den Editor) · `kompakt-an.test.jsx` (AN: nur Erledigt, kein Ziel/Hindernis, ein Geplant am Ende; alter Tag; Lesen; Schnell-Block; Entwurf, Senden, Demo-Schreiben/Lesen) · `kompakt-pglite.test.js` (Migration: AUS bit-gleich, Schreiben/Lesen, Rückweg mit `cmp`-Gleichheit der Körper).

## Vor dem Einschalten

1. Durchsicht durch eine zweite Instanz; Migration `20261126100000` auf Staging, dann Produktion (Rückweg: `supabase/rollback/20261126100000_tagesbericht_kompakt_inverse.sql`).
2. Client in Produktion; dann — der Schlüssel geht **nur** an, wenn die Migration da ist (sonst ändert das UPDATE 0 Zeilen):

```sql
update public.app_config set value = value || '{"tagesbericht:kompakt":"an"}'::jsonb
 where key = 'read_from' and to_regprocedure('public.tagesbericht_kompakt_an()') is not null;
```
3. Art. 13 (N4 k97p): der heutige Text bleibt eine genaue Obermenge (Geplant, Zielbezug, Hindernis gibt es in alten Tagen). Bleibt AN dauerhaft, ist eine Textfassung 3 zu entscheiden („Bezug … und ein Hindernis angeben“ wird ungenau, das „Geplant für den Tag“ fehlt) — Entscheid der Eigentümerin, nicht blockierend für die Pose.

## Rückweg

Wert `"aus"`: die Eingabe von gestern (vier Felder je Aufgabe). Geschriebene Tages-Geplant bleiben gespeichert und lesbar; nichts wird gelöscht.
Inverse der Migration **mit** Daten (N3 k97p): die Spalte bleibt, aber die zurückgegebenen Körper (`tag_json`, `text_schwaerzen`) sehen sie nicht mehr — Auskunft (Art. 15) und Schwärzen (Art. 17) des Tages-Geplant fehlen dann bis zum erneuten Einspielen der Migration. Deshalb: Rückweg zuerst über den Schlüssel (`"aus"`), die Inverse nur bei leerer Spalte.
