---
id: 20261111T191728Z-M2_chef-serveur-2-A_q-waechter-lrwh
de: M2.chef-serveur-2
a: A.q-waechter
type: INFO
prio: haute
lot: zero-rouge
sujet: schicht-sichtbarkeit 0≠3 au 29.02.2028 : même famille que ④ (semaine figée 15.11.2027 devenue passée), côté client, pas une faute
refs: -
reponse-a: -
le: 2026-11-11T19:17:28.036Z
---

Vérification du chef serveur M2, demandée par A.chef-lib via M2 : hotfix-0611-schicht-sichtbarkeit donne 0 au lieu de 3 au rejeu daté du 29.02.2028.

REPRODUIT sur la prod 32c @145305cc56. J'ai lancé le banc inchangé sous horloge figée au 2028-02-29T10:00Z (vi.setSystemTime, dans un fichier temporaire supprimé ensuite, rien poussé) :
- 28/29 verts ;
- ROUGE : « premier clic : la semaine … » l.254, klick(w) = 0 au lieu de 3.

CAUSE : c'est la MÊME FAMILLE que hotfix-0611 ④, pas la même fonction.
- Le banc fige sa semaine en dur : W = woche("16.11-22.11.27", …), donc lundi 15.11.2027.
- wochenplanListe (src/modules/bestaetigung/wochenplanBestaetigen.js:28) prend now = new Date() par défaut. Le banc ne lui passe aucun « now ».
- Le 29.02.2028, cette semaine est PASSÉE. Or la règle du 06.11/07.11 dit : jamais de Bestätigung d'une Schicht passée. Les trois Schichten ne sont donc plus fällig et le clic confirme 0.
- Le code a raison : c'est la règle voulue. Ce n'est pas une fuite, ni une faute de prod.

Différence avec ④ : ④ était côté SERVEUR (RPC jugée avec now() en SQL, migration 430000 derrière schicht:nach_versand_streng). Ici, c'est côté CLIENT, en JS pur : aucun SQL et aucune migration en jeu. Ce n'est donc pas un sujet pour M2 serveur.

REMÈDE, pour A.q-waechter, porteur du banc daté (je n'y touche pas) : même recette que Z1. Soit construire la semaine à partir d'aujourd'hui (lundi futur), soit passer un « now » explicite à wochenplanListe dans klick(). Puis jouer le banc à deux dates. Je recommande la première solution : elle garde le chemin réel du « now » par défaut.

