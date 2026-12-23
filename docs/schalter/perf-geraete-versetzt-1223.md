# Interrupteur `perf:geraete_versetzt_1223` — les appareils ne demandent plus tous à la même seconde

23.12.2026, K11 (compte 4), « quarante appareils ». Client seulement, aucune migration. Clé neuve, AUS par défaut. **Empfehlung: an.**

## Constat
À 6 h, chaque téléphone de Mitarbeiter envoie 27 appels en moins de 2 s. Au retour du réseau, une dizaine partent dans la première seconde. Quarante appareils le font au même instant.

## Ce que fait l'interrupteur
- AUS (absent, autre valeur) : comme aujourd'hui, dans le même tour.
- AN, à l'ouverture : les bilans de chat, l'équipe, la photo et « nicht stören » partent de 0 à 4 s plus tard, tirage par appareil. Le plan, les heures, les demandes et les droits partent tout de suite.
- AN, au retour du réseau : les lectures partent de 0 à 3 s plus tard, tirage par appareil.
- Un doigt ou une touche libère tout. Une écriture n'est jamais retenue ; une écriture en attente qui relit d'abord sa clé attend avec cette lecture, 3 s au plus.

## Ce que la personne voit
À l'ouverture, le compteur de messages non lus peut arriver jusqu'à 4 s plus tard si elle ne touche à rien. Au retour du réseau, l'écran peut se mettre à jour jusqu'à 3 s plus tard.

## Mesuré au banc (données inventées, 40 traces réelles d'un téléphone posées sur le même instant)
| Situation | Appels par seconde au pic | Par 100 ms au pic | « Heute » complet, médiane |
|---|---|---|---|
| Ouverture | 848 → 657 | 172 → 116 | 1460 → 1442 ms |
| Retour après 70 s | 347 → 247 | 102 → 80 | pas mesuré |

Le nombre d'appels ne change pas, seul leur moment change. Banc : `scripts/planspiel-direkt-1223/vierzig-einzeln.mjs` (branche `c4/direkt-k11-1223`).

## Allumer
```sql
update public.app_config set value = value || '{"perf:geraete_versetzt_1223": "an"}'::jsonb where key = 'read_from';
```

## Retour
```sql
update public.app_config set value = value - 'perf:geraete_versetzt_1223' where key = 'read_from';
```
