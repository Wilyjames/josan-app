# Schalter `app_state.ma_schreiben_nur_regel` — Runbook

Stand 13.11.2026, Migration **20261113432530** (Nummer und OUI von A.mig), Zug **38**. Audit ba-16 (b), OUI M1 (13.11, 07:39Z).
**Nur der Deploy-Agent schaltet.** Erst Staging `S`, dann Prod `P`, Sonde vorher und nachher. Standard: **AUS** (Schlüssel fehlt). Wert für EIN: `"ein"`.

## Was der Schalter schließt

Für eine **MA-Sitzung** (Konto ohne Dispo-Profil) ist `app_state_schreibbar(key)` heute gleich `app_state_lesbar(key)`: Matrix, Lücken und Ergänzung schweigen außerhalb einer Dispo-Sitzung. Die Policy lässt den MA also jeden Schlüssel schreiben, den er lesen darf. Einziger Riegel ist heute der Trigger `trg_15_app_state_ma_eigene` (`app_state_ma_schalter.unbekannt_sperren = true`).

Mit EIN gilt für die MA-Sitzung: schreibbar **nur**, wenn der Schlüssel eine Zeile in `app_state_ma_schreibregel` hat (gleiche Mustersuche wie trg_15) **und** lesbar ist. Die Policy hängt dann nicht mehr allein an `unbekannt_sperren`.

## Wer verliert was

| Konto | AUS | EIN |
|---|---|---|
| MA-Sitzung, Schlüssel mit Schreibregel (eigene Einträge) | Policy offen, trg_15 prüft | gleich |
| MA-Sitzung, lesbarer Schlüssel ohne Schreibregel (`state:abschluss`, `plan:index`, `geo:*`, `route:*`, `app:demoglobal` …) | Policy offen, **trg_15 lehnt ab (42501)** | Policy zu (0 Zeilen) |
| alle 15 Dispo-Profile | unverändert | unverändert (Bank: 15 Profile × 7 Schlüssel, AUS = EIN) |
| service_role, Seeds ohne Sitzung | unverändert | unverändert |

**Heute verliert niemand etwas**: was EIN schließt, lehnt trg_15 in der Produktion schon ab.

## Bänke

- `src/__tests__/m2-s-maplan37-torwache/ma-schreiben-nur-regel-pglite.test.js` (rot ohne die Migration, grün mit ihr; die neue Funktion: anon und authenticated → 42501).
- `src/__tests__/m2-s-maplan37-torwache/ma-schreibt-buero-schluessel-pglite.test.js` (Befund: Büro-Türen gegen eine MA-Sitzung).

## Schalten und Rückweg

```
update public.app_config set value = value || '{"app_state.ma_schreiben_nur_regel":"ein"}'::jsonb where key = 'read_from';
-- Rückweg :
update public.app_config set value = value - 'app_state.ma_schreiben_nur_regel' where key = 'read_from';
```

Danach `err24` nach 15 Minuten. Bei einem Fehler: sofort zurück.
