# Schalter `read_from["unterkunft:miete_anteilig"]` — die Miete taggenau, nach dem Zyklus

M1.ba-18, 14.11.2026. UK-05, QCM A6 + K17.8 (30.10.2026, Inhaber). Keine Migration.
Bank : `src/modules/unterkunft/__tests__/uk05-miete-am-tag-und-nach-zyklus.test.js`.
Ort der Regel : `src/modules/unterkunft/logic.js` (`mieteAnteiligAn`, `vertragMonatsBetrag`,
`vertragKostenImMonat`, `anteiligeMonatsKosten`, `planSollImMonat`).

## Was der Schalter tut

Das Feld `zyklus` wird am Bildschirm seit jeher erfasst (`VERTRAG_ZYKLEN` : monatlich,
wöchentlich, pauschal, pro Person, pro Nacht) und die Vertragskarte zeigt es. KEINE
Geldrechnung las es : ein Vertrag pro Woche oder pro Nacht wurde als volle Monatsmiete
gezählt, und ein am 20. begonnener Monat kostete einen ganzen Monat.

| Wert | Verhalten |
|---|---|
| fehlt / alles ausser `"an"` (**Standard : AUS**) | wie heute, auf den Cent : volle Monatsmiete, Zyklus ungelesen. |
| `"an"` | taggenau und nach Zyklus — ABER erst ab dem Startmonat (siehe unten). |

ZWEITER RIEGEL : `MIETE_ANTEILIG_AB = "2026-12"` (Anweisung vom 14.11 : ab 01.12.2026). Auch
eingeschaltet rührt die Regel KEINEN früheren Monat an — « das Soll eines geschlossenen
Monats bewegt sich nicht im Stillen » (monatsTore.js).

Eingeschaltet rechnen gemeinsam : das Monats-Soll (`sollKostenMonat` → Zahlungen, Statistik,
Aufteilung, Dokumentation), die Monatskosten (`monatsKostenAm`, Umrechnung : Woche × 365/12/7,
Nacht × 365/12) und der Zahlungsplan (`planErzeugen` → `planSollImMonat`), sowie das
Belegungsbuch.

`pauschal` und `pro_person` bleiben der GANZE Betrag des gedeckten Monats : das QCM
entscheidet sie nicht, und eine Pauschale zerfällt nicht in Tage.

> ZU ENTSCHEIDEN VOM INHABER, bevor dieser Schalter angeht : eingeschaltet geht A6 (30.10) VOR
> der Tür Q2 / AUD-D12-001 (04.11, « zählen, was gezahlt wird » — zwei Verträge in einem Monat
> ergeben die SUMME ihrer beiden vollen Mieten). Taggenau zahlen dieselben zwei Verträge IHRE
> TAGE, also weniger. Q2 ist die JÜNGERE der beiden Entscheidungen. Solange der Schalter aus
> ist, spricht Q2 ; die Tür Q2 selbst wurde nicht angetastet.

## Vor dem Umlegen (nur lesend)

```sql
-- ZÄHLUNG : Verträge mit einem anderen Zyklus als « monatlich »
select count(*) from public.app_state s, jsonb_array_elements(case when jsonb_typeof(s.value::jsonb -> 'vertraege') = 'array' then s.value::jsonb -> 'vertraege' else '[]'::jsonb end) v
 where s.key = 'state:unterkunft_vertraege' and coalesce(v ->> 'zyklus', 'monatlich') <> 'monatlich';
```

## Umlegen (Geste von A, nach Zustimmung des Inhabers)

```sql
update public.app_config set value = value || '{"unterkunft:miete_anteilig": "an"}'::jsonb where key = 'read_from';
```
Danach in der App (Staging) : einen Vertrag ab dem 20.12.2026 anlegen — die Fälligkeit für
Dezember muss die Tage tragen, nicht den vollen Monat ; ein November-Soll darf sich NICHT
bewegt haben.

## Zurück (sofort)

```sql
update public.app_config set value = value - 'unterkunft:miete_anteilig' where key = 'read_from';
```
