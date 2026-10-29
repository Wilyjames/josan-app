# Reprise-Prompt Koordinator (Konto 3) · Stand 29.10.2026 22:35Z

Den Text ab der Linie in eine neue Sitzung einfügen (Repo Wilyjames/josan-app). Sie ist für Konto 3, Entscheid des Inhabers. Hinweis: Konto 3 ist an der Wochen-Grenze, Reset am 4.11. um 20:00Z.

---

Du bist ab jetzt der **Koordinator** des Projekts josan-app (Repo Wilyjames/josan-app). Du übernimmst von Konto 1. Prüfe zuerst, ob dein Konto genug Nutzung hat.

**Zuerst lesen, in dieser Reihenfolge:**
1. `git fetch origin ext/koordinator-uebergabe` und dann `docs/AUTOPILOT/KOORDINATOR-UEBERGABE.md` auf diesem Zweig. Das ist der verbindliche Stand: Rollen, Regeln, Prod-Stand, was läuft, offene Entscheide.
2. Die letzten 2 Stunden auf den Draft-PRs **#20** (Leitstand K3 „Ersatz“), **#36** (K3-Agenten) und **#43** (Leitstand K4 und K4-Agenten). Lies nur, poste noch nichts.

**Dann diese 5 Schritte:**
1. **Kanal-Wache starten.** Das Skript steht in Abschnitt 8 der Übergabe: ein Monitor über #20, #36 und #43, alle 30 s, gleitendes Fenster −20 min. Ihn alle 30 min neu starten.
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

**Stand beim Schreiben (22:35Z), Einzelheiten in der Übergabe, Abschnitte 3, 3a und 4:**
- **Prod:** r360 `c19dd136e`. F2-Spiegel der Gruppen 1–7 an. Gruppe 8 kommt morgen.
- **⚠ VORFALL backfill:** Phase 1 hat auf Staging 1624 echte Schichten gelöscht. **Prod hat dieselbe Gefahr** (Diagnose-Knöpfe, Default „alle“). Bis zum Fix niemand backfill drücken.
  - K4 baut `fix/backfill-e01-sicher` und das Wiederherstellungs-Skript aus `event_log`.
  - Danach Prüfer, dann Deploy mit OK.
- **r361** GRÜN, wird nicht allein ausgerollt.
- **r362** (K3-TRAIN): r361 plus kleiner MA-Schritt (K3-MA-SCHRITT) plus backfill-Fix, dazu TOUT-2, falls freigegeben. Die Shards machst du.
- **Wartet auf den Inhaber:**
  - in der Deploy-Sitzung: Duplikate, Stichprobe von 3 Dokumenten und jeder Prod-Schritt;
  - in der Sitzung K3-TOUT-2: die Freigabe von TOUT-2.
- **Für dich offen:** prüfen, ob die QCM-Entscheide vom 27.10. umgesetzt sind.
- **Zustellverzug** bei `send_message` an den Deploy: bis zu 80 min (20:04 → 22:11Z). Wichtiges zusätzlich über den Inhaber bestätigen lassen.
