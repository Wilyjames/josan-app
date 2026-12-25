# Sätze der Einsatzleitung zum Plan (A1, 25.12.2026)

`plan-einsatzleitung.jsonl` : Lernstoff für den Leser von MA-1. Eine Zeile, ein Satz, so wie man ihn tippt oder sagt. Alle Namen und Baustellen sind erfunden.
Ein Fünftel, ausgelost, liegt nur bei Z0. Es steht nicht in diesem Repository.

`{ "satz": "…", "auftraege": [ { "ziel": ["po_ein"], "felder": { "wer": "bruno", "wann": "di", "wo": "testdorf" } } ] }`

- `auftraege` : meist einer ; mehrere, wenn der Satz mehrere enthält, in der Reihenfolge der Rede.
- `ziel` : Nummer im Katalog (`katalog-wily-1224.json`) oder Geste des Plans (`po_…`, `planOrdres.js`). Mehrere Nummern : jede davon ist richtig.
- Mehrere Werte in einem Feld : mit Komma. `ALLE` : alle dort Eingeplanten, bei `wo` alle Baustellen.

| Feld | Bedeutung |
|---|---|
| `wer` / `statt` | die Person, die kommt oder gemeint ist / die Person, die geht oder ersetzt wird |
| `wann` / `von_tag` | der Tag, `mo` bis `so`, `mo-mi`, `heute`, `morgen`, `30.12.`, `nächste woche`, `kw53` ; `mo+3` : drei Tage ab Montag / der Tag, von dem verlegt oder kopiert wird |
| `offen=ab` / `bis` | « ab Montag » ohne Ende / das gesagte Ende |
| `wo` / `von` | die Baustelle, um die es geht oder wohin / die Baustelle, von der jemand kommt |
| `anzahl` / `weniger` | so viele Posten oder Personen / so viele weniger |
| `funktion` / `vorher` | `SI` `SA` `SAS` `BÜP` `HELFER` / die Funktion davor |
| `zeit` | `7-15` ; `7-` nur Beginn ; `-12` nur Ende |
| `um`, `richtung`, `teil` | Minuten ; `früher` `später` `länger` `kürzer` ; nur `beginn` oder `ende` |
| `schicht` | `N` Nacht, `F` früh, `S` spät |
| `grund`, `einplanen` | der gesagte Grund ; `ja`, wenn der Ersatz gleich eingeplant werden soll |
