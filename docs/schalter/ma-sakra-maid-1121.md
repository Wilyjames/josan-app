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

## Ergänzung 21.11 abends (Bus pvbk / le05 / t3ps) — unter AUS keine Nebenwirkung mehr
- `ln/logic.js` importiert nicht mehr `lib/sakraMaId.js` (über `data/backendFlag.js` und `lib/lohn.js` war der Regelgraph T40 verschmutzt, und ein Ringimport schaltete unter AUS `zeit:zf_mineurs`, den maId-Homonym-Fall von zf-mineurs-raender und die Glocke « Krank zurück » ab). Der maId-Richter für `ln/logic.js` ist `lib/sakraMaIdRein.js` (nur `format.js`); der Schalter wird in `ln/hooks.js` (`useMaLnOffen`) gelesen, `ln/logic.js` bekommt eine maId nur bei « an ».
- `MaPlan.jsx`, « Gesten des Tages »: der Zeilenkopf behält seinen alten Text (`gleicherName(sak.name,name)`), der maId-Richter steht im Körper.
- **Eingeschränkt:** `App.jsx` wird NICHT mehr berührt. Der Zähler « LN fehlt » in App (MaGrosseWarnung, MA-Portal) bleibt auch bei « an » beim NAMEN — `src/__tests__/audit-perf-20261104/zahlfeld-reste.test.js` friert beide Aufrufe ein. Plan- und LN-Bildschirme richten bei « an » nach maId; der Zähler kann bei Homonymen einen Kasten mehr zählen. Entscheidung M3.
