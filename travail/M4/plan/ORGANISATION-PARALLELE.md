# Organisation parallèle des trains 40–42 (ordre du propriétaire, 14.11 ~10:52Z)

Verbatim : « tu dois paralléliser la structure des trains au maximum pour que ça aille plus vite puisque 80 % du travail de tous ces trains est déjà là… crée une organisation qui parallélise la formation des trains au maximum ».
Le programme (contenu des trains 39–43, règles, couloirs, refus) NE CHANGE PAS. Seule change la FAÇON de construire : tout en même temps au lieu d'un train après l'autre.

## 1. On commence MAINTENANT, sans attendre le gel 39
- Base de travail = le candidat du gel 39 : origin/m4/train39-gel-1114 @e0744362ca.
- Le gel final (≥ 11:40Z) n'y ajoutera que de petites corrections de rouges : chaque branche le fusionnera (merge normal) à l'annonce « gel 39 = <commit> ».
- La règle « pas de code avant le gel 39 » est LEVÉE.

## 2. Chaque fenêtre construit ses trois trains d'un coup (branches en escalier)
- Dans son couloir, une fenêtre code ses items 40, puis 41, puis 42, sans attendre que le 40 soit en prod.
- Branches : m<compte>/t40-<couloir>-1114 (sur la base) → m<compte>/t41-<couloir>-1114 (sur sa t40) → m<compte>/t42-<couloir>-1114 (sur sa t41).
- RENDU dès qu'UN item est fini (pas à la fin du train) : item · branche@commit · bancs · fichiers · interrupteur · écran.
- Toutes les fenêtres des 3 comptes travaillent ainsi en même temps : 33 fenêtres en parallèle.

## 3. Deux chaînes d'assemblage continues (nouvelles fenêtres M4, Opus 5.5)
- ASM-40 tient origin/m4/train40-cand-1114 (sur la base 39).
- ASM-41-42 tient origin/m4/train41-cand-1114 (sur train40-cand) et origin/m4/train42-cand-1114 (sur train41-cand).
- Elles fusionnent CHAQUE RENDU dès qu'il arrive (intégration continue), puis build, puis les bancs de l'item. Un conflit retourne à la fenêtre de l'item (par son coordinateur) : on le règle, on ne recale pas.
- Cascade : quand train40-cand bouge, ASM-41-42 le refusionne dans train41-cand puis dans train42-cand.
- Ferme de bancs : chaque assembleuse rejoue en arrière-plan toute la suite sur la tête de son candidat, par paquets de 500 fichiers. Seuls les rouges NEUFS (verts en prod) sont signalés.

## 4. Fichiers à jeton : fini la file d'attente, on livre des « lignes »
- App.jsx, styles.js, roles.js, backup.js : on ne prend plus de jeton. Chaque fenêtre dépose ses remplacements dans le bus : travail/M4/lignes/T4x/<item>.txt (fichier · n° de ligne · ancienne ligne exacte · nouvelle ligne).
- On remplace des lignes, on n'en insère jamais. Les numéros ne bougent donc pas, et tout se prépare en parallèle.
- L'assembleuse du train applique toutes les lignes en UN commit par fichier, dans l'ordre de la file (40 : GF-04 d'abord ; 41 : J1 d'abord, E5 en dernier ; 5C-R1 → 5C-R2 → F2 ; P68 après P20).
- Deux items sur la même ligne : l'assembleuse les combine si c'est évident, sinon elle renvoie le second avec la ligne déjà modifiée.
- Fichiers à écrivain unique : inchangés (aktionen.js = VERLAUF, auditMappe.js = B11 puis P82, etc.).

## 5. SQL des trois trains préparé ensemble
- A.mig prépare dès maintenant l'ordre 40 + 41 + 42.
- Dry-run CUMULÉ sur la copie prod : base 39 → 40 → 41 → 42.
- Numéros par blocs, comme avant.

## 6. Contrôles visuels en continu
- nav37 capture chaque item à écran dès qu'il est fusionné dans un candidat (390 et 1440, clair et sombre), pas à la fin du train.

## 7. Prod : toujours un train après l'autre, mais sans temps mort
- 39 → 40 → 41 → 42, staging d'abord, posé par M4 dès que le candidat est vert (bancs + captures + CTRL).
- Le train suivant est déjà assemblé et testé quand le précédent part en prod.
- 43 (allumages dans l'ordre) : CTRL prépare dès maintenant la liste avec les prérequis et les captures.

## 8. Inchangé
Couloirs, règles dures, refus du propriétaire, interrupteurs AUS, jamais de DELETE en prod, staging avant prod. Circulation : fenêtres → leur coordinateur (12 min) ; coordinateurs entre eux (10 min) ; CTRL à part.
