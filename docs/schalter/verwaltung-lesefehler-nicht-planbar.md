# Schalter `read_from["verwaltung:lesefehler_nicht_planbar"]` — eine GEFALLENE Lesung ist kein leeres Dossier (VW-17)

M2.s-noms37, 14.11.2026. Keine Migration. Nur Frontend.
Code : `src/modules/verwaltung/leseFehlerUrteil.js` (neu, 74 Z.), plus je eine ersetzte Zeile in `logic.js` (Z. 22 und 271) und drei in `hooks.js`.
Bank : `src/modules/verwaltung/__tests__/vw17-lesefehler-nicht-planbar.test.js` (ohne die Verdrahtung rot, mit ihr grün — 8 Fälle).

## Nachtrag 21.11.2026 (M8.personal, R9 vor dem Umlegen) — der Schalter war wirkungslos ; Regel von M6

Gemessen : `q.isError` wird bei einer gefallenen Lesung NIE wahr. `verwaltungRepository.uebersicht()` liest über `sGet`, und `sGet` wirft nie (lib/leseFehler.js) : es gibt den Spiegel oder den Standardwert zurück. Die Fahne des Hooks blieb also falsch, der Schalter tat unter `"ein"` nichts.

**Regel (M6, 21.11.) :**
| Lesung von `state:verwaltung` | unter `"ein"` |
|---|---|
| gelungen | Urteil wie immer |
| gefallen, aus dem SPIEGEL bedient (letzter bekannter Stand, auch offline) | **schließt NICHT** — geurteilt wird auf dem letzten bekannten Stand ; das Band « Quelle fehlt » sagt, dass er alt sein kann |
| gefallen, OHNE Spiegel (leerer Standardwert) | **schließt** : « Verwaltung (Prüfung nicht möglich) » |
| Abfrage im Fehler (`q.isError`) | schließt, wie bisher vorgesehen |

Umsetzung : `uebersicht()` meldet « gefallen UND nichts zu bedienen » (`lesungOhneSpiegelMelden`, `repository.js` Z. 531, eine ersetzte Zeile — 4121 Zeilen wie vorher) ; `verwaltungLesefehlerVerdeckt()` liest diese Fahne, nur unter `"ein"`. `hooks.js` und `logic.js` unverändert.
Bank : `src/__tests__/nuit-1121-personal/vw17-lesung-gefallen-erreicht-den-hook-nicht.test.js`.
**Der Wert heißt `"ein"`, nicht `"an"`** — `"an"` schaltet nichts.
**Vor dem Umlegen** : das Urteil erreicht auch die Lohn-Aufrufer von `maPlanbar` (`lohn/sammelfreigabe.js`, `lohn/repository.js`, `lohn/lohnSperrenBaustelle.js`) — eine Lesung ohne Spiegel sperrt dann auch dort. Das braucht das JA von M3.

## Der Befund (TRAIN-42 l.112)

« État "Prüfung nicht möglich" quand la lecture de `state:verwaltung` tombe » — PLAN-4 : « jamais écrit (preuves-mae-t4 ; verwaltung/hooks.js sans état fehler) ».

Gemessen am Gel : `useVerwaltung` (`hooks.js`) macht `const daten = q.data || LEER;`. **Die gefallene Abfrage und das Haus ohne Papier geben denselben Gegenstand** — leere Listen. Der Hook zeigte `laedt`, aber nichts, was den Fehlschlag sagt. Weiter unten urteilt `maPlanbar` auf Leere : unter dem Standardregime (`nur_abgelaufen`, nur ein VORHANDENES und abgelaufenes Papier sperrt) wird **jeder planbar** — eine Lesestörung öffnet das Gleis für Leute, deren Befähigungen niemand gelesen hat.

Das ist genau die Gegenrichtung zu der Lehre, die dasselbe Modul schon anwendet, wenn die medizinischen Papiere verdeckt sind : DROITS-FUITES B2, `medizinUrteil.js` → « Prüfung nicht möglich » (fail-closed).

## Was der Schalter tut

| Wert | Verhalten |
|---|---|
| fehlt / alles außer `"ein"` (**Standard: AUS**) | Genau wie heute : die gefallene Lesung geht als leeres Dossier durch. Die Fahne wird gesetzt, niemand liest sie. |
| `"ein"` | Eine gefallene Lesung schließt und **nennt sich** : ein Grund mit `pruef: "Prüfung nicht möglich"` (dasselbe Wort wie B2), `nichtMoeglich: true`, `lesefehler: true`. |

Ein Dossier, das man nicht gelesen hat, wird **nicht nach Funktion zerlegt** : der Grund nennt keine Funktion, also ist `alleFunktionen` wahr und `gesperrteFunktionen` leer (Fall ④).

## Der Weg — wie B2, und aus demselben Grund

Eine Modulfahne, die **in** `maPlanbar` gelesen wird, statt eines weiteren Parameters für dreizehn Aufrufer : `maPlanbar` wird aus `einsatzsteuerung/logic.js`, `plansperreLage.js`, `VerwaltungBereich.jsx`, `regimeVorschau.js`, `angefragteSperren.js`, `sipo425.js`, `lohn/sammelfreigabe.js`, `lohn/repository.js`, `lib/smart/verbunden.js`, `lib/smart/beifahrerPlan.js` … gerufen. `useVerwaltung` setzt die Fahne bei jedem Rendern (`lesefehlerMelden(q.isError)`), sie ist also nie älter als die letzte Lesung. Der lokale Weg (`opt.lokal`, B2) wird nicht abgefangen.

Beide Dateien sind **nach Zeilennummer zitiert** : `logic.js` behält seine 1472 Zeilen, `hooks.js` seine 144 — ersetzt wurde eine Zeile für eine Zeile, nichts eingefügt.

## Was der Hook jetzt zusätzlich sagt

`useVerwaltung()` gibt neben `laedt` auch `lesefehler` (wahr/falsch) und `fehler` (das Error-Objekt oder `null`). Rein additiv : wer sie nicht liest, merkt nichts — auch unter EIN.

## Umlegen (A, nach dem Beweis)

`read_from["verwaltung:lesefehler_nicht_planbar"] = "ein"` in `app_config`. Der Cache liest alle 5 Minuten neu ; kein Deploy nötig.

```sql
update public.app_config set value = coalesce(value, '{}'::jsonb) || '{"verwaltung:lesefehler_nicht_planbar":"ein"}'::jsonb where key = 'read_from';
```

**Vor dem Umlegen bedenken** : eine längere Lesestörung sperrt dann ALLE Leute auf einmal (fail-closed). Das ist der Sinn — aber es ist eine Betriebsentscheidung, wie das strenge Regime `auch_fehlend` es schon war.

## Zurück

Auf `"aus"` setzen per UPDATE — **nie den Schlüssel entfernen** (n°1065e) : `update public.app_config set value = value || '{"verwaltung:lesefehler_nicht_planbar": "aus"}'::jsonb where key = 'read_from';` Nichts ist geschrieben worden : das Urteil ist rein, es gibt nichts aufzuräumen.
