# Plansperre je Funktion (`plansperre.je_funktion`)

Stand: Hotfix 11.11.2026, Zweig `m2/hotfix-plansperre-1111`. Client `src/modules/verwaltung/plansperreFunktion.js`, Schirm `src/modules/verwaltung/components/PlansperreJeFunktion.jsx` (Verwaltung → Dokumente, Abschnitt „PLANSPERRE — JE FUNKTION“). Bank: `src/modules/verwaltung/__tests__/hotfix-plansperre-1111-je-funktion.test.js`. Bericht: `docs/hotfix/plansperre-1111.md`.

Regel des Inhabers: **kein Recht wird ohne seine Entscheidung entzogen.** Eine Sperre für Helfer (oder jede andere Funktion) zu setzen sperrt Personen — deshalb steht das Einstellen hinter einem Schalter. Standard ist AUS. AUS heißt: Verhalten wie heute, byte-gleich (Bank ①).

## Der Schalter

Ein Wert in `app_config.read_from`. Fehlt er oder steht etwas anderes als `"ein"`, ist er AUS. Keine Migration nötig (die Karte `read_from` ist für jede Sitzung lesbar, Weißliste 20261105030300).

| Zustand | Schirm | Sperre (`maPlanbar`, Plan-Tür, Lohn-Tür, „Wer ist nicht planbar“) |
|---|---|---|
| AUS (Standard) | nur lesbar: jede Funktion mit ihren Dokumenten und deren Stufe; Hinweis „kein Dokument sperrt diese Funktion“ | wie heute; die Felder `fehltSperrtFuerFunktionen` / `hinweisFuerFunktionen` werden NICHT gelesen |
| EIN | je Zelle (Funktion × Dokumenttyp) wählbar: nicht verlangt / Hinweis / sperrt / sperrt auch wenn fehlt; eine Verschärfung nennt vorher die Personen, die gesperrt werden | liest die beiden Felder |

## Wer bekommt dann weniger

Niemand durch das Einschalten allein. Erst wenn die Verwaltung bei EIN eine Zelle verschärft (z. B. 200 Helfer × Prüfungsschein Helfer → „sperrt auch wenn fehlt“), werden die Personen dieser Funktion ohne gültiges, geprüftes Dokument für diese Funktion gesperrt. Der Schirm nennt sie vor dem Speichern.

## Einschalten / Ausschalten (nur A)

```sql
-- EIN
update public.app_config set value = coalesce(value, '{}'::jsonb) || '{"plansperre.je_funktion":"ein"}'::jsonb where key = 'read_from';
-- AUS (Rückweg) : der Schlüssel fällt weg, die gespeicherten Zellen bleiben, werden aber nicht mehr gelesen
update public.app_config set value = value - 'plansperre.je_funktion' where key = 'read_from';
```

Der Client liest die Karte alle 5 Minuten neu.

## Server

- Stufe „sperrt“ = die bestehende Liste `voraussetzungFuerFunktionen` des Typs: Server-Spiegel (`dokument_typen`, `ma_voraussetzung_offen`, `planbar_medizinisch`) folgt wie bisher, ohne Änderung.
- Stufen „Hinweis“ und „sperrt auch wenn fehlt“: nur Client. Für Typen, die der Server für Profile ohne Medizin-Recht beurteilt (Kategorie „medizinisch“ oder leer), sind sie gesperrt (nur „nicht verlangt“ / „sperrt“), damit zwei Profile nie zwei Regeln lesen.
- Grenze: der Tabellen-Spiegel `mitarbeiter.planbar` (über `ma_voraussetzung_offen`) kennt „sperrt auch wenn fehlt“ nicht; er folgt der Hausregel `dokumentRegel`. Kein Client-Schirm liest ihn. Ein Server-Spiegel dieser Stufe wäre eine eigene Migration (nicht Teil dieses Hotfix).
