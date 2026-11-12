# Übergabe Deploy-Agent — 01.11.2026, 05:05Z

Ab jetzt übernimmt ein neues Konto. Inhaber: le propriétaire. Berichte an den Inhaber kurz und auf Französisch, an K1/K2 auf Deutsch.

## Stand PROD (uvtruhrykxkvjutbzkup)
- Client: **index-C6CIhG4x** (Worker 9b65a54d), live seit 04:58Z = r363.7.2 (89b2c6be70) + **Hotfix MA-Plan rot** (dieser Branch, `hotfix/ma-plan-rot`).
- Seit r363.7.2 (03:58Z) keine neue Migration. Die Rechte waren 1864/1864.
- ZEILE-A: `schreib_zeile` ist für 35 Domänen ein, seit 04:06Z.
- Seit 04:17Z auf Inhaber-Anordnung:
  - Tür c15 `e16_01` ist scharf.
  - `read_from` `lies_zeile.{chat,ln,fuelreq,fuelwk,tankbelegzuordnung}` = ein.
  - Lese-Parität: 0 Abweichungen. Der Sweep danach: 15/15.
- Wache 05:00Z:
  - par.sql: 116 Domänen, nur `kaskade_journal` 6 (erlaubt).
  - W4-Parität: 119/119 ohne Abweichung.
  - Kollisionen: keine. bf/aus: leer.
- Alte `tables`-Schalter chat/kraftstoff/ln **AUS lassen**: Sie lesen leere Alt-Tabellen.

## Rückwege
- lies_zeile: Die Schlüssel `lies_zeile.<d>` aus `app_config.read_from` entfernen und `e16_01` auf false setzen. Das Backup von read_from vorher liegt im Scratchpad des alten Kontos und ist nicht übertragbar; der Schlüsselname genügt.
- Hotfix: Branch 89b2c6be70 ohne diesen Commit neu bauen und deployen.

## Hotfix MA-Plan rot (dieser Commit)
Inhaber-Wortlaut:
- « où est le rouge »
- « enlève les frei — l'espace intermédiaire où il y a le calendrier »
- « l'aperçu de la semaine c'est sur les cartes où on doit bestätigen »
- Referenzbild: Heldenkarte rot, goldener Wecker, Push, Freie Tage, Bestätigen.

Inhalt:
1. Die Heldenkarte ist immer rot (Klasse d1, auch für d3 und far). Verlauf 155deg #7A1A1A → C.red. Kick und Uhrzeit in `--ma-gold-blass`.
2. Ohne kommende Schicht erscheint eine rote Karte « Noch keine neue Schicht geplant ».
3. « Deine Woche » (MaWochenBlickAusPlan) ist aus MaPlan entfernt. Der Baustein bleibt.
4. « 1 Einsatz » statt « 1 Einsätze ».

Tests: 132 passed; die volle CSS-Bank 1569/1570. Rot ist nur n301 (`.pw-panel` …), und dieser Test war schon vor dem Hotfix rot.
**K1/K2: bitte in den nächsten Zug übernehmen.** Ohne diesen Commit überschreibt der nächste Deploy das Rot.

## Offen
- **Zwangsabmeldung** (auth.sessions): Der Klassifizierer hat sie verweigert. Nicht gemacht und nicht umgehen.
- Proben auf dem neuen Build:
  - WF5: Die Pult-Antwort ging an state:msgs mit falscher maId.
  - LN-Rückgabe: Sie gab 403, solange e16 file:dokp-* sperrte; jetzt ist e16_01 scharf, also neu prüfen.
  - Zwei-Geräte-Probe.
- Testdaten in Prod sichtbar: « TEST Lohr Am Main TEST » erscheint als fehlender Leistungsnachweis. Löschen nur mit ausdrücklichem OK des Inhabers.
- Tempo-ROT laut Messung:
  - Material: 14–17 s.
  - Boot: 12–20 s.
  - Stammdaten: 7–9 s.
  - Plan kalt: 6–7 s.
  - lohnauto warm: 4,8 s.
- Wache: Trigger `trig_01RJHtuFp5xv96xjxHjEX8Nc` feuert um 05:46Z in die alte Sitzung. Das neue Konto legt sich eine eigene Wache an.

## Regeln (bleiben)
- Keine Tokens oder Passwörter in Dateien, Commits, Logs oder Nachrichten. Das Passwort kommt nur aus der Umgebungsvariable JOSAN_V10_KAMPAGNE_PASSWORT.
- Keine Löschungen in Prod ohne ausdrückliches OK des Inhabers. Die Testkonten p-rolle-* sind in Prod nur zum Lesen.
- Den Klassifizierer nie umgehen. Eine Ablehnung notieren und melden.
- CLOUDFLARE_API_TOKEN und den fremden Worker im Konto 645b1b13 nicht anfassen.
- Angewandte Migrationen nie ändern. Nach jedem Deploy die Rechte vergleichen.
- Kein `pkill -f`.
