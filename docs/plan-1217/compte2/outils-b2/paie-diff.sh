# paie-diff.sh A B : fichiers de garde (tests, scripts de garde) contenant lohn|paie, lignes retirées entre A et B
# Règle COORD2 11:39Z : un chemin de paie est écarté par son NOM avant tout git show / git diff.
A=$1; B=$2
PX=(':(exclude,icase,glob)**/*lohn*' ':(exclude,icase,glob)**/*lohn*/**' ':(exclude)src/modules/lohn' ':!src/lib/woche.js' ':(exclude,icase,glob)**/AbwesenheitenView.jsx' ':(exclude,icase,glob)**/vertretungQuelle.js' ':(exclude,icase,glob)**/lohnPruefung.js' ':(exclude,icase,glob)**/maLohnSicht.js')
for f in $(git diff --name-only --diff-filter=MD $A $B -- . "${PX[@]}" | grep -E "(\.test\.|__tests__/|garde|guard)" | grep -viE 'lohn|woche\.js$|AbwesenheitenView|vertretungQuelle|lohnPruefung|maLohnSicht'); do
  git show $A:$f 2>/dev/null | grep -qiE "lohn|paie" || continue
  r=$(git diff --numstat $A $B -- "$f" | awk '{print $2}'); [ "$r" != "0" ] && echo "RETRAIT $r $f"
done; echo "fin paie-diff $A..$B"
