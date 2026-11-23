# Runbook · Schalter `glocke:frisch_1123` — Glocke und Listen frischen sich ohne Neuladen auf

23.11.2026, M8.g2, Los 1061-b (Auftrag des Inhabers n°1061 : « quand quelque chose est erledigt la cloche ne s update pas … elle ne sort pas de la liste initial pour etre rangé ds la liste des erledigt »). Nur Client, keine Migration, kein Recht geändert, kein Repository angefasst. Standard AUS.

Befund (Untersuchung M8 auf 007d46ec30) :
- Die Glocke las sich nur alle 20 s neu, wenn `app_state_rt` NICHT « SUBSCRIBED » war. Bei lebendem Kanal kam eine Glocke eines anderen Geräts erst beim Fokus, beim Öffnen der Glocke, im 2-Minuten-Netz oder beim Neuladen (der Broadcast `user:<id>` wird von keinem Server gesendet).
- Listen auf Tabellen (`TABELLEN_WURZELN`) : nur das 2-Minuten-Netz und der Fokus. `starteTabellenRealtime` hat keinen Aufrufer — siehe « Grenzen ».
- « Erledigt » im Team (DispoTeamPanel, KommTeam) schrieb an `koordinationRepository.todoStatus` vorbei am Hook : `["koordination"]` wurde nicht ungültig, TodoEcke / KommRubriken warteten auf das Echo.
- DispoAnforderungen, MaFuerDich, MaTodoKarten : `useState` + `useEffect`, nie wieder gelesen (nur nach der eigenen Geste).

Code : `src/lib/glockeFrisch.js` (`GLOCKE_FRISCH`, `glockeFrischAn`, `nachGesteFrisch`, `tabellenFrischTakt`, `frischeAbfrage`, `useFrischeLesung`). Aufrufe, jeweils am Ende bestehender Zeilen : `notifications/hooks.js` (`glockeNetzIntervall`), `legacy/App.jsx` (neben dem 2-Minuten-Netz), `DispoTeamPanel.jsx` (2), `KommTeam.jsx` (2), `ln/abgelehntSchliesst.js` (1), `DispoAnforderungen.jsx`, `MaFuerDich.jsx`, `MaTodoKarten.jsx`.
Bank : `src/__tests__/m8-glocke-frisch-1061b/glocke-frisch.test.jsx` (rot auf 007d46ec30 : 6 von 14 ; grün hier : 14/14).

## Was der Schalter tut
- AUS (Standard : kein Eintrag, `""`, `"aus"`, `"AN"`, `true` — jeder andere Wert als `"an"`) : wie heute. Kein zusätzliches Intervall, keine Invalidierung, die drei Bildschirme lesen über ihren `useEffect` von gestern (die neue Abfrage ist abgeschaltet : `enabled: false`, sie liest nie).
- EIN (`"an"`) :
  1. Glocke : neu gelesen, solange der Tab sichtbar ist — alle 60 s bei lebendem `app_state_rt` (SUBSCRIBED), alle 20 s sonst. Versteckter Tab : nichts. Die Lesung bleibt die inkrementelle (`glockeZeilen.js`) und die geteilte (`glockeGeteiltLesen`).
  2. Tabellen-Listen : alle 60 s (sichtbarer Tab) die Wurzeln der Tabellen OHNE `notifications` (die Glocke hat ihre eigene Uhr) ; ungültig wird nur eine AKTIVE (beobachtete) Abfrage, deren Daten mindestens 60 s alt sind (`dataUpdatedAt`).
  3. Schreiben am Hook vorbei : `["koordination"]` wird direkt danach ungültig (Team « Erledigt » und « Als Aufgabe », LN « geprüft »).
  4. DispoAnforderungen, MaFuerDich, MaTodoKarten lesen über `useQuery` (Schlüssel `["frisch","anforderungen",…]`) : nach der eigenen Geste (dieselbe Wurzel, also auch die Nachbarn), beim Fokus und alle 30 s bei sichtbarem Tab.
- Der Schalter wird beim Einhängen eines Bildschirms EINMAL gelesen : die Reihenfolge der Hooks ändert sich nie mitten im Leben einer Komponente.

## Kosten (Anfragen pro Minute, sichtbarer Tab)
Messung 1061 (bus x0ct, T10 f556fc580b, lokal, PGlite-Double, Echtzeit SUBSCRIBED) mit der ERSTEN Fassung (alle Wurzeln, Glocke 20 s) :
AUS ≈ 10 → AN ≈ 22 pro Tab ; `notifications` allein ≈ 2 → 9. Daher die jetzige Fassung (Ordre M8 14:52Z) : Ziel AN ≤ AUS + 4.
Neue Messung : `travail/M8/R9-1061/charge/` (RENDU-charge-1061-v2.md). Versteckter Tab : 0.

## Grenzen (erklärt)
- `starteTabellenRealtime` (Kanal `tabellen_rt`, `postgres_changes`) wird NICHT eingeschaltet : es braucht die elf Tabellen der `KARTE` in der Publikation `supabase_realtime`. Sie wurden durch AUD-BACK-G6-022 (Los E4, Migration `20261105030400_audit_e4_g6_022_realtime_publikation.sql`, Entscheid des Inhabers) herausgenommen. Das ist eine Server-Änderung : an den Inhaber zu tragen. Der 60-s-Durchlauf ersetzt es bis dahin.
- Glocken ohne feste Kennung (`nx-<ts>-<rand>`) verschwinden auch so nicht durch die Geste : Los 1061-a (M8.h1).
- Repositories, die selbst am Hook vorbei schreiben (`ln/managementRepository.js`, `dispoteam/nachrichtenRepository.js`, `lib/ketten/repository.js`, `statistik/befunde.js` invalidiert selbst) : nicht angefasst (Grenze des Loses) ; sie werden durch den Fokus und das Netz eingeholt.

## Einschalten
```sql
update public.app_config set value = value || '{"glocke:frisch_1123": "an"}'::jsonb where key = 'read_from';
```
Lokal zuerst, dann Staging, dann Produktion (M6, nach dem Ja von M3).

## Rücksprung
Eintrag entfernen (oder ein anderer Wert als `"an"`). Nichts ist zu reparieren : es wird nur öfter gelesen, nie anders geschrieben.
