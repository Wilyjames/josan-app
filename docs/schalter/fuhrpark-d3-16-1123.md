# `fuhrpark:d3_16_1123` — les refus « mois clos » du Fuhrpark avec leurs trémas (n°606, D3-16, 23.11.2026)

Lieu : `public.app_config`, ligne `key = 'read_from'`, entrée `"fuhrpark:d3_16_1123"`. Seule la valeur `"an"` allume ; absente, autre valeur ou lecture en erreur = AUS. Lue par `schalterAn` (`lib/schalterKarte.js`, déjà importé comme `fpSchalterAn`). Interrupteur CLIENT, aucune migration.

| AUS (aujourd'hui) | `"an"` |
|---|---|
| `monatsWache` (`src/modules/fuhrpark/repository.js:152`) refuse avec « … loeschen nicht mehr moeglich. Erst den Monatsabschluss oeffnen. » | Même refus, mêmes cas, magasin intact ; le texte porte les trémas : « … löschen nicht mehr möglich. Erst den Monatsabschluss öffnen. », comme `material/repository.js:247` et la seconde copie du Fuhrpark (`repository.js:1437`). |

Seul le TEXTE change : la décision (refuser ou non), les codes d'action et le journal sont inchangés. Une ligne REMPLACÉE, aucune insérée.
Banc : `src/__tests__/m3-606-1123/d3-16-refus-mois-clos-fuhrpark-trema.test.js` (3 rouges sur bc5ec4aa54 sous AN, témoins AUS verts).

## Basculer
```sql
update public.app_config set value = value || '{"fuhrpark:d3_16_1123": "an"}'::jsonb where key = 'read_from';
```
Retour : `value - 'fuhrpark:d3_16_1123'`.
