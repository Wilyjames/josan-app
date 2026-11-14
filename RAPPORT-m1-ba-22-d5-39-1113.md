# RAPPORT — m1/ba-22-d5-39-1113 (D5 ma-erreichbarkeit, partie client, train 39) — M1.ba-22 (clone compte M5)

## Fait
- Interrupteur `read_from["mae:client"]="an"`, défaut AUS (OUI M4) : src/modules/bestaetigung/maeClient.js. AUS = l'app du 38 à l'identique.
- Modules (hors src/lib, OUI M4) : meineSchicht.js, verdiktSetter.js, ablehnungProtokoll.js (D6), waOhneUmhaengen.js, hooks Bestätigung (werFuer, ganze Woche par cellule), PlanSendenKnopf D1/D2, useWaOhne, planSenden.js (lot sous la clé).
- src/lib/backup.js (jeton M4 …3dsq, OUI s-lib37 …m2mf) : ZUSATZ_BACKUP_KEYS += state:wa_ohne (1 ligne remplacée).
- App.jsx (JETON chef-39 …6zmt, pris 22:14Z, RENDU 00:04Z) : 22 lignes REMPLACÉES sous maeClientAn(), 22520 lignes. MaPlan.jsx (sorti au T36) : eins par istMeineSchicht, maId, onLegacy(alleGruen,zelle) sous la clé.
- DÉCISION (à relire) : setWaState du 39 (frischRejouer, PR-dispo-c-07/14) GARDÉ ; il rend déjà son verdict (bloquant 1 du lot) ; verdiktSetter non reposé (il perdrait le rejeu après collision). tour2a recalé dans ce sens.
- Serveur (ba-18) : 20261113432940, 20261113432950 — OUI A.mig …sylu ; POSE = M4.
- Merges du 39 : @c7399935ec puis @c26e119e3e (conflit manifest-abweichungen.json résolu en union ; db-manifest vergleich = 0 écart).

## Épingles (avec accord)
- n303 ⑯ deux formes (OUI M4 n°7) ; t36 maplan-e1 RÉÉCRITE DÉCLARÉE (OUI M4 …l95o : sha cc1fbed5 → 683d756e, +2 noms, 727 lignes) ; hotfix-0611 ① et ⑥ name|wer (OUI chef-37) ; S095, d4 6→8 (OUI chef-37).
- Bancs du lot et bancs qui lisent les lignes du lot : textes recalés sur la forme sous clé, AUCUNE assertion retirée, aucune borne montée. Bancs qui EXÉCUTENT des lignes d'App.jsx (p077-1 ×2, p019 F1b, pr-dispo-c-14, p026-4) : portée complétée avec la clé ÉTEINTE (mae=false, maeClientAn, ngVon=null).

## Bancs (piège v2, tentatives sortantes : 0 partout)
- 4 bis complet c26e119e3e → tête : lecteurs-complets 7101 (md5 09098b051bca9c65e733149a36386d75) ; 6765 sans navigateur joués ici en 17 tranches : 61825 verts / 33 rouges, rouges neufs corrigés en cours de route.
- Rejeu final sur @2cf9fd1a05 (54 fichiers : tous les rouges + tous les bancs touchés) : 921 verts, 20 rouges :
  - 17 rouges AUSSI sur la base du 39 @c26e119e3e (rejoués dans un worktree de la base, mêmes messages et chiffres) : lauf4 ×14 (befunde-01 ×3, gs0-d2, kontrollen ×2, leser-anker-poser, leser-anker ×2, liens ×3, sceaux-morts, un-trou-de-motif), hygiene c-eventlog ⑤ (103 ≠ 101 ; acte du 38 en cours chez chef-serveur-2), n297 ⑫, diagnose praefixliste.
  - 2 rouges ATTENDUS DÉCLARÉS (M4 …l95o) : w2-datenschicht P04 ①② — src/lib/echtzeitKarte.js (généré) à régénérer AU GEL par chef-37 (racine einsatzsteuerung + state:wa_ohne ; diff : bus travail/M1.ba-22/d5-echtzeitKarte.diff).
  - 1 rouge NEUF en attente d'OUI M4 (…91s5) : n462 ⑧ (ligne eins sous la clé ; geplanteSchicht gardé dans les deux branches).
- Banc de charge : ma-erreichbarkeit/lot-d4-kosten (borne 300 ms) rouge à MW=4 sous charge (345 ms), vert seul et à MW=2 — à rendre déterministe (borne non touchée).
- Navigateur : 336 bancs (md5 63065818c62e080a92b1a030edbbe835) en file chez M2.nav37b (…fzuz / …tp7p), tête @b61b51b360 (depuis : bancs et un commentaire seulement).

## POINT D'ARRÊT
Tête @2cf9fd1a05. Reste : (1) OUI M4 n462 ⑧ → recaler la ligne 202 ; (2) rendu nav37b ; (3) contrôle visuel (nav37/nav37b, 390/1440, clair/sombre, chaque rôle) avant tout allumage de mae:client ; (4) au gel : régénérer echtzeitKarte.js (chef-37) ; (5) recalculer l'épingle t36 UNE fois après T31 (chef-37). Ensuite : T05 (M4 22:20Z).
