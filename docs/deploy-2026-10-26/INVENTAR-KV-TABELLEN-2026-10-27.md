# Inventar KV ↔ Tabellen, ganze App (Produktion, nur lesend, 27.10.2026)

Auftrag des Inhabers (27.10.): « fais-le pour tous les groupes de l'app… même les notifications
doivent avoir leur ligne, le planning etc. … tout l'app doit être balayé ».

Messung: Deploy-Agent, Produktion `uvtruhrykxkvjutbzkup`, nur `select`.
- `app_state`: **290 Schlüssel, 85 Domänen, 20,6 MB**.
- Schreibzähler = Summe von `app_state.version` (CAS-Zähler, d. h. so oft wurde der Schlüssel neu geschrieben).
- Tabellen in `public`: **232**. Davon haben **33 Daten, 199 sind leer**.

## Befund in einem Satz

Das Schema ist zum großen Teil schon da. Es fehlen die **Schreibwege**: die App schreibt außer
Planung, Stammdaten, Lohnsätzen, Glocke, Baustellen und Fahrzeugen alles nur in den KV.
Selbst die Domänen mit `read_from = tables` behalten den KV als Wahrheit. Sie schreiben ihn weiter,
und beim Lesen gewinnt der KV (`tabellenAbgleichen`, `fichenAbgleichen`, `lohnAbgleichen`, siehe
`src/data/quellenRegister.js`).

## Stufe A: `read_from = tables`, aber der KV ist noch Wahrheit und wird geschrieben

| KV-Domäne | Schreibvorgänge | Tabellen (Zeilen) | Was fehlt |
|---|---:|---|---|
| `plan:*` (Wochen, Index) | 12 271 | plan_wochen 11, plan_bloecke 57, schichten 399, schicht_zeilen 1 505 | KV-Schreiber abschalten; `tabellenAbgleichen` ausbauen (0 Abweichungen gemessen) |
| `state:notifv2` | 5 643 | notifications 1 844 | Schalter `kvAus` für die Glocke; vorher Parität klären (nur_kv/nur_tabelle) |
| `app:stammdaten` | 3 168 | mitarbeiter 137 | S0x ausführen (10 aktiv=false, 4 Fiches anlegen); danach `fichenAbgleichen` ausbauen |
| `state:lohnsaetze` | 2 676 | lohn_stundensaetze 1 549 | 1 Wert korrigieren (S0x); `lohn/repository.js` liest nur den KV |
| `state:verwaltung` (Dokumente/Akte) | 1 055 | ma_dokumente 0, personalakte_dokumente 0 | Schreibweg + Übernahme fehlen |

## Stufe B: Spiegel gebaut (Release 2), auf Staging an, auf Prod aus

| KV-Domäne | Schreibvorgänge | Tabelle | Staging-Parität |
|---|---:|---|---|
| `state:eventlog*` (Verlauf, P15) | **137 936** | event_log (Verlauf) | 22 705 übernommen, `dual` |
| `state:dispoprofiles` | 7 198 | dispo_profile | 25/25 |
| `state:dokumente` | 4 647 | ausgangsdokumente | 254/254 |
| `state:dossiers` | 3 759 | dossiers | 0/0 |
| `state:kaskade_journal` | 1 918 | kaskaden | 13/13 |
| `state:sentinelle` | 866 | sentinelle_konstate | 200/200 |
| `state:zeitbefunde` | 443 | zeitbefunde | 0/0 |
| `state:anwesen`/Präsenz | 218 | plan_praesenz | 6/6 |
| Bestätigungen | n/a | schicht_bestaetigungen | 46/46 |

Bei einem Spiegel wird die Tabelle **mit**geschrieben, der KV bleibt Lesequelle. Die nächste Stufe je
Domäne wäre: Lesen aus der Tabelle, danach KV-Schreiber aus.

## Stufe C: nur KV, Zieltabelle(n) existieren, sind leer, es gibt keinen Schreibweg

Reihenfolge nach Schreiblast.

| KV-Domäne | Schreibvorgänge | Zieltabellen (alle 0 Zeilen) |
|---|---:|---|
| `state:personalakte` | 777 | personalakte_dokumente, ma_nachweise, ma_dokumente |
| `state:fuhrpark` | 551 | fahrzeug_* (8), fuehrerscheine (fahrzeuge 42 ist schon gefüllt) |
| `state:material`, `state:warueck` | 401 / 166 | material_bestand, material_bewegungen, material_journal, material_rueckgaben |
| `state:conf2`, `state:conf` | 375 / 157 | buero_konditionen, lohn_konfig, kunden_katalog_preise (zu klären) |
| `state:unterkunft*` (3 Schlüssel) | 378 | unterkuenfte, unterkunft_* (8) |
| `state:ist` | 277 | ist_zeiten |
| `state:baustelle_delete_audit` | 224 | baustellen_loeschungen (101: Teil-Spiegel vorhanden) |
| `state:hinweise` | 116 | baustellen_hinweise |
| `state:msgs`, `chat:*`, `state:chatindex`, `state:dispomsgs` | 125 | konversationen, nachrichten, nachricht_lesungen, konversation_teilnehmer |
| `state:elkontrolle` | 94 | einsatz_kontrollen |
| `state:verf` (Urlaub/Verfügbarkeit) | 94 | urlaub_buchungen, urlaub_freigaben, urlaub_konto, ma_verfuegbarkeit |
| `state:ln`, `state:lnanfragen`, `state:akten` | 78 | leistungsnachweise, ln_* (14), akten |
| `state:qualis`, `state:psaq` | 81 | ma_funktionen, psa_* |
| `state:wa` | 58 | whatsapp_rueckmeldungen |
| `state:notifstatus` | 56 | notification_quittungen |
| `geo:*`, `geoadr:*`, `route:*` | 50 | geo_cache, distanz_matrix |
| `state:dokumentationen`, `state:dokumentregister*` | 42 | dokumentationen, dokumentregister, dokumentregister_zeiger |
| `state:lohnkonfig`, `lohnkosten`, `lohnklaerung`, `lohnabschluss` | 39 | lohn_konfig, lohn_klaerungsfaelle, lohn_abrechnungsstand, monatsabschluesse |
| `state:fuelreq`, `fuelwk`, `tankbelegzuordnung` | 23 | kraftstoff_anfragen, kraftstoff_wochen, tankbelege, tankbeleg_zuordnungen |
| `state:antraege`, `state:sonstige_antraege` | 22 | sonstige_antraege (+ Urlaub) |
| `state:erinner` | 17 | erinnerungen |
| `state:koordination` | 10 | todos, todo_* |
| `state:notation` | 5 | notation_regeln, stellungnahmen |
| `state:bareme`, `rechnungzuordnung`, `rechnreg` | 6 | bareme, rechnung_zuordnungen, rechnung_register_* |
| `state:planungsfaelle`, `baustellenfotos`, `dateien_*`, `fileindex`, `datencenter` | 40 | planungs_faelle, baustellen_fotos, dateien, dokument_archiv, datencenter_ansicht |
| Selten geschrieben (1 bis 4×) | n/a | anschlaege/brett/brettack, sakrakanal, showroom, statistik*, ketten, nichtkonformitaeten, durchfuehrung, lehren, abschluss, finanzen, smart-bilanz, admin_reset_audit |

## Stufe D: Binärdaten im KV (gehören in Storage, nicht in Tabellen)

| KV | Umfang | Ziel |
|---|---|---|
| `file:*` (23 Schlüssel) | **10,1 MB** | Supabase Storage + Tabelle `dateien` (Metadaten) |
| `foto:*` (10) | 248 KB | Storage + `profilbilder` |
| `backup:*` (27) | 1,7 MB | Export in einen privaten Bucket, danach löschen (Entscheidung des Inhabers: « effacer la sauvegarde ») |

## Was das bedeutet

Je Domäne der Stufe C braucht es drei Dinge, und das ist Arbeit im Code der Module, kein Deploy:

1. **Schreibweg**: Repository schreibt Tabelle, oder Spiegel nach dem Muster `kvs_*` aus Release 2.
2. **Übernahme**: Backfill mit Paritätsprüfung, 0 Abweichungen verlangt.
3. **Umschaltung**: zuerst `dual`, dann Lesen aus der Tabelle, zuletzt den KV-Schreiber abschalten.

Am schnellsten ist das **Spiegel-Muster aus Release 2** (`kv_spiegel_grundlage`): Trigger auf `app_state`, ein
Spiegel je Domäne, umkehrbar per Schalter. Damit hat jede Domäne ihre Zeilen, ohne die Bildschirme
umzubauen. Lesen aus den Tabellen und Abschalten der KV-Schreiber kommt danach Modul für Modul.

## Bekannte Asymmetrie (Release 2)

Staging trägt den Registry-Eintrag `20261026220000` (nur-staging: tankbeleg_zuordnungen ohne die
5 Spalten). Produktion bekommt ihn nie. Strukturvergleiche nehmen ihn aus.
