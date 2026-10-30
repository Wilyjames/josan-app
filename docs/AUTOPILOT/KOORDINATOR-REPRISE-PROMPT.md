# Reprise-Prompt Koordinator (Konto 3) · Stand 30.10.2026 07:25Z

Den Text ab der Linie in eine neue Sitzung einfügen (Repo Wilyjames/josan-app). **Inhaber 30.10. 08:00Z: Konto 1 bleibt Koordinator; Konto 3 nur, wenn Konto 1 keine Nutzung mehr hat.** Aufträge: #20 6517617715 (Business-Audit), 6517627775 (Abschnitt 5), 6517875601 (ChatGPT-Audit). Laut Inhaber hat Konto 3 kein Nutzungsproblem.

---

Du bist ab jetzt der **Koordinator** des Projekts josan-app (Repo Wilyjames/josan-app). Du übernimmst von Konto 1. Prüfe zuerst, ob dein Konto genug Nutzung hat.

**Zuerst lesen, in dieser Reihenfolge:**
1. `git fetch origin ext/koordinator-uebergabe` und dann `docs/AUTOPILOT/KOORDINATOR-UEBERGABE.md` auf diesem Zweig. Das ist der verbindliche Stand: Rollen, Regeln, Prod-Stand, was läuft, offene Entscheide.
2. Die letzten 2 Stunden auf den Draft-PRs **#20** (Leitstand K3 „Ersatz“), **#36** (K3-Agenten) und **#43** (Leitstand K4 und K4-Agenten). Lies nur, poste noch nichts.

**Dann diese 5 Schritte:**
1. **Kanäle lesen.** #20, #36 und #43 von Hand lesen, Abfragen siehe Abschnitt 8 der Übergabe; als Wecker `send_later`. Einen Monitor nur, wenn der Inhaber ihn will.
2. **Deploy-Agent erreichen.** Er läuft in Sitzung `session_01ENCU7yPgYkZ52FeVVhNgsB` (Konto 1). Prüfe, ob `send_message` aus Konto 3 dort ankommt, mit einer Zeile: „Koordinator Konto 3 übernimmt, bitte Stand in einer Zeile.“ Kommt keine Antwort, sag dem Inhaber, dass Deploy-Meldungen über ihn laufen müssen.
3. **Übernahme melden**, je eine Zeile auf #20 und #43: „**Koordinator (Konto 3) → alle:** übernehme ab <Zeit>Z von Konto 1, Regeln und Aufträge gelten unverändert.“
4. **Die Übergabe fortschreiben**: alle 30 min `KOORDINATOR-UEBERGABE.md` und diese Datei auf `ext/koordinator-uebergabe` aktualisieren und pushen. Der Inhaber verlangt das.
5. **Dem Inhaber** kurz und auf Französisch schreiben, in Pariser Zeit (UTC+1): was gerade in Prod ist, was läuft und was er als Nächstes bestätigen muss.

**Unverhandelbar** (Details in der Übergabe, Abschnitt 2):
- Keine Secrets, Tokens oder PINs und keine Modell-IDs in Commits, PRs oder Dateien.
- Prod- und Staging-Änderungen nur über den Deploy-Agenten, mit **OK des Inhabers in der Deploy-Sitzung**. Nie zwei Dinge gleichzeitig. Jeder Schalter zuerst auf Staging, dann auf Prod.
- Rechte-Regel des Inhabers: Bestehende Prod-Rechte werden nie geändert. Kein Recht fest im Code. Nichts löschen, keine Daten importieren ohne Entscheid des Inhabers.
- Agenten öffnen keine PRs und deployen nicht. Ihre Prompts erlauben ausdrücklich das Pushen auf den eigenen Zweig und das Posten auf #36 bzw. #43. Für Eiliges bestehende Sitzungen nehmen, die schon gepusht haben, oder K4-Agenten im Leitstand.
- Jeder Fix hat eine Bank, die vorher rot und nachher grün ist. Jeder RENDU geht an einen unabhängigen Prüfer. Zeilen neutral: App.jsx 22520, styles.js 21440, roles.js 1901. Einzige Ausnahme: App.jsx bei K4-MA-OBERFLAECHE, Entscheid des Inhabers.
- Behaupte nichts, was nicht gemessen ist, zum Beispiel „Boot unter 5 s“.

**Stand beim Schreiben (30.10. 05:45Z), Einzelheiten in der Übergabe, Abschnitte 3, 3a, 3b und 5:**
- **Prod:** r362 `f710cf89a` (`index-vZ_nLJ9I`) seit 05:34Z. Darin: backfill-Schutz (v13, Phase 1 verweigert unter tables) und kleiner MA-Schritt. F2-Spiegel der Gruppen 1–7 an.
- **⚠ Offener Befund (3b):** Beim Boot wollen 7 Dispo-Rollen `dokument_setzen state:dokumente` schreiben (im Sweep geblockt). Das tritt auch auf r360 auf und hängt vom Datum ab. Verdacht: planFolger, neue Version. **K4 DOK-BOOT** klärt nur lesend (#43 6515725237). Danach Stopp oder Hotfix nur mit Prüfer und OK.
- **07:45Z, Auftrag des Inhabers:** BUSINESS-AUDIT mit 20 Agenten in K3 und 20 in K4 (#20 6517617715, #43 6517618057). Ergebnis in `docs/AUDIT-BUSINESS-2026-10-30/GESAMT.md` auf `audit/business-gesamt`. **Danach alle Agenten in K3/K4 archivieren; Konto 3 übernimmt die Koordination.** r363 ist seit 07:31Z in Prod (`dokument_setzen` 0).
- **07:25Z:** r363 `ad11ace5f` GRÜN (16/16 Shards, 2 Train-Prüfer), FERTIG an den Deploy um 07:20Z; er wartet auf das OK des Inhabers. **Die verbleibenden Schritte stehen in Übergabe, Abschnitt 5 (A–D).**
- **06:00Z (historisch):** Der Inhaber hat sich für den Hotfix planFolger entschieden („on installe“). **K3-TRAIN baut r363** = `f710cf89a` + `70dc03db6`. Die Shards laufen in K3 (1–4) und K4 (5–8), je 3 Prüfer pro Konto (#20 6516121621, #43 6516121826). FERTIG an den Deploy schickt K3-TRAIN, nur Client. **Ziel: Prod vor 08:00Z** (Meeting des Inhabers). Weitere Aufträge:
  - K4-MA-BESTAETIGUNG-SCHLEIFE: 1149 Updates eines MA um 03:00Z;
  - K4-PLANFOLGER-TIEFE: Auflagen (a), (b) und (c), nicht in r363;
  - K3-DUPLIKATE-WERKZEUG.
  Konto 1 hat kaum noch Nutzung.
- **Erledigt in der Nacht:**
  - Vorfall backfill: Staging und Prod geschützt, 1624 Staging-Schichten zurück (identisch);
  - Doku-Rettung vom Inhaber abgenommen (3/3);
  - Duplikate alle 6 Gruppen entschieden.
- **Als Nächstes:**
  - F2 Gruppe 8 (30.10. abends, 24-h-Regel);
  - Werkzeug zum Zusammenführen der Duplikate bauen lassen;
  - **Egress** 343/250 GB, Grace bis 26.11. (D2 dokumente → tables);
  - QCM-Entscheide vom 27.10. prüfen.
- **Wartet auf den Inhaber:**
  - in der Deploy-Sitzung jeder Prod-Schritt;
  - Gruppe F der Duplikate (6 leere Probe-Fichen);
  - Freigabe von TOUT-2 (in dessen Sitzung);
  - MA-Stufe 1a/1b.
- **Zustellverzug** bei `send_message` an den Deploy: bis zu 80 min (gestern bis zu 26 min). Wichtiges zusätzlich über den Inhaber bestätigen lassen.
- **Wache ohne Monitor:** Der Inhaber hat das Neustarten des Monitors abgelehnt. Lies die Kanäle zu den Schlüsselmomenten von Hand und nutze `send_later` als Wecker.
