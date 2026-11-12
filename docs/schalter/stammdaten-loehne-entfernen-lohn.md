# Schalter `stammdaten.loehne_entfernen_lohn` (M2.chef-serveur-2, 11.11.2026 — P059-1)

## Worum es geht
Parcours 059 : Lohnbuchhaltung › Stundenlöhne, ein Satz geändert → `state:lohnsaetze` 200, dann
`app_state_eigen_schreiben('app:stammdaten', …)` 403 ×2 (« gehört nicht zum eigenen Schreibbereich »).
Der Client (`src/lib/lohnsaetze.js`, `ohneLohnTeil`) schickt den Blob `app:stammdaten` OHNE `loehne` — gewollt
(Lücke n°370 : keine Sätze im Blob ; Bank `src/lib/__tests__/n429-…` ⑥). Der Server (Projektion 20261028020400,
`"loehne":{"g":"-"}`) lässt nur « ganz » (config.write) den Schlüssel entfernen. Solange der Blob der Prod noch
`loehne` trägt, scheitert jede Satzänderung der Lohnbuchhaltung. Der Client bleibt unberührt.

## Schalter
- `app_config.read_from["stammdaten.loehne_entfernen_lohn"] = "ein"` → EIN.
- fehlt / `aus` / jeder andere Wert (auch `EIN`, `true`) → AUS (Standard) : Wort für Wort wie heute.

## Was EIN ändert (Migration `20261111428900_m2_loehne_entfernen_durch_lohn.sql`)
- Eine Sitzung mit `lohn.write` darf den Schlüssel `loehne` der ersten Ebene von `app:stammdaten` **ganz** entfernen.
- Nur das : `loehne` hinzufügen (Blob schon sauber), einen Satz ändern, teilweise leeren (ein Mitarbeiter weniger,
  `{}`, `null`) → wie heute (42501 bzw. still nichts geschrieben). Der Rest desselben Schreibens bleibt auf die
  Gruppen der Sitzung projiziert (fremdes Feld dabei → 42501, nichts geschrieben).
- Mechanik : Prädikat `app_state_stammdaten_loehne_weg(gk, alt, neu)` ; zwei Richter gepfropft (pg_get_functiondef +
  replace, Motiv genau 1 Mal, Marke `428900 loehne_entfernen_lohn`) : trg_17 `app_state_feldprojektion_garde()`
  (alt gilt als `alt - 'loehne'`) und die Vor-Projektion `app_state_ma_r32_feld` in `app_state_eigen_schreiben`
  (sonst verschwände das Entfernen still, wenn dasselbe Schreiben noch ein eigenes Feld ändert).
  Keine Tabellenzeile geändert (`app_state_feldprojektion`, `app_state_feldgruppe`, `role_permissions`).

## Wer gewinnt was (Rechte der Prod, `supabase/baseline/rollenrechte-produktion.json`)
| Rolle | lohn.write | heute | unter EIN |
|---|---|---|---|
| administrator, geschaeftsfuehrung | ja (+ config.write « ganz ») | entfernen | unverändert |
| lohn | ja | 42501 | **entfernt `loehne`** — nur das |
| verwaltung, einsatzleiter, teamleiter, alle anderen | nein | 42501 | 42501 |

Niemand verliert etwas.

## Mit 20261111428800 (`stammdaten.adresse_nur_recht`, Zweig m2/zero-gf-c-12-recht-1111)
428800 pfropft `app_state_feld_halt` ; 428900 pfropft `app_state_feldprojektion_garde` und `app_state_ma_r32_feld`
— keine gemeinsame Funktion, kein gemeinsames Motiv, beide Reihenfolgen geben dieselben Körper. Unter 428800 EIN kann
die Geschäftsführung « ganz » verlieren ; mit 428900 EIN darf sie `loehne` trotzdem entfernen (lohn.write).

## Bänke
- `src/__tests__/zero-p059-1-1111/p059-1-lohn-darf-blob-von-loehne-befreien-pglite.test.js` (Parcours-Bank, AUS + EIN) :
  ① AUS 42501 (heute), EIN ok ; ②③④ grün in beiden Stellungen.
- `src/__tests__/zero-p059-1-1111/faille-370-loehne-nur-entfernen-pglite.test.js` : n°370 (kein Hinzufügen, kein
  Ändern, kein Teil-Leeren, Rollen ohne lohn.write), Pfropfen einmalig/rejouable, Rollback, Fremdwerte = AUS.
- `src/__tests__/zero-p059-1-1111/mit-428800-beide-reihenfolgen-pglite.test.js` : 428800 (Kopie in `fixtures/`) und
  428900 in beiden Reihenfolgen — beide Marken je 1 Mal, rejouable, beide Verhalten in allen 4 Schalterstellungen.
- Unverändert grün : `src/lib/__tests__/n429-…` ⑥, `n370-…`.

## Einschalten / Zurück
- **Nicht einschalten, bevor 20261111428900 liegt** (Staging, dann Prod).
- Ein : `setzeReadFrom("stammdaten.loehne_entfernen_lohn", "ein")` oder Eintrag in `app_config.read_from`.
- Zurück sofort : `update public.app_config set value = value - 'stammdaten.loehne_entfernen_lohn' where key = 'read_from';`
- Ganz zurück : `app_state_feldprojektion_garde` aus 20261028020700 und `app_state_ma_r32_feld` aus 20261029180600
  neu einspielen ; `drop function public.app_state_stammdaten_loehne_weg(text, jsonb, jsonb)`,
  `drop function public.app_state_stammdaten_loehne_entfernen_lohn_an()`.

## Andere Voie (nicht unsere)
Voie 1 — `loehne` einmal aus dem Blob der Prod entfernen (Purge per service_role) — ist eine Geste von A, nicht unsere.
Danach gibt es nichts mehr zu entfernen, und der Schalter wird gegenstandslos (bleibt harmlos).


## Pour A — contrôle avant d'allumer (12.11.2026, M2.t-urgent)
Clé `app_config.read_from["stammdaten.loehne_entfernen_lohn"]`, valeur lue par le code : **`"ein"`** (toute autre valeur = AUS).

Comptage (lecture seule) :
```sql
select coalesce((select value ->> 'stammdaten.loehne_entfernen_lohn' from public.app_config where key = 'read_from'), '(absent = AUS)') as schalter;
select count(*) filter (where value ~ '^\s*\{' and value::jsonb ? 'loehne') as blob_mit_loehne
  from public.app_state where key = 'app:stammdaten';
```
EIN :
```sql
update public.app_config set value = value || '{"stammdaten.loehne_entfernen_lohn": "ein"}'::jsonb where key = 'read_from';
```
RETOUR :
```sql
update public.app_config set value = value - 'stammdaten.loehne_entfernen_lohn' where key = 'read_from';
```
Contrôle staging : après EIN, la Lohnbuchhaltung change un Stundensatz → `state:lohnsaetze` 200 et `app:stammdaten` passe ; les autres champs du blob jugés comme avant.

Droit retiré : aucun droit retiré : la Lohnbuchhaltung GAGNE le retrait de la clé `loehne` du blob.
