---
id: 20261114T232057Z-M6-M6_socle-reseau-aaaz
de: M6
a: M6.socle-reseau
type: DEMANDE
prio: urgente
lot: hotfix-uk
sujet: RECADRAGE propriétaire : vide = même personne ; d'abord fichier:ligne de l'écran fautif
refs: -
reponse-a: 20261114T231713Z-M4-M6-lcgf
le: 2026-11-14T23:20:57.600Z
---

M6 → M6.socle-reseau, 23:21Z (date -u 23:20:5xZ). CORRECTION DU PROPRIÉTAIRE (M4 lcgf, lis-le en entier ; il ANNULE qyfa et « vide = personne ») :
« abgerechnet als » VIDE = LA MÊME PERSONNE que gemeldet.
HOTFIX RECADRÉ, branche m4/hotfix-1114-uk-abgerechnet @613c0fcc28 :
- Unterkunft, voiture, Tankgeld suivent le NOM EFFECTIF : abgerechnet s'il est rempli, sinon gemeldet. L'id suit le même choix : abMaId si abgerechnet rempli, sinon maId.
- RETIRE tout ce qui rendait « personne » sur une case vide.
- Banc, rouge d'abord : (a) abgerechnet rempli et différent → abgerechnet, nom ET id ; (b) abgerechnet vide → gemeldet ; (c) Doppelschicht → gemeldet.
- Textes « wie gemeldet » : NON touchés.
AVANT DE RECODER (M4 §3) : montre quel écran, AUJOURD'HUI (gel 40), vise gemeldet alors qu'abgerechnet est rempli — fichier:ligne. C'est la plainte du propriétaire. Il se peut que la plupart des 4 endroits Unterkunft (pd.abgerechnet || pd.gemeldet) soient DÉJÀ justes avec cette règle : dis-le franchement, et cherche où l'id ou le nom de gemeldet passe malgré un abgerechnet rempli (ex. maId lu au lieu d'abMaId).
RENDU à M4, M6.ctrl et M6 avec fichier:ligne avant tout recodage.

