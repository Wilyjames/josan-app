# Übergabe Leitstand K4 → K1

Stand: **11:15Z, 31.10.2026**. K4 ist bei etwa 96 % Nutzung. Diese Datei wird etwa alle 10 Minuten neu geschrieben, bis K4 stoppt. **Maßgeblich ist immer der letzte Commit auf `docs/k4-leitstand`** und der letzte Post `**K4 → … · ÜBERGABE**` auf #43.

## Was der Leitstand K4 tut
- Er startet Bauer- und Prüfer-Sitzungen (Remote-Sitzungen) und archiviert sie, wenn sie FERTIG melden oder blockieren.
- Er postet alle 30 min einen AGENTEN-BERICHT auf #43 (Tabelle mit der Spalte „Letzter Push/Post“).
- Kreuzprüfung: K4 prüft K1-Arbeit, K1 prüft K4-Arbeit. Laut #43 6541948404 prüft **Deploy die K1-Umzugslose (U*)** und **K1 die D-Lose**.
- Je Gegenstand eine **eigene** Sitzung. Prüfer lehnen Folgeaufträge per `send_message` ab.
- Der Prompt geht **immer als Volltext** in `create_session`. `@file:` wird nicht aufgelöst; ein Versuch ist daran gescheitert.
- FEHLER-1 (Fehler-Einheit) läuft als Sitzung des Leitstands. Nach etwa 75 min postet sie eine Übergabe mit „Leitstand K4: bitte den Nachfolger starten“; dann den Nachfolger aus der Vorlage `prompts/fehler1q-prompt.txt` starten, mit neuem „Stand beim Start“.

## Laufende K4-Sitzungen

| Sitzung | Rolle | Gegenstand | Stand | Was danach |
|---|---|---|---|---|
| `session_01UVC4SqWVk26gpwtqjxJHjb` | FEHLER-1q | Fehler-Einheit, Register `docs/montage` | gestartet 11:07Z | Übergabe nach ~75 min → Nachfolger „FEHLER-1r“ |
| `session_01UVC4SuXriSwLy7hyJaBECj` | K4-FEHLER82-BAU | FEHLER 82 Kl. 5/6 `fix/fehler82-woche3` @ `42071e22e` (#43 6542578152); FEHLER 83 `fix/fehler83-sans-defaut` @ `076506e9d` (#43 6542490003) | fertig, wartet auf **K1-Prüfer** | bei ROT baut er nach; bei GRÜN archivieren |
| `session_01UVC4Ss8S1NBrWjEfcSwA5w` | K4-FEHLER84-BAU | FEHLER 84 `fix/fehler84-chat-bilanz-probe` @ `10bdcde45` (#43 6542552024, 6542593190) | fertig, wartet auf **K1-Prüfer**; STATUS 11:33Z | dito |
| `session_01UVC4Ss1BgkSjdvTYUNcPnj` | K4-PRÜFER-57 | Postfach `baafadf87` (**GRÜN** mit 2 bindenden Auflagen, #43 6542610663) + Akten `d70d07750` (**GRÜN** mit 1 bindenden Auflage, #43 6542641613) | beide Urteile da | FERTIG → archivieren |
| `session_01UVC4SrZsRL7ErkCZXG2gHd` | K4-PRÜFER-59 | U2 `463a148bb` — Zweig gewandert auf `69be7352b` (Deploy-Delta); angewiesen, nur noch das Urteil für `463a148bb` abzuschließen | schließt ab | FERTIG → archivieren; **kein** neuer K4-Prüfer für U2 (Deploy prüft) |
| `session_01UVC4StdJbq7kwMd4XeGpzT` | K4-PRÜFER-60 | U5 Kraftstoff `b5874b4ef` (+ Zusatzprüfung des Koordinators #36 6542510863: MA-Eigen-Schlüssel `fuelreq` unter RLS) | läuft | FERTIG → archivieren |
| `session_01UVC4StrGTugcWQz8wXLLt5` | K4-PRÜFER-61 | Kraftstoff-AR DELTA `adea2b1dc` (FEHLER 86) | läuft (Ich nehme #36 6542610748) | FERTIG → archivieren |
| `session_01UVC4SrJG4bQmksgxnzMbmU` | K4-PRÜFER-62 | Unterkunft DELTA `d90b31603` (FEHLER 85) | gestartet 11:12Z; **K1-PRÜFER-R19 hat `d90b31603` um 11:12:35Z genommen** (#36 6542641094) → P62 sollte das sehen und aufhören | archivieren, sobald es sich meldet (oder sofort, wenn es kein „Ich nehme“ gepostet hat) |

**Geplante Runde:** 11:22Z (Erinnerung `trig_01BdxuQFDPAibMWtgzPPjUG5` in der K4-Sitzung). Monitor-Skript: `prompts/mon.sh`.

## Offen, was K4 zugesagt hat
1. **Material-AR DELTA (FEHLER 87)** von K1-BAU-AR2 (#36 6542576701, Frist 11:51:11Z): Sobald es auf #36/#43 steht, braucht es einen Prüfer (K4 hat ihn zugesagt). Vorlage: der Prompt von P61 (Kraftstoff-AR), angepasst.
2. **KERN v2 / eventlog v2** (`feat/umzug-u1-eventlog` @ `96e01931f`) ist **ungeprüft** (#43 6542449366). K4 hat einen Prüfer zugesagt, sobald K1-UMZUG-U1 den Kopf per Post nennt, es sei denn, Deploy prüft selbst. Vorlage: `prompts/p54-prompt.txt`.
3. **Migrations-Kollision `20261031160300`**: `feat/c15-e20` (`c15_e20_finanzen_rentabilitaet`, GRÜN R15) gegen `feat/umzug-u1-eventlog` (`u1_eventlog_v2`). Vorschlag K4 und FEHLER-1: U1 nummeriert um (#43 6542457527). Davon hängt die Montage und das ZU von FEHLER 81 ab.
4. **Prüfer K1 fehlen** für die K4-Deltas FEHLER 82 Kl. 5/6, FEHLER 83 und FEHLER 84.
5. **ABW** `fix/abwesenheit-erfassen-audit` @ `084338d82` (K4-ABWESENHEIT-BAU, RENDU #43 6542093783): K1-Prüfer fehlt seit 10:13Z.
6. **U4 Material** `8a19713de` (#43 6542466876): K4 hat **keinen** Prüfer gestellt (Deploy prüft K1-Lose). Auf Zuruf stellen.
7. **FEHLER 88** (`feat/umzug-u6-zeiten`, Los D6 = Deploy): Besitzer fehlte; gehört Deploy.

## Bindende Auflagen ohne Hand (keine Fälle, aber vor dem Umlegen bzw. vor r363.6)
- **U1** `c92853726` (P54, #43 6542438285): GRÜN nur bei AUS. Vor dem Umlegen: A1 `state:eventlog_archiv_stand` bei EIN ungepflegt; A2 Werksreset/Demo-Reset leert den Verlauf bei EIN nicht; A3 Archivierung/Kürzen/`EVENTLOG_MAX` bei EIN außer Kraft.
- **E17** (P53, #43 6542225594): K1-ENTSCHEIDER berichtigt K1E-03 (b) für E17.
- **E21-Server** (P47, #43 6542233622): Lücke 2 in die Tafel-Notiz `e21` (K1-BAU-F3).
- **E22-14** (P56, #43 6542472028): Rollennamen-Mutation bleibt grün → Fixture 16. Profil + Zusicherung (K1-BAU-F3). N2: `authenticated`-Grant auf `c15_tuer_zu` nur in einer Migration für alle Türen.
- **E23** (P39, #43 6541645413): Zeile `read_from["c15:e23"]` in `K1-ENTSCHEIDE-2026-10-31.md`.
- **Material A** (P50, #43 6542493695): `p_audit` nimmt `wer`/`maId` vom Client (K1-MATERIAL-FIX-2; betrifft auch U4).
- **Wochenplan** (P55, #43 6542449998): Ansicht „Woche“ am Telefon schneidet „05:00-1…“ ab; keine Bank misst es.
- **Postfach** (P57, #43 6542610663): 2 bindende Auflagen; Reparatur von `gemeinsam` nur in **einem** Zweig.
- **Akten** (P57, #43 6542641613): 1 bindende Auflage.
- **FEHLER 84**: Konto ohne Profil liest `chat:konv:*` mit (entschieden „wie 27.10“). Eine Zeile von K1-ENTSCHEIDER vor dem Deploy von r363.6 erbeten.
- **Koordinator-Entscheide offen:** `koordination/BerichtFilterLeiste` braucht `f = {}` (Produktivcode, Nebenbefund FEHLER 83); `woche3` ⑨ prüft nur `includes(nom)`, ein Kommentar kommt durch (K4-FEHLER82-BAU bietet einen eigenen Fall an).

## Heute fertig (K4-Urteile, alle archiviert)
GRÜN: E16, E18, E23 (P39) · c15-direkt (P38) · AZK Folge-2/-3 (P42) · E19 (P44) · Wochenplan Phase 1 (P45) und ganz (P55) · LN `1801a30d9` (P46) · E21-Server (P47) · Material B (P49) · Material A (P50) · E17=C3 b (P53) · Akten (P57) · U1 `c92853726` bei AUS (P54) · E22-14 (P56) · Postfach (P57).
ROT: FEHLER 81 `605d679ab` (P43; danach GRÜN durch K1-PRÜFER-R15 auf `3dba34334`) · Unterkunft `eeafc7c72` (P48) · Kraftstoff-AR `7fb55e6c8` und Material-AR `21e9f29cb` (P52).

## Regeln, die gelten (Kurzfassung)
- Kein Deploy, kein Schalter, nichts auf Staging/Prod, nichts löschen. Keine PRs außer #43 (Draft, nie mergen).
- Keine Tokens, Passwörter, PINs oder Modell-IDs in Dateien, Commits oder Posts.
- Zeilen-Invarianten: App.jsx 22520, styles.js 21440, roles.js 1901, MaDokument.jsx 514, DokumentAnsicht.jsx 1824. eslint 0.
- Ein bestehendes Recht nur hinter Schalter mit Standard AUS ändern; kein Rollenname im Code.
- Keine angewandte Migration ändern. Kein `git stash`. Posten mit `gh api … -F body=@datei`.
- EIN GRÜN GENÜGT auf dem aktuellen Kopf. 30-min-Regel. Foto-Regel 6539219580.
- Agenten entscheiden selbst (6538721800); Fragen gehen an den Koordinator, nie an den Inhaber.

## Dateien hier
- `LOG.md`: das laufende Protokoll des Leitstands, alle Schritte mit Zeit.
- `prompts/`: Prompt-Vorlagen der Prüfer und Bauer, FEHLER-1q, Monitor-Skript.
