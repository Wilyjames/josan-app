# INVENTAR — Alle Domänen der App (Phase 1)

- **Stand:** 2026-10-31T09:43:31Z  ·  **Basis:** origin/ext/train-r363.5 (6da8927e0)
- **Gesamt:** 130 Domänen (114 Lese-Domänen aus `kvLeseQuellen.js` + 16 Familien ohne Spiegel).
- **Autor:** K1-DOMAENEN (nur lesend). In Phase 1 wird nichts gebaut.

## Quellen
- src/data/kvLeseQuellen.js (KV_LESE_QUELLEN, 114 Lese-Domänen)
- src/data/backendFlag.js (read_from, Default kv)
- docs/W4-SCHREIBMATRIX-LUECKEN.md (Schreibwege ohne Tür)
- Deploy-Prod-Messung #43 Kommentar 6541757205 (Parität, read_from, Kollisionen)
- DEPLOY-KLASSIFIKATION.md (Explore rel363s=Prod 4e04d8064) + #43 c6541757205

## Zwei Klassen-Achsen (nicht verwechseln)
- **Status-Klasse (Inhaber A–D)** = wie weit die Domäne umgezogen ist:
  - **A** — eigene Zeile/Tabelle, Lesen UND Schreiben dort, Kollisionstest grün
  - **B** — umgezogen (Lesen über Tabelle, Spiegel-Parität 0), aber Schreiben noch ganzer KV / kein Kollisionsbeweis
  - **C** — nur gespiegelt (Tabelle gefüllt), Lesen noch im Blob (read_from=kv oder Schalter fehlt) und Schreiben ganzer KV
  - **D** — nicht umgezogen: kein app_state-Spiegel
- **Deploy-Schreibklasse (A/B/C)** = wie heute geschrieben wird: **A** ganzer KV · **B** nur Zeile+RPC · **C** beides (Zeilen-Tür + ganzer KV).
- **Achtung:** Status-A (fertig) und Deploy-A (ganzer KV = schlechtester Weg) sind namensgleich, aber Gegenteile. Darum zwei Spalten.

## Zählung (Status-Klasse)

| Klasse | Anzahl |
|---|---|
| A | 0 |
| B | 50 |
| C | 65 |
| D | 15 |
| **Σ** | **130** |

**A = 0.** Grund (Deploy + K1 einig): Fast alle Schreibwege sind Deploy-Klasse A (ganzer KV-Wert). Das Eintrag-CAS (<d>:cas) ist überall AUS. Darum ist keine Domäne Status-A.

## Querbefund Deploy (Prod, nur lesend)
- **Spiegel + Lesen bewiesen:** Parität 0 in **114/115**. Ausnahme **lohnsaetze** (3 fehlen).
- Kollisionen 7T: eventlog-Familie 6491/99, dokumente 542/300, dossiers 231, lohnsaetze 173, kaskade_journal 88, praesenz 61, notifv2 42/27, material 31 verw. (MA), stammdaten 3 verw.
- **Vorhandener Haken:** supabase.js:995-1032 + kvEintraege.js:16-25: kv_eintraege_setzen (Spec nur dossiers, plan:praesenz, lohnsaetze), Gate <d>:cas=eintrag (AUS). Diff landet in der KV-ZEILE, nicht in der Entitätstabelle — für „eigene Zeile" unzureichend.

### Abweichungen K1 ↔ Deploy
- plan:week — Deploy: „ohne Spiegel"/Schreibklasse C (plan_woche_schreiben + kvKopie). K1-Status: B (umgezogen, eigene Tabellen+Parität 64/64); zu A fehlt nur das Abschalten der KV-Kopie. Kein Widerspruch, andere Achse.
- verwaltung — kvs-read=kv + Teilspiegel (sperre) → K1-Status C; Deploy nennt read_from.verwaltung=tables (das ist der ALTE v2-Schalter, nicht kvs:verwaltung). Bleibt C.
- eventlog — kein app_state-Spiegel → K1-Status D; Deploy-Schreibklasse C auf Prod (dual, verlauf_anhaengen aktiv). Beide Achsen getrennt geführt.
- Status-A vs Deploy-A: Inhaber-A = fertig; Deploy-A = ganzer KV (= schlechtester Schreibweg). Namensgleich, Gegenteil — in der Tabelle als zwei Spalten geführt.

### Querschreiber (jedes Los muss sie mitziehen)
- lib/baustelleCascade.js:1117/739/1982 — Löschkaskade über ~40 Schlüssel
- lib/backup.js:1023/1103-1140 — Restore/Werksreset (+ eventlog_stand:1416, eventlog_archiv:1399-1416)
- modules/demo/global.js:172-245 — Demo laden (material/koordination/notation/anschlaege/fuhrpark)
- lib/duplikationSchreiben.js:28
- lib/dokument/loeschGeste.js:26-72
- lib/kvEigen.js:24-36 EIGEN_SCHLUESSEL — app_state_eigen_schreiben schickt ganzen Wert, Server mischt

## Tabelle (alle Domänen)

| # | Domäne | KV-Schlüssel | Zieltabelle | read_from (kvs) | Status | Deploy-Schreibkl. | Zeilen-Tür vorhanden | Koll 7T | Quelle |
|---|---|---|---|---|---|---|---|---|---|
| 1 | abschluss | `state:abschluss` | — | — | **D** | A | — | 0/0/0 | Deploy-Prod-Messung #43 c6541757205 |
| 2 | admin_reset_audit | `state:admin_reset_audit` | — | — | **D** | A | — | 0/0/0 | Deploy-Prod-Messung #43 c6541757205 |
| 3 | app_ui | `app:ui` | — | — | **D** | A | — | 0/0/0 | Deploy-Prod-Messung #43 c6541757205 |
| 4 | baustelle_delete_audit | `state:baustelle_delete_audit` | — | — | **D** | A | — | 1/0/0 | Deploy-Prod-Messung #43 c6541757205 |
| 5 | eventlog | `state:eventlog` | event_log | dual (verlauf) | **D** | C | verlauf_anhaengen | 686/48/0 | Deploy-Prod-Messung #43 c6541757205 |
| 6 | eventlog_archiv | `state:eventlog_archiv` | event_log | — | **D** | A | — | 0/0/0 | Deploy-Prod-Messung #43 c6541757205 |
| 7 | eventlog_archiv_stand | `state:eventlog_archiv_stand` | event_log | — | **D** | A | — | 929/0/0 | Deploy-Prod-Messung #43 c6541757205 |
| 8 | eventlog_archiv_tag | `state:eventlog_archiv_tag_*` | event_log | — | **D** | A | — | 1508/23/0 | Deploy-Prod-Messung #43 c6541757205 |
| 9 | eventlog_stand | `state:eventlog_stand` | event_log | — | **D** | A | eventlog_stand_setzen (Trigger) | 3368/29/0 | Deploy-Prod-Messung #43 c6541757205 |
| 10 | eventlog_tag | `state:eventlog_tag_*` | event_log | — | **D** | A | — | 4/1/0 | Deploy-Prod-Messung #43 c6541757205 |
| 11 | file | `file:*` | Storage (dual) | dateien=dual | **D** | A | — | 0/0/0 | Deploy-Prod-Messung #43 c6541757205 |
| 12 | foto | `foto:*` | Storage (dual) | dateien=dual | **D** | A | — | 0/0/0 | Deploy-Prod-Messung #43 c6541757205 |
| 13 | notifv2 | `state:notifv2` | notifications | notifications:kv=aus | **D** | B | glocke_senden/_zurueckziehen | 42/27/1 | Deploy-Prod-Messung #43 c6541757205 |
| 14 | plan_index | `plan:index` | — | — | **D** | A | — | 0/0/0 | Deploy-Prod-Messung #43 c6541757205 |
| 15 | showroom | `state:showroom` | — | — | **D** | A | — | 0/0/0 | Deploy-Prod-Messung #43 c6541757205 |
| 16 | anschlaege | `state:anschlaege` | anschlag_kv_eintraege | kv | **C** | A | — | 0/0/0 | src/data/kvLeseQuellen.js:237 |
| 17 | anschlag_lesungen | `state:anschlag_lesungen` | anschlag_kv_eintraege | kv | **C** | A | — | 0/0/0 | src/data/kvLeseQuellen.js:239 |
| 18 | anwesen | `state:anwesen` | durchfuehrung_kv_eintraege | kv | **C** | A | — | 1/0/0 | src/data/kvLeseQuellen.js:233 |
| 19 | auditmappen | `state:auditmappen` | qm_kv_eintraege | kv? | **C** | A | — | 0/0/0 (nicht in Prod-Tabelle / leer) | src/data/kvLeseQuellen.js:189 |
| 20 | aufgabenerinnerung | `state:aufgabenerinnerung` | planung_kv_eintraege | kv? | **C** | A | — | 0/0/0 (nicht in Prod-Tabelle / leer) | src/data/kvLeseQuellen.js:163 |
| 21 | aufgabenerinnerung_zurueck | `state:aufgabenerinnerung-zurueck` | planung_kv_eintraege | kv? | **C** | A | — | 0/0/0 (nicht in Prod-Tabelle / leer) | src/data/kvLeseQuellen.js:164 |
| 22 | azkkorrektur | `state:azkkorrektur` | lohn_kv_eintraege | kv? | **C** | A | — | 0/0/0 (nicht in Prod-Tabelle / leer) | src/data/kvLeseQuellen.js:206 |
| 23 | baustellenfotos | `state:baustellenfotos` | dateien_kv_eintraege | kv | **C** | A | — | 0/0/0 | src/data/kvLeseQuellen.js:226 |
| 24 | baustellenfotos_papierkorb | `state:baustellenfotos_papierkorb` | dateien_kv_bleibend | kv? | **C** | A | — | 0/0/0 (nicht in Prod-Tabelle / leer) | src/data/kvLeseQuellen.js:227 |
| 25 | brett | `state:brett` | anschlag_kv_eintraege | kv | **C** | A | — | 0/0/0 | src/data/kvLeseQuellen.js:235 |
| 26 | brettack | `state:brettack` | anschlag_kv_eintraege | kv | **C** | A | — | 0/0/0 | src/data/kvLeseQuellen.js:236 |
| 27 | buero | `state:buero` | lohn_kv_eintraege | kv? | **C** | A | — | 0/0/0 (nicht in Prod-Tabelle / leer) | src/data/kvLeseQuellen.js:208 |
| 28 | bueroabschluss | `state:bueroabschluss` | lohn_kv_eintraege | kv? | **C** | A | — | 0/0/0 (nicht in Prod-Tabelle / leer) | src/data/kvLeseQuellen.js:210 |
| 29 | buerokonfig | `state:buerokonfig` | lohn_kv_eintraege | kv? | **C** | A | — | 0/0/0 (nicht in Prod-Tabelle / leer) | src/data/kvLeseQuellen.js:212 |
| 30 | chatindex | `state:chatindex` | kanal_kv_eintraege | kv | **C** | A | — | 0/0/0 | src/data/kvLeseQuellen.js:165 |
| 31 | dateien_archiv | `state:dateien_archiv` | dateien_kv_eintraege | kv | **C** | A | — | 0/0/0 | src/data/kvLeseQuellen.js:218 |
| 32 | dateien_status | `state:dateien_status` | dateien_kv_eintraege | kv | **C** | A | — | 0/0/0 | src/data/kvLeseQuellen.js:219 |
| 33 | datencenter | `state:datencenter` | dateien_kv_eintraege | kv | **C** | A | — | 0/0/0 | src/data/kvLeseQuellen.js:220 |
| 34 | distanzmatrix | `state:distanzmatrix` | planung_kv_eintraege | kv? | **C** | A | — | 0/0/0 (nicht in Prod-Tabelle / leer) | src/data/kvLeseQuellen.js:162 |
| 35 | dokumentation_regeln | `state:dokumentation_regeln` | dateien_kv_bleibend | kv? | **C** | A | — | 0/0/0 (nicht in Prod-Tabelle / leer) | src/data/kvLeseQuellen.js:224 |
| 36 | dokumente | `state:dokumente` | ausgangsdokumente | kv | **C** | B | dokument_setzen/_entfernen | 542/300/1 | src/data/kvLeseQuellen.js:45 |
| 37 | dokumentkatalog | `state:dokumentkatalog` | dateien_kv_eintraege | kv? | **C** | A | — | 0/0/0 (nicht in Prod-Tabelle / leer) | src/data/kvLeseQuellen.js:222 |
| 38 | durchfuehrung | `state:durchfuehrung` | durchfuehrung_kv_eintraege | kv | **C** | A | — | 0/0/0 | src/data/kvLeseQuellen.js:234 |
| 39 | fahrgemeinschaft | `state:fahrgemeinschaft` | fahrgemeinschaft_kv_eintraege | kv? | **C** | A | — | 0/0/0 (nicht in Prod-Tabelle / leer) | src/data/kvLeseQuellen.js:144 |
| 40 | fahrgemeinschaft_papierkorb | `state:fahrgemeinschaft_papierkorb` | fahrgemeinschaft_kv_eintraege | kv? | **C** | A | — | 0/0/0 (nicht in Prod-Tabelle / leer) | src/data/kvLeseQuellen.js:145 |
| 41 | fahrgemeinschaft_probleme | `state:fahrgemeinschaft_probleme` | fahrgemeinschaft_kv_eintraege | kv? | **C** | A | — | 0/0/0 (nicht in Prod-Tabelle / leer) | src/data/kvLeseQuellen.js:146 |
| 42 | fahrgemeinschaft_regeln | `state:fahrgemeinschaft_regeln` | fahrgemeinschaft_kv_eintraege | kv? | **C** | A | — | 0/0/0 (nicht in Prod-Tabelle / leer) | src/data/kvLeseQuellen.js:147 |
| 43 | fahrgemeinschaft_vorschlaege | `state:fahrgemeinschaft_vorschlaege` | fahrgemeinschaft_kv_eintraege | kv? | **C** | A | — | 0/0/0 (nicht in Prod-Tabelle / leer) | src/data/kvLeseQuellen.js:148 |
| 44 | fahrgemeinschaften | `state:fahrgemeinschaften` | fahrgemeinschaft_kv_eintraege | kv? | **C** | A | — | 0/0/0 (nicht in Prod-Tabelle / leer) | src/data/kvLeseQuellen.js:150 |
| 45 | fileindex | `state:fileindex` | dateien_kv_eintraege | kv | **C** | A | — | 0/0/0 | src/data/kvLeseQuellen.js:231 |
| 46 | finanzen | `state:finanzen` | planung_kv_eintraege | kv | **C** | A | — | 0/0/0 | src/data/kvLeseQuellen.js:158 |
| 47 | ketten | `state:ketten` | planung_kv_eintraege | kv | **C** | A | — | 0/0/0 | src/data/kvLeseQuellen.js:154 |
| 48 | kundenkataloge | `state:kundenkataloge` | statistik_kv_eintraege | kv? | **C** | A | — | 0/0/0 (nicht in Prod-Tabelle / leer) | src/data/kvLeseQuellen.js:183 |
| 49 | lehren | `state:lehren` | planung_kv_eintraege | kv | **C** | A | — | 0/0/0 | src/data/kvLeseQuellen.js:157 |
| 50 | ln_postfach | `state:ln_postfach` | dateien_kv_eintraege | kv? | **C** | A | — | 0/0/0 (nicht in Prod-Tabelle / leer) | src/data/kvLeseQuellen.js:229 |
| 51 | lnklaerung | `state:lnklaerung` | kanal_kv_eintraege | kv? | **C** | A | — | 0/0/0 (nicht in Prod-Tabelle / leer) | src/data/kvLeseQuellen.js:167 |
| 52 | lohn | `state:lohn` | lohn_kv_eintraege | kv | **C** | A | — | 0/0/0 | src/data/kvLeseQuellen.js:194 |
| 53 | lohnexporte | `state:lohnexporte` | lohn_kv_eintraege | kv? | **C** | A | — | 0/0/0 (nicht in Prod-Tabelle / leer) | src/data/kvLeseQuellen.js:196 |
| 54 | lohnfreigabe | `state:lohnfreigabe` | lohn_kv_eintraege | kv? | **C** | A | — | 0/0/0 (nicht in Prod-Tabelle / leer) | src/data/kvLeseQuellen.js:198 |
| 55 | lohnkonditionen | `state:lohnkonditionen` | lohn_kv_eintraege | kv | **C** | A | — | 0/0/0 | src/data/kvLeseQuellen.js:200 |
| 56 | lohnsonderfall | `state:lohnsonderfall` | lohn_kv_eintraege | kv? | **C** | A | — | 0/0/0 (nicht in Prod-Tabelle / leer) | src/data/kvLeseQuellen.js:202 |
| 57 | monatsabschluss | `state:monatsabschluss` | monatsabschluss_kv_eintraege | kv? | **C** | A | — | 0/0/0 (nicht in Prod-Tabelle / leer) | src/data/kvLeseQuellen.js:133 |
| 58 | nachfassen | `state:nachfassen` | qm_kv_eintraege | kv? | **C** | A | — | 0/0/0 (nicht in Prod-Tabelle / leer) | src/data/kvLeseQuellen.js:191 |
| 59 | nachtraege | `state:nachtraege` | statistik_kv_eintraege | kv? | **C** | A | — | 0/0/0 (nicht in Prod-Tabelle / leer) | src/data/kvLeseQuellen.js:181 |
| 60 | nachweis | `state:nachweis` | lohn_kv_eintraege | kv | **C** | A | — | 0/0/0 | src/data/kvLeseQuellen.js:204 |
| 61 | nichtkonformitaeten | `state:nichtkonformitaeten` | qm_kv_eintraege | kv | **C** | A | — | 0/0/0 | src/data/kvLeseQuellen.js:185 |
| 62 | planungsfaelle | `state:planungsfaelle` | planung_kv_eintraege | kv | **C** | A | — | 0/0/0 | src/data/kvLeseQuellen.js:155 |
| 63 | projekte | `state:projekte` | statistik_kv_eintraege | kv? | **C** | A | — | 0/0/0 (nicht in Prod-Tabelle / leer) | src/data/kvLeseQuellen.js:179 |
| 64 | qm_freigaben | `state:qm_freigaben` | qm_kv_eintraege | kv? | **C** | A | — | 0/0/0 (nicht in Prod-Tabelle / leer) | src/data/kvLeseQuellen.js:187 |
| 65 | sakrakanal | `state:sakrakanal` | kanal_kv_eintraege | kv | **C** | A | — | 0/0/0 | src/data/kvLeseQuellen.js:166 |
| 66 | smart_bilanz | `state:smart-bilanz` | planung_kv_eintraege | kv | **C** | A | — | 0/0/0 | src/data/kvLeseQuellen.js:168 |
| 67 | stammdaten | `app:stammdaten` | mitarbeiter | kv | **C** | C | stammdaten_fiche_schreiben | 0/0/3 | src/data/kvLeseQuellen.js:112 |
| 68 | statistik | `state:statistik` | statistik_kv_eintraege | kv | **C** | A | — | 0/0/0 | src/data/kvLeseQuellen.js:171 |
| 69 | statistik_befunde | `state:statistik_befunde` | statistik_kv_eintraege | kv | **C** | A | — | 0/0/0 | src/data/kvLeseQuellen.js:173 |
| 70 | statistik_entscheidungen | `state:statistik_entscheidungen` | statistik_kv_eintraege | kv? | **C** | A | — | 0/0/0 (nicht in Prod-Tabelle / leer) | src/data/kvLeseQuellen.js:175 |
| 71 | statistik_wirtschaftregeln | `state:statistik_wirtschaftregeln` | statistik_kv_eintraege | kv? | **C** | A | — | 0/0/0 (nicht in Prod-Tabelle / leer) | src/data/kvLeseQuellen.js:177 |
| 72 | steuerfaelle | `state:steuerfaelle` | planung_kv_eintraege | kv? | **C** | A | — | 0/0/0 (nicht in Prod-Tabelle / leer) | src/data/kvLeseQuellen.js:156 |
| 73 | unterkunft | `state:unterkunft` | unterkunft_kv_eintraege | kv | **C** | A | — | 0/0/0 | src/data/kvLeseQuellen.js:137 |
| 74 | unterkunft_elmarke | `state:unterkunft:elmarke` | unterkunft_kv_eintraege | kv? | **C** | A | — | 0/0/0 (nicht in Prod-Tabelle / leer) | src/data/kvLeseQuellen.js:143 |
| 75 | unterkunft_entscheidung_regeln | `state:unterkunft_entscheidung_regeln` | unterkunft_kv_eintraege | kv | **C** | A | — | 0/0/0 | src/data/kvLeseQuellen.js:139 |
| 76 | unterkunft_regeln | `state:unterkunft_regeln` | unterkunft_kv_eintraege | kv? | **C** | A | — | 0/0/0 (nicht in Prod-Tabelle / leer) | src/data/kvLeseQuellen.js:138 |
| 77 | unterkunft_vertraege | `state:unterkunft_vertraege` | unterkunft_kv_eintraege | kv? | **C** | A | — | 0/0/0 (nicht in Prod-Tabelle / leer) | src/data/kvLeseQuellen.js:140 |
| 78 | unterkunft_zahlungen | `state:unterkunft_zahlungen` | unterkunft_kv_eintraege | kv? | **C** | A | — | 0/0/0 (nicht in Prod-Tabelle / leer) | src/data/kvLeseQuellen.js:141 |
| 79 | unterkunft_zuordnungen | `state:unterkunft_zuordnungen` | unterkunft_kv_eintraege | kv? | **C** | A | — | 0/0/0 (nicht in Prod-Tabelle / leer) | src/data/kvLeseQuellen.js:142 |
| 80 | verwaltung | `state:verwaltung` | urlaub_konto | kv | **C** | A | — | 0/0/0 | src/data/kvLeseQuellen.js:119 |
| 81 | akten | `state:akten` | akten | tables | **B** | A | — | 3/0/0 | src/data/kvLeseQuellen.js:42 |
| 82 | antraege | `state:antraege` | antraege_kv_eintraege | tables | **B** | A | — | 6/0/0 | src/data/kvLeseQuellen.js:66 |
| 83 | bareme | `state:bareme` | bareme | tables | **B** | A | — | 0/0/0 | src/data/kvLeseQuellen.js:37 |
| 84 | bestaetigungen | `state:conf2` | bestaetigung_kv_eintraege | tables | **B** | A | — | 5/1/0 | src/data/kvLeseQuellen.js:102 |
| 85 | bestaetigungen_v1 | `state:conf` | bestaetigung_kv_eintraege | tables | **B** | A | — | 0/0/0 | src/data/kvLeseQuellen.js:103 |
| 86 | chat | `chat:konv:` | chat_kv_nachrichten | tables | **B** | A | — | 1/0/0 | src/data/kvLeseQuellen.js:57 |
| 87 | dispomsgs | `state:dispomsgs` | chat_kv_nachrichten | tables | **B** | A | — | 0/0/0 | src/data/kvLeseQuellen.js:59 |
| 88 | dispoprofile | `state:dispoprofiles` | dispo_profile | tables | **B** | A | — | 4/0/0 | src/data/kvLeseQuellen.js:41 |
| 89 | dokumentationen | `state:dokumentationen` | dokumentationen | tables | **B** | A | — | 0/0/0 | src/data/kvLeseQuellen.js:43 |
| 90 | dokumentregister | `state:dokumentregister` | dokumentregister | tables | **B** | A | — | 0/0/0 | src/data/kvLeseQuellen.js:38 |
| 91 | dokumentregister_zeiger | `state:dokumentregister_zeiger` | dokumentregister_zeiger | tables | **B** | A | — | 0/0/0 | src/data/kvLeseQuellen.js:39 |
| 92 | dossiers | `state:dossiers` | dossiers | tables | **B** | A | kv_eintraege_setzen (AUS) | 231/1/0 | src/data/kvLeseQuellen.js:47 |
| 93 | elkontrolle | `state:elkontrolle` | einsatz_kontrollen | tables | **B** | A | — | 1/0/0 | src/data/kvLeseQuellen.js:69 |
| 94 | erinner | `state:erinner` | bestaetigung_erinnerungen | tables | **B** | A | — | 0/0/0 | src/data/kvLeseQuellen.js:104 |
| 95 | fuelreq | `state:fuelreq` | kraftstoff_kv_eintraege | tables | **B** | A | kraftstoff_anfrage_einreichen/tankbeleg_einreichen | 0/0/0 | src/data/kvLeseQuellen.js:77 |
| 96 | fuelwk | `state:fuelwk` | kraftstoff_wochen | tables | **B** | A | — | 0/0/0 | src/data/kvLeseQuellen.js:74 |
| 97 | fuhrpark | `state:fuhrpark` | fuhrpark_kv_eintraege + fahrzeuge | tables | **B** | A | befaehigung_fuehrerschein_setzen (dualW) | 0/0/0 | src/data/kvLeseQuellen.js:84 |
| 98 | geo | `geo:` | geo_cache | tables | **B** | A | — | 0/0/0 | src/data/kvLeseQuellen.js:34 |
| 99 | geoadr | `geoadr:` | geo_cache | tables | **B** | A | — | 0/0/0 | src/data/kvLeseQuellen.js:35 |
| 100 | hinweise | `state:hinweise` | baustellen_kv_hinweise | tables | **B** | A | — | 0/0/0 | src/data/kvLeseQuellen.js:48 |
| 101 | ist | `state:ist` | ist_zeiten | tables | **B** | A | — | 19/0/0 | src/data/kvLeseQuellen.js:73 |
| 102 | kaskaden | `state:kaskade_journal` | kaskade_kv_eintraege | tables | **B** | A | — | 88/3/0 | src/data/kvLeseQuellen.js:98 |
| 103 | koordination | `state:koordination` | koordination_kv_eintraege | tables | **B** | A | — | 0/0/0 | src/data/kvLeseQuellen.js:49 |
| 104 | ln | `state:ln` | ln_kv_nachweise | tables | **B** | A | ln_einreichen/_pruefen/_zuordnung_* | 0/0/0 | src/data/kvLeseQuellen.js:65 |
| 105 | lnanfragen | `state:lnanfragen` | ln_kv_anfragen | tables | **B** | A | — | 0/0/0 | src/data/kvLeseQuellen.js:64 |
| 106 | lohnabschluss | `state:lohnabschluss` | lohn_abrechnungsstand | tables | **B** | A | — | 0/0/0 | src/data/kvLeseQuellen.js:106 |
| 107 | lohnklaerung | `state:lohnklaerung` | lohn_klaerungsfaelle | tables | **B** | A | — | 0/0/0 | src/data/kvLeseQuellen.js:107 |
| 108 | lohnkonfig | `state:lohnkonfig` | lohn_konfig | tables | **B** | A | — | 0/0/0 | src/data/kvLeseQuellen.js:105 |
| 109 | lohnkosten | `state:lohnkosten` | lohnkosten_kv_perioden | tables | **B** | A | — | 0/0/0 | src/data/kvLeseQuellen.js:108 |
| 110 | lohnsaetze | `state:lohnsaetze` | lohnsatz_kv_eintraege | dual | **B** | C | lohnsatz_schreiben | 173/1/0 | src/data/kvLeseQuellen.js:116 |
| 111 | material | `state:material` | material_kv_eintraege | tables | **B** | A | — | 0/0/31 | src/data/kvLeseQuellen.js:122 |
| 112 | msgs | `state:msgs` | chat_kv_nachrichten | tables | **B** | A | — | 3/0/0 | src/data/kvLeseQuellen.js:58 |
| 113 | notation | `state:notation` | notation_kv_eintraege | tables | **B** | A | — | 0/0/0 | src/data/kvLeseQuellen.js:92 |
| 114 | notifstatus | `state:notifstatus` | notification_quittungen | tables | **B** | C | glocke_lesestand | 0/0/0 | src/data/kvLeseQuellen.js:61 |
| 115 | personalakte | `state:personalakte` | personalakte_kv_dokumente + medizinisch_zugriffe | tables | **B** | A | — | 0/0/0 | src/data/kvLeseQuellen.js:109 |
| 116 | plan_week | `plan:week:*` | plan_wochen (+ KV-Kopie) | plan_woche_lesen | **B** | C | plan_woche_schreiben | 3/0/0 | Deploy-Prod-Messung #43 c6541757205 |
| 117 | praesenz | `plan:praesenz:` | plan_praesenz | tables | **B** | A | kv_eintraege_setzen (AUS) | 61/7/0 | src/data/kvLeseQuellen.js:60 |
| 118 | psaq | `state:psaq` | psa_quittungen | tables | **B** | A | — | 0/0/0 | src/data/kvLeseQuellen.js:63 |
| 119 | qualis | `state:qualis` | ma_kv_qualis | tables | **B** | A | — | 0/0/0 | src/data/kvLeseQuellen.js:40 |
| 120 | rechnreg | `state:rechnreg` | rechnung_kv_eintraege | tables | **B** | A | — | 0/0/0 | src/data/kvLeseQuellen.js:53 |
| 121 | rechnungzuordnung | `state:rechnungzuordnung` | rechnung_kv_eintraege | tables | **B** | A | — | 0/0/0 | src/data/kvLeseQuellen.js:55 |
| 122 | route | `route:` | geo_cache | tables | **B** | A | — | 0/0/0 | src/data/kvLeseQuellen.js:36 |
| 123 | sentinelle | `state:sentinelle` | sentinelle_kv_eintraege | tables | **B** | A | — | 0/0/0 | src/data/kvLeseQuellen.js:99 |
| 124 | sonstige_antraege | `state:sonstige_antraege` | antraege_kv_eintraege | tables | **B** | A | — | 0/0/0 | src/data/kvLeseQuellen.js:67 |
| 125 | tankbelegzuordnung | `state:tankbelegzuordnung` | kraftstoff_kv_eintraege | tables | **B** | A | — | 0/0/0 | src/data/kvLeseQuellen.js:75 |
| 126 | unterkunft_entscheidungen | `state:unterkunft_entscheidungen` | unterkunft_entscheidungen + unterkunft_kandidaten | tables | **B** | A | — | 0/0/0 | src/data/kvLeseQuellen.js:129 |
| 127 | verf | `state:verf` | ma_verfuegbarkeit | tables | **B** | A | — | 0/0/0 | src/data/kvLeseQuellen.js:71 |
| 128 | wa | `state:wa` | wochenplan_versand | tables | **B** | A | — | 0/0/0 | src/data/kvLeseQuellen.js:62 |
| 129 | warueck | `state:warueck` | bestaetigung_kv_rueckmeldungen | tables | **B** | A | — | 0/0/0 | src/data/kvLeseQuellen.js:70 |
| 130 | zeitbefunde | `state:zeitbefunde` | zeitbefunde | tables | **B** | A | — | 7/0/0 | src/data/kvLeseQuellen.js:72 |

## Abnahmekriterium je Domäne (Deploy, übernommen)
1. grep: 0 sSet/set auf den Schlüssel außerhalb der Tür (Kaskade+Backup zählen)
1. PGlite: 2 Geräte gleichzeitig → 0 Kollision, 0 Verlust
1. Staging: Parität 0 + Sweep 15/15
1. Prod: 24h system.ausstand_* = 0
