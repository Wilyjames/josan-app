# H2-ter — phrases neuves (par `tt()`, sans registre)

Accordées par le coordinateur (session_016ocQJaH35WqXWHrxctauHm), message du 06.11.2026 ~19:16 (UTC+1), en
réponse au plan `350bfaf31`. Le Wortlaut (`docs/ANFORDERUNGEN-WORTLAUT.md`) n'est pas touché : il ne consigne
que les exigences reçues de le propriétaire (décision du coordinateur de 16:03).

| Cause (`geparkt.ursache`) | Phrase | Où |
|---|---|---|
| `konto_unbekannt` (points 2, 3) | « Ohne angemeldetes Konto gespeichert — bitte prüfen » | `src/lib/kollisionsText.js`, `KONTO_URSACHE` (haltZeile) |
| `konto_rueckkehr` (point 1) | « Gespeichert, als ein anderes Konto angemeldet war — bitte prüfen » | idem |
| `teil_umfang` (point 4) | « Nur ein Teil war sichtbar — bitte prüfen » | idem |
| (H2-bis tour 8 · mi-c, `coord/h2-bis` 6d095f76b) | « Deine Version ist als Datei gesichert. » | `src/lib/ausstandDatei.js`, `kollegenVersionBehalten` (boîte qui suit « Meine Version als Datei sichern ») |
| (H2-bis T8 mineurs · mi-T8-3, c72bc5ab0) | « Deine Version ist als Datei gesichert — nichts wurde verworfen » (+ la cause précise du refus entre parenthèses, par `tt()`, t8m-mi-1) | `src/lib/ausstandDatei.js`, `GESICHERT_NICHTS_VERWORFEN`, `gestenMeldung` |

Réutilisées de l'existant (8a) : « Prüfen & senden », « Gesendet », « nicht gesendet ». (H2-bis tour 8) : « Nichts wurde
verworfen » pour l'échec de « Version des Kollegen behalten ».
