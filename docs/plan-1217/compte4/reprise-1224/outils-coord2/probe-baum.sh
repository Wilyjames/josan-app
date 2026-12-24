# réunit toute la file à blanc, sans dossier de travail : probe-baum.sh <base> <fichier de la file>
cd /home/user/josan-app; B=$(git rev-parse $1); export GIT_AUTHOR_NAME=probe GIT_AUTHOR_EMAIL=probe@bus GIT_COMMITTER_NAME=probe GIT_COMMITTER_EMAIL=probe@bus
GEN='css-kritisch-1221.gen.json|fichenIndex.json|schalterManifest.json|LIENS-|INVENTAIRE|\.gen\.|_kontrollen|wortlaut|registre|baseline|V8-LUECKEN'
grep '|' $2 | grep -v '^#' | while IFS='|' read s n t; do
  o=$(git merge-tree --write-tree --name-only --no-messages $B $s 2>/dev/null); r=$?; baum=$(echo "$o" | head -1); k=$(echo "$o" | tail -n +2 | grep -v '^$' | sort -u); e=$(echo "$k" | grep -v '^$' | grep -v -E "$GEN")
  if [ $r = 0 ]; then echo "$n sans conflit"; elif [ -z "$e" ]; then echo "$n fichiers calculés seulement : $(echo "$k" | sed 's#.*/##' | tr '\n' ' ')"; else echo "$n CONFLIT : $(echo "$e" | tr '\n' ' ')"; fi
  B=$(git commit-tree $baum -p $B -p $s -m "probe $n")
done; echo FERTIG
