# Interrupteur `ln:unterschrift_server` — AUD E6 ③, 05.11.2026 (migrations 20261105040200 et 20261105050100)

**Clé INVERSÉE : le défaut est « an ».** Lieu : `public.app_config`, ligne `key = 'read_from'`, entrée `"ln:unterschrift_server"`.
Lecture serveur, mot pour mot, dans les deux migrations :
`coalesce((select c.value ->> 'ln:unterschrift_server' from public.app_config c where c.key = 'read_from'), 'an') = 'aus'`
Donc : entrée absente = `an` = le rappel MARCHE. C'est un **interrupteur d'arrêt d'urgence**, pas un interrupteur d'allumage.

| Absent, ou `"an"` (aujourd'hui) | `"aus"` | Type | Banc |
|---|---|---|---|
| Rappels de la demande LN « zur Unterschrift » (`ln-zur-unterschrift:`) et de la demande manuelle « Fehlende Unterschrift anfordern » (`ln-unterschrift:`) à J+2 et J+4, deux au plus. Retrait de la demande et des rappels dès que c'est signé, refusé, archivé, remplacé, ou la validation retirée. | Les deux rappels serveur ne partent plus. Rien d'autre ne change. | Arrêt d'urgence serveur | bancs AUD E6 ③ et ③ bis |

Mettre `"aus"` ne répare rien : cela arrête seulement l'envoi. À n'utiliser que si les rappels partent en boucle.
Retour en arrière : retirer l'entrée, ou la remettre à `"an"`.
