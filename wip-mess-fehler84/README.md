# FEHLER 84 — Mess-Werkzeug (NICHT MONTIEREN)

Dieser Zweig `wip/k4-fehler84-bau` ist **keine Abhilfe** und gehört in **keinen Zug**.
Er sichert nur das Mess-Werkzeug von K4-FEHLER84-BAU, damit ein Nachfolger die
Zahlen aus #43 6542552024 und 6542593190 in Minuten nachfahren kann statt sie
neu zu schreiben.

**Die Abhilfe liegt auf `fix/fehler84-chat-bilanz-probe`** (ein Commit über
`6da8927e0`, nur `src/__tests__/gpt-retest/retest-chat-bilanz-pglite.test.js`).
Dieser Zweig hier trägt denselben Commit plus diesen Ordner — er darf den
geprüften SHA `10bdcde4579781aa39daf05cb8b3a4e89dec3efd` nicht ersetzen.

Alle Skripte sind **nur lesend** gegen ein eigenes PGlite, schreiben nichts nach
außen, legen keinen Schalter um und fassen keine Migration an.
Aufruf jeweils aus dem Wurzelverzeichnis des Klons: `node wip-mess-fehler84/<datei>`.

| Datei | Was sie messen | Belegt in |
|---|---|---|
| `mess.mjs` | Die Matrix **vorher/nachher** `20261031127000`: was liest jedes Profil an `chat:konv:*`, `konversationen`, `nachrichten` — und bei welchem Profil die Mutationsprobe (`chat_faden_bilanz` → `SECURITY DEFINER`) anschlägt. Ohne Argument beide Bäume; `--nur-vorher` / `--nur-nachher` einzeln. | 6542552024 §② |
| `rechte.mjs` | Die ganze `app_state_lesematrix` des Zugkopfs und `authorize(<permission>)` je Profil — die Tafel, aus der die benannte Erlaubnis des Dekors gewählt ist. | 6542552024 §④ |
| `sperre.mjs` | Dass eine scharfe Lesematrix-Zeile auf **einen** Chat-Faden wirkt: 7 Profile lesen 4 Fäden, 9 lesen 3. Dazu `app_state_grundschluessel`, `app_state_ist_personal`, `app_state_ist_lohn` für so einen Schlüssel. | 6542552024 §④ |
| `richtung.mjs` | Die dritte Frage, die FEHLER-1 offen gelassen hat: die `if not`-Liste ist intakt (MA liest `state:msgs` nicht), **aber** `chat_faden_bilanz` liest nur `chat:konv:%` (`20261030390200_ext32:66`), also taugt so ein Schlüssel nicht als Ersatz-Vorbedingung. | 6542593190 §② |

Profile in den Skripten: die 15 Dispo-Profile, `mitarbeiter` (MA-Sitzung),
`ma_ohne_konv` (MA ohne Konv-Zugehörigkeit), `ohne_profil` (`auth.users` ohne
`profiles`-Zeile), `anon`. Erfundene Daten, wie der Kopf der Bank.
