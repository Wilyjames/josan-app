# Schalter `read_from["planung:schreiben_eine_in_flug_1122"]` — eine Schreibung pro Woche unterwegs

M3, Nacht 22.11.2026. Nachfolger der Varianten `m4/hotfix-1115-plan-doppel` und `m4/hotfix-1115-plan-doppel-perf` (auf der Prod 1b24a72e31 rot im Verhalten gemessen).
Bank: `src/__tests__/m3-nuit-plan-doppel-1122/plan-doppel-eine-in-flug.test.js`. Code: `src/data/repositories/planung.js` (Ende der Datei, `_ef…`).

## Der Fehler

Im Wochenplan trägt die Dispo einen Kasten ein, während eine direkte Schreibung derselben Woche läuft (`writeWeek`: persistAll, baustelleCascade, laufendeWoche …, außerhalb der Schlange `sSeriell` von `writeWeekZusammengefuehrt`). Beide Sendungen tragen dieselben Abdrücke; der Server (CAS je Kasten) lehnt die zweite mit `kasten_geaendert` ab: « Dieser Kasten wurde gerade von jemand anderem geändert … NICHT gespeichert » — obwohl beide Schreibungen von derselben Person kommen.
Variante: eine Lesung, die VOR der eigenen Schreibung losging und DANACH zurückkommt, setzt die alten Abdrücke zurück; die nächste Eingabe wird abgelehnt.

## Was der Schalter tut

| Wert | Verhalten |
|---|---|
| fehlt / alles außer `"an"` (**Standard: AUS**) | wie heute, Byte für Byte. |
| `"an"` | ① `writeWeek`, die Schreibung ohne Basis und die Schlange von `writeWeekZusammengefuehrt` laufen durch EINE Schlange je Woche (ganze Geste: Lesen, Zusammenführen, Schreiben). ② Am Treffpunkt aller Wege (`tabellenSchreiben`, auch Abgleich beim Lesen und Offline-Rejeu) ist je Woche nur EIN Serveraufruf unterwegs; die Abdrücke werden beim Abflug gelesen, also die frischen der vorigen Schreibung. ③ Eine Lesung, die von einer eigenen Schreibantwort überholt wurde, setzt nichts und liest einmal neu (Woche und Abdrücke vom selben Moment). |

Bleibt: eine echte Schreibung eines ANDEREN Benutzers dazwischen ändert die Abdrücke am Server → `kasten_geaendert` wie bisher, nichts wird überschrieben.
Kein Hängen: andere Wochen warten nie; das Warten auf die vorige Schreibung ist auf 15 s begrenzt, danach geht es wie heute los. Kein SQL, keine Migration, kein neues Recht, keine neue Abfrage (außer der einmaligen Neulesung im Fall ③).

## Umlegen (Staging zuerst)

```sql
update public.app_config set value = value || '{"planung:schreiben_eine_in_flug_1122":"an"}'::jsonb where key = 'read_from';
```

Die Karte `read_from` wird vom Client höchstens alle 5 Minuten neu gelesen (oder beim Neuladen).

## Zurück (sofort)

```sql
update public.app_config set value = value - 'planung:schreiben_eine_in_flug_1122' where key = 'read_from';
```

Rein clientseitig: kein Eintrag in `docs/schalter/ETAT-CIBLE.json` (dort stehen nur Schalter, die eine Migration liest; Bank `src/__tests__/m2-t12/t12-etat-cible-pglite.test.js` verlangt genau diese Menge).
