# Schalter Lohn (c-lohn1, 11.11.2026) — Runbook für A

M1.c-lohn1 (repris par M2), Zweig `m1/c-lohn1-1111`. Neun Verhaltens-Schalter des Moduls `src/modules/lohn` (Wurzel).
**Nur A schaltet.** Erst Staging, dann Prod mit dem Inhaber-OK. Keine Migration, kein Code-Deploy, `role_permissions` unberührt.

Ort aller neun : `public.app_config`, Zeile `key = 'read_from'`, Eintrag `"<schlüssel>"`. Gelesen im Browser durch
`schalterAn(<schlüssel>)` (`src/data/backendFlag.js`) : **nur der Wert `"an"` schaltet EIN ; fehlt / alles andere = AUS = Verhalten von heute.**
Die Browser lesen `read_from` alle 5 min neu.

> Diese Schalter sind **keine** KV-Domänen der Gruppe 8 (`docs/schalter/f2-gruppe8-lohn-buero.md` : Spiegel `kv_spiegel.<d>`,
> Lesen `read_from["kvs:<d>"]` mit `dual`/`tables`). Hier gibt es keinen Spiegel und keinen Lesemodus : ein Schlüssel, `"an"` oder nicht.

## 1 · Die neun Schalter (Reihenfolge = Empfehlung)

| # | Schlüssel | AUS (heute) | `"an"` | Art | Bank (Staging-Beweis lokal) |
|---|---|---|---|---|---|
| 1 | `lohn:azk_lesefehler_sperre` | eine nicht lesbare AZK-Quelle fällt still auf leer zurück, DATEV bleibt offen | Lesefehler → `azkDatevSperre` « fehler » : DATEV gesperrt bis zum Neuladen | Geste (DATEV) | `lohn1-s3-azk-lesefehler-sperrt-datev` |
| 2 | `lohn:freigabe_sperre_lesefehler` | Freigaben nicht lesbar → Verrou offen (`null`) | Verrou bleibt zu : « Freigaben nicht lesbar — bitte neu laden » | Geste (Büro-Schreiben) | `lohn1-s5-s6-s7-repository` |
| 3 | `lohn:buero_freigabe_tueren` | `monatPruefen`, `loeschen`, `wiederherstellen`, `pruefungAufheben` laufen über die Lohn-Freigabe hinweg | dieselben Türen verweigern bei freigegebenem Lohn (wie `pruefen`, S161-8) | Geste (Büro) | `lohn1-buero-revue` |
| 4 | `lohn:vma_regel_geschlossen` | eine VMA-Regel mit späterem / ohne Gültig-ab schreibt geschlossene Monate um | Verweigerung `KONDITION_AENDERT_GESCHLOSSENEN_MONAT` für jeden betroffenen geschlossenen Monat | Geste + Lohn (geschlossene Monate bleiben fest) | `lohn1-s1-vma-regel-geschlossene-monate` |
| 5 | `lohn:pruef_vertrag_volumen` | Regel ⑨ (Vertrag überschritten) schweigt | ⑨ liest `vertragMitVolumen(ma, sd).stunden` : Hinweis « mittel », sperrt nichts | Hinweis | `lohn1-w4-s8-z2-z8` |
| 6 | `lohn:azk_vormonat_grund_folgemonat` | unter der Folgemonat-Regel wird der Pflichtgrund eines von Hand gesetzten Vormonats nicht verlangt | Pflichtgrund auch dort verlangt | Geste (Grund Pflicht) | `lohn1-z1-vormonat-grund-folgemonat` |
| 7 | `lohn:buero_korrektur_uhr` | Korrektur nur von/bis : die vom Schirm mitgeschickte alte Std. bleibt (8 h bezahlt für 4 h) | die Stunden folgen der Uhrzeit, wenn Std. = alter Wert | **Lohnbetrag** | `lohn1-p052-1-buero-korrektur-von-bis` |
| 8 | `lohn:nachweis_feiertag_vertrag_am` | bezahlter Feiertag liest den Vertrag von HEUTE | Vertrag am Monatsende (`maVertragAm`) | **Lohnbetrag** | `lohn1-n1-n2-feiertag-vertrag-und-verlauf` |
| 9 | `lohn:nachweis_verlauf_feiertage_berechnet` | der Verlauf kennt nur die Feiertagsliste, nicht die berechneten (ab 01.01.2027 falsch : 128 € statt 256 €) | berechnete Feiertage (`feiertageFuerJahr`) der Jahre des Verlaufs | **Lohnbetrag** | idem |

Bänke : `TZ=Europe/Berlin npx vitest run src/modules/lohn/__tests__/<bank>.test.js` — jede Bank prüft AUS (= heute) und `"an"`.

## 2 · Vor dem Umlegen (nur lesend)

1. Zweig im Train (Prod-Stand enthält die Schlüssel) : `grep -rn "<schlüssel>" src/modules/lohn` auf dem Prod-Train.
2. Aktueller Wert : `select value -> '<schlüssel>' from public.app_config where key = 'read_from';` → `null` erwartet.
3. Für **7, 8, 9 (Lohnbetrag)** : den offenen Monat vorher in der App ansehen (Lohn-Monat + Nachweis eines Testkontos), Summen notieren. Kein geschlossener Monat ändert sich (Photo des Abschlusses), nur offene Monate.

## 3 · Umlegen (Staging, dann Prod)

```sql
update public.app_config set value = value || '{"<schlüssel>": "an"}'::jsonb where key = 'read_from';
```

Nach ≥ 5 min, Smoke in der App (Rolle `lohn` und `chefin`) :
- 1 : Lohn-Monat öffnen, DATEV-Knopf normal ; (Lesefehler nur lokal simulierbar, Bank).
- 2, 3 : Büro-Tag eines freigegebenen MA löschen/prüfen → Verweigerung mit Satz ; nicht freigegebener MA → geht.
- 4 : VMA-Regel mit Gültig-ab in einem offenen Monat → geht ; ohne Datum über einen geschlossenen Monat → Verweigerung.
- 5 : Prüfassistent : Hinweis « h bei h Vertrag » erscheint bei Überschreitung, Freigabe bleibt möglich.
- 6 : Vormonat von Hand setzen ohne Grund → Verweigerung.
- 7 : Büro-Korrektur nur von/bis → Stunden folgen.
- 8, 9 : Nachweis eines MA mit Vertragswechsel im Monat / Verlauf über 2027 → Summen wie Bank.

## 4 · Zurück (sofort, ohne Auslieferung)

```sql
update public.app_config set value = value - '<schlüssel>' where key = 'read_from';
```

Nichts wird gelöscht ; kein Wert wurde umgeschrieben. Bei 7, 8, 9 rechnen offene Monate wieder wie vorher.

## 5 · STOPP (dann 4 und Meldung an A / M2)

- ein geschlossener Monat zeigt nach dem Umlegen eine andere Summe als vorher ;
- eine Rolle ohne Lohn-Recht sieht nach dem Umlegen etwas Neues ;
- bei 2/3 : ein nicht freigegebener MA wird verweigert ;
- bei 1/2 : Verweigerung « nicht lesbar » ohne echten Lesefehler (Netz gesund).

## 6 · Protokoll (je Umgebung, eine Zeile je Schlüssel)

`<schlüssel> · vorher null · an · Smoke OK · Uhrzeit` — nur Zähler, keine Namen, keine Beträge einer Person.
