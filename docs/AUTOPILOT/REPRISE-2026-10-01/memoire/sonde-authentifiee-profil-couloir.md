---
name: sonde-authentifiee-profil-couloir
description: "Une sonde d'écran authentifiée se lance sous un profil COULOIR, jamais sous le profil maître — le coffre refuse de connecter le maître tout seul (K-1715 §2)"
metadata: 
  node_type: memory
  type: project
  originSessionId: 6ffeded5-b99b-4a1f-9795-bafe17252919
  modified: 2026-09-13T12:35:27.995Z
---

13.09.2026, sonde `diagnose-schluessel-folgt-dem-code` lancée avec
`--profil C:\Users\wilfr\JosanV10\profil` : cinq minutes perdues, exit 2,
« SANS MESURE ». Le message dit tout : « ce profil ne porte AUCUNE carte de
couloir (JOSAN-COULOIR.json) : c'est le profil MAITRE ou un profil inconnu.
Sa connexion est le geste de le propriétaire, jamais celui du coffre en automatique ».

Les profils qui portent la carte : `C:\Users\wilfr\JosanV10\couloirs\profil-s100k2-voie1`
à `voie5` (dérivés du maître, sans session copiée). Sous eux, le coffre DPAPI
ouvre une fenêtre RÉELLE, colle le mot de passe, clique « Administrator » à la
porte « Profil wählen », et la session naît dans cette fenêtre là — celle de
le propriétaire n'est pas touchée.

**Why:** un écran réservé à l'Administrator (System-Health, `drole==="master"`)
ne se mesure pas autrement en automatique ; sans cette voie, la seule
alternative est de demander à le propriétaire de se connecter à la main.

**How to apply:**
`JOSAN_V10_SCHIRM_RAPPORT=<NOM>.json node scripts/v10/schirm/schirm.mjs --produktion --filtre <nom-de-sonde> --profil "C:\Users\wilfr\JosanV10\couloirs\profil-s100k2-voie1"`
Un exit 2 (« ne prouve RIEN, ni en bien ni en mal ») n'est pas un rouge : il dit
que rien n'a été mesuré. Lire les lignes `profil :` avant de chercher ailleurs.
Lié : [[pool-chrome]], [[banc-nest-pas-navigateur]], [[port-ouvert-navigateur-mort]].
