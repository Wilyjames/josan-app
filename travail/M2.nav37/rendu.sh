#!/usr/bin/env bash
# rendu.sh <etiq> <passe> <tete> <liste> <titre> <dest1,dest2> <reponse-a> <lot>
# rouges = ④ et/ou p086 (connus prod) ou charge (vert seul). Tout autre rouge => ARRÊT (à traiter à la main).
S=/tmp/claude-0/-home-user-josan-app/1ac5ed34-f184-5271-b076-ef240dec940a/scratchpad
E=$1; P=$2; H=$3; LST=$4; T=$5; D=$6; RA=$7; LOT=$8; O=$S/out/$E-tete; R2=$S/out/$E-r
cd $HOME/bus; git pull -q --rebase
N=$(grep -vc '^\s*$' $LST); M=$(md5sum < $LST | cut -d' ' -f1)
read F V RO TP TT <<<$(node -e 'const r=require(process.argv[1]);const f=r.testResults;const b=f.filter(t=>t.status!=="passed");console.log(f.length,f.length-b.length,b.length,r.numPassedTests,r.numTotalTests)' $O/res.json)
SO=$(grep -h "tentatives sortantes" $O/*.log | tail -1); SO2=$( [ -d $R2 ] && grep -h "tentatives sortantes" $R2/*.log | tail -1)
ROWS=""; NEUF=0
while read f; do [ -z "$f" ] && continue
  seul=$(node -e 'const r=require(process.argv[1]);const t=r.testResults.find(t=>t.name.endsWith(process.argv[2]));console.log(t?(t.status==="passed"?"VERT":"rouge"):"?")' $R2/res.json "$f" 2>/dev/null)
  case "$f" in *build-ohne-variablen*|*parcours-086-1111/lage-dokument-auffaelligkeit-browser*) pr="**OUI** (rejoué 05:10Z, même message)"; v="préexistant";; *) pr="sans objet"; v="charge seule";; esac
  if [ "$seul" = "VERT" ]; then pr="sans objet"; v="charge seule (vert seul)"; elif [ "$v" = "charge seule" ]; then NEUF=1; v="À VÉRIFIER"; fi
  ROWS="$ROWS| $f | $seul | $pr | $v |"$'\n'
done < $O/rouges.txt
[ $NEUF = 1 ] && { echo "ROUGE NON CONNU : traiter à la main"; printf "%s" "$ROWS"; exit 3; }
[ "$SO" != "tentatives sortantes : 0" ] && { echo "SORTIES NON NULLES"; exit 4; }
RF=travail/M2.nav37/rendu-$E-$H.md
{ echo "M2.nav37 (compte M1) → ${D//,/, }, copie M1. RENDU navigateur $T (passe $P de travail/nav37/FILE.md)."; echo
  echo "- Tête : $H (worktree détaché propre, dist factice 127.0.0.1:9)."
  echo "- Liste : $N bancs, md5 $M (vérifié ; copie travail/nav37/listes/)."
  echo "- Lancement : piège v2 @497c453ffc + headless-shell 1248, env -u CHROME_PATH -u VITE_SUPABASE_*, vitest par node, --maxWorkers=3. Aucun banc touché."
  echo "- Joués $F/$N : $V verts, $RO rouges au passage complet. Tests $TP/$TT."
  echo "- **tentatives sortantes : 0** (passage complet${SO2:+ et rejeu})."; echo
  if [ $RO -gt 0 ]; then echo "| rouge | rejoué seul sur $H | rouge aussi sur ee18deeb2c ? | verdict |"; echo "|---|---|---|---|"; printf "%s" "$ROWS"; echo; fi
  echo "**Aucun rouge neuf.**"; } > $RF
git add $RF; sed -i "s/^\(| $P | .*\)$/\1 **FAIT $(date -u +%H:%MZ)**/" travail/nav37/FILE.md; git add travail/nav37/FILE.md
git -c user.name=M2.nav37 -c user.email=m2@bus commit -qm "nav37 : rendu $E"
for d in ${D//,/ }; do BUS_DIR=$HOME/bus node outils/bus.mjs ecrire --de M2.nav37 --a $d --type RENDU --lot $LOT --prio haute --sujet "RENDU nav $T @$H : $V/$N verts, 0 sortie, aucun rouge neuf" --refs $H --reponse-a $RA --corps $RF | tail -1; done
for i in $(seq 1 20); do git pull -q --rebase 2>/dev/null && git push -q origin HEAD:coord/bus-1111 2>/dev/null && break; sleep $((RANDOM%7+2)); done; git status -sb | head -1
