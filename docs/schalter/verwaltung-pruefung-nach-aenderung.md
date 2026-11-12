# Schalter `verwaltung:pruefung_nach_aenderung` — eine geänderte Bestands-Unterlage ist wieder „noch nicht kontrolliert“

p046 ① · M2.reste-partiel · 12.11.2026 · Zweig `m2/zero-fautes-app-2-1112`.

## Der Fehler (gemessen auf 33a, Navigatorbank p046 ①, Falle N = 0)
✎ an einer Unterlage, neue Ablauffrist, Speichern → die Unterlage zeigt weiter „✓ geprüft“, und die Sperre fällt nie.
Der Speicher löscht die alte Prüfung richtig (`verwaltung/repository.js`, BUGS-947 S205-2). Aber `dokumentPruefung`
(`verwaltung/logic.js:161`) liest eine Unterlage ohne Prüfung, die vor dem `PRUEF_STICHTAG` (04.08.2026) angelegt wurde, als
„geprüft“ (Bestandsschutz). Die gelöschte Prüfung fällt also sofort in den Bestandsschutz zurück. Der Server spiegelt dieselbe
Regel (`20261110111100_planbar_medizinisch_pflicht_ausnahme.sql:172-175`).

## Was der Schalter tut
| Zustand | Verhalten |
|---|---|
| fehlt / jeder andere Wert (**Standard, AUS**) | wie heute, Byte für Byte: kein neues Feld wird geschrieben oder gelesen. |
| `"an"` | Ändert sich die Frist oder die Datei einer Unterlage ohne neue Prüfung, schreibt der Speicher `pruefungOffenSeit` (Zeitpunkt). Dann gilt der Bestandsschutz für diese Unterlage nicht mehr: „noch nicht kontrolliert“, und eine Pflicht-/Voraussetzungs-Unterlage sperrt, bis die Verwaltung sie prüft. Eine neue Prüfung hebt das auf. Eine NICHT geänderte Bestands-Unterlage bleibt geprüft. |

Client: `src/modules/verwaltung/pruefungNachAenderung.js`, `logic.js` (`dokumentPruefung`), `repository.js` (`dokumentSpeichern`).
Bank: `src/modules/verwaltung/__tests__/zero-p046-1-bestand-pruefung-nach-aenderung.test.js` (rot ohne Korrektur, grün mit; AUS byte-gleich).

## Server
Die Bestandsschutz-Regel (Stichtag 2026-08-04) steht serverseitig in ZWEI Funktionen (alle Migrationen durchsucht, 12.11.2026):
`planbar_medizinisch(jsonb)` (letzte Fassung 20261110111100) und `dok_ablauf_ma_soll(date)` (letzte Fassung 20261105050000).
Die Spiegel-Migration liegt mit VORLÄUFIGEM Namen unter `docs/zero-fautes-app-2/p046-serveur/MIGRATION-PROVISOIRE-p046-serveur.sql`
(Nummer bei A.mig angefragt, Bus …1qc8) : beide Funktionen 1:1 neu, plus EIN `when` (`pruefungOffenSeit` ⇒ `ungeprueft`) unter demselben
Schalter, einmal gelesen. Rechte und Attribute unverändert. Bank : `src/__tests__/zero-fautes-app-2/p046-serveur-pruefung-nach-aenderung-pglite.test.js`
(rot vorher 3, grün nachher 7/7 ; AUS = Antworten bitgleich wie vorher).
**Erst einschalten, wenn diese Migration liegt** — sonst sperrt der Client und der Server nicht.

## Wer bekommt dann weniger
Niemand durch das Einschalten allein. Erst wenn danach an einer Bestands-Unterlage Frist oder Datei geändert wird, ist diese Person für die
betroffenen Funktionen gesperrt, bis die Verwaltung prüft (das ist die Regel S205-2, die bisher bei Bestand nicht griff).

## Zählen (NUR LESEN, für A)
```sql
-- Unterlagen, die schon eine offene Prüfung tragen (nach dem Einschalten)
select count(*) from public.app_state s, jsonb_array_elements(s.value::jsonb -> 'maDokumente') d
 where s.key = 'state:verwaltung' and d ? 'pruefungOffenSeit';
-- Bestands-Unterlagen ohne Prüfung (die, die eine Änderung künftig zurücksetzen kann)
select count(*) from public.app_state s, jsonb_array_elements(s.value::jsonb -> 'maDokumente') d
 where s.key = 'state:verwaltung' and coalesce(d->>'deletedAt','') = ''
   and not (d ? 'pruefung') and left(coalesce(d->>'createdAt',''),10) < '2026-08-04';
```

## Ein / Aus (nur A)
```sql
update public.app_config set value = coalesce(value,'{}'::jsonb) || '{"verwaltung:pruefung_nach_aenderung":"an"}'::jsonb where key = 'read_from';
update public.app_config set value = value - 'verwaltung:pruefung_nach_aenderung' where key = 'read_from';
```
Zurück: das Feld `pruefungOffenSeit` bleibt stehen, wird aber AUS nicht gelesen.
