#!/bin/bash
# Régénère le STATUT DE REPRISE et le pousse sur coord/uebergabe. Usage : statut.sh <fichier des notes de train>
S=/tmp/claude-0/-home-user-josan-app/7e443bd3-46ad-53b6-b320-a05a4fcb5a80/scratchpad
cd /home/user/josan-app/.claude/worktrees/train28 || exit 1
git fetch -q origin 2>/dev/null
now=$(date -u +"%d.%m %H:%MZ")
br(){ for r in $(git for-each-ref --format='%(refname:short)' "refs/remotes/origin/$1" | sort); do b=${r#origin/}; echo "| $b | $(git rev-parse --short=10 $r) | $(git rev-list --count origin/coord/train-ecrans-5..$r) | $(git diff --name-only origin/coord/train-ecrans-5...$r -- supabase/migrations 2>/dev/null | sed 's#.*/##;s#_.*##' | tr '\n' ' ') | $(git log -1 --format='%cd' --date=format:'%d.%m %H:%M' $r) | $(git diff --numstat origin/coord/train-ecrans-5...$r -- src/legacy/App.jsx | awk '{print $1"+/"$2"−"}') |"; done; }
{
echo "<!-- STATUT-DEBUT -->"
echo "### STATUT DE REPRISE — tenu par session_01UVC4SsMGAjbDYWFiz6cwMd — mis à jour le $now"
echo
echo "**a. Prod** : coord/train-ecrans-5 = \`$(git rev-parse --short=10 origin/coord/train-ecrans-5)\`. $(cat $S/statut-prod.txt)"
echo
echo "**b. Train en cours**"; cat $S/statut-train.txt; echo
echo "**c. Migrations et fonctions**"; cat $S/statut-migr.txt; echo
echo "**d. Lots** (têtes mesurées sur origin ; « commits » = hors prod ; App.jsx = lignes +/− contre la prod, vide = non touché)"
echo; echo "| Branche | Tête | Commits | Migrations neuves | Dernier push (heure machine UTC+1) | App.jsx |"; echo "|---|---|---|---|---|---|"
br 'a/lot-*'; br 'a/sans-collision-1-1011'; br 'a/statistik-1011'; br 'a/paie-1011'; br 'a/restes-2-1011'
echo; cat $S/statut-lots.txt; echo
echo "Audits \`a/mod-*-1111\` poussés : $(git for-each-ref 'refs/remotes/origin/a/mod-*' | wc -l)/50 · revues \`a/rev-*-1111\` : $(git for-each-ref 'refs/remotes/origin/a/rev-*' | wc -l)/50 · parcours \`a/parcours-*-1111\` : $(git for-each-ref 'refs/remotes/origin/a/parcours-*' | wc -l)/100. Liste : \`git for-each-ref --sort=-committerdate refs/remotes/origin/a\`."
echo; echo "**e. Numéros**"; cat $S/statut-num.txt; echo
echo "**f. Décisions et dettes**"; cat $S/statut-dec.txt
echo "<!-- STATUT-FIN -->"
} > $S/STATUT.md
git show origin/coord/uebergabe:ETAT-NOUVEAU-COORDINATEUR.md > $S/ETAT.md
python3 - "$S" <<'PY'
import sys,re
S=sys.argv[1]; e=open(S+'/ETAT.md',encoding='utf8').read(); st=open(S+'/STATUT.md',encoding='utf8').read()
if '<!-- STATUT-DEBUT -->' in e:
    e=re.sub(r'<!-- STATUT-DEBUT -->.*?<!-- STATUT-FIN -->\n?', lambda m: st, e, flags=re.S)
else:
    m=re.search(r'\n## TRAIN 27\+28 DÉPLOYÉ', e); assert m and 'DEMANDE DE A' in e[:m.start()]
    e=e[:m.start()]+'\n'+st+e[m.start():]
open(S+'/ETAT.md','w',encoding='utf8').write(e)
PY
B=$(git hash-object -w $S/ETAT.md) && export GIT_INDEX_FILE=$S/idx-statut && git read-tree origin/coord/uebergabe && git update-index --add --cacheinfo 100644,$B,ETAT-NOUVEAU-COORDINATEUR.md && for f in $S/chefs/groupe-[1-7].md $S/chefs/relance.md $S/chefs/BRIEF.md $(ls $S/chefs/archives.md $S/chefs/DECISIONS-1111.md $S/chefs/train-30.md $S/chefs/NUMEROS-1111.md $S/chefs/REPRISE-PAR-A-1111.md 2>/dev/null); do git update-index --add --cacheinfo 100644,$(git hash-object -w $f),CHEFS-1111/$(basename $f) || exit 1; done && T=$(git write-tree) && C=$(git commit-tree $T -p origin/coord/uebergabe -m "STATUT DE REPRISE mis à jour ($now)

Co-Authored-By: Claude Fable 5.2 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_01UVC4SsMGAjbDYWFiz6cwMd") && unset GIT_INDEX_FILE && git push -q origin $C:coord/uebergabe 2>&1 | tail -1; echo "statut poussé $now"
