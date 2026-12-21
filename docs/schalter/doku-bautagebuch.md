# Runbook · Schalter `doku:bautagebuch` — Bautagebuch der Baustelle (T48)

12.11.2026. Migration `20261113432760_t48_bautagebuch_eintrag.sql`, Client `src/modules/bautagebuch/`.
Bänke: `src/modules/bautagebuch/__tests__/t48-bautagebuch-pglite.test.js` (Server, 7) und
`t48-bautagebuch-client.test.jsx` (Client, 7).

## Was der Schalter tut

`read_from["doku:bautagebuch"] = "an"` schaltet das Bautagebuch der Baustelle ein:

- **Sakra (MA-App, Heute)**: auf SEINER Schicht der Knopf „📓 Bautagebuch“ — Wetter, Temperatur, Leistung,
  Behinderungen, Mängel, Fotos (bis 6), Personal (aus dem Plan, änderbar). Ohne Netz bleibt der Eintrag auf dem
  Gerät und wird bei Netz gesendet; Fotos ohne Netz werden nicht hochgeladen („Fotos nachreichen“).
- **Jede Behinderung** geht als Meldung an die Einsatzleitung (`dispo:einsatzleiter`, eine Glocke je Behinderung,
  feste Id: kein Doppel beim erneuten Senden).
- **Büro (Dokumentation › Einsatzleitung)**: „Bautagebuch-Einträge der Baustellen“ je Baustelle und Tag, je Element
  die Box „an Auftraggeber freigeben“. Das Bautagebuch der Einsatzleitung zeigt alles; die Fassung
  „Für den Auftraggeber (PDF)“ NUR die freigegebenen Elemente (Fotos als Bild nur mit „mit Bildern“).

Rechte (alle bestehend, keins neu, keins entzogen):
- schreiben/lesen auf einer Schicht: der Sakra DIESER Schicht (`app_state_ma_sakra_der_schicht`, wie die Ist-Zeiten
  EXT-20) oder wer `baustellen.write` hat (Administrator, Geschäftsführung, Einsatzleitung, Einsatzplaner, Teamleiter);
- Liste und Freigabe: nur `baustellen.write`.
Die Baustelle liest der Server im Plan (`plan:week:<tag>`, Titel des Tages), nie vom Client.

Schalter AUS (Standard, kein Eintrag): jede RPC lehnt ab (42501); Knopf und Büro-Ansicht erscheinen nicht; der
Dokumentations-Leser fragt nicht; das Bautagebuch der Einsatzleitung ist Byte für Byte das von heute (Bank ①).

## Einschalten

Reihenfolge: Code in Produktion → Migration `20261113432760` Staging → Produktion → Schalter EIN → Beobachtung.
Der Client verträgt jeden Zwischenstand: ohne Migration lehnt die RPC ab (404/42883), die Feuille zeigt den Grund
und die Eingabe bleibt auf dem Bildschirm; ein Entwurf aus dem Funkloch wird beim Senden als „abgelehnt“ mit dem
Grund auf dem Gerät gezeigt, nie stumm verworfen.

```sql
update public.app_config set value = value || '{"doku:bautagebuch": "an"}'::jsonb where key = 'read_from';
```

Der Client liest `read_from` mit 5 Minuten Cache; der Server bei jedem Aufruf.

## Rücksprung

```sql
update public.app_config set value = value - 'doku:bautagebuch' where key = 'read_from';
```

Keine Daten nachzuspielen, nichts zu löschen: die Einträge bleiben in `bautagebuch_eintraege` (nie DELETE,
`archiviert_am`), unsichtbar bis zum nächsten EIN. Brouillons auf den Telefonen bleiben dort liegen und gehen beim
nächsten EIN raus (oder werden mit dem Grund „ausgeschaltet“ als abgelehnt angezeigt).

## Beobachtung (24 h)

- PostgREST `bautagebuch_schreiben`: 200 = geschrieben; 42501 = kein Sakra dieser Schicht / Schalter AUS;
  22023 = Form (die Wörter sind die des Bildschirms).
- `select count(*), count(*) filter (where verfasser_rolle = 'sakra') from public.bautagebuch_eintraege where erstellt_am > now() - interval '1 day';`
- Glocken `typ = bautagebuch_behinderung` bei `dispo:einsatzleiter`: eine je Behinderung.

## Was bleibt (Vorbehalte)

- Die Fotos liegen als `file:<id>` im Dateispeicher (`bautagebuch-<eintrag>-<element>`); ihr Lesen folgt den Regeln der
  Dateien, nicht `baustellen.write`.
- Die Feuille nutzt bestehende Klassen (`mx-seg`, `mx-lnk`, `mx-prof-add`); eine eigene Gestaltung gehört in
  `src/styles.js` (A).
- Ein Sakra schreibt nur auf einer Schicht, auf der er im Plan Sakra ist; ein Tag ohne Schicht hat kein Bautagebuch.
