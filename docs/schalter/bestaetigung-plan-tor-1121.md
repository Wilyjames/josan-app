# Interrupteur `bestaetigung:plan_tor_1121` — la réponse de Schicht s'écrit sous la clé DU MOMENT (21.11.2026)

Lieu : `public.app_config`, ligne `key = 'read_from'`, entrée `"bestaetigung:plan_tor_1121"`. Seule la valeur `"an"` allume ; absente ou autre = AUS.
Lu par `planTorAn()` (`src/modules/bestaetigung/planTorSchalter.js`). Interrupteur CLIENT, aucune migration.
**Seul M6 allume.**

## Pourquoi
CONF2-1 (nuit du 21.11.2026) : `state:conf2` nomme une Schicht par sa position (`b<bi>:t<d>:p<pi>`). La Disposition renumérote (rangée effacée, Kasten dupliqué) ; une réponse calculée avant et écrite après (écran pas encore relu, réponse donnée hors ligne et renvoyée par la file) gardait l'ancienne clé : elle se perdait, ou se posait sur la Schicht voisine. Les clés ne changent pas (décision M6) ; la porte retrouve la Schicht.

| AUS (aujourd'hui) | `"an"` | Bancs |
|---|---|---|
| `antwort` / `wocheBestaetigen` écrivent sous la clé du geste, sans relire le plan. | Avant d'écrire, la porte relit la semaine du magasin (lecteur de fond, lecture FRAÎCHE seulement, bornée à 4 s) et retrouve l'Einsatz par personne + empreinte complète (jour, heure, Baustelle, Treffpunkt, fonction) : clé du moment, ou refus « Der Plan wurde geändert — bitte neu ansehen », rien d'écrit. Lecture tombée, servie par le miroir ou muette : la porte ne juge pas, le geste passe comme sous AUS. | `src/__tests__/m8-nuit-1121/conf2-1-antwort-auf-veralteter-position.rouge.test.js`, `conf2-1-plan-tor-frisch-frist-schalter.test.js` |
| La file hors ligne renvoie la valeur de `state:conf2` telle quelle. | Compte Mitarbeiter : le geste parti en file est noté sur l'appareil ; avant le renvoi, si un geste ne désigne plus sa Schicht, la saisie quitte la file (Papierkorb de la file) et chaque geste est rejoué par la porte ; un refus part à la cloche du Mitarbeiter. | `conf2-1-antwort-ohne-netz-durch-das-tor.test.js` |

## Réserve
- Non couverts : une réponse écrite ENTRE l'enregistrement du plan et la renumérotation de `state:conf2` (tâche de fond) ; la file hors ligne d'un poste de Disposition ; une réponse sans empreinte (retrait « offen »).
- La procuration (Einsatzleitung, Tausch) dont la Schicht est introuvable passe comme sous AUS ; ambiguë, elle est refusée comme les autres.
- Aucune entrée existante de `state:conf2` n'est réécrite : seules les écritures futures changent.

## Basculer
```sql
update public.app_config set value = value || '{"bestaetigung:plan_tor_1121": "an"}'::jsonb where key = 'read_from';
```
Contrôle (staging) : un Mitarbeiter confirme une Schicht dont une rangée au-dessus vient d'être effacée, sans recharger : la pastille de SA Schicht passe au vert.
Retour en arrière : supprimer l'entrée.
