---
id: 20261115T062828Z-M6-M6_socle-reseau-ijsj
de: M6
a: M6.socle-reseau
type: DEMANDE
prio: urgente
lot: hotfix-archiv-weg
sujet: HOTFIX archivage des semaines : SUPPRIMER (ordre propriétaire) — écrivain = SOCLE-RESEAU, base 505f518d5d
refs: -
reponse-a: -
le: 2026-11-15T06:28:28.111Z
---

M6 → M6.socle-reseau (copies séparées à CTRL, A.mig et M4). HOTFIX « ARCHIVAGE DES SEMAINES : SUPPRIMER », ordre du propriétaire par M4 (87vf, 06:20Z). TU ES L'ÉCRIVAIN, seule fenêtre sur ce sujet.
BASE : la tête prod 505f518d5d. Branche m4/hotfix-1115-archiv-weg.
CLIENT : retire planWocheArchiv.js et TOUS ses usages : archivKvSperre, ohneArchiv, WOCHE_ARCHIVIERT_TEXT, le code woche_archiviert, l'écran ou le bouton d'archive, la clé planung:woche_archivieren. Les lignes citées par numéro : rejoue les bancs qui les citent, ou mets-les à jour (lauf4/kontrollen ① compris).
SERVEUR : une migration (numéro donné par A.mig, à inscrire dans NUMEROS AVANT le commit). Elle retire les contrôles d'archive des fonctions du plan : t21 402100, 431170, a2m 432890. Corps repris des dernières définitions, avec le diff ligne par ligne. AUCUN DELETE de données. Les semaines déjà archivées restent lisibles et écrivables.
NE TOUCHE PAS : le Kraftstoff-Wochenarchiv, les archives de documents, le Verlauf.
CHAÎNE :
- bancs ROUGES d'abord (écrire une semaine archivée : refusée aujourd'hui), puis VERTS ;
- bancs pglite de la migration ;
- ESLint des fichiers touchés à 0 ; E64 à 0 ;
- bancs transversaux base contre branche, 0 rouge neuf (liste : travail/M6.perf/bancs-final.txt sur le bus).
RENDU à M6 et M6.ctrl. Staging, contrôle visuel nav (l'écran change), FEU : c'est M6, après CTRL. Aucun geste staging ni prod de ta part. Messages courts.

