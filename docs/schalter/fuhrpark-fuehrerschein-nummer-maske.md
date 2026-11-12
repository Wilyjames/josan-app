# Schalter `read_from["fuhrpark:fuehrerschein_maske"]` — keine Führerscheinnummer Dritter in der Dispo-Projektion von `state:fuhrpark`

M2.chef-serveur-2, 12.11.2026. Migration `20261112431500_m2_fuhrpark_fuehrerschein_nummer_maske.sql` (Nummer VORLÄUFIG, bei A.mig angefragt). NICHT GESETZT: GO/STOP von M2 nach der Entscheidung des Inhabers.
Bank: `src/__tests__/m2-fuehrerschein-maske-1112/dispo-nummer-maske-pglite.test.js` (ohne Migration 5 rot, mit Migration 7/7 grün; AUS = heutiges Verhalten, bewiesen).

## Was der Schalter tut

`state:fuhrpark` trägt `fuehrerscheine{maId: {nummer, klasse, gueltigBis, …}}`. Die fünf Profile, die die Zeile NICHT ganz lesen (unterkunft, statistiker, projektmanager, material, lnb), bekommen über `app_state_eigen_lesen` die Dispo-Projektion. Diese ließ `fuehrerscheine` heute VOLLSTÄNDIG durch, also auch die Führerscheinnummer jedes Mitarbeiters. Keines dieser fünf Profile hat eine Führerschein-Ansicht.

| Wert | Verhalten |
|---|---|
| fehlt / alles außer `"an"` (**Standard: AUS**) | Die Dispo-Spec von `state:fuhrpark` ist genau die heutige. Die fünf Profile lesen die Nummer (heutiges Verhalten). |
| `"an"` (nach `fuhrpark_fs_maske_anwenden()`) | Die Dispo-Spec bekommt eine Regel `ohne` mit dem Pfad `fuehrerscheine.*.nummer`. Die fünf Profile lesen Klasse, Gültigkeit und Prüfdatum, aber keine Nummer. |

Unverändert in beiden Stellungen:
- die zehn Profile, die die ganze Zeile lesen (master, chefin, teamleiter, einsatzleiter, fahrgemeinschaft, lohn, kraftstoff, fuhrpark, verwaltung, qm). Das ist Stufe 2 und wird vom Inhaber entschieden ;
- der Mitarbeiter: er liest seinen eigenen Führerschein und nie einen fremden ;
- die Tabelle `fuehrerscheine`.

Schreiben: Eine Dispo-Sitzung, die `state:fuhrpark` neu schreibt, geht über `app_state_eigen_schreiben`. Diese Funktion setzt die `ohne`-Pfade aus dem Wert in der Datenbank wieder ein. Die verdeckte Nummer kann also weder gelöscht noch ersetzt werden. Ein Schreibversuch endet unter AN genauso (ok oder Ablehnung) wie unter AUS: keine Geste geht verloren (Bank ③).

Rechte: `fuhrpark_fs_maske_anwenden()` und `fuhrpark_fs_maske_regel()` sind nur für `service_role` ausführbar, nicht für `authenticated` oder `anon` (Bank ⑤). Keine Policy und kein `role_permissions` werden geändert.

## Beweis vor dem Umlegen (Staging, dann Prod; nur lesend)

```sql
select spec -> 'dispo' -> 'ohne' from public.app_state_eigen_spec where grundschluessel = 'state:fuhrpark';
```
AUS: keine Regel mit `fuehrerscheine`.

## Umlegen

```sql
insert into public.app_config (key, value) values ('read_from', '{}'::jsonb) on conflict (key) do nothing;
update public.app_config set value = value || '{"fuhrpark:fuehrerschein_maske": "an"}'::jsonb where key = 'read_from';
select public.fuhrpark_fs_maske_anwenden();   -- → 'an'
```
Danach: dieselbe Abfrage zeigt genau EINE Regel mit dem Pfad `["fuehrerscheine","*","nummer"]`.

## Zurück (sofort, ohne Auslieferung)

```sql
update public.app_config set value = value - 'fuhrpark:fuehrerschein_maske' where key = 'read_from';
select public.fuhrpark_fs_maske_anwenden();   -- → 'aus'
```
Die Spec ist danach wieder genau die vorherige (Bank ④).

WICHTIG: Der Schalter allein wirkt NICHT. Erst `fuhrpark_fs_maske_anwenden()` gleicht die Spec an. Beide Zeilen gehören zusammen.
