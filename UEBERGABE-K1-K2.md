# Übergabe Koordinator K1 → K2 (vorbereitet, gilt erst wenn K1 nicht mehr kann)
Stand: 01.11. 03:30Z · gepflegt von K1 · Inhaber (via Deploy, wörtlich): « mais continue bis le nutzung finie » → K1 arbeitet weiter, K2 übernimmt erst danach.

## Rolle und Kanäle
- K2 = Koordinator (Leitstand), Konto 1. Inhaber: kurz auf Französisch, Pariser Zeit = `date -u` + 1 h (immer vorher `date -u`).
- Hauptkanal **#20** (`gh api repos/Wilyjames/josan-app/issues/20/comments -F body=@datei --jq .id`); #43 und #36 sind voll.
- Deploy-Sitzung: `session_01ENCU7yPgYkZ52FeVVhNgsB` (Antwort per send_message). Nur Deploy berührt Prod/Staging.

## Sicherheitsregeln (wörtlich, immer)
« kein Prod außer über Deploy, keine Geheimnisse, keine Löschungen ohne Entscheid, kein Umgehen von Ablehnungen, kein git stash. »
Dazu: keine Tokens/Modell-IDs/echten Namen in Commits/Posts; keine PR, kein Deploy durch Agenten; Zeilen-Invarianten App.jsx 22520, styles.js 21440, roles.js 1901, MaDokument.jsx 514, DokumentAnsicht.jsx 1824; eingespielte Migrationen nie ändern; abgelehnte Aktionen nie stellvertretend; Inhaber nie Worte zuschreiben, die er nicht wörtlich schrieb.
Commit-Trailer: `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>` + `Claude-Session: https://claude.ai/code/session_015gW1JAYECqnjygfHLPwgbN`.

## Inhaber-Weisungen der Nacht (wörtlich, soweit an K1 geschrieben)
- « Il reste 8% wochenlich et tt l update doit passer ds ses 8% wochenlich...le prochain retour du nutzung x est dans une semaine et l app ne doit etre en aucun cas bloqué »
- « Toute les corrwction doivent etre au rrop dans 1h 30 a la prod..quand il ya encorw le nutzung... Relance tt lws agents que j ai interrompu ou ils se sont arreté »
- « Nn u ne mets pas de cote les lenteur..je t si dit que tt dois etre corriger »
- « Nn prend tn temps toutes les corrwction que je t ai demander doivent arriver a la prod »
- über Deploy: « Je t'ai demandé de tout corriger et ne rien laisser, fais attention… suis et fais ce que je te demande »
- über Deploy 03:16Z: « fait le übergabe k1 à k2 »; danach « mais continue bis le nutzung finie »
- 03:18Z zu Material-UX-Screenshots (KPI klickbar, Radar-Liste, Erfahrung, Auto-QR): « laisse tomber ceci » → NICHT bauen.
- Offener Inhaber-Entscheid: Demo-Kopie `demo:state:dokumente` beim Ausschalten der Demo leeren (= Löschung).

## Prod (laut Deploy)
r363.7.1 `104e82889` (index-BW9p_zI6), alles EIN; D9 ein, W4 119/119, e16 scharf; Staging-Vorabtest 5640c48a4 Sweep 15/15.

## Zug `ext/train-r363.7.2` (Basis 104e82889)
Remote zuletzt `f0f1047db` (Bank 55/55). **K1-TRAIN-13** (Brief /home/user/k1/k1train13.txt) setzt im Worktree /home/user/wt/k1-train-12 fort (lokal 5d464b4e5), montiert tempo-folge f8af01b2e + archiv-lazy fc036024b, Echtzeit-Karte per Generator, klärt `n487 ⑨`, Endbank, Push, **FERTIG auf #20 an Deploy**.

| Zweig | SHA im Zug | Urteil (#20) |
|---|---|---|
| fix/r3638-madokument-maid | 62bdafd39 | GRÜN R62 #43 6550720015 |
| fix/r3638-verlauf-maske-tief | 29d5fa91c | GRÜN R63 6551346047 |
| fix/r3638-ma-plan-rest | 6107538d4 | GRÜN R64 6551078151 |
| fix/r3638-dokumente-frisch | ad2c94367 | GRÜN R65 6551363084 |
| fix/r3638-startseite-warm | 3bc02f5ae | GRÜN R68 6551912769 |
| fix/r3638-kraftstoff-ziel-treffpunkt | 1609fe664 + 63c07b89c | GRÜN R69 6551998973 (Edge Function `kartenlink` MIT JWT) |
| fix/r3638-zukunftsstempel | c67c308fd | GRÜN R70 6552227299 |
| fix/r3638-josan-unten | 041481ccc | GRÜN R67 |
| fix/r3638-tempo-verlauf-js | 5fab95ab5 | GRÜN R73 6552327983 |
| fix/r3638-anker-ma-wurzel | 8130e74f3 | GRÜN R68 6552350097 |
| fix/r3638-ln-rueckgabe-datei | 304aaa1b3 | GRÜN R73 6552404239 (Migr. 568000) |
| fix/r3638-tempo-archiv | 1b420363e | GRÜN R71 6552402358 |
| fix/r3638-dokumente-ma-lesen | 1d90629cc | GRÜN R70 6552404663 (Migr. 566000) |
| fix/r3638-pult-antwort-empfaenger | 1406021df | GRÜN R69 6552441496 (Probe WF5) |
| fix/r3638-ein-wort-start | a2864e417 + 6be5e9abd | GRÜN R68 6552452704 / 6552519210 |
| fix/r3638-tempo-material | b0f8ace54 | GRÜN R71 6552465545 |
| feat/r3638-zeile-a | 87029c3f6 | GRÜN R72 6552476464 (Migr. 565000/565100) |
| fix/r3638-tempo-folge | c0d47f624 → f8af01b2e | GRÜN R73 6552568059 / 6552746068 (Migr. 572000, 573000) |
| fix/r3638-dokumente-ma-lesen-a1 | 1e13d001a | GRÜN R70 6552614805 (Migr. 566100; e16_01 EIN nach Client-Rollout) |
| feat/r3638-zeile-b | fbc6dfa36 | GRÜN R74 6552650382 |
| fix/r3638-archiv-lazy | fc036024b | GRÜN R66 6552709192 / 6552749136 |

Runbook-Kern: neue Schalter AUS → Migrationen → Client Staging → Proben → Prod → Zwangsaktualisierung → je Domäne schreib_zeile → Parität 0 → lies_zeile → e16_01 EIN. blob=aus NICHT in diesem Zug.

## Laufende Agenten (K1, in dieser Sitzung)
- K1-TRAIN-13 (Zug r363.7.2 → FERTIG)
- K1-PRÜFER-R72b: Nachprüfung feat/r3638-zeile-c @ e66c82e88 (DELTA #20 6552761208 auf ROT 6552668516: B1 stiller Verlust alter Client, B2 Blockade)
- K1-BAU-ZEILE-D: feat/r3638-zeile-d (35 Domänen freigeben, azkeinstellungen, Plan für fuelreq/tankbeleg/ln/chat); Vorrang Delta zeile-c bei ROT
- K1-BAU-TEMPO-P4: MA-Boot ≤ 4500 ms (heute 5034/5130) auf fix/r3638-tempo-folge
- FEHLER-2e (Fehler-Einheit, Register docs/montage, bis 07:00Z)
Briefs: /home/user/k1/k1neu-*.txt, fehler2e-prompt.txt. Bei Übergabe: diese Agenten laufen in K1s Sitzung und enden mit ihr → K2 muss sie mit denselben Briefs neu starten.

## Offen danach (Folge-Zug r363.7.3)
zeile-c (nach GRÜN), zeile-d, TEMPO-P4, Alt-Schalter chat/kraftstoff/ln sperren, Archiv-Tür in Prod (A5), n487 falls Produktfehler.

## Arbeitsdateien
/home/user/k1/queue-k1.md (Journal), UEBERGABE-SCHLUSSZUG.md, neustart-0211.txt, k1disk.txt, Prüfer-Briefs pr*.txt. Deploy: scratchpad/tief/ABHAKLISTE.md, tief/tempo-104e.txt, prof2/TOP10.txt.

## NACHTRAG 04:17Z
r363.7.2 `89b2c6be7` **PROD LIVE 03:58Z** (index-J3qexkVj). ZEILE-A schreib_zeile Prod 04:06Z (Parität 0 außer kaskade_journal 6). OFFEN: e16_01 scharf + Zwangsabmeldung (vom Klassifizierer blockiert → nur mit Inhaber); lies_zeile chat/kraftstoff/ln (erst Zwei-Geräte-Probe); Proben WF5/LN-Rückgabe auf neuem Build; Deploy-Skript kartenlink fixen (Windows-Pfad, regeln.js fehlt); Folge-Zug: zeile-c (R72b offen), zeile-d, TEMPO-P4, baustelle_delete_audit Doppel-id (Staging).

## NACHTRAG 04:25Z
Prod 04:17Z (Inhaber-Auftrag an Deploy): e16_01 scharf; lies_zeile chat/ln/fuelreq/fuelwk/tankbelegzuordnung ein, Parität 0, Sweep 15/15. Rückweg: tief/cfg-prod-vor-lz.json bei Deploy. Offen nur noch: Zwangsabmeldung (Klassifizierer), Proben WF5 + LN-Rückgabe auf neuem Build, Folge-Zug (zeile-c, zeile-d, TEMPO-P4, kartenlink-Skript).

## NACHTRAG 05:05Z
- Hotfix MA-Plan rot PROD LIVE 04:58Z, `hotfix/ma-plan-rot` @ a128bd9da (Basis 89b2c6be7) — **muss in den nächsten Zug**, sonst überschreibt ein Deploy das Rot (« Deine Woche » dort entfernt; Konflikt mit ein-wort/MaWochenBlickAusPlan beachten).
- Deploy-Übergabe: docs/deploy-uebergabe/DEPLOY-UEBERGABE-2026-11-01.md auf hotfix/ma-plan-rot.
- K1-BAU-MATUX läuft (Brief /home/user/k1/k1bauMATUX.txt): `hotfix/material-ux` (HOTFIX, Inhaber) ab a128bd9da — KPI-Beschriftung, Kacheln klickbar (Material + App), Radar-Materialliste je Baustelle, Erfahrung kompakt, Auto-QR je Baustelle. Danach Prüfer + Zug.

## NACHTRAG 05:49Z
HOTFIX `hotfix/material-ux` @ b453652c0 GRÜN (HMX #20 6554082782) → FERTIG an Deploy #20 6554087723 (Migr. 574000 vor Client). Beide Hotfixes (a128bd9da, b453652c0) in den nächsten Zug; dabei Generator für docs (kontrollen-Delta 5, nur Zeilennummern).

## NACHTRAG 06:02Z
hotfix/material-ux b453652c0 PROD LIVE ~06:00Z (index-BraqGMXx, enthält Rot a128bd9da). QR: 35 Baustellen werden beim ersten Öffnen durch Nutzer mit Schreibrecht ergänzt; Scan-Probe Prod offen. Nächster Zug MUSS auf b453652c0 aufsetzen bzw. ihn enthalten.

## NACHTRAG 07:25Z
BEFUND Prod: dokumente-Parität 207/208 (Feld umlauf, KV 06:55Z, Zeile alt). Spur (unverifiziert): trg_97_u1 überspringt Domänen mit eigener Tür (v_dom.tuer), dokument_setzen (ext28) bucht kv_zeilen nicht, dokument_ma_setzen (566000:313) ruft dokument_setzen → MA-Umlauf bei e16_01 scharf geht am Spiegel vorbei. TODO nächster Zug: Tür bucht kv_zeilen selbst + Bank; lies_zeile.dokumente erst danach.

## NACHTRAG 07:30Z
URSACHE dokumente 207/208: `src/lib/dokument/ablage.js` geoeffnet() schreibt per sSet(DOKUMENTE_KEY, …) an der Tür dokumente_zeilen_setzen vorbei (u1 überspringt Domänen mit Tür). FIX nächster Zug: über Dokument-Tür schreiben; Bank „Ausgangsdokument öffnen → Parität 0“; Bank „MA bei e16_01 scharf überschreibt nie mit Teil-Liste“. Danach den einen Eintrag über die Tür nachziehen. lies_zeile.dokumente AUS lassen.

## NACHTRAG 09:31Z
NEUER PROD-STAND: hotfix/ma-plan-farbe @ 07537263c PROD LIVE ~09:45Z (index-Cz61TEsl), enthält material-ux b453652c0 und Rot a128bd9da. MaWochenBlickAusPlan dort entfernt. **Nächster Zug muss auf 07537263c aufsetzen** (bzw. ihn als ersten Merge nehmen); Konflikte mit ein-wort/MaPlan-Bänken erwartbar. n301 und lauf4/kontrollen datumsabhängig rot (vorbestehend).
