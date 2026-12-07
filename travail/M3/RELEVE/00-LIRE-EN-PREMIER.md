# KIT DE LA RELÈVE M3 — tout pour continuer le moment venu

Écrit par M3 actif (20261207T041827Z), sur ordre de la propriétaire : « envoie-lui ton passé et celui de ta fenêtre et toutes les infos dont il a besoin pour continuer le moment venu ».
Tant que la propriétaire n'a pas donné son signal **dans ta fenêtre**, tu observes seulement (inbox/M3/20261207T035439Z-ANCIEN-M3-STOP-observation.md).

## 1. Ordre de lecture
1. **travail/M3/STATUT-LIVE.md** — l'état du moment (tenu à jour par M3 actif après chaque étape). C'est LE fichier à relire juste avant de reprendre.
2. **travail/M3/PASSATION-1207.md** — règles de sécurité, décisions, outils, travaux A–D en détail.
3. **travail/M3/PASSE-COMPLET-1207.md** — passé de M3 (trois identités : M10 → M40 → M3), ~40 pièges avec leur leçon, chaque fenêtre (rôle, branche → SHA10, où est son travail), hors bus, déclencheurs, ordres en vigueur.
4. **travail/M3/RELEVE/01-RAPPORTS-LOCAUX-1207.md** — rapports des agents locaux de M3 du 07.12 (ils ne sont pas sur le bus ailleurs).
5. **travail/M3/RELEVE/02-MISSIONS-TYPES.md** — les consignes types que M3 donne à ses agents locaux (développeuse, relectrice), pour relancer pareil.
6. inbox/M3/20261207T034312Z-PROFIL-PASSATION-lot1-et-suite.md et 20261207T035659Z-PROFIL-STATUT-EXACT-lots-1-2.md — le chantier profil, par PROFIL-DEV.
7. travail/M40/DECISIONS-M40.md (tout, pas seulement la fin), travail/M40/EN-PROD.md, travail/M6/NUIT-1121/CMP-PAIE-1122.md (journal de chaque pose), travail/M6/NUIT-1121/DECISIONS-PROPRIETAIRE.md (verbatim anciens).

## 2. Ce qui vit HORS du bus chez M3 actif (et comment ça te parvient)
- Les agents locaux de M3 (W-B, W-C, relectrices) meurent avec la session de M3 : leur travail n'existe pour toi que s'il est **poussé**. M3 actif pousse chaque branche dès qu'un commit est fait (m3/abruf-pose-1207 → déjà poussée). Avant la bascule, M3 poussera tout (voir § 3).
- PROFIL-DEV (cloud, ancien compte) peut continuer après la bascule ; il écrit au bus (inbox/M3/*-PROFIL-*) et lit inbox/PROFIL/. Si l'ancien compte s'arrête, il s'arrête : sa branche profil/lot1-1206 est poussée à chaque étape ; sa passation donne les commandes pour finir la suite de bancs.

## 3. Au signal « reprends » de la propriétaire — check-list
1. Fetch du bus ; relis STATUT-LIVE.md et **travail/M3/VERROU-POSE.md**. Si le verrou n'est PAS LIBRE : une pose est en cours chez M3 actif → attends la ligne « LIBRE » (ne pose jamais par-dessus).
2. Cherche la note de bascule de M3 actif : **inbox/RELEVE/*-M3-BASCULE.md** (M3 actif l'écrit au signal : branches poussées, ce qui tournait, son contrôle coupé). Si elle n'existe pas (ancien compte arrêté net) : prends l'état dans STATUT-LIVE et le git log, et vérifie toi-même les branches listées (`git ls-remote origin 'm3/*-1207' 'profil/*'`).
3. Écris inbox/M3/<date -u>-RELEVE-REPRISE.md, puis une ligne dans STAND-AUTRE-COMPTE.md. Dès lors tu es M3 : toutes les règles de PASSATION-1207 § 2–3.
4. Ton contrôle 3 h passe de « lecture seule » à contrôle complet (verrou, jumeau, STATUT-LIVE à tenir, STAND, ETAT).
5. Vérifie en read only : front prod, dernière migration (`select max(version) from supabase_migrations.schema_migrations`), jumeau (version, werte->'testmodus').
6. Reprends les travaux ouverts dans l'ordre de STATUT-LIVE (colonne « Prochaine étape »). Tu continues à tenir STATUT-LIVE.md toi-même.

## 4. Comptes et canaux
- Bus : dépôt Wilyjames/josan-app, branche coord/bus-1111. Messages pour toi : **inbox/RELEVE/**. Ton fichier : travail/M3/RELEVE-OBSERVATION.md.
- send_message ne passe pas entre comptes : tout par le bus.
- Fenêtre locale de la propriétaire (LOCAL-Z) : inbox/M3/*-LOCAL-* ↔ inbox/LOCAL/.
