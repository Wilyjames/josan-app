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
- Appelants (M3.w12d, lignes REMPLACÉES) : `App.jsx` (MaAntraege, `AbwesenheitWaechter.Zurueckziehen … maId={me&&me.id}`, App.jsx garde 22520 lignes) ; `TeamMaB1.jsx` → `GesendetBlatt` (`maId={me && me.id}`) → `MaAntragZurueckziehen`. Sous AN, un homonyme retire SON Antrag depuis ces deux écrans. Banc `src/__tests__/m3-w12d-1122/zurueckziehen-appelants.test.jsx` (3 rouges sur 2d9fd46c7c).

## Basculer
```sql
update public.app_config set value = value || '{"abwesenheit:zurueckziehen_maid_1122": "an"}'::jsonb where key = 'read_from';
```
Retour en arrière : `value - 'abwesenheit:zurueckziehen_maid_1122'`.
