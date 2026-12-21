# stammdaten:umbenennen_plan_melden_1123 — le renommage sans droit sur le plan prévient la Disposition (n°528)

- **Clé** : `stammdaten:umbenennen_plan_melden_1123` (carte `app_config.read_from`). Seule la valeur `"an"` allume ; absente ou autre (`""`, `"aus"`, `true`, carte illisible) = AUS.
- **Lecteur** : `src/lib/bugs947/umbenennenPlanNachziehen.js` (`umbenennenPlanMeldenAn`, dans `planNachServer`), appelé par `src/legacy/App.jsx:3050` (`mitarbeiterUmbenennen`), inchangé. Interrupteur CLIENT, aucune migration.
- **Dépend de** `stammdaten:umbenennen_plan_nachziehen` : sans elle, `planNachServer` rend « aus » avant tout, et cette clé ne fait rien.
- **État à la livraison** : AUS (clé neuve, 23.11.2026, M8, dernier tour).

## Constat (n°528, DÉCISION M6 22.11 20:04Z : « OUI corriger »)
Sous `umbenennen_plan_nachziehen` = « an », une session SANS droit d'écrire le plan (Verwaltung) qui renomme un
Mitarbeiter reçoit le toast « Der Wochenplan trägt noch den alten Namen. Bitte von der Disposition (Recht auf den Plan)
nachziehen lassen. » — mais la Disposition, qui seule peut le faire, n'apprend rien. Le plan garde l'ancien nom.

## Ce qu'elle change
| AUS (aujourd'hui) | « an » |
|---|---|
| Le toast seul (`art: "ohne_recht"`). | Le même toast, ET une cloche à la Disposition (`an: "dispo"`, `typ: "umbenennen_plan_offen"`, priorité haute) : « <alt> heißt jetzt <neu>. Der Wochenplan (<semaines>) trägt noch den alten Namen — bitte im Plan nachziehen. », clic → le plan. |

- Une cloche par renommage : `id = "umbenennen-plan:<maId>:<nouveau nom>"` (le repository dédoublonne par id).
- Best-effort, après le toast : un envoi qui jette ou rejette est avalé (console.warn), le geste n'en souffre pas. Rien n'est écrit au plan (P019-F1b tenu).
- Session avec droit sur le plan (le plan est renommé), rien à renommer, ou réponse « nichts » : aucune cloche.

## Bancs
`src/__tests__/m8-nuit-1123/umbenennen-plan-melden.test.js` (rouge 2/5 sur T6 bc5ec4aa54, vert 5/5) ; voisins `src/__tests__/umbenennen-plan-1118/` inchangés et verts.

## Basculer
```sql
update public.app_config set value = value || '{"stammdaten:umbenennen_plan_melden_1123": "an"}'::jsonb where key = 'read_from';
```
Contrôle (staging, les deux clés « an ») : compte Verwaltung sans droit sur le plan, renommer un Mitarbeiter placé dans une semaine chargée → toast d'avertissement, et une cloche « Umbenennung: Wochenplan nachziehen » chez la Disposition, qui ouvre le plan.
Retour en arrière : supprimer l'entrée.
