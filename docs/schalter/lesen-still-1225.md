# lesen:still_1225 — ce qui n'a pas bougé ne se relit pas (Z1, 25.12.2026)

**Clé** : `read_from["lesen:still_1225"] = "an"` — **livrée AUS** (absente). Seul « an » exact allume. COORD l'allume.
Module : `src/lib/stillLesen1225.js`, branché dans `src/lib/frische.js`. Ne demande aucune autre clé ni migration.

**Retour / Rückweg** : « aus » ou absente → chaque lecture repart, comme hier. SQL : `update public.app_config set value = value - 'lesen:still_1225' where key = 'read_from';`

## Ce que la clé AN change

- Une lecture d'`app_state` déjà faite sert encore une fois tant que le canal temps réel atteste qu'aucune de ses clés n'a changé depuis. Une clé change ailleurs : la sonnette sonne, la réponse gardée tombe, l'écran relit tout de suite, comme avant.
- Deux demandes identiques en route en même temps n'en font qu'une.
- Le Worker de « Mein Zwilling » et de la ville reçoit la même attestation de la page (90 s).

## Ce qui fait toujours relire

Canal fermé, retour après plus de 15 s caché, réseau revenu, changement de compte, toute écriture d'ici, plus de 20 min, relevé des versions qui nomme la clé. La mémoire vit dans l'onglet, rien ne reste sur l'appareil.

## Ce que la clé ne change pas

Les droits (la réponse gardée est celle que le serveur a donnée à cette session), le plan (`plan_wochen`), les écritures.
Essais : `src/__tests__/serveur-1225/still-lesen.test.js`, `frische-fetch.test.js`.
