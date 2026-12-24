#!/bin/bash
# pose-los.sh <vor|staging|prod> <worktree> <protokoll> : la pose en arrière-plan, avec les migrations nommées dehors
S=/tmp/claude-0/s/431028195639/scratchpad; P=$S/bus/docs/plan-1217/outils/pose/pose.sh
source $S/prod/umgebung-pose.sh
export DEHORS='20261223674000 20261224000100' DEHORS_WARUM='20261224000400 (noms de papiers sur les chaines) : Z0 la corrige, la categorie avant le mot ; 20261224000100 (adresses par notre serveur) : deux services de cartes refusent notre serveur, clef eteinte, le compte 4 refait en memoire commune ; 674000 change ce que voit un profil sans le droit medical : les droits restent comme ils sont (le Chef, 20:21) ; 636000 et 638000 : vitesse seulement, attendent le mot de SRV2 (COORD4, 00:28)'
date; time timeout 1700 bash $P $1 $2
