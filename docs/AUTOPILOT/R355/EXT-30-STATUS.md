# EXT-30 · Audit 26.10 · P01, P05, P12, P13, P16 · Status auf 8b5fefa15

Zuordnung der IDs: BEFUNDE-39.txt trägt nur A01 als Kennung; P01 = 5. Befund
(nach den vier A-Befunden), fortlaufend. Probe: P17 = ladeplan (Boot, EXT-27).

| Befund | Inhalt | Status | Beleg (Fix) | Bank (grün auf 8b5fefa15) |
|---|---|---|---|---|
| P01 | planFolger liest state:dokumente je Aufruf | erledigt | 698f84af8, bd0aa6167, 1fd2766b0 (R3.5) | r35-planfolger-auf-koepfen, r35-planfolger-ohne-planrecht, perf-wp2-planfolger-liest-einmal, r34-koepfe-teilen-mit-planfolger, w2-planfolger-und-schirm-eine-fassung, r33/r34-planfolger-* |
| P05 | Dispo-Badge liest den ganzen Katalog, Spiegel neu geschrieben | erledigt | 93c58d5fe (W2: Zähler per Kopf, spiegelGelesen), ee7761049 (R3.4: serverseitig gezählt) | w2-dokumente-p05-p09, r34-badge-ohne-katalog, ext17-kopfstand-client |
| P12 | Statistik/Lohn lesen Verwaltung unter eigenen Schlüsseln | erledigt | 5f7516042 | w2-p12-die-quelle-hat-einen-cache |
| P13 | Datencenter lädt 16 Quellen je Signal | erledigt | W2-SAMMLER (540415b60 ff.) | w2-p13-eine-quelle-liest-sich-allein |
| P16 | RichtigstellungMarke/Erfahrung lesen das ganze Archiv | erledigt | a5d11f685, f89fd11ff | w2-p16-das-archiv-liest-gezielt, agenten-spur-verlauf-kern |

Lauf: 15 Testdateien, 118 Tests, EXIT=0. Kein Code geändert, keine Migration.
Zeilen: App.jsx 22520, styles.js 21440, roles.js 1901 (unverändert).
