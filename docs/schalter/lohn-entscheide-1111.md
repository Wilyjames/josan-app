# Schalter Lohn-Entscheide (m2/lohn-entscheide-1111, 11.11.2026) — Fiche für A

Die Entscheide des Inhabers vom 11.11.2026 zum Lohn, **jeder hinter seinem Schalter, Standard AUS**.
**AUS = die Rechnung von heute, auf das Byte** (vor und nach dem Stichtag). **Nur A schaltet**, einer nach dem anderen ;
erst Staging, dann Prod. Keine Migration, kein Daten-Eingriff, kein bezahlter Monat wird umgeschrieben
(Abschluss-Photos und Freigaben bleiben, wie sie sind ; nur offene Monate rechnen neu).

Ort : `public.app_config`, Zeile `key = 'read_from'`, Eintrag `"<schlüssel>"`. Gelesen über `schalterAn` (`src/data/backendFlag.js`),
das sich als Quelle in `src/lib/lohnEntscheide1111.js` einträgt : **nur der Wert `"an"` schaltet EIN ; fehlt / alles andere = AUS.**
Die Browser lesen `read_from` alle 5 min neu ; nach dem Umlegen die Seite neu laden (die gemerkten Wochen rechnen dann neu).

## 1 · Die sieben Schalter

| # | Schlüssel | AUS (heute) | `"an"` | Stichtag (Feld der Stammdaten geht vor) | Art |
|---|---|---|---|---|---|
| A | `lohn:entscheide_1111_nz6h` | NZ ohne Deckel | NZ höchstens 6 h je Schicht und Nacht-Regel ; die Pause geht von den Nachtstunden ab wie heute (`NZ_MAX_6H` bleibt aus) | 01.10.2026 (`nachtDeckelAb`) | **Lohnbetrag** |
| B | `lohn:entscheide_1111_azk_konto` | AZK-Aufbau im Folgemonat ausgezahlt (1008), « vortragen » erst im Wirkungsmonat Dezember | Aufbau bleibt im Konto, Geld nur als Abbau ; « auszahlen » je MA bleibt Entscheid des Lohnmanagers | 01.09.2026 (`azkVortragenAb`, Wirkungsmonat = Monat der Auszahlung) | **Lohnbetrag** |
| C | `lohn:entscheide_1111_uhrzeit` | Nacht der Zeitumstellung = gelebte Zeit (Entscheid 21.10, 455 bis) | Uhrzeit : bis − von − Pause ; auch die Zuschläge dieser Nacht rechnen auf der Uhr | 01.10.2026 (`uhrzeitStattGelebtAb`) — die Nacht 28./29.03.2026 bleibt gelebt | **Lohnbetrag** |
| D | `lohn:entscheide_1111_vma999_okt` | VMA Außendienst (Code 999, markierter Tag) ab 01.12.2026 | ab 01.10.2026 ; Satz unverändert 8 € (`vmaAussendienstEur`) | 01.10.2026 (`vmaAussendienstAb`) | **Lohnbetrag** |
| E | `lohn:entscheide_1111_werkstudent_okt` | Werkstudent ohne Zuschläge / VMA ab 01.12.2026 | ab 01.10.2026 ; Vertragsart `werkstudent_80_mz` behält Zuschläge und VMA | 01.10.2026 (`werkstudentOhneZulagenAb`) | **Lohnbetrag** |
| F | `lohn:entscheide_1111_lohngruppe_vertrag` | jede Schicht zum Satz ihrer Funktion | jede Baustellen-Stunde zum Satz der Lohngruppe des Vertrags (Grundlohn + Zusatz DIESES Codes) ; Nachweis zählt die Stunden unter ihr. Büro (999) unverändert | 01.10.2026 (`lohngruppeVertragAb`) | **Lohnbetrag** |
| G | `lohn:entscheide_1111_beginn_ende` | Büro : « 07:00–07:00 » mit getippter Stundenzahl wird gebucht (ohne Stundenzahl : Refus « Beginn = Ende … ») | eintragen und bearbeiten lehnen Beginn = Ende IMMER ab, mit dem Text « Beginn = Ende (07:00–07:00) zählt 0 h — Uhrzeit prüfen. » | sofort (Eingabe) | Geste (Büro-Porte) |

**F — die Lohngruppe je Person** : `sd.lohngruppeAbrechnung = { "<maId>": "<Code>" }` (Stammdaten, kein neues Feld in der
Datenbank), sonst `ma.lohngruppeAbrechnung`, sonst `ma.lohngruppe`. `"zeile"` = für diese Person aus. **Heute trägt keine
Person eine Lohngruppe** : ohne Eintrag ändert auch `"an"` nichts. Die Lohngruppen setzt der Lohnmanager VOR dem Umlegen.

## 2 · Vor dem Umlegen (nur lesend)

1. Zweig im Train : `grep -rn "lohn:entscheide_1111" src/lib src/modules/lohn` auf dem Prod-Train.
2. Aktueller Wert : `select value -> '<schlüssel>' from public.app_config where key = 'read_from';` → `null` erwartet.
3. Für jeden Lohnbetrag-Schalter : einen offenen Monat (Oktober/November 2026) in der App ansehen (Lohn-Monat + Nachweis
   eines Testkontos), Summen notieren. **B ändert den Oktober** (der September-Aufbau wird dort nicht mehr ausgezahlt) :
   ist der Oktober schon außerhalb der App bezahlt, VOR dem Umlegen mit dem Inhaber klären (Abschluss-Photo geht vor).
4. Stammdaten lesen (Zähler, keine Namen) : eigene Felder `nachtDeckelAb`, `azkVortragenAb`, `uhrzeitStattGelebtAb`,
   `vmaAussendienstAb`, `werkstudentOhneZulagenAb`, `lohngruppeVertragAb` — ein gesetztes Feld geht dem Stichtag des Schalters vor.

## 3 · Umlegen (Staging, dann Prod)

```sql
update public.app_config set value = value || '{"<schlüssel>": "an"}'::jsonb where key = 'read_from';
```

Smoke nach ≥ 5 min und Neuladen (Rolle `lohn`) :
- A : Nachtschicht 22:00–07:00 im Oktober → NZ 6 h ; im September unverändert.
- B : Vollzeit mit Aufbau im September → Oktober ohne Zeile 1008, Konto NEU höher.
- C : Nachweis Oktober, Nacht 24./25.10 → Stunden wie jede andere Nacht (bis − von − Pause).
- D : markierter 999-Tag im Oktober → VMA 8 €.
- E : Werkstudent (nicht `_mz`) im Oktober → keine Zuschläge, kein VMA.
- F : Person mit Lohngruppe → Oktober-Stunden alle zum Satz der Lohngruppe ; Nachweis-Kopf unter ihrem Code.
- G : Büro-Eintrag 07:00–07:00 mit 8 h → Verweigerung mit dem Satz.

## 4 · Zurück (sofort, ohne Auslieferung)

```sql
update public.app_config set value = value - '<schlüssel>' where key = 'read_from';
```

Nichts wird gelöscht ; kein Wert wurde umgeschrieben. Offene Monate rechnen wieder wie vorher.

## 5 · STOPP (dann 4 und Meldung an A / M2)

- ein geschlossener (abgeschlossener) Monat zeigt nach dem Umlegen eine andere Summe als vorher ;
- ein Monat VOR dem Stichtag des Schalters ändert sich ;
- bei G : eine Zeile mit Beginn ≠ Ende wird verweigert.

## 6 · Bank

`TZ=Europe/Berlin npx vitest run src/modules/lohn/__tests__/m2-lohn-entscheide-1111.test.js` — je Entscheid AUS (= heute)
und `"an"` (vor dem Stichtag gleich AUS, danach die neue Regel). In einer Bank : `lohnEntscheidSetzen(<schlüssel>, true|false|null)`.

## 7 · Protokoll (je Umgebung, eine Zeile je Schlüssel)

`<schlüssel> · vorher null · an · Smoke OK · Uhrzeit` — nur Zähler, keine Namen, keine Beträge einer Person.
