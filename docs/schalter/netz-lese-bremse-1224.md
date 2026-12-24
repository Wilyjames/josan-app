# netz:lese_bremse_1224 — une lecture en panne se redemande une fois par source (MA-3, 24.12.2026)

**Clé** : `read_from["netz:lese_bremse_1224"] = "an"` — **livrée AUS** (absente). Client seulement ; aucune migration, aucune écriture, aucun droit.
Modules : `src/data/leseBremse.js`, `src/lib/leseWiederDa.js`.
**Empfehlung: an.**

**Retour / Rückweg** : « aus » ou absente → l'app d'hier, demande pour demande. Le téléphone garde la clé (`v2:schalter_gemerkt`) : l'extinction vaut dès la carte suivante lue.

## Le défaut

Le plan ou les chats ne répondent plus. L'app essaie plusieurs portes pour chaque semaine et chaque chat, chaque écran relit pour lui, et tout repart ensemble quinze secondes après : jusqu'à 190 demandes en une seconde, sur un serveur déjà en difficulté.

## Clé AN

Une source en panne est redemandée par **une seule** demande, après 2, 4, 8 puis 10 secondes au plus (un peu moins, au hasard, selon l'appareil), et tout de suite quand le réseau ou l'app revient. Pendant les deux premières secondes, l'écran attend ce résultat : une panne d'une seconde ne se voit pas. Ensuite il dit tout de suite que ce n'est pas chargé. Toucher « Erneut laden » lance un essai sans attendre. Quand la source répond, l'écran relit seul ce qui manquait.

Quand la source répond de nouveau, tout ce qui manquait se relit par la même queue : huit lectures toutes les 0,2 seconde. Au banc, la pointe descend de 138 à 38 demandes par seconde (Mitarbeiter), l'écran est complet après 6 à 8 secondes ; « Erneut laden » reste immédiat (0,5 s). L'accueil du bureau relit aussi sa propre copie du plan : avant, « Offene Schichten heute nicht gelesen » restait jusqu'à cinq minutes.

Quand le réseau revient (tunnel, ascenseur), la saisie gardée part d'abord. Les lectures font la queue pendant 15 secondes : deux toutes les 0,2 seconde, une seule tant qu'une saisie est en route, après un court repos au hasard. Ce que la personne ouvre du doigt passe devant.

## Ce que la clé ne change pas

Les écritures ne sont jamais freinées. Un refus (pas le droit) n'est pas une panne. Une seule clé en panne ne ferme qu'elle-même. Sans réseau, rien ne change.
