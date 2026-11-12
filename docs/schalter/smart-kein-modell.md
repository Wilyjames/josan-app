# Schalter `read_from["smart.kein_modell"]` — kein Sprachmodell für Josan (SMART CH13, vorbereitet, NICHT umgelegt)

M2.smart-f1, 12.11.2026. PLAN-SMART-1112, Kapitel CH13. Keine Migration, kein PATCH.
Code: `src/modules/assistent/ki.js` (Wache `keinModell()` vor jeder Pseudonymisierung und jedem Aufruf), Leser `src/modules/smart/schalter.js` → `readFromKarte`.
Bank: `src/modules/assistent/__tests__/kein-modell.test.js` (ohne die Wache 2 rot, mit ihr 4 grün); `ki-umschreiben.test.js` unverändert grün.
Bank 2 (M2.t-urgent, 12.11.): `src/modules/assistent/__tests__/kein-modell-netz-16.test.js` — echter Weg (`supabase.functions.invoke` und `fetch` simuliert, nichts injiziert), alle 16 Profile: EIN = 0 Aufruf, 0 fetch, `kiBereitFuer` falsch; AUS = wie Prod (1 Aufruf, pseudonymisiert); Quelle: `assistent-ki` nur in `ki.js`, jedes `ki=` von AssistentFrage in App.jsx ist `kiUmschreiben` (kein PATCH nötig). Ohne die Wache: 16 rot, mit ihr 35 grün.
Entscheidung: **beim Inhaber** — `docs/smart/CH13-FRONTIERE-DES-DONNEES.md` (V5 §15 Antwort 4 „kein Modell“ gegen den Aufruf `assistent-ki` vom 27.10.).

Abweichung vom Plan: der Plan nannte `smart.ki` mit „AUS = kein Aufruf“. So gesetzt hätte der Schalter den Aufruf schon bei der Auslieferung abgeschaltet, also VOR der Entscheidung. Er heisst deshalb in Richtung des Rückbaus: AUS = heute.

## Was der Schalter tut

| Wert | Verhalten |
|---|---|
| fehlt / alles ausser `"ein"` (**Standard: AUS**) | Wie heute: versteht die lokale Maschine einen Satz nicht, geht er pseudonymisiert an `assistent-ki` (nur Umformulierung). |
| `"ein"` | Kein Modell: `kiBereit()` falsch, `kiUmschreiben` gibt `null` zurück, ohne zu pseudonymisieren oder aufzurufen. Josan antwortet wie vor dem 27.10. (lokale Maschine, dann Handbücher, dann die Absage). |

Kein Recht ändert sich, nichts wird geschrieben. Alle 16 Profile (Assistent, Tiroir, Planung, Heute des MA).

## Zählung vor dem Umlegen (nur lesend, für A)

```sql
select value->>'smart.kein_modell' as schalter from public.app_config where key = 'read_from';
```

## Umlegen (nur nach Entscheidung des Inhabers)

```sql
insert into public.app_config (key, value) values ('read_from', '{}'::jsonb) on conflict (key) do nothing;
update public.app_config set value = value || '{"smart.kein_modell": "ein"}'::jsonb where key = 'read_from';
```

## Zurück (ROLLBACK in einer Zeile)

```sql
update public.app_config set value = value - 'smart.kein_modell' where key = 'read_from';
```

## Entscheid des Inhabers (Q8, 12.11.2026 ~16:30Z, über M2)

**Option C:** kein Sprachmodell als Standard; die Direktion kann es später wieder einschalten.
- Die Lieferung bleibt AUS (Zeichen für Zeichen wie heute); am Code ändert sich nichts.
- **Kein Modell als Standard** = A legt den Schalter nach dem Zug auf `"ein"` (Abschnitt „Umlegen“ oben, eine Zeile). Vorher die Zählung lesen.
- **Die Direktion schaltet das Modell wieder ein** = A nimmt den Schlüssel heraus (Abschnitt „Zurück“, eine Zeile). In der App gibt es dafür heute keinen Knopf; die Direktion fragt A.
- Die Bänke `kein-modell.test.js` und `kein-modell-netz-16.test.js` decken beide Stellungen ab, für alle 16 Profile.
