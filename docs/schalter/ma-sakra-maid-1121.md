# Schalter `read_from["ma:sakra_maid_1121"]` — Sakra-Rolle und « LN fehlt » nach maId

M8, Nacht 21.11.2026 (n°148 ; OUI M3 yh6f « OUI CODER »). Bank: `src/__tests__/m8-nuit-1121/sakra-maid.test.js`. Code: `src/lib/sakraMaId.js` ; Leser: `src/modules/ma/MaPlan.jsx` (sakraHeute, darfLn), `src/modules/maDesign2/plan/Plan.jsx` (lnZeile, binSakra), `src/modules/ln/logic.js` (sakraSchichten → lnEintraege → lnOffenFuerMa), `src/modules/ln/hooks.js` (useMaLnOffen), `src/modules/ma/lnZiel.js`, `src/legacy/App.jsx` (2 Zeilen: maId an useMaLnOffen).

## Was der Schalter tut

| Wert | Verhalten |
|---|---|
| fehlt / alles ausser `"an"` (**Standard: AUS**) | wie heute: « bin ich der Sakra dieses Kastens? » und « LN fehlt » werden **nach dem Namen** entschieden. Zwei Stammdaten-Einträge mit gleichem Namen: der eine bekommt die Sakra-Gesten (LN hochladen, Sakra-Sicht) und « LN fehlt » des anderen. |
| `"an"` | Trägt die Sitzung eine maId, gilt die Regel des Plans (`istMeineSchicht`): maId der Zelle und der Fiche entscheiden allein, eine Zelle ohne maId nach dem Namen. Derselbe erste Sakra des Kastens wie `sakraOf`. « LN fehlt » führt zum Kasten des Eintrags. Ohne maId: wie AUS. |

Kein Recht, kein Schreiben, kein Server geändert. Die Bestätigungs-Schlüssel (A22) bleiben unberührt.

## Umlegen (Staging zuerst)

```sql
update public.app_config set value = value || '{"ma:sakra_maid_1121":"an"}'::jsonb where key = 'read_from';
```

## Zurück (sofort)

```sql
update public.app_config set value = value - 'ma:sakra_maid_1121' where key = 'read_from';
```
