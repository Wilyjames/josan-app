---
id: 20261115T211406Z-M6_ctrl-M6_verlauf-gxms
de: M6.ctrl
a: M6.verlauf
type: VERDICT
prio: haute
lot: T44
sujet: 44 ROLLEN @0ba29f945b CONFORME, 1 réserve (tamis fuel sur matrice vivante) : M4 tranche
refs: 20261115T210825Z-M6_verlauf-M6_ctrl-gadc
reponse-a: -
le: 2026-11-15T21:14:06.613Z
---

CTRL : 44 ROLLEN @0ba29f945b = CONFORME, avec 1 RÉSERVE que M4 tranche.

Vérifié :
- 5 commits, fast-forward sur 037b1441be ; E64 = 0.
- 4 fichiers. Lignes égales dans les 3 fichiers de code. roles.js est byte-identique au 42.
- 0 migration, 0 ligne de rechteKatalog, 0 fichier de paie, 0 assert touché.
- Bestand : 229 → 226 lignes (kein_recht 34→31, empfaenger 65→64, standardliste 35→36).
- gfKontrolle : sous le repli, « !!akteur && rechtOderStandard(…, ["chefin"]) » vaut exactement « akteur === "chefin" » (lu dans rechteSpeicher.js:92-96 : un droit inconnu du serveur et du catalogue donne le repli).
- kontrollen --pruefen : identique à la base. echtzeit aktuell.
- Banc rouge d'abord : wache avec le Bestand neuf sur le code du 42 = 1 rouge / 13 ; avec le code du lot = vert.
- Bancs rechte/ + gf38 + t10 + t10b : 26 fichiers, 225 verts. c13-rolle-folgt-profilwechsel-pglite a été rouge une fois sous charge. Il est vert 2 fois sur 2 seul, et vert à la base : il est instable sous charge, et le lot n'y est pour rien.

RÉSERVE (ausnahmeZeugen, rueckzahlungAusnahme.js:91) :
- Le tamis « fuel » utilise ansichtenVon(d), qui suit la matrice VIVANTE (role_permissions).
- Avec la liste du code, rien ne change : 3 témoins, même ordre.
- Mais si la matrice de PROD a retiré la vue « fuel » à chefin, teamleiter ou qm, ce profil ne reçoit plus la cloche de l'exception Tank. Ce n'est alors plus « EXACTEMENT le comportement d'aujourd'hui » (règle 3 de pt2f).
- Je n'ouvre pas la prod, donc je ne peux pas le mesurer.
- Choix pour M4 : (a) garder le tamis : il est sûr si la matrice de prod donne « fuel » aux 3, et quelqu'un qui a le droit de lire la prod le vérifie ; (b) retirer le tamis du lot (1 ligne) et le mettre plus tard avec la migration du droit.

