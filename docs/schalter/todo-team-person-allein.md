# Interrupteur `read_from["todo:team_person_allein"] = "an"` (M1.a2-gestes, AUDIT2-1113 A2-gestes-14)

13.11.2026. Décision du propriétaire (05:00Z, choix a). Aucune migration.
Code : `src/modules/todo/logic.js` (`nurDiePerson`, `meineTodos`), `src/modules/todo/aufgabe.js` (filtre « Meine »,
garde « Erledigt » par `konto`), `src/modules/koordination/repository.js` (`todoStatus` transmet `konto`),
`src/modules/todo/components/TodoEcke.jsx` (bouton « Erledigt »).
Banc : `src/__tests__/audit2-1113/a2-gestes/a2-gestes-14-team-person-allein.test.js`.
État : **AUS partout**. AUS = la prod d'aujourd'hui, au bit près (`nurDiePerson` rend `false`).

## Ce que l'interrupteur change (EIN)
Une tâche née d'un message Team et donnée à UNE personne (`refTabelle = team_nachrichten` et `besitzerId` posé —
aussi après « Für meine Abteilung übernehmen ») n'apparaît plus dans le TodoEcke ni dans le filtre « Meine » des
COLLÈGUES de son rôle : seulement chez la personne (`besitzerId` = son compte). Le bouton « Erledigt » du TodoEcke
n'est montré qu'à elle, et la porte `todoStatus` refuse « erledigt » d'un autre compte quand l'écran passe son `konto`
(« Nur die genannte Person meldet diese Aufgabe ») ; le poseur et la GF (`darfAufgabePruefen`) gardent la main.

## Qui perd quoi
- Les **collègues du même rôle** perdent : la vue de cette tâche dans « Meine » / TodoEcke, et le geste « Erledigt » sur elle.
- La vue d'ensemble « Alle Aufgaben » (D1 du 11.11) ne change pas. La personne nommée, le poseur et la GF ne perdent rien.
- Une tâche d'Abteilung (sans personne) reste celle de tout le rôle.

## Limites connues
- La garde de la porte ne vaut que pour un appelant qui passe `konto` (le TodoEcke). L'AufgabePanel juge par le rôle, comme aujourd'hui.

## Allumer / retour
```sql
update public.app_config set value = value || '{"todo:team_person_allein": "an"}'::jsonb where key = 'read_from';
update public.app_config set value = value - 'todo:team_person_allein' where key = 'read_from';   -- retour
```
