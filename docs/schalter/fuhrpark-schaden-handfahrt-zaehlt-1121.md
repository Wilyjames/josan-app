# Runbook · Schalter `fuhrpark:schaden_handfahrt_zaehlt_1121` — eine von Hand angelegte Fahrt zählt als „Fahrzeug genutzt“

21.11.2026 (Nacht 1121, Nr. 178, Entscheidung 8A ; M8.fuhrpark ; Zweig `m8/nuit-schaden-handfahrt-1121`, gestapelt auf
Nr. 5 `m8/nuit-schaden-fg-fahrer-1121` @0cc6512497).
Client: `src/modules/fuhrpark/schadenMelden.js` (`schadenHandfahrtAn`, `genutzteFahrzeuge`), `src/modules/fuhrpark/repository.js`
(`schadenMelden`), `src/modules/fuhrpark/components/SchadenMelden.jsx`, `src/modules/ma-profil/ProfilMaquette.jsx` (reicht die Fahrten durch).
Server: Migration `supabase/migrations/20261121051500_m8_schaden_handfahrt.sql` (`fuhrpark_schaden_melden`, `fuhrpark_schaden_genutzt` ;
setzt 20261121000100 voraus). Server und Client lesen DENSELBEN Schlüssel in `app_config.read_from`.
Bänke: `src/__tests__/t02-schaden/m8-nuit-handfahrt.test.js` (Client, EIN + Zeuge der Karten),
`src/__tests__/t02-schaden/m8-nuit-handfahrt-pglite.test.js` (Tür und Wächter am Server, AUS und EIN).

## Was der Schalter tut
- AUS (Standard, kein Eintrag): wie bisher in Prod. „Schaden / Unfall melden“ kennt als genutztes Fahrzeug: zugewiesen,
  Zuordnung, Protokoll, bestätigte Fahrgemeinschaft. Wer nur in einer von der Disposition von Hand angelegten Fahrt
  (Profil › „Fahrten“) gefahren oder mitgefahren ist, findet das Fahrzeug nicht in der Liste; die Tür antwortet
  „Dieses Fahrzeug hast du nicht genutzt — melde den Schaden beim Fuhrpark.“
- EIN: Fahrer (`fahrerId`) und Mitfahrer (`mitfahrer[].maId`) einer von Hand angelegten Fahrt mit einem Fahrzeug des
  Fuhrparks sehen dieses Fahrzeug in „Fahrzeug“ und ihre Meldung geht durch — am Client, in der Tür
  `fuhrpark_schaden_melden` und im Wächter `fuhrpark_schaden_genutzt`. Privatauto: nie.
- Nur der genaue Wert `"an"` schaltet ein (fehlend, `""`, `"aus"`, `"ein"`, `true`, `"AN"` → AUS), am Client wie am Server.
- Der Client liest die Fahrten nur, wenn `fahrgemeinschaft:handfahrten_ma_profil` an ist (in Prod an).

## Reihenfolge
1. Migration 20261121000100 (Nr. 5), dann 20261121051500 (dieses Los) einspielen. 2. Paket ausliefern. 3. Erst dann einschalten.
Schalter an ohne Migration: der Bildschirm zeigt das Fahrzeug, die Tür lehnt noch ab.

## Einschalten
```sql
update public.app_config set value = value || '{"fuhrpark:schaden_handfahrt_zaehlt_1121": "an"}'::jsonb where key = 'read_from';
```
Wirkt ohne Deploy (der Client liest `read_from` alle 5 Minuten neu ; der Server sofort).

## Rücksprung
```sql
update public.app_config set value = value - 'fuhrpark:schaden_handfahrt_zaehlt_1121' where key = 'read_from';
```
Keine Daten nachzuspielen: bereits gemeldete Schäden bleiben beim Fuhrpark stehen.
