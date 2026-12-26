fus () 
{ 
    [ -f .git ] && git rev-parse -q --verify MERGE_HEAD > /dev/null || git merge --no-commit --no-ff $1 > /dev/null 2>&1;
    for f in $(git diff --name-only --diff-filter=U);
    do
        if echo "$f" | grep -qE "$gen"; then
            git checkout --ours -- "$f" 2> /dev/null && git add -- "$f" && echo "  gen $f";
        else
            echo "  HAND $f $(grep -c '^<<<<<<<' "$f")";
        fi;
    done;
    if [ -z "$(git diff --name-only --diff-filter=U)" ]; then
        git commit -q --no-edit -m "Zug 70 : $2 réuni

$T" && echo "OK $2 $(git rev-parse --short HEAD)";
        return 0;
    fi;
    return 1
}
gen='docs/AUTOPILOT/VT2609/LAUF-4/|\.gen\.(js|json|ts)$|katalog-wily|fichenIndex|komplement|docs/ablaeufe-121|docs/ablaeufe-1216/dissection/zeilen-stand'; T='Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_013TyqLJ6wKRnNWaeRyr47cK'

fertig(){ git add -- "$@"; git commit -q -m "Zug 70 : $N réuni

$T"; echo "OK $N $(git rev-parse --short HEAD)"; }
