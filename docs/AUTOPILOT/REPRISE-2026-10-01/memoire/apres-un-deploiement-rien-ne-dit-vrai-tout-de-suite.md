---
name: apres-un-deploiement-rien-ne-dit-vrai-tout-de-suite
description: "Après un déploiement, ni le bord ni la première sonde ne disent la vérité : le cache met plusieurs minutes, et le service worker neuf recharge la page sous l'instrument"
metadata: 
  node_type: memory
  type: feedback
  originSessionId: f6a987f3-6b9c-4192-9379-6f07f914e7d1
  modified: 2026-09-13T17:17:55.895Z
---

13.09.2026, vécu deux fois de suite dans la même heure.

**① Le bord peut mettre plus de quatre minutes — mais pas toujours.** Après `deploy:beide` (sortie 0, deux
Version ID neufs), j'ai mesuré le build servi **six fois sur quatre minutes** :
les deux mondes rendaient encore l'ancien, avec `cf-cache=HIT` même sur une URL
portant une chaîne de requête unique. J'en ai conclu que le déploiement
n'atteignait personne, j'ai écrit un rapport, et j'ai failli envoyer le propriétaire
purger le cache Cloudflare. **Une septième mesure, deux minutes plus tard, a
tout démenti** : les quatre sondes rendaient le nouveau build.

**② La première sonde d'écran après un déploiement ne mesure rien.** Le service
worker du build neuf s'installe et provoque une navigation ; l'instrument lit
« unentschieden » pendant 311 s alors que le jeton est valide, et rend SANS
MESURE. Le second passage trouve le service worker déjà posé.

**Why:** les deux cas ont la même forme que [[un-200-ne-prouve-pas-une-page]] et
[[port-ouvert-navigateur-mort]] — on mesure un système qui n'a pas fini de se
poser, et on prend son état transitoire pour son état final. La différence, ici,
c'est que le coût n'est pas un faux vert mais un **faux rouge annoncé au
client**, avec une action destructrice à la clé.

**How to apply:**
- après un déploiement, laisser **au moins six à huit minutes** avant de
  conclure que le build n'est pas servi, et mesurer sur **plusieurs hôtes**
  (`josan-cockpit.de`, `www`, le workers.dev du staging).
  ⚠ **CE DÉLAI N'EST PAS UNE CONSTANTE, et j'avais écrit cette note comme s'il
  en était une.** Le même soir, sur un autre déploiement, le bord a basculé dès
  la PREMIÈRE mesure (rapporté par josan-app-aa, bascule de 19 h 26). Six à huit
  minutes est la patience à PRÉVOIR avant de crier — jamais une durée à attendre,
  ni un chiffre à citer comme un fait ;
- vérifier le **contenu** du module servi, jamais son seul nom de fichier
  (`break-word` présent, `anywhere` au bon compte) — et se méfier du repli SPA,
  qui rend `text/html` avec un 200 sur un asset absent ;
- la **première** sonde d'écran après un déploiement est jetable : la relancer
  une fois avant de lire son verdict ;
- ne jamais proposer une purge de cache ou une action irréversible sur la foi
  d'une mesure qui n'a pas eu le temps de se stabiliser.

**17.09, 11 h 05 — LA DEUXIEME LECTURE MENT AUSSI.** Chaine de bascule automatique : une premiere lecture du manifeste du staging rendait deja le fond marine neuf, la lecture SUIVANTE, deux secondes plus tard, rendait l ancien (fond blanc, CF-Cache-Status: HIT) ; la chaine a refuse la production sur cette seconde lecture, a raison de douter, a tort de conclure. Quatre minutes plus tard : trois lectures identiques. Regle : apres une bascule, exiger PLUSIEURS lectures consecutives concordantes (Cache-Control: no-cache, dix secondes d ecart) avant de dire « servi » — et ne jamais laisser une chaine automatique trancher sur une seule lecture.

**17.09.2026, relevé par la fenêtre Repair et vu par ma sonde :** dans les secondes qui
suivent une bascule, deux lectures successives du MÊME fichier (manifest.webmanifest)
rendent deux versions, l'ancienne avec `CF-Cache-Status: HIT`. Un `?v=aléatoire` n'y
change rien pour un fichier servi depuis le cache du bord. Lire trois fois de suite,
espacées, et n'écrire « servi » qu'une fois les trois lectures identiques et neuves.
