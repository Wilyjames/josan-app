# KERN-Runbook · Umzug „eine Zeile je Domäne“ (K1-UMZUG-U1)

Zentrales Runbook für alle U-Lose, die ihre Domäne am KERN anmelden (`kv_zeilen_setzen`,
`zeilenDomaeneAnmelden` / `zeilenTuerSetzen`). Die Los-Runbooks (`umzug-u5.md`, `umzug-u6.md`,
`umzug-u7.md`, …) verweisen für Abnahme, Rücksprung und Sonderfälle auf diese Datei.

Schalter je Domäne: `app_config.read_from["schreib_zeile.<domäne>"] = "ein"`. Standard ist AUS:
Ohne den Eintrag schreibt der Client wie heute, und der Server antwortet `'aus'`.

## 1. 24-h-Abnahme: maßgebliche Messungen

Maßgeblich für die 24-h-Abnahme sind **nur**:

- `kv_lese_paritaet` (Spiegel) = 0 für die Schlüssel der Domäne;
- `system.ausstand_*` (wartende, abgebrochene und zurückgehaltene Schreibungen) für die Schlüssel der Domäne = 0.

`kv_zeilen_paritaet('<domäne>')` dient **nur der Anzeige**. Es sperrt nicht und löst keinen
Rücksprung aus. Grund: Rückfall- und Teilsicht-Wege schreiben bewusst nur den ganzen Wert:
- ZEILE_BLOB ohne erkennbare Basis;
- Struktur, die sich nicht als Einträge ausdrücken lässt;
- fehlende RPC;
- die MA-Eigen-Wache.

Seit KERN v2g (Migration `20261031161800`) zieht der Server die Zeilen bei solchen Schreibungen
unter EIN nach (Auslöser `trg_97_u1_kv_zeilen_blob`). Ausnahmen sind Domänen mit eigener Tür
(`kv_zeilen_domaenen.tuer`) und Formen außerhalb von liste/objekt/wert. Aussagekräftig ist
`kv_zeilen_paritaet` vor allem direkt nach `kv_zeilen_rueckfuellen('<domäne>', true)`.

Eine Abweichung in `kv_zeilen_paritaet` bei `kv_lese_paritaet` = 0 und `system.ausstand_*` = 0
ist **kein** Rücksprunggrund.

## 2. Vor dem Einschalten

1. Vorschau: `select public.kv_zeilen_rueckfuellen('<domäne>', false);` zählt gelesen, neu und bereits.
2. Rückfüllen, nur als Eigentümer (SQL über die Management-API, nicht mit service_role):
   `select public.kv_zeilen_rueckfuellen('<domäne>', true);`
3. Anzeige: `select public.kv_zeilen_paritaet('<domäne>');` direkt danach (siehe 1.).

## 3. Rücksprung

- **Schalter:** `schreib_zeile.<domäne>` aus `read_from` entfernen. Der Server antwortet sofort `'aus'`.
  Clients gehen spätestens beim nächsten Konfig-Lesen den heutigen Weg. Wartende Zeilen-Gesten
  gehen dann als ganzer Wert mit CAS.
- **Server, nur bei Bedarf und in dieser Reihenfolge:**
  - 161800 → `kv_zeilen_setzen`/`kv_zeilen_buchen`/`kv_zeilen_stand` aus 161700/161500/161300
    einspielen, dann `drop trigger trg_97_u1_kv_zeilen_blob on public.app_state`;
  - 161700 → `kv_zeilen_setzen` aus 161600;
  - 161600 → aus 161500.
  Jede Migration nennt ihre Rücknahme im Kopf.

## 4. Was über die Tür geht und was als ganzer Wert

| Geste | Weg |
|---|---|
| Wert aus einer Lesung gebaut (flache Kopie, `{ ...alt, x }`, `liste.map(...)`, `[...alt, neu]`) | Tür, Diff gegen die **Erzeugungsbasis** (die Lesung, aus der die Objekte stammen) |
| Einträge sind einfache Werte (Text/Zahl; `state:conf`, `state:wa`, `state:hinweise`, Listen von Texten) | Tür gegen den zuletzt gelesenen Stand, außer eine berührte Zeile wurde in den letzten 120 s von jemand anderem geändert: dann **benannte Kollision** „mehrdeutig“, nichts geschrieben |
| **Wiederherstellung aus einer Datei** bzw. ein ganz neu gebauter Wert (keine gelesenen Knoten, tiefe Kopie) | **ganzer Wert mit CAS** (Deploy-Entscheid c1b). Kein Verlust; eine Kollision kommt über den CAS des Schlüssels. Abweichend vom Auftrag „Backup unter EIN kein Blob“, von Deploy angenommen |
| leerer neuer Wert | ganzer Wert mit CAS (bewusst) |
| mehr als 200 Änderungen, nicht ausdrückbare Struktur, RPC fehlt | ganzer Wert mit CAS (heutiger Weg) |

Idempotenz: „steht schon so da“ gilt nur für **dieselbe Geste** (Kennung `geste` an der Zeile;
Antwort nach dem Commit verloren). Zwei verschiedene Gesten mit gleichem Ergebnis (Bestand 5→4
zweimal) laufen in den CAS. Die zweite kollidiert.

Write-Skew: Eine Regel über mehrere Einträge schickt Prüfzeilen mit,
`sSet(key, wert, { pruefen: [{ teil, id, alt? }] })`. Das ist ein CAS ohne Schreiben. Eine Regel über
alle Einträge eines Teils braucht eine Wächter-Zeile, die jede Geste schreibt, oder den BLOB-Teil.

## 5. Bekannte Grenzen

- Ein React-Stand, der älter ist als 120 s und den keine Lesung aufgefrischt hat, mit einfachen
  Werten: Er wird nicht als mehrdeutig erkannt.
- Nach einer Auslöser-Umschreibung bucht die generische Tür die Zeilen aus dem gesendeten Wert.
  Das ist bekannte Drift, siehe 1.
