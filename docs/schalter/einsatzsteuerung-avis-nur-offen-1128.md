# Interrupteur · Cloche « bitte bestätigen » sans les Schichten déjà confirmées · `read_from["einsatzsteuerung:avis_nur_offen_1128"]`

> M3, 28.11.2026, branche `m3/app-audit-best` (audit lot BEST). Client seulement : `src/modules/einsatzsteuerung/aviseNurOffen.js`,
> une ligne dans `planSenden.js`. **Standard AUS. Ce document ne bascule rien.**

| Valeur | Effet |
|---|---|
| absente / autre | l'app d'aujourd'hui : la cloche « Neue Schicht zugewiesen — N Schichten, bitte bestätigen » posée par « Plan senden » porte toutes les Schichten de l'homme, déjà confirmées comprises ; rien n'est lu en plus |
| `"an"` | une Schicht au statut résolu « bestaetigt » (empreinte valide, heure seule changée comprise) n'entre plus dans la cloche ; « offen », « geaendert », « pendeln » y restent. Un homme dont tout est confirmé reçoit sa Mitteilung sans cloche. Mitteilung, `state:wa`, copie d'envoi : inchangés. Lecture de conf2 ratée → la cloche d'hier |

Constat prod (lecture seule, 28.11) : ces cloches ne tombent qu'au geste de réponse ; quand elles ne portent que du
« bestätigt », aucun geste ne reste et elles restent ouvertes (KW47 : 11 cloches ouvertes sur 12, KW48 : 6 sur 7, toutes répondues
avant leur création). Les cloches déjà posées ne sont pas retirées par ce changement.

Banc : `src/modules/einsatzsteuerung/__tests__/best-1128-glocke-nur-offen.test.js`.

## Basculer (staging d'abord)
```sql
update public.app_config set value = coalesce(value, '{}'::jsonb) || '{"einsatzsteuerung:avis_nur_offen_1128":"an"}'::jsonb where key = 'read_from';
```
## Retour arrière
```sql
update public.app_config set value = value - 'einsatzsteuerung:avis_nur_offen_1128' where key = 'read_from';
```
