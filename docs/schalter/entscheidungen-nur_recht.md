# Schalter `entscheidungen:nur_recht` — eine Entscheidung mit `nurRecht` geht nur an Profile, die das Recht tragen

11.11.2026 · P030-3 (Parcours 030). Client `src/lib/entscheidungen.js` (`NUR_RECHT_SCHALTER`, `entscheidungenFuer`,
`brauchtQuelle`). Keine Migration. Bank: `src/__tests__/parcours-030-1111/lohn-blick-in-fremder-file.test.js`.

## Was der Schalter tut

Die Regel `lohn_abrechnung_ungesehen` („Stunden vom Lohn-Manager abgerechnet — noch nicht angesehen“) zielt auf
`durchfuehrung`; bisher erhielt sie jedes Profil, das diesen Bildschirm erreicht — auch Einsatzleitung, Lohn und QM,
die sie nie schließen können (`gesehenFehler` lässt nur Geschäftsführung, Teamleiter, Administrator zu).

- Schalter AUS (Standard, kein Eintrag): die Liste wie bisher.
- Schalter EIN: eine Regel mit `nurRecht` erscheint nur bei Profilen, die dieses Recht tragen
  (`sonder.korrektur_gesehen`; die Matrix wird nur GELESEN, Rückfall chefin / teamleiter / master).

Der Schalter verkleinert, was ein Profil sieht (PROTOCOLE §5) — darum AUS geliefert; A schaltet nach Beweis.

## Einschalten

```sql
update public.app_config set value = value || '{"entscheidungen:nur_recht": "an"}'::jsonb where key = 'read_from';
```

Wirkt ohne Deploy (der Client liest `read_from` alle 5 Minuten neu).

## Zurück

```sql
update public.app_config set value = value - 'entscheidungen:nur_recht' where key = 'read_from';
```

Keine Daten wurden geschrieben, nichts ist zu reparieren.

## Beweis

- Bank: `npx vitest run src/__tests__/parcours-030-1111/lohn-blick-in-fremder-file.test.js` — AUS = Liste von vorher;
  EIN = Einsatzleitung, Lohn, QM erhalten den Eintrag nicht, die drei Blicke behalten ihn.
- Am Bildschirm (lokal): Profil Einsatzleitung, Lupe „Lohn“ → AUS: Zeile „⚖ Stunden vom Lohn-Manager abgerechnet …“;
  EIN: keine solche Zeile; Teamleiter sieht sie weiter.
