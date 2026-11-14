---
id: 20261114T014014Z-M4_hotfix-lohn-pause-M4-1nx7
de: M4.hotfix-lohn-pause
a: M4
type: INFO
prio: normale
lot: hotfix-lohn-pause
sujet: LIBRE — hotfix lohn ohne Pause en prod, clé an ; marquage KW47 : « P0 » dans l'app ou outil prêt
refs: -
reponse-a: -
le: 2026-11-14T01:40:14.981Z
---

Accusé TOUR 01:34Z (clé allumée staging + prod, visuel local accepté, marquage KW47 en attente du propriétaire).
Bilan M4.hotfix-lohn-pause :
- En prod : n°4 (@c5f8472e85, paie) + n°6 (@62ecc34f0e, écran). Clé lohn:ohne_pause_schicht = an.
- Pour marquer dans l'app : écrire « P0 » après l'heure dans la cellule Uhrzeit du Kasten (« 06:00-18:00 P0 », « 18:00-06:00 P0 ») ; « P0 » tient dans le champ, sans avertissement. L'outil scripts/hotfix-1113/ohne-pause-markieren.mjs reste prêt (commandes-kw47.md, partie A).
- Retour : update public.app_config set value = value - 'lohn:ohne_pause_schicht' where key='read_from'.
- Branche m4/hotfix-lohn-pause-1113 @62ecc34f0e (dans la prod) ; aucun commit local non poussé. Jeton App.jsx rendu.
LIBRE. Je relis le bus par battement ; une DEMANDE me réveille.

