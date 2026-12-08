# Schalter `read_from["ma:audit_fix_1208"]` — Korrekturen aus dem MA-Audit, sichtbare Komfort-Änderungen

M3, 08.12.2026 (Branche `m3/ma-audit-fix-1208`). Code: `src/modules/ma/auditFix1208.js`. Bänke: `src/__tests__/ma-audit-fix-1208/`.

Echte Fehler (B1, B2, G1, G2, G3, G4, G5, G7, G9, G10) sind **ohne** Schalter behoben. Dieser Schalter trägt nur, was das sichtbare Verhalten ändert, ohne reine Fehlerbehebung zu sein.

| Wert | Verhalten |
|---|---|
| fehlt / alles außer `"an"` | wie bisher (Rückweg) |
| `"an"` (**Lieferzustand**, Regel der Inhaberin vom 08.12: nichts wird ausgeschaltet geliefert) | siehe Liste unten |

Unter `"an"`:

- **G6** — „Problem melden › Fahrzeug / Unterkunft“: nach dem Wechsel ins Profil scrollt die Seite zur Geste (Panne / Schaden / Unterkunft melden) oder, falls keine da ist, zum Abschnitt.
- **G13** — QR eines Fahrzeugs: Fuhrpark nicht lesbar oder Liste leer → Meldung statt Stille.
- **CONFORT 1** — Ablehnung der Antrags-Pforte steht im Formular (`#wferr`, Tag nachmelden, Reklamieren).
- **CONFORT 2** — Glocken im Büro (neuer Antrag, AU nachgereicht) zeigen `TT.MM.JJJJ` statt ISO.
- **CONFORT 3** — Anhänge per `saveFile(…, { einmal: true, nurIn: "state:antraege" })`: derselbe Inhalt wird nicht zweimal abgelegt; wiederverwendet wird nur eine Datei, die `state:antraege` schon nennt.
- **CONFORT 4** — „Zum Aktualisieren ziehen“: die fünf Wörter der Anzeige laufen über `tt()` (App nur Deutsch, `tt()` = Identität, kein Wörterbuch); AUS: die Wörter von gestern, unverändert.
- **CONFORT 5** — Urlaubs-Vorlage nicht lesbar → Meldung im Formular.
- **CONFORT 6** — Check-in (Anträge): Doppeltipp = ein Schreiben.
- **CONFORT 7** — „Änderung beantragen“: keine Fehlermeldung vor der ersten Eingabe.
- **CONFORT 8** — „Meine Meldungen“: nach maId der Sitzung, Name nur für Meldungen ohne maId.
- **CONFORT 9** — „Antrag zurückziehen“: der Rückzug bleibt bis zum Neuladen der Liste sichtbar.
- **CONFORT 10** — Zurück-Taste des Telefons schließt das Antragsformular (MaC2Antrag).

Kein Recht, kein Server, keine Lohnberechnung berührt.

## Prüfungen unter AN (08.12)

- **Bänke AN**, UTC und Europe/Berlin: dieselbe Auswahl wie AUS, mit der Karte `{"ma:audit_fix_1208":"an"}` zu Beginn jeder Datei.
- **CSS AN**: betroffene Bildschirme bei 440 und 1280 px, hell und dunkel; kein waagrechtes Scrollen.
- **Lohn**: kein Punkt unter dem Schalter liest oder schreibt Lohn, Ist-Zeiten, Abwesenheits-Konten oder `zeitbefund`/`abrechnung`. Unter AN ändert sich kein Lohnbetrag.
- **Leerzählung (was das Umlegen an Daten ändert)**: das Umlegen selbst schreibt **nichts**: keine Migration, kein Nachtrag, keine Glocke, keine Aufgabe. Es wirkt nur auf neue Gesten (neuer Antrag, neues Hochladen, neuer Rückzug). Zu erwartende Mengen, nur lesend und nur Zählungen:

```sql
-- offene Anträge, deren nächste Geste die neuen Wege nimmt (nur Anzahl)
select count(*) from jsonb_array_elements(coalesce((select value from public.app_state where key = 'state:antraege'), '[]'::jsonb)) a
 where a->>'status' = 'eingereicht';
```

## Umlegen (Staging zuerst)

```sql
update public.app_config set value = value || '{"ma:audit_fix_1208":"an"}'::jsonb where key = 'read_from';
```

## Zurück (sofort)

```sql
update public.app_config set value = value - 'ma:audit_fix_1208' where key = 'read_from';
```
