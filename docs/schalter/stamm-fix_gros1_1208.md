# Schalter `read_from["stamm:fix_gros1_1208"]` — Korrekturen aus der Lektüre gros-1 (Stammdaten, Lohn-Bildschirm)

M3, 08.12.2026, Branch `m3/fix-gros1-1208` (Basis b27562e58a). Nur Client, keine Migration, kein Edge.
Quelle : `bus/travail/M3/AUDIT-COMPLET-1208/gros-1.md` (Befunde zu StammdatenSchirm.jsx und LohnBereich.jsx ;
FuhrparkBereich.jsx gehört einem anderen Lot).

**Kein Lohnberechnung ändert sich.** `src/lib/lohn.js` und `src/modules/lohn/logic.js` sind unberührt
(`git diff --quiet b27562e58a -- src/lib/lohn.js src/modules/lohn/logic.js`). Der Schalter wirkt nur auf
Bildschirm, Exporte, Rechte am Bildschirm und Verlauf-Einträge.

## Werte

| Wert | Verhalten |
|---|---|
| fehlt / alles ausser `"an"` (**Standard: AUS**) | wie vorher, Byte für Byte (Bank: md5 der gerenderten Lohn-Schirme = Basis). |
| `"an"` | die Korrekturen unten. |

## Was AN ändert

| Nr | Datei | Verhalten unter AN |
|---|---|---|
| 2 | StammdatenSchirm | Scheitert die Kaskade nach dem Entfernen eines Mitarbeiters (Dokumente, Nachweise, Auto, Bett), sagt ein roter Toast « Mitarbeiter entfernt, Dokumente NICHT archiviert: … ». |
| 9 | StammdatenSchirm | Sperrregel : die Stammdaten werden nach dem Schreiben neu gelesen ; hält der Server die Regel nicht, kein « N Mitarbeiter neu gesperrt », keine Glocken, roter Toast. |
| 12 | StammdatenSchirm | Eigene Funktion « × » : Rückfrage mit Code und Zahl der Schichten im Plan ; Katalog und Verlauf erst nach dem gelesenen Schreiben. |
| 13 | StammdatenSchirm | Urlaub/J. : erst die Fiche ; das Urlaubskonto nur, wenn die Fiche geschrieben ist ; sein Fehler als Toast. |
| 31 | StammdatenSchirm | Vorschau-Horizont : Feld mit Übernahme beim Verlassen (GeduldigesFeld), gelesenes Schreiben, Verlauf-Zeile `regeln_geaendert`. |
| 3 | LohnBereich | PDF und Excel des Lohn-Monats fragen wie CSV/DATEV/Gesamt nach der Abweichung zum Abschluss (AUD-D16-G5-001). |
| 4 | LohnBereich | Mitarbeiter-Verlauf : PDF (Vorlage), Übersicht, CSV nur mit `lohn_export`, sonst « Export nur für die Lohnbuchhaltung ». |
| 5 | LohnBereich | CSV des Verlaufs mit Netz (try/catch, « Export fehlgeschlagen »). |
| 6 | LohnBereich | Die vier CSV-Exporte (Monat, DATEV, Gesamt, Verlauf) schreiben Export-Spur und Datencenter-Ablage erst nach der Auslieferung ; abgebrochenes Teilen = keine Spur. |
| 7 | LohnBereich | Konditionen « Aktiv », « gültig ab », Absenz-Kästchen, « Standard », Pausenstufe hinzufügen/entfernen : Verlauf erst nach gelesenem Schreiben (`geprueftSchreiben`). |
| 10 | LohnBereich | Öffnet ein Link einen Monat ausserhalb der Leiste, führen beide Pfeile zum nächsten angebotenen Monat. |
| 14 | LohnBereich | Konditionen (Absenzen, Automatischer Lohn — Regeln, Pausenregeln) lesend ohne Recht `lohn`, mit dem Satz, der das Recht nennt. |
| 15 | LohnBereich | DATEV-Sentinel : Zeilen je Lohnzeile statt je Name (keine falschen `lohn_cent` bei Namensgleichen). |
| 16 | LohnBereich | « ⏳ wird gesendet » je Freigabe-Id statt je Name. |
| 17 | LohnBereich | « unbezahlt (kein Vertrag) » liest den Vertrag der Fiche der Zeile (`A.maId`). |
| 18 | LohnBereich | Lohn freigeben und die fünf Exporte des Monats : ein Geste zur Zeit (Doppelklick wird verschluckt). |

Keine Ausnahme ohne Schalter : kein Befund war ein Absturz oder eine Sicherheitslücke im Sinne des Briefs
(n°4 und n°14 sind Bildschirm-Rechte ; der Server bleibt die Tür).

## Bänke
`src/__tests__/fix-gros1-1208/` : `helfer.test.js` (reine Helfer, `src/lib/fixGros1.js`), `lohn-schirm.test.jsx`
(Render AUS/AN, md5 AUS = Basis), `stamm-schirm.test.js` (Formen).

## Liefer-Zustand : AN (Regel der Inhaberin, 08.12)
Der Schalter wird mit der Pose eingeschaltet ; AUS bleibt der Rückweg.
- **Lohn unter AN** : kein Betrag ändert sich. Keine Eingabe der Berechnung wird verändert (lohn.js, lohn/logic.js
  unberührt) ; die Schreibwerte der Konditionen sind dieselben, nur der Verlauf-Eintrag wartet auf das gelesene
  Schreiben ; die Pausenregel geht wie vorher sofort an `setPausenregel`. Bank : `lohn-schirm.test.jsx` « PAIE » —
  Lohn-Monat und Verlauf der Lohnbuchhaltung sind unter AN Byte für Byte der AUS-Render (Euro, Stunden).
- **Was das Einschalten an Daten ändert** : nichts. Reiner Client ; das Umlegen schreibt keine Zeile, keine Glocke,
  keine Aufgabe. Es ändert nur, was Profile ohne `lohn_export` (Verlauf-Exporte) bzw. ohne `lohn` (Konditionen)
  am Bildschirm tun können — heute praktisch der Teamleiter unter `lohn:teamleiter_lesen` und jedes Profil, dem
  « Module je Profil » `lohnauto` gibt. Zählung (nur lesend, nur Zahlen) : `zaehl.sql` im Bericht M3 gros-1 —
  Profile je Rolle, Stand von `lohn:teamleiter_lesen`, eigene Funktionen, Namensgleiche.

## Umlegen (zuerst Staging, dann Prod)
```sql
update public.app_config set value = value || '{"stamm:fix_gros1_1208":"an"}'::jsonb where key = 'read_from';
```
## Zurück
```sql
update public.app_config set value = value - 'stamm:fix_gros1_1208' where key = 'read_from';
```
