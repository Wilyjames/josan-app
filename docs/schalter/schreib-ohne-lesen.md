# Schalter `schreib_ohne_lesen` — kein Schreiben über einen Stand, den diese Sitzung nie gelesen hat

LOT G 2 · 11.11.2026 · nur Client (`src/supabase.js`), keine Migration. Inventar 10.11, B1 und B2.

## Was der Schalter tut

`app_config.read_from["schreib_ohne_lesen"] = "refus"`

| Zustand | `window.storage.set(key, value)` **ohne** Erwartung (Version unbekannt) |
|---|---|
| fehlt / jeder andere Wert (**Standard, AUS**) | wie heute, bytegleich: die Version wird nachgelesen und der CAS darauf gesetzt (B1 — der Wert wurde nie auf dem Serverstand aufgebaut); ein Schlüssel „à part“ (`EIGEN_SCHLUESSEL`) geht als nackter `upsert` raus (B2). |
| `"refus"` | Schlüssel, den diese Sitzung **nie erfolgreich gelesen** hat (`get` / `getViele`), dessen Zeile aber **existiert** → **Kollision** mit `serverStand` (Wert, Version, Zeit) und Marke `ohneLesen`. Nichts wird geschrieben. Steht am Server schon genau derselbe Wert → Erfolg ohne Schreiben. Gilt auch für Schlüssel „à part“, wenn das Konto die Zeile sieht; ist die Zeile für das Konto verborgen (Mitarbeiter), bleibt der bisherige Weg (upsert → 403 → Teil). |

Unverändert in beiden Zuständen: gegebene Erwartung (CAS auf die gegebene Version), Schlüssel fehlt (insert), gelesener Schlüssel ohne Version (Zusatz ① vom 03.11), `leseGefallen` (H2), Schlüssel „eine Einheit = ein Schlüssel“ (`file:`, `foto:`, `geo:`, `geoadr:`, `route:`, `backup:`).

Was der Aufrufer sieht: dieselbe Kollision wie bei jedem anderen überholten Schreiben — ein Repository (`sSeriell`) liest neu und spielt den Geste auf dem frischen Stand nach; ein nackter Setter bekommt die Meldung „Ein anderes Gerät war schneller …“ und die Ansicht wird aktualisiert. Nie mehr ein stilles Überschreiben.

## Warum ein Schalter

Frage 8 des Inventars: ein Import oder eine Wiederherstellung könnte sich auf das blinde Schreiben verlassen. Gelesen: `lib/backup.js` und `lib/dispoImport.js` lesen jeden Schlüssel, bevor sie ihn schreiben — aber das ist am Schirm zu belegen, bevor Produktion umgestellt wird.

## Einschalten

1. Staging: `update public.app_config set value = value || '{"schreib_ohne_lesen":"refus"}'::jsonb where key = 'read_from';`
2. Am Schirm durchspielen (jeweils ohne rote Meldung): Excel-Import einer Woche, Backup erstellen, Wiederherstellung in Staging, Werksreset-Vorschau, Foto/Datei hochladen und ersetzen, erster Start eines frischen Browsers (leerer Speicher) mit sofortiger Eingabe.
3. 24 h beobachten: neue Kollisionen (Konsole `[storage]`, Kollisions-Spur falls eingeschaltet) auf Schlüsseln, die vorher nie kollidierten — jede ist entweder ein echter Fund (blindes Überschreiben verhindert) oder ein Weg, der vorher lesen muss.
4. Produktion: dieselbe Zeile. Wirkt ohne Deploy (Karte wird alle 5 Minuten neu gelesen).

## Zurück

`update public.app_config set value = value - 'schreib_ohne_lesen' where key = 'read_from';` — nichts nachzuspielen.

## Grenze, offen gesagt

Eine Datenbank ohne Spalte `version` behält den nackten `upsert` (in Produktion gibt es die Spalte). Ein gelesener, aber veralteter Stand ohne mitgegebene Version (Zusatz ①) bleibt wie am 03.11 entschieden.

## Bank

`src/__tests__/lot-g-1111/schreib-ohne-lesen.test.js` (echtes supabase.js + storage.js; AUS = Zeuge des heutigen Verhaltens, EIN = Kollision).
