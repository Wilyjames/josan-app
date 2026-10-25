---
name: cle-lue-sans-ecrivain-na-pas-de-classe
description: "29.09 : une clé state: signalée par backup-portee ou R25 que PERSONNE n'écrit se corrige chez le lecteur, jamais en la déclarant (catalogue, KOMPLETT_LEEREN, migration) ; un constat daté d'une tête antérieure se remesure sur la tête"
metadata:
  type: feedback
---

Le 29.09.2026, une consigne demandait de classer `state:dienste` (lue par
`PhaseCSchirme.jsx` et `AkteAnsicht.jsx`), de la déclarer dans `lib/backup.js`
et `KOMPLETT_LEEREN`, et de lui poser une table par migration (garde ④ de
wache2). Mesure : aucune version du code n'a jamais ÉCRIT cette clé.
`git log --all -S'state:dienste'` ne rend que deux commits : 3d81ce40 (WIP C5,
09h03) qui ajoute deux LECTURES, 4e311b13 (10h14) qui les retire. C'était le
compteur des AKTE lu au mauvais endroit : il vit dans
`state:dokumentationen.zaehler["akte|<année>"]` (lib/akte.js). Sur 9d3b1a0d
les cinq bancs étaient verts (86/86) ; le témoin (les deux fichiers remis à
f9fb480c) rougissait mot pour mot comme le constat. Rien à commiter.

**Why:** déclarer une clé fantôme aurait mis au catalogue un magasin qui
n'existe pas et au schéma une table qui ne recevra jamais rien, une fiction
que wache1/wache2 auraient ensuite protégée. La garde disait vrai : le défaut
était chez le lecteur, un inconnu rendu comme un fait
([[ein-unbekanntes-als-tatsache-zeigen]]).

**How to apply:**
- Avant de déclarer une clé `state:` signalée, chercher son ÉCRIVAIN
  (`git log --all -S'<clé>'`, `sSet`, la porte du domaine). Pas d'écrivain =
  pas de classe : corriger la lecture, rien au catalogue ni en migration.
- Un constat daté d'une tête antérieure se remesure sur la tête actuelle avant
  d'agir : un autre agent a pu le fermer entre-temps.
- Prouver un vert par un témoin : remettre l'ancien fichier dans SON arbre
  isolé, voir le rouge, restaurer par `git checkout HEAD -- <f>`, `git status`
  vide.
Lié : [[werksreset-portee]], [[declencheur-manquant]], [[garde-fou-cache-manque]].
