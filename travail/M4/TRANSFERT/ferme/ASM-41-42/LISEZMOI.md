# Ferme d'assemblage ASM-41-42 (outils et listes)
Outils : envbanc.sh (env de banc : VITE_SUPABASE* retirées ; BUILDENV = adresses fausses https://bank.supabase.co pour les bancs qui construisent), build.sh, ferme.sh (tous les bancs par paquets de 500), delta.sh / net.sh (apport delta / net par merge-tree, gel retiré), etat_merge.py (ETAT-CIBLE recomposé au niveau JSON, indent 1), combine.py, appliquer.py + lignes.py (lignes de remplacement travail/M4/lignes), bisect41.sh, rejeu-k.sh (rejeu banc par banc, un journal par worktree), p76-seuls.sh.
Chemins codés en dur : ~/v41, ~/v42, ~/base, ~/ferme, ~/bus — à adapter.
listes/ : bancs-feu.txt (bancs du feu SQL 41/42), rejeu-k2.txt (kontrollen/liens/g-reihe/erinnern/befunde/t12/c-eventlog), trg41.txt (compte statique des triggers app_state), b15.txt, rejeu-avant/apres.txt (chiffres 4+5 du 41).
Sorties de porte et de ferme (logs/json) non copiées : régénérables.
