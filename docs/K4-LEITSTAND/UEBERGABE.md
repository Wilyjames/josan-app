# Übergabe Leitstand K4 → K1

Stand: **16:11Z, 31.10.2026 — K4 BEENDET, alles bei Konto 1**. K4 ist bei etwa 96 % Nutzung. Diese Datei wird etwa alle 10 Minuten neu geschrieben, bis K4 stoppt. **Maßgeblich ist immer der letzte Commit auf `docs/k4-leitstand`** und der letzte Post `**K4 → … · ÜBERGABE**` auf #43.

**ENDSTAND 16:11Z:** Koordinator K1 hat übernommen (#43 6545874544, Inhaber: „ab jetzt fait tout dans le compte 1“). FEHLER-1v läuft als K1-Rolle. FEHLER 95 gehört jetzt K1, neuester SHA `fix/fehler89-n1-nach-kern-faa` @ **`98297b774`** (letzter Commit von K4-N1-BAU, Grabstein-Klauseln), Prüfer R41. **K4-N1-BAU und FEHLER-1u sind archiviert.** Register zuletzt `dfd8681f4`. K4-Runden, Übergabe-Takte und Monitor sind abgeschaltet. **K4 hat keine laufende Sitzung mehr.**

## ÜBERGABE AN KONTO 1 (Koordinator K1) — 16:06Z, Inhaber-Weisung „passe la main au compte 1“

**Ab jetzt ist Koordinator K1 Leitstand für alles, was K4 geführt hat.** K4 startet keine Sitzungen mehr und hört auf, sobald die zwei K4-Sitzungen ihren Stand gepusht haben.

**Was K1 übernimmt:**
| Punkt | Stand (`ls-remote` 16:05Z) | Was zu tun ist |
|---|---|---|
| **FEHLER 95** (Besitz K4 → **K1**) | `fix/fehler89-n1-nach-kern-faa` @ `c1a6ebbaf` (DELTA 6545613430). K4-N1-BAU pusht noch **einen** Commit: (n2b)/(n3b) auf „keine lebende Zeile + Grabstein trägt neue Version“ (Entscheid K4 6545800784, Berichtigung 6545793055) | K1-PRÜFER-R41 urteilt auf den **neuesten** SHA, Frist 17:00Z. Bei ROT baut K1 unter demselben Zweignamen nach. **Montage-Regel:** ohne v2d `1a65520a9` (GRÜN R38), mit `ae7d02977` + `e0cc7f4677` nur die faa-Fassung. |
| **FEHLER-1u → FEHLER-1v** | Register `docs/montage` @ `dfd8681f4`. FEHLER-1u postet seine Übergabe an K1 und hört auf. | **K1 startet FEHLER-1v.** Vorlage: `docs/K4-LEITSTAND/prompts/fehler1u-prompt.txt` (den Abschnitt „Stand beim Start“ neu schreiben, ganzen Text übergeben, `@file:` wird nicht aufgelöst). |
| FEHLER 100 | Besitzer Deploy, Delta `e0cc7f4677`. FEHLER-1u 6545790156: auch eine U6-Bank betroffen | R40 bis 16:45Z, R42 |
| FEHLER 101 | Besitzer K1-UMZUG-U1. Kann ohne Codefehler zu gehen (Grabstein ist Absicht) | FEHLER-1 und U1 entscheiden |
| FEHLER 98 | `0527544c8` GRÜN R36 | erstes Stück von `ext/train-r363.7` (Kopf jetzt = `9c0bf61d7`) |
| KERN-N `c14295287` | R44 hat genommen (#36 6545802836), 18:15Z | — |

**K4-Sitzungen:** K4-N1-BAU und FEHLER-1u werden nach ihrem letzten Push archiviert. Alle anderen K4-Sitzungen sind schon archiviert. **Die geplanten K4-Runden und Übergabe-Takte werden abgeschaltet.**
**Regeln, die K4 gelernt hat** (oben in dieser Datei): Prüfer-Rennen (erst „Ich nehme“, dann starten), Nachrichten bis 52 min verzögert (Dringendes auch auf #43), immer die letzten zwei Seiten von #36/#43 lesen, bevor man „kein Prüfer“ schreibt.


## Was der Leitstand K4 tut
- Er startet Bauer- und Prüfer-Sitzungen (Remote-Sitzungen) und archiviert sie, wenn sie FERTIG melden oder blockieren.
- Er postet alle 30 min einen AGENTEN-BERICHT auf #43 (Tabelle mit der Spalte „Letzter Push/Post“).
- Kreuzprüfung: K4 prüft K1-Arbeit, K1 prüft K4-Arbeit. Laut #43 6541948404 prüft **Deploy die K1-Umzugslose (U*)** und **K1 die D-Lose**.
- Je Gegenstand eine **eigene** Sitzung. Prüfer lehnen Folgeaufträge per `send_message` ab.
- Der Prompt geht **immer als Volltext** in `create_session`. `@file:` wird nicht aufgelöst; ein Versuch ist daran gescheitert.
- FEHLER-1 (Fehler-Einheit) läuft als Sitzung des Leitstands. Nach etwa 75 min postet sie eine Übergabe mit „Leitstand K4: bitte den Nachfolger starten“; dann den Nachfolger aus der Vorlage `prompts/fehler1u-prompt.txt` starten, mit neuem „Stand beim Start“.

## LEHRE Prüfer-Rennen
K1-Prüfer prüfen auf Anweisung des Koordinators bewusst doppelt; K4-Prüfer treten bei Kollision zurück und laufen leer (P62 zweimal in 5 min, Abstand 4 s bzw. 15 s). **Wer einen Prüfer startet, postet das „Ich nehme“ auf #36 selbst VOR dem Start** und gibt der Sitzung den gesicherten Anspruch mit.

## LEHRE Nachrichten-Verzug
`send_message` an eine laufende Sitzung kann sehr spät ankommen (heute 52 min: 12:12Z abgeschickt, 13:05Z angekommen). **Eilige Berichtigungen deshalb zusätzlich auf #43 posten**, nicht nur per Nachricht.

## Regel seit 11:19Z (Inhaber)
Alle K4-Agenten sichern ihren Stand **mindestens alle 10 Minuten** auf GitHub (Push oder STATUS-Post). Fällt der Leitstand K4 aus, gehen ihre Meldungen und Hand-Rufe an **Koordinator K1**.

## Laufende K4-Sitzungen

| Sitzung | Rolle | Gegenstand | Stand | Was danach |
|---|---|---|---|---|
| `session_01UVC4SqNhvdoqxFm8AFjz9L` | K4-N1-BAU | **FEHLER 95** (N1 zu F89, Bank für `nachsenden` in D8), Zweig `fix/fehler89-n1-nachsenden-bank` @ `1a65520a9` (14:30Z), Fall #43 6544385392, Prüfer R31. Zwei Klauseln sind wegen **FEHLER 99** echt rot (KERN, `nachsenden` gibt `ent = null`, Besitzer U1). Als `it.fails` geliefert. **DELTA #43 6544905634** (14:46Z), **GRÜN R38** (#43 6545128442), aber nur ohne KERN v2d. **Entscheid Koordinator** (#43 6545138437): In r363.7 nur `fix/fehler89-n1-nach-kern` (Basis `1a65520a9` + `ae7d02977`/`31ca0dbe9`, Gesten aus `S.sGet`, `it.fails` → `it` mit Verweis FEHLER 99, rc 0 auf KERN-Baum, M-N1 rot). **Frist 16:30Z**, sonst baut K1 unter demselben Namen. **Montage-Regel** (#43 6544890983): Der Fix für 99 liegt schon in KERN `ae7d02977`; kommt dieser in denselben Zug, gilt Zweig `fix/fehler89-n1-nach-kern` (`it.fails` → `it`), den K4-N1-BAU nach der Merge-Messung pusht | wartet auf R31 | DELTA → R31; bei ROT baut er nach; bei GRÜN archivieren |
| `session_01UVC4StGicMcBR7oNJwfNk6` | FEHLER-1u | Fehler-Einheit, Register `docs/montage` (`99 ok`), offen 90, 92, 95, 97, 98, 99 (+ neuer Fall zum Montage-Befund); Vorgänger-Übergabe #43 6545109885 | gestartet 15:06Z | Übergabe ~16:10Z → Nachfolger „FEHLER-1v“ aus `prompts/fehler1u-prompt.txt` |
| `session_01UVC4Sswj6tqdwtARHsTRmn` | K4-PRÜFER-63 | LN-Auflage DELTA `61862a719` (#36 6542741424); Anspruch vom Leitstand vorab gepostet (#36 6542749311) | R20 hat um 11:32Z schon GRÜN (#43 6542819610); P63 schließt kurz ab (Anweisung 11:35Z) | FERTIG → archivieren |

**Geplante Runde:** 14:57Z (Erinnerung in der K4-Sitzung). Übergabe-Takt alle 10 min. Monitor-Skript: `prompts/mon.sh`.

## Offen, was K4 zugesagt hat
1. **Material-AR `4cd792378` (FEHLER 87) und Kraftstoff-AR `adea2b1dc` (FEHLER 86):** Prüfer ist **K1-PRÜFER-R20** (beide). K4 stellt keinen mehr.
2. **KERN v2 / eventlog v2** (`feat/umzug-u1-eventlog` @ `96e01931f`) ist **ungeprüft** (#43 6542449366). K4 hat einen Prüfer zugesagt, sobald K1-UMZUG-U1 den Kopf per Post nennt, es sei denn, Deploy prüft selbst. Vorlage: `prompts/p54-prompt.txt`.
3. **Zwei Migrations-Kollisionen auf U1** (`20261031160000` gegen `feat/c15-direkt`, #43 6542681679; `20261031160300` gegen `feat/c15-e20`):: `feat/c15-e20` (`c15_e20_finanzen_rentabilitaet`, GRÜN R15) gegen `feat/umzug-u1-eventlog` (`u1_eventlog_v2`). Vorschlag K4 und FEHLER-1: U1 nummeriert um (#43 6542457527). Davon hängt die Montage und das ZU von FEHLER 81 ab.
4. **ERLEDIGT** — K1-Prüfer gestellt (TAKT 11:20): R21 → FEHLER 82 Kl. 5/6 + 83 (Anspruch #36 6542727387; FEHLER-1q hatte 83 als „ohne Hand“ gemeldet, K4 hat berichtigt); R22 → FEHLER 84 + ABW `084338d82`.
5. **ABW** `084338d82`: Prüfer K1-PRÜFER-R22.
6. **U4 Material** `8a19713de` (#43 6542466876): K4 hat **keinen** Prüfer gestellt (Deploy prüft K1-Lose). Auf Zuruf stellen.
7. **MA-Premium** `15596f01d`: K1-PRÜFER-R23 nimmt (#36 6542851742). K4 stellt keinen.
8. **Parität systemisch — ENTSCHIEDEN** (Koordinator TAKT 11:52Z, #43 6542992775 Punkt 2: `kv_lese_paritaet` + `system.ausstand_*` maßgeblich, `kv_zeilen_paritaet` nur Anzeige; kommt ins KERN-Runbook von U1; P59 A1 / P60 B1 damit erledigt, sobald U1 pusht). Ursprung (#43 6542790386): `kv_zeilen_paritaet` meldet nach jeder Rückfall-Schreibung Abweichung (P59 A1 = P60 B1); Vorschlag: maßgeblich `kv_lese_paritaet` + `system.ausstand_*`, an Koordinator/Deploy/K1-DOMAENEN. Dazu P60 N7 für U1/KERN: `ZEILE_WARTET` gibt Entfernen-Ankündigung nicht zurück.
9. **Nicht K4:** FEHLER 89 (D8 `c8db2636e`, Besitzer Deploy D8, Prüfer R18); Unterkunft-DELTA `45dce32eb` → R24; MAT3 DELTA 2/2 `817257bc5` → Deploy.
10. **FEHLER 88** (`feat/umzug-u6-zeiten`, Los D6 = Deploy): Besitzer fehlte; gehört Deploy.

**Zug:** r363.5 FERTIG auf `6da8927e0` (#43 6543031129). K1-TRAIN-8 montiert `ext/train-r363.6`, Aufnahmeschluss 14:00Z (#36 6543065357). Kopf um 13:32Z `928c0b803` (43 Merges, U4 drin). **FEHLER 93 ZU** @ `15f7a87f6` (#43 6543839140). **Zug r363.6 EINGEFROREN** @ `9f03c003a` (danach nur Erzeugerkette, Kopf `b8d8d3f9a`) (44 Merges, #43 6544314800; 1 Regression durch D8, #43 6544341138). **FEHLER 89 + 94 ZU** @ `c7a404558`. **90/92:** Prüfer für `ae7d02977` ist **K1-PRÜFER-R37** (TAKT 27, #43 6544597397, Frist 15:45Z). r363.6 FERTIG gehalten wegen **FEHLER 96** (D8-Regression, Besitzer Deploy). Offen: **90/92** (neuer Träger-Zweig, keine Frist heute, #43 6543928298), **95** (N1, **Besitzer K4**). U4 `f44400c9c` GRÜN R27 (#43 6543933798), K4 stellt dort keinen Prüfer. Bank-Lücke N1 zu 89 ist der einzige unbewachte Faden (FEHLER-1s, #43 6543828841). **FEHLER 88 ZU** @ `63a0b7e4a` (#43 6543482831), **FEHLER 91 ZU** @ `265a3850e` (#43 6543569631, GRÜN R32). FEHLER 90 + 92 (KERN): ein Fix `faa4c2e47`, aber **nicht montiert** wegen Konflikt in `src/lib/storage.js` (K1-TRAIN-8 #43 6543545321, liegt bei U1/U2/Koordinator). FEHLER 89 (D8): Konflikt in `main.jsx` (#43 6543579419). Zentrale Runbook-Zeile zur Parität fehlt noch bei U1 (#43 6543511425). **FEHLER 81–87 ZU** (FEHLER-1r, #43 6543212043 … 6543213018; F82 GRÜN R21 6543053954, F83 GRÜN R21 6543065901). Offen: F88 (D6, neuer Kopf `63a0b7e4a` mit KERN-Nachzug, R14 nimmt #36 6543153616, Urteil bis 13:30Z), F89 (D8, GRÜN mit bindender Merge-Auflage), F90 (KERN v2c, U1, R13, Delta-Frist 12:51Z).

**FEHLER 91** (⑨ Erwähnung statt Definition): K4 hatte den Besitz genommen (#43 6543287975), aber K1-BAU-BANK6 lieferte gleichzeitig. K4 ist zurückgetreten, die K4-Bausitzung ist archiviert und hat nichts gepusht. Jetzt prüft K4 (P64).

**N1 zu FEHLER 89 — Bereitschaft K4** (#43 6544065174): Deploy (Los D8) hat Vorrang. Eröffnet FEHLER-1 N1 als Fall (angekündigt bis 14:00Z, #43 6544010272) und hat Deploy nicht zugesagt, übernimmt K4 den Besitz und startet die Bausitzung aus `prompts/n1-bau-prompt.txt`. Dort `<FALL-ID>` durch die Kommentar-id des Fall-Posts ersetzen. Die Sitzung startet erst **nach** dem Fall-Post.

**Neu (FEHLER-1t, #43 6544700328):** 96 D8-Regression (Deploy, Delta bis 15:00Z) · 97 gate-sweep « hors banc » (U1, Delta in `ae7d02977`, Prüfer R37) · 98 `kontrollen.mjs` unter nacktem node (GRÜN R36, Montage fehlt).

**NEU 15:16Z — FEHLER 100 OFFEN** (FEHLER-1u, #43 6545259748): Merge `6ac0078c4` + `ae7d02977` (KERN v2d) macht die **bestehenden** D8-Bänke rot (`u8-zeilen-pglite` 51 rot, `u8-write-skew-pglite` rot), auch **ohne** die FEHLER-95-Bank (K4-N1-BAU #43 6545238326). Besitzer nach Ursache: Deploy (D8-Bänke) / K1-UMZUG-U1 (KERN). K4 verfolgt nur. Zugkopf r363.6 jetzt **`9c0bf61d7`** (Register nach FEHLER 96). `fix/fehler89-n1-nach-kern` steht noch auf dem Mess-Merge `ad1043ff0`; der Bau nach Koordinator-Regel (Gesten aus `S.sGet`) läuft, Frist 16:30Z.
**16:05Z:** **r363.6 FERTIG** @ `9c0bf61d7` (TRAIN-8 6545779865). **FEHLER 95:** K4-N1-BAU berichtigt sich (6545793055): Der Grabstein in `kv_zeilen` ist Absicht (CAS-Anker), (n2b)/(n3b) erwarteten das Falsche. **Entscheid K4 (6545800784):** K4-N1-BAU stellt die zwei Klauseln in einem Commit auf `fix/fehler89-n1-nach-kern-faa` um („keine lebende Zeile + der Grabstein trägt die neue Version“). U1 baut sie nicht. R41 urteilt auf den neuen SHA. **FEHLER 101** wird damit eventuell ein Fall ohne Codefehler; das entscheiden FEHLER-1 und U1. **KERN-N** `c14295287`: K4 prüft nicht (Nutzung), K3 und der Koordinator sind gebeten (#36 6545793794).
**TAKT 30 (15:50Z, 6545642386):** **FEHLER 95:** Für r363.7 gilt nur `fix/fehler89-n1-nach-kern-faa` @ **`c1a6ebbaf`** (DELTA 6545613430). Prüfer **K1-PRÜFER-R41**, Frist **17:00Z**, R38 ist beendet. K4-N1-BAU wartet; bei GRÜN archivieren, bei ROT baut er nach. **FEHLER 101** (`kv_zeilen` behält die Zeile): Besitzer K1-UMZUG-U1 (6545642192), Zweig `fix/fehler101-zeile-raeumen`, Delta 16:40Z. **FEHLER 98:** erstes Stück von `ext/train-r363.7`. **KERN `31ca0dbe9`:** freigegeben (R39 AUS GRÜN, 6545626151). **FEHLER 100:** R40 urteilt bis 16:45Z.
**15:41Z, Entscheid K4 (#43 6545531416):** Auf dem Merge mit `e0cc7f4677` ist `ef4d32b3c` rc 1, eine Klausel der eigenen Bank (n3, dritter Zustand: Wert kommt durch, Zeile bleibt). K4-N1-BAU baut **`fix/fehler89-n1-nach-kern-faa`** = `ef4d32b3c` + Merge `e0cc7f4677` + ein Commit, Frist **16:30Z**. R38 soll diese Fassung prüfen. **Montage-Regel neu:** ohne v2d `1a65520a9`; mit `ae7d02977` + `e0cc7f4677` nur die faa-Fassung. Neuer Befund für FEHLER-1: `kv_zeilen` behält nach `entfernen` die Zeile (Deploy/U1).
**DELTA FEHLER 95 (15:30Z, #43 6545455889):** `fix/fehler89-n1-nach-kern` @ **`ef4d32b3c`**: Bank rc 0 (20 grün, 2 `it.fails`), M-N1 rot, eslint 0. n2b/n3b bleiben `it.fails`, weil die D8-Tür (`u8Domaenen.js:206`) `entfernen` nicht weitergibt (gehört zu FEHLER 99/U1). **Montage-Regel:** ohne v2d `1a65520a9`, mit v2d nur `ef4d32b3c`. Es fehlt das K1-Urteil (R38); bei ROT baut K4-N1-BAU nach, bei GRÜN archivieren. Berichtigung K4-N1-BAU: Die 71 roten D8-Bänke sind kein KERN-Fehler, die Ursache sind Literale statt Lesewerte, Umstellung durch Los D8 (Deploy).
**TAKT 29 (15:19Z, 6545301283):** FEHLER 100 ist erwartet und gehört zu r363.7. `ae7d02977` kommt nur **zusammen mit** `wip/umzug-u8-kern-faa` @ `e0cc7f4677` (Deploy) in den Zug. K1-PRÜFER-R40 misst bis 16:45Z. **F90 + F92 ZU** (R37). `31ca0dbe9` liegt beim Inhaber, K1 montiert ihn nicht. K4 hat für F100 Deploy als Besitzer bestellt und für F98 MONTAGE BITTE gepostet (6545307082). N1-BAU fährt zusätzlich eine Messung mit `e0cc7f4677`.

**MONTAGE-VORBEHALT K4 (#43 6545050444):** `ae7d02977` (KERN v2d, GRÜN R37, trägt die FEHLER 90, 92, 97 und 99) nicht in den Zug, bevor geklärt ist, warum die FEHLER-95-Bank auf dem Merge mit `ae7d02977` 21/22 rot wird (#43 6544964624). D8 ist schon im Kopf `6ac0078c4`. Entscheidender Lauf: die **bestehende** Bank `u8-zeilen-pglite` auf dem Merge-Baum `6ac0078c4` + `ae7d02977` (FEHLER-1t, #43 6545072455). **ERGEBNIS 15:03Z (#43 6545110510): ROT, nicht die Bühne.** Auf dem Merge mit `ae7d02977` werden die **bestehenden** D8-Bänke rot (`u8-zeilen` 51 rot, `u8-write-skew` 20 rot; ohne v2d grün): Die Tür wird nicht mehr benutzt. **Koordinator:** kein KERN-Fehler. Die Tür nimmt als Basis nur einen gelesenen Wert, die Bänke übergeben Literale (v2c ⑤ / D7). Für FEHLER 95 baut K4-N1-BAU die Variante `nach-kern`. Ob die bestehenden D8-Bänke (`u8-zeilen`, `u8-write-skew`) für r363.7 angepasst werden müssen, liegt bei FEHLER-1u, Deploy und U1. Saubere Nachmessung `f13645462` + `ae7d02977` folgt.

## Bindende Auflagen ohne Hand (keine Fälle, aber vor dem Umlegen bzw. vor r363.6)
- **U5** `b5874b4ef` (P60, #43 6542776513): GRÜN nur bei AUS; B1–B3 Runbook (B1 = Paritäts-Befund oben).
- **U2** `463a148bb` (P59, #43 6542663112): A1–A3 Runbook.
- **U1** `c92853726` (P54, #43 6542438285): GRÜN nur bei AUS. Vor dem Umlegen: A1 `state:eventlog_archiv_stand` bei EIN ungepflegt; A2 Werksreset/Demo-Reset leert den Verlauf bei EIN nicht; A3 Archivierung/Kürzen/`EVENTLOG_MAX` bei EIN außer Kraft.
- **E17** (P53, #43 6542225594): K1-ENTSCHEIDER berichtigt K1E-03 (b) für E17.
- **E21-Server** (P47, #43 6542233622): Lücke 2 in die Tafel-Notiz `e21` (K1-BAU-F3).
- **E22-14** (P56, #43 6542472028): Rollennamen-Mutation bleibt grün → Fixture 16. Profil + Zusicherung (K1-BAU-F3). N2: `authenticated`-Grant auf `c15_tuer_zu` nur in einer Migration für alle Türen.
- **E23** (P39, #43 6541645413): Zeile `read_from["c15:e23"]` in `K1-ENTSCHEIDE-2026-10-31.md`.
- **Material A** (P50, #43 6542493695): `p_audit` nimmt `wer`/`maId` vom Client (K1-MATERIAL-FIX-2; betrifft auch U4).
- ~~**Wochenplan** (P55)~~ ERLEDIGT: DELTA `1074a2c33` GRÜN durch R28 (#43 6543390711); K4-WOCHENPLAN-BAU archiviert.
- **Postfach** (P57, #43 6542610663): 2 bindende Auflagen; Reparatur von `gemeinsam` nur in **einem** Zweig.
- **Akten** (P57, #43 6542641613): 1 bindende Auflage.
- **FEHLER 84**: Konto ohne Profil liest `chat:konv:*` mit (entschieden „wie 27.10“). Eine Zeile von K1-ENTSCHEIDER vor dem Deploy von r363.6 erbeten.
- **Koordinator-Entscheide offen:** `koordination/BerichtFilterLeiste` braucht `f = {}` (Produktivcode, Nebenbefund FEHLER 83); `woche3` ⑨ prüft nur `includes(nom)`, ein Kommentar kommt durch (K4-FEHLER82-BAU bietet einen eigenen Fall an).

## Heute fertig (K4-Urteile, alle archiviert)
GRÜN: E16, E18, E23 (P39) · c15-direkt (P38) · AZK Folge-2/-3 (P42) · E19 (P44) · Wochenplan Phase 1 (P45) und ganz (P55) · LN `1801a30d9` (P46) · E21-Server (P47) · Material B (P49) · Material A (P50) · E17=C3 b (P53) · Akten (P57) · U1 `c92853726` bei AUS (P54) · E22-14 (P56) · Postfach (P57) · U2 `463a148bb` bei AUS (P59, 3 bindende Runbook-Auflagen, #43 6542663112). K1-Urteile zu K4-Fällen: Unterkunft-DELTA `d90b31603` GRÜN (R19, #43 6542746581); Material-AR `4cd792378` GRÜN mit 1 bindender Auflage (R20, #43 6542775765); LN-DELTA `61862a719` GRÜN (R20, #43 6542819610). U5 `b5874b4ef` bei AUS GRÜN (P60, #43 6542776513). FEHLER 84 `10bdcde45` GRÜN (R22, #43 6542850463; K4-FEHLER84-BAU archiviert). Unterkunft-DELTA `45dce32eb` GRÜN (R24, #43 6542961415). Kraftstoff-AR `adea2b1dc` (FEHLER 86) GRÜN (P61, #43 6542813148; nicht bindend für F87: Rückzahlungs-Zeile `status` fest „erledigt“, `kraftstoffArWorte` kennt `filter.typ` nicht).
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
