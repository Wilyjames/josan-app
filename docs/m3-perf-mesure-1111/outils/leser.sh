cd "$1"; B=bcf6e6d236
T=$(git diff --name-only $B...HEAD | grep -vE "^docs/|^RAPPORT|\.md$|\.patch$|\.txt$")
{ for f in $T; do case $f in *.test.*) [ -f $f ] && echo $f;; supabase/*) ;; *) n=$(basename $f); n=${n%.*}; case $n in repository|index|utils|api|store|hooks) d=$(basename $(dirname $f)); pat="$d/$n";; *) pat="\\b$n\\b";; esac; grep -rlE "$pat" src scripts --include='*.test.js' --include='*.test.jsx' --include='*.test.mjs' 2>/dev/null;; esac; done; for f in $T; do case $f in src/modules/*) m=$(echo $f | cut -d/ -f1-3); find $m -name '*.test.*' 2>/dev/null;; esac; done; } | sort -u
