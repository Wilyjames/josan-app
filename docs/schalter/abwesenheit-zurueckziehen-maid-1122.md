# Interrupteur `abwesenheit:zurueckziehen_maid_1122` — le Mitarbeiter ne retire que SON Antrag, pas celui d'un homonyme (22.11.2026, M3.w12c)

Lieu : `public.app_config`, ligne `key = 'read_from'`, entrée `"abwesenheit:zurueckziehen_maid_1122"`. Seule la valeur `"an"` allume ; absente ou autre = AUS.
Lu par `zurueckziehenMaIdAn()` (`src/modules/abwesenheit/zurueckziehenMaId.js`, `schalterAn(...) === true`, repli false). Interrupteur CLIENT, aucune migration.

## Pourquoi
Bilan CTRL (sécurité). `abwesenheitTor.zurueckziehen` (`src/modules/abwesenheit/repository.js`, derrière `abwesenheit:selbstrueckzug`) garde « fremd » par NOM (`namensSchluessel(a.name) === namensSchluessel(wer)`). Deux fiches au même nom : l'une pouvait retirer l'Antrag de l'autre.

| AUS (aujourd'hui) | `"an"` | Banc |
|---|---|---|
| Garde par nom seulement. | Garde du nom, PLUS : un Antrag avec `maId` ne se retire que par la session de CETTE fiche (`maId` passé à la porte, sinon la seule fiche du nom ; nom partagé sans `maId` de session → refus) ; un Antrag sans `maId` au nom partagé → refus. Nom d'une seule fiche, Antrag sans `maId` ou au `maId` de cette fiche : comme aujourd'hui. | `src/__tests__/m3-w12c-1122/zurueckziehen-fiche.test.js` (4 rouges sur la base 8f8b6fd7d6) |

Fiches du nom : `app:stammdaten` — `mitarbeiter` (vivants), puis `austritte` seulement si aucun vivant (ordre de `lohnStamm`). Refus = `{ ok: false, fremd: true }`, rien écrit.

## Câblage
- `repository.js` : 3 lignes REMPLACÉES (import, signature `maId = null`, garde « fremd »), aucune insérée.
- `MaAntragZurueckziehen.jsx` : prop `maId` passée à la porte (lignes REMPLACÉES).
- RESTE : ses appelants (`App.jsx` l.21550 via `AbwesenheitWaechter.Zurueckziehen`, `maTeamB1/GesendetBlatt.jsx`) ne passent pas encore `maId={me && me.id}` (App.jsx : par jeton). D'ici là, sous AN, un homonyme ne peut pas retirer son propre Antrag (refus, côté sûr) ; un nom d'une seule fiche, si.

## Basculer
```sql
update public.app_config set value = value || '{"abwesenheit:zurueckziehen_maid_1122": "an"}'::jsonb where key = 'read_from';
```
Retour en arrière : `value - 'abwesenheit:zurueckziehen_maid_1122'`.
