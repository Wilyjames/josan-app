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
- Server: ein **Text** in `p_tag.geplant` nur bei `tagesbericht_kompakt_an()`, sonst `42501 Geplant des Tages ist ausgeschaltet` (nichts geschrieben); `null` (leeren) immer; fehlt der Schlüssel `geplant` im Tag, bleibt der Wert des Tages. Zukünftiger Tag: kein Text (22023). Geändert/geleert: in `korrekturen` nur die Tatsache, nie der Inhalt.

## Vergangene Tage

Nie umgeschrieben. Ihre `geplant` / `zielbezug` / `ziel_id` / `hindernis_art` je Aufgabe bleiben und werden überall gelesen wie gestern (Lesen, Kalender, eigener Tag, Auskunft).

## Was nicht mehr gefüllt wird (GF sieht es)

- **Ziele** (Tab „Ziele“ in Tagesberichte · Team): „Zielbezüge im Zeitraum“ je Funktion (Zielkarten) und die **Hindernis-Tafel** samt Auszügen bekommen keine neuen Einträge (kein neuer `ziel_id` / `hindernis_art`, kein neuer Zielbezug-Text). Messpunkte, Meilensteine, Ja/Nein, Entwicklungsziele, Zielgespräch-Protokoll: unverändert (von Hand). Server von Ziele: unverändert.
- **Cockpit / Status-Spiegel**: Spalte „geplante Einträge“ (`n_geplant` je Aufgabe) bleibt für neue Tage bei 0.
- **Lernen**: wiederkehrende Texte werden nur noch aus „Erledigt“ erkannt (das Geplant des Tages hat keine Funktion).
- Übergabe, Vertretung, Ablauf, Josan: lesen kein Geplant — keine Wirkung.

## Beweise

`src/modules/tagesbericht/__tests__/kompakt-aus-empreintes.test.jsx` (AUS byte-gleich, 8 Karten × 12 Bildschirme; Wächter: AN ändert den Editor) · `kompakt-an.test.jsx` (AN: nur Erledigt, kein Ziel/Hindernis, ein Geplant am Ende; alter Tag; Lesen; Schnell-Block; Entwurf, Senden, Demo-Schreiben/Lesen) · `kompakt-pglite.test.js` (Migration: AUS bit-gleich, Schreiben/Lesen, Rückweg mit `cmp`-Gleichheit der Körper).

## Vor dem Einschalten

1. Durchsicht durch eine zweite Instanz; Migration `20261126100000` auf Staging, dann Produktion (Rückweg: `supabase/rollback/20261126100000_tagesbericht_kompakt_inverse.sql`).
2. Client in Produktion; dann:

```sql
update public.app_config set value = value || '{"tagesbericht:kompakt":"an"}'::jsonb where key = 'read_from';
```

## Rückweg

Wert `"aus"`: die Eingabe von gestern (vier Felder je Aufgabe). Geschriebene Tages-Geplant bleiben gespeichert und lesbar; nichts wird gelöscht.
