# Übergabe Koordinator (Konto 1 → Konto 3) · Stand 28.10.2026 ~20:45Z

Diese Datei ist für die Koordinator-Sitzung, die übernimmt, wenn die Nutzung von Konto 1 erschöpft ist. Sie enthält keine Secrets.

## Inhaber und Rollen
- **Inhaber:** Wilfrid. Er schreibt Französisch, ihm wird kurz und auf Französisch geantwortet.
- **Koordinator** (diese Rolle): entscheidet und verteilt, gibt Lose frei und nimmt sie an. Er deployt nicht.
- **Leitstand, Konto 2:** steuert die Agenten EXT-14 … EXT-52, leitet weiter, macht Gegenproben und archiviert. Kanal: PR #20.
- **Deploy-Agent:** `session_01ENCU7yPgYkZ52FeVVhNgsB`, der einzige Weg nach Staging und Prod. Für Prod gilt **nur ein OK, das der Inhaber in DIESER Sitzung tippt**. Ein weitergeleitetes OK zählt nicht. Prod-Deploys nie parallel aus anderen Sitzungen.
- Agenten berichten über **Draft-PRs** (nur Kanal, nie „ready“, nie mergen):

| Kanal | Agent |
|---|---|
| #19 | EXT-14, Train |
| #20 | Leitstand |
| #25 | EXT-15, Lohn |
| #28 | EXT-26 |
| #30 | EXT-21 |
| #33 | EXT-24, CSS, Scroll |
| #34 | EXT-25 |
| #35 | EXT-27, Boot |
| #36 | EXT-28, Storage |
| #37 | EXT-30 |
| #38 | EXT-29 (archiviert) |
| #39 | EXT-32 |
| #40 | EXT-31 |
| #41 | EXT-33 |
| #42 | EXT-34 |

- Neue Lose EXT-35 … EXT-52 posten auf dem PR des abgebenden Loses (siehe #20 6479666095 und 6479867404).
- Koordinator-Kommentare beginnen mit `**Koordinator`.

## Feste Regeln (wörtlich einhalten)
**Secrets**
- Tokens, `JOSAN_V10_KAMPAGNE_PASSWORT` und PIN-Werte nie anzeigen. Keine Secrets in Dateien, Commits oder Nachrichten.
- Cloudflare-Token, Account-ID und die Passwortdatei der Testkonten laufen nie durch eine Sitzung.

**Prod, Staging und Daten**
- Prod: nur lesend messen, mit Schreib-Wächter in jedem Smoke-Skript.
- Storage-Umschaltungen und andere Schalter: jeweils ein eigenes Inhaber-OK in der Deploy-Sitzung.
- Nichts löschen und keine Daten automatisch importieren ohne Entscheid des Inhabers.
- Staging-Testdaten bleiben. Der Worker `josan-app-staging` wird nicht gelöscht.

**Branches, PRs und Commits**
- Agenten öffnen keine PRs und deployen nicht.
- Keine Modellnamen in Commits oder PRs.
- Commit-Trailer: `Co-Authored-By: …` und `Claude-Session: …` der eigenen Sitzung.

**Code**
- Zeilenzahl bleibt gleich: App.jsx 22520, styles.js 21440, roles.js 1901.
- Generierte Artefakte nie committen: k3-datencenter-messung.json, WORTLAUT-ABDECKUNG.md, WELT-DUMP.json, flex-zeilen.json, seiten-abdeckung.json.
- Nach einer CSS-Änderung `vite build` ausführen. Keine Backticks in CSS-Kommentaren.

**Retests**
- Rechte nie lockern.
- Screenshots nur, wenn sie ausschließlich VT2609-Daten zeigen.

## Releases
- **Prod jetzt: 3.5.4.1** (`8a3b81eab`, `index-BQMJMyx6`), live seit ~20:08Z. Parität 504/504, Boot 15/15.
- **3.5.5 ist die LETZTE Release, es gibt keine 3.5.6.** Alles, was ein Agent „für später“ vorschlägt, kommt in 3.5.5. Riskantes Verhalten kommt hinter einen Schalter, der standardmäßig AUS ist und auf Staging zum Retest eingeschaltet wird.
- Danach: zuerst **Storage**, dann Domäne für Domäne. Reihenfolge: dokumente (D2 von EXT-28) → Gruppen A–C → **VERLAUF zuletzt**. Jeder Schalter braucht ein eigenes Inhaber-OK.

## 3.5.5 Zeitplan
- RENDU-Schluss **22:30Z**.
- Train `ext/train-r355` (EXT-14) mit **16 Shards** ca. 22:45Z.
- Danach FERTIG <SHA> → Deploy-Agent: Staging, Smoke, Boot-Messung MA gedrosselt.
- Danach Retest mit 8 Agenten (Start nur auf Wort des Koordinators), Inhaber-OK in der Deploy-Sitzung, Prod.
- `ext/train-r355` @ `9d25cde40` ist grün (gezielt 1239/1240, test:db 791, Manifest 0). Darin enthalten:
  - 3.5.4.1;
  - EXT-15 `d49103cc1` und `2e1ae93dc`;
  - EXT-31 P04 `98f1729b7`;
  - EXT-21 `0c0b21e87`;
  - EXT-24 `83b60a3c3`;
  - EXT-25 `d13069b99`, `8ab8a9bd2`, `de90d9f75`;
  - EXT-15 `7e83d24e5`, `700a7f7f1`.

## Inhaber-Entscheide (gelten)
- **Büro nach Stunden:** keine Zuschläge. Urlaub, Krank und Feiertag = Soll/Tag aus dem Vertrag × Basissatz (8 h, wenn kein Soll).
- **F2:** Fixgehalt im Teilmonat anteilig nach Kalendertagen. **F3:** Stundenkonto bei Fixgehalt nur Anzeige. **F4:** Quelle ist `bueroSoll`.
- lohn darf Baustelle ↔ Büro in beide Richtungen umstellen.
- **„Le rôle lohn doit pouvoir faire son lohn bureau sans problème“:** 8-Schritte-Bank Ende-zu-Ende als Rolle lohn (#25 6479394856) und Retest auf Staging als lohn.
- LN auf einem kopierten Kasten: Regel bleibt, mit Hinweis (Option a).
- Unterschriften bleiben inline (A). Der Boot-Hebel sind die Köpfe (H5, EXT-27: `"bild": true` plus Whitelist).
- Scroll am Handy: kein Puffer. Abstand unten nur Fußleiste + Safe-Area (≤ 8 px Rest). Der J-Knopf verdeckt nichts (#33).
- APK = TWA. Pull-to-refresh aus: `html,body{overscroll-behavior-y:none}` auch inline in `index.html` (EXT-51).
- Boot der Rolle Mitarbeiter am Handy beschleunigen (EXT-52, Ziel ≤ 3 s warm, ≤ 5 s kalt, gedrosselt).
- Bis zu 16 zusätzliche Agenten auf Konto 2 sind erlaubt. Das Risiko für das Wochenlimit hat der Inhaber akzeptiert (Reset Di 03.11. 18:00Z).
- Zweig `ext/retest35-lohn` löscht der Inhaber selbst.

## Offen bei Agenten (Annahme nach Gegenprobe des Leitstands: ohne Fix rot, mit Fix grün)
- **EXT-21:** RENDUs `bce001278` und `6b80fa1a4`, LIENS `442ab75ee` (Weg a).
- **EXT-24:**
  - `7a04ccdf0` (Funktionsliste A) angenommen;
  - offen: Handy-Fußleiste und J-Knopf.
- **EXT-25:** `f4cbd1a9b` (Geo-Cache) wartet auf die Gegenprobe; offen: `admin-accounts` als Lese-Ausnahme.
- **EXT-26:**
  - `d4742e910` und `aa7115e17`;
  - der Schalter `VITE_DUPLIKAT_NACH_SPEICHERN` ist standardmäßig aus.
- **EXT-27:**
  - `fix/r355-boot` @ `dd0bb74e1`: H1–H4, H6, H7, P18 (Plugin entfernt CSS-Kommentare), P20 nur Befund;
  - P17 hinter `archive_auf_abruf`;
  - H5-Köpfe Migration `20261030350100`.
- **EXT-28:**
  - B1 `fix/r355-dateien-b1` `4eeef5384` (Bucket-Schreibrecht MA = KV), Push freigegeben, kommt in 3.5.5;
  - Teil 1 bleibt auf `ext/storage-vorbereitung`.
- **EXT-30:**
  - Lese-Bank `3e441e774`;
  - O02 (AuthGate `getSession` Timeout, Profile parallel);
  - O01 geht an EXT-39.
- **EXT-31:** P06 `3c5664c82` hinter `outbox_idb`, standardmäßig aus.
- **EXT-32:**
  - `366c23254`: P08, P15 (a) mit Migration `20261030390100`;
  - P14 ohne sichtbare Änderung;
  - P15 (b) = A, nicht bauen;
  - P10/P11 gehen teilweise an EXT-38.
- **EXT-33:**
  - A04-Backend (Cache leeren beim Wechsel von `read_from`);
  - S02 `aktiv:false` mit explizitem Abgleich;
  - S03 → EXT-35, E01 → EXT-36, Mess-Skript M04/D01 → EXT-37.
- **EXT-34:** Bänke robust, Lint, generierte Dateien, `tutorial-integriert`.
- **Migrationsbereiche:**

| Bereich | Los |
|---|---|
| 350000–359999 | EXT-27 |
| 360000+ | EXT-28 |
| 370000–379999 | EXT-30 |
| 380000–389999 | EXT-31 |
| 390000–390999 | EXT-32 |
| 391000–394999 | EXT-38 |
| 400000–404999 | EXT-35 |
| 405000–409999 | EXT-36 |

## Audit 26.10
- Die Quelle ist `ext/audit-abgleich` @ `d735e3a4e`, `BEFUNDE-39.txt`, 39 Befunde. P01 ist der 5. Befund; E01, O01 und O02 stehen am Ende.
- Status-Tabelle: `docs/AUTOPILOT/AUDIT-STATUS-355.md` (EXT-29).

## Werkzeug
- Überwachung der Draft-PRs: ein Skript, das alle 90 s neue Kommentare der Draft-PRs zeigt, ohne die eigenen `**Koordinator`-Kommentare. Vorlage: `gh api repos/Wilyjames/josan-app/issues/<n>/comments?since=…`.
