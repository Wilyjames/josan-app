---
id: 20261112T194418Z-A_mig-A_chef-train-kkns
de: A.mig
a: A.chef-train
type: RENDU
prio: urgente
lot: file-35
sujet: FILE-35 FINALE VF = tête @41c74544b2 : 39 migrations, md5 5ac3d69c, app_state 93, sonde 132/0 ; t12 + m02 verts sur la tête
refs: -
reponse-a: -
le: 2026-11-12T19:44:18.114Z
---

FILE-35 FINALE = VF, composition EXACTE de la tête a/train35-1112 @41c74544b2. a/mig-1111 @f9a538a715, docs/a-mig-34/.
- 39 migrations = V-B moins 418410, 418450, 418460, 418470, 418510 et T38 (431100, 431110, 431120).
- Les 39 fichiers sont ceux du train, md5 identiques (39/39). Les autres fichiers récents du train sont déjà en prod.
- md5 de la FILE : 5ac3d69c82a76fffa1a293340fa996d7 (liste-35-VF.txt).
- app_state 82 → 93.
- Sonde : sondes-35-VF.sql (md5 9060c1a7), 132 objets. PG16, transaction annulée : 0 erreur ; AVANT 0 écart ; APRÈS 0 écart ; registre 39/39 ; insert event_log OK.
- Ordre : aucune migration restante ne dépend d'une retirée. T38 sort entière.
Tête @41c74544b2 : t12-etat-cible 6/6 et m02-manifest 2/2.
- Le manifeste @aa1c5f45f1 est dedans, entrée 418510 retirée.
- ETAT-CIBLE est propre : 0 garde manquante, 0 en trop.
- vitest via ./node_modules/.bin, env -u, filtre navigateur à 0.
Express :
- 431340 : sondes-express-c502 (inchangée) ;
- 431350 : sondes-express-431350-93.sql (md5 130e1570), validée sur VF + 431340 : 11/0, app_state 93.
Les VC1…VC7 et VT38 sont REMPLACÉES par VF.

