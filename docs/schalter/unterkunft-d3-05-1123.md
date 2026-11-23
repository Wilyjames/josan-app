# Interrupteur `unterkunft:d3_05_1123` — une porte du logement appelée à vide refuse avec le mot de la maison (n°606, D3-05, 23.11.2026)

Lieu : `public.app_config`, ligne `key = 'read_from'`, entrée `"unterkunft:d3_05_1123"`. Seule la valeur `"an"` allume ; absente, autre valeur ou erreur de lecture = AUS.
Lu par `schalterAn` (`src/data/backendFlag.js`, déjà importé par `unterkunft/repository.js`) à chaque appel sans objet, dans un try/catch (repli AUS). Interrupteur CLIENT, aucune migration.

| AUS (aujourd'hui) | `"an"` | Banc |
|---|---|---|
| `unterkunftRepository.belegen(id, undefined, …)` et `zahlungErfassen(id, undefined, …)` cassent sur la déstructuration : « Cannot destructure property 'maId' / 'monat' … » (mots du moteur). Rien n'est écrit. | L'objet absent vaut `{}` : la garde qui existe déjà parle — « Beginn (von) ist Pflicht. » / « Monat ist Pflicht. ». Rien n'est écrit. Un appel AVEC objet : inchangé. | `src/__tests__/m3-606-1123/d3-05-unterkunft-tor-leer.test.js` (témoin AUS vert ; AN rouge sur bc5ec4aa54) |

Fichier : `unterkunft/repository.js`, deux lignes REMPLACÉES (signatures de `belegen` et `zahlungErfassen` : valeur par défaut `= (clé AN ? {} : undefined)`). Aucun appelant de l'app n'appelle ces portes sans objet (relevé D3 du 15.10) : la clé ne change que le message d'un refus.
Hors périmètre : `verwaltungRepository.urlaubSpeichern` (Urlaub = temps et paie) — son refus « Urlaubskonto fehlt » est déjà en prod (clause verte).

## Basculer
```sql
update public.app_config set value = value || '{"unterkunft:d3_05_1123": "an"}'::jsonb where key = 'read_from';
```
Retour : `value - 'unterkunft:d3_05_1123'`.
