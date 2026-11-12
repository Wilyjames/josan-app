# Interrupteur `ma:antraege_per_id` — « Mes Anträge » par l'id du Mitarbeiter, pas par son nom (SICHT-03)

12.11.2026 · audit ba-14, FAUTE-SICHT-03 (homonymes). Client seul. Aucune migration.
- Moitié App.jsx (M2.audit-lib) : `src/legacy/App.jsx` l.20023 et l.20059 (les montages de `MaAntraege` et de la recherche MA reçoivent `meId`), l.21467 (`MaAntraege` accepte `meId`), l.21476 (les lignes portant l'id d'un autre sortent avant le filtre « meine »), l.21478 (la liste entière revient juste après « meine », pour `SakraLnBereich` l.21501, inchangée). La ligne « meine » (l.21477) reste mot pour mot : elle est épinglée par un banc (r33).
- Moitié `src/components/MaSearch.jsx` (`maSuchTreffer`, meId optionnel) : M1.ba-14, même interrupteur.

**Position par défaut : AUS.** La correction réduit ce qu'un Mitarbeiter voit (la ligne de l'homonyme) : A l'allume après la preuve.

## Ce qu'il change
`meId` = le `mitarbeiter_id` du compte connecté ; à défaut l'id trouvé par le nom (`maByName`) ; sinon rien.

| Cas | AUS (aujourd'hui) | AN |
|---|---|---|
| Antrag avec `maId` | « Mes Anträge » si le NOM est le mien | si le `maId` est le mien ET le nom (la ligne de l'homonyme sort ; rien n'est ajouté) |
| Antrag sans `maId` (ancienne ligne) | par le nom | par le nom (repli) |
| pas de `meId` | par le nom | par le nom |

Les deux Mitarbeiter homonymes ne voient plus, chacun, la ligne de l'autre sous AN.

## Allumer
Ordre : code en prod (les DEUX moitiés) → staging → preuve → prod.
```sql
update public.app_config set value = value || '{"ma:antraege_per_id": "an"}'::jsonb where key = 'read_from';
```
La valeur lue par le code est `an` (`schalterAn`, importé dans App.jsx sous le nom `stammSchalterAn`). Relu toutes les 5 minutes.

## Retour
```sql
update public.app_config set value = value - 'ma:antraege_per_id' where key = 'read_from';
```
Rien n'est écrit : rien à réparer.

## Preuve
- Banc App.jsx : `src/__tests__/m2-audit-lib-1112/sicht-03-ma-antraege-per-id.test.js` (AN : l'homonyme sort, repli sur le nom pour une ligne sans id ; AUS : par le nom).
- Banc rouge d'audit `faute-sicht-03-ma-suche-homonyme.rouge.test.js` (m1/audit-ba14-1112) : à verdir par la moitié MaSearch.jsx de ba-14.
- Par profil (local seulement, monde de banc avec deux Mitarbeiter homonymes, chacun avec un Antrag) : vue Mitarbeiter › Anträge et › recherche « genehmigt ». AUS : deux lignes ; AN : la sienne seulement.
