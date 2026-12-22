#!/bin/bash
# Assemble docs/plan-1217/compte2/PROMPT-REPRISE-COORD2.md depuis etat/*.md (COORD2 d'abord, puis chaque fenêtre).
# Usage (depuis le clone du bus) : bash docs/plan-1217/compte2/outils-coord2/prompt-reprise.sh
D=docs/plan-1217/compte2; O=$D/PROMPT-REPRISE-COORD2.md
{
echo "# PROMPT DE REPRISE — compte 2 (COORD2 et toutes ses fenêtres)"
echo
echo "Assemblé le $(date -u +%d.%m.%Y\ %H:%MZ). Bus : branche reprise/plan-1217 du dépôt Wilyjames/josan-app."
echo
echo "**À coller tel quel dans une nouvelle session pour reprendre.** Tu es le nouveau COORD2. Lis ce document en entier, puis :"
echo "1. clone le dépôt et prends le bus (reprise/plan-1217) ;"
echo "2. lis compte2/EXIGENCES-CHEF-1221.md, PROD-SHA, compte2/PRETS.md et PRETS.md ;"
echo "3. pour chaque fenêtre du §6 : si sa session répond encore (get_session), continue de la piloter ; sinon recrée-la (create_session, base = la prod actuelle de PROD-SHA) avec SA mission, et donne-lui son fichier etat/<NOM>.md pour qu'elle reprenne exactement où elle s'est arrêtée ;"
echo "4. reprends la ronde : pose chaque PRÊT, en suivant la procédure du §4 ;"
echo "5. toutes les 30 min : relance ce script, pousse, et donne au Chef le lien de ce fichier."
echo
for f in $D/etat/00-COORD2.md $(ls $D/etat/*.md | grep -v 00-COORD2.md | sort); do
  echo; echo "---"; echo; echo "<!-- source : $f -->"; cat "$f"; echo
done
} > $O
echo "$O : $(wc -l < $O) lignes, $(ls $D/etat/*.md | wc -l) états"
