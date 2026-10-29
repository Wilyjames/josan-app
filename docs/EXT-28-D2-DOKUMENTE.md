# EXT-28 · D2 dokumente: ein Dokument (und seine Kette) aus der Tabelle

K3-D2, 29.10.2026. Auftrag: Koordinator, #20 6491415913. Zweig `ext/d2-dokumente`, Basis `ext/storage-s1` @ `439cca276`. Ausgangspunkt war `docs/EXT-28-STORAGE.md` §5.

Kein Schalter, kein Deploy, kein Recht geändert. Ohne `read_from["kvs:dokumente"]` bleibt alles beim KV (Standard `kv`).

## Bestand vorher (S1)

- **Spiegel:** `ausgangsdokumente` (`kvs_dokumente`, trg_95; inkrementell seit R3.3.2), dazu die Parität `kvs_dokumente_paritaet()`. Daran ändert D2 nichts.
- **Lesetür:** `kv_tabellen_lesen` sperrt dokumente (`kvLeseQuellen.js`, `sperre`: „Wert zu groß“).
- **Funktion `dokument_lesen` (20261031010100):** Sie las den Spiegel, sobald `kv_spiegel_an('dokumente')` galt.
  - Es gab keinen Lese-Schalter.
  - Bei einem notierten Spiegelfehler fiel sie nicht auf den KV zurück.
  - Sie maß keine Abweichungen.
  - **Befund:** Eine im Spiegel zurückgebliebene Zeile wurde still ausgeliefert (Bank ① ②, rot auf 010100).

## Was D2 setzt

**Migration `20261031021000_ext28_d2_dokument_schalter.sql`**

`dokument_lesen(p_id, p_demo)` folgt jetzt `read_from["kvs:dokumente"]`, nach der Regel von `kv_tabellen_lesen`:

| Modus | Ergebnis |
|---|---|
| `kv` (Standard) | Fiche aus dem KV |
| `dual` | Fiche aus dem KV; die Spiegelzeile wird verglichen. Eine Abweichung kommt einmal je Version in `kv_lese_abweichungen`, Schlüssel `state:dokumente#<id>`, ohne Wert |
| `tables` | Spiegelzeile. Rückfall auf den KV, wenn der Spiegel aus ist, wenn seit `kv_lese_quellen.quittiert_am` ein Spiegelfehler notiert ist, oder wenn die Fiche im Spiegel fehlt |

- **Rechte:** wie beim KV.
- **Eigene Teilsicht:** Die Teilsicht (`app_state_eigen_lesen`) kommt nie aus dem Spiegel.
- **demo:** immer aus dem KV.
- **Version:** die Version des KV-Schlüssels. Der CAS beim Schreiben bleibt der des KV.
- **Volatilität:** VOLATILE, wegen der Notiz im Modus `dual`. Deshalb steht sie in `leseAufrufe.js` unter `VOLATILE_LESER`.

`dokument_kette_lesen(p_wurzel, p_demo)` ist neu: die Versionskette einer Wurzel, also das, was `MaDokument` heute über `versionsKette` aus dem Katalog zieht.

- Gleiches Recht, gleicher Modus, gleicher Rückfall. Ist die Kette im Spiegel leer, liest `tables` den KV (Abweichung `fehlt`, falls der KV sie trägt; PRÜFER-4 D2-K1).
- Im Spiegel über den Index `(wurzel, version)`.

**Client `src/lib/dokument/einDokument.js`:** `einDokument.lesen(id)` / `.kette(wurzel)`.

| Modus | Verhalten |
|---|---|
| `kv` | Katalog, 0 Serveraufrufe |
| `dual` | Katalog maßgeblich; der Server wird verglichen (Inhalt, Schlüsselreihenfolge egal); Abweichungen und Fehler werden gezählt |
| `tables` | Server; bei Fehler Rückfall auf den Katalog |

Noch hängt keine Ansicht daran, `App.jsx` bleibt zeilenneutral.

**Retest `scripts/w4-storage/retest-d2-dokumente.mjs`:** Er liest nur und läuft nur gegen Staging (Erlaubnisliste, sonst EXIT 2).

- **16 Rollen über den echten Weg des Moduls:** Eine Stichprobe von Fiches und Ketten, je gleich „heute“. „Heute“ ist der KV unter der RLS des Kontos, sonst seine Teilsicht. Geprüft werden dabei die Version und der Server-Modus.
- **Rückweg:** Modus `kv` mit 0 Serveraufrufen.
- **`--paritaet`:** braucht `KEY_STAGING` aus der Umgebung. Prüft `kvs_dokumente_paritaet()` auf 0 und zählt die Notizen.

## Ablauf für den Deploy-Agenten (je Schritt mit Inhaber-OK)

1. Migration `20261031021000` auf Staging einspielen. Ohne Schalter ändert sich nichts, der Client ruft die Funktionen nicht auf.
2. Spiegel prüfen:
   - `select public.kvs_dokumente_paritaet()`: fehlt/überzählig/abweichend = 0;
   - sonst `kv_spiegel_angleichen('dokumente', true)`;
   - danach `quittiert_am` für dokumente setzen (`kv_lese_quellen`).
3. `read_from["kvs:dokumente"] = dual` setzen (`scripts/w4/lese-schalter.mjs`), dann `retest-d2-dokumente.mjs --modus dual --paritaet` → EXIT 0, Notizen 0.
4. `tables` setzen → `--modus tables --paritaet` → EXIT 0.
5. Rückweg: den Schalter entfernen → `--modus kv` → EXIT 0, 0 Serveraufrufe.
6. Prod genauso, erst nach dem Inhaber-OK.

**Rollback:** `20261031010100` erneut einspielen und `drop function dokument_kette_lesen(text, boolean)`. Ohne Schalter ist der Zustand ohnehin `kv`.

## Bänke

| Bank | ohne Fix | mit Fix |
|---|---|---|
| `ext28/d2-dokument-schalter-16-pglite` | EXIT 1 (61 rot / 109); D2-K1: EXIT 1 (1 rot) | EXIT 0 (110/110) |
| `ext28/d2-retest-16-pglite` | EXIT 1 (2 rot / 7: Vergleich hing von der Schlüsselreihenfolge ab) | EXIT 0 (7/7) |
| `ext28/d2-ein-dokument-modul` | Modul fehlt | EXIT 0 (12/12) |
| `r34-lese-aufrufe-pglite` | EXIT 1 (② die zwei neuen volatilen Leser) | EXIT 0 (4/4) |
| `ext28/dokument-lesen-16-pglite` (angepasst: ② mit Schalter `tables`, VOLATILE) | — | EXIT 0 (21/21) |
| `w2/m02-manifest-rekonstruktion-pglite` (Manifest `ausstehend.20261031021000`) | EXIT 1 | EXIT 0 |

## D2 ①: CAS je Fiche (#20 6492572997)

**Migration `20261031022000_ext28_d2_cas_je_fiche.sql`**

- Schalter `read_from["dokumente:cas"] = "fiche"`. Ohne ihn gilt der CAS des Schlüssels wie heute.
- Mit Schalter schreibt `dokument_setzen` bzw. `dokumente_entfernen` auch dann, wenn sich die Schlüsselversion bewegt hat, auf die aktuelle Version. Bedingungen:
  - die Fiche existiert;
  - sie und ihre ganze Kette sind seit `p_version` unverändert (`ausgangsdokumente.kv_version`);
  - die Strukturfelder bleiben gleich (Kasten, A-Nummer, anr, Kette, Zeitraum);
  - der Spiegel ist gesund.
- Sonst `kollision` wie bisher.
- Antwort: `cas: 'fiche'`. `storage.js` liest den Schlüssel dann neu.
- Muster für andere Domänen: `docs/MUSTER-CAS-JE-EINTRAG.md`.

**Ablauf für den Deploy-Agenten** (je Schritt mit Inhaber-OK):

1. Migration `022000` einspielen; der Frontend-Stand reicht `cas` durch.
2. Voraussetzung: Spiegel dokumente gesund (Parität 0, `quittiert_am` gesetzt).
3. Auf Staging `read_from["dokumente:cas"] = "fiche"` setzen und die Kollisions-Messung (K3-KOLLISION-SPUR) vorher/nachher fahren.
4. Rückweg: den Schalter entfernen.

## D2 ②: Ansichten

`MaDokument` und `DokumentAnsicht` lesen über `useEinDokument` (`src/lib/dokument/useEinDokument.js`):

| Modus | Verhalten |
|---|---|
| `kv` | nichts, keine Aufrufe |
| `dual` | Katalog, gemessen in `einDokument` |
| `tables` | Fiche und Kette vom Server; sonst das, was der Host übergibt |

Zeilen: App.jsx, styles.js, roles.js, MaDokument.jsx und DokumentAnsicht.jsx bleiben unverändert in der Länge. `App.jsx` lädt den Katalog weiterhin. Die Ersparnis kommt erst, wenn der Host ihn in `tables` nicht mehr lädt; das wäre ein eigener Schritt.

## Offen (nicht in D2)

- **Host in `tables` ohne Katalog:** `App.jsx` `maDokumente` und die Postfach-Listen laden den Katalog weiterhin.
- **Kosten in `dual`:** Je Öffnen wird die ganze KV-Liste serverseitig geparst, so wie heute beim Katalog. In `tables` nicht.
