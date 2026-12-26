# bus2.sh <message> <fichiers…> : commit et push du bus, fusion si quelqu'un a poussé avant
cd /tmp/claude-0/s/123241729032/scratchpad/bus; m="$1"; shift; git add "$@" && git commit -q -m "$m

Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_013TyqLJ5eRf2Mh2XPZL2YYy"
for i in 1 2 3 4; do git fetch -q origin "+refs/heads/reprise/plan-1217:refs/remotes/origin/reprise/plan-1217" && git merge -q --no-edit origin/reprise/plan-1217 && git push -q origin HEAD:reprise/plan-1217 && { echo poussé $(git rev-parse --short HEAD); exit 0; }; u=$(git diff --name-only --diff-filter=U); [ "$u" = docs/plan-1217/planspiel-direkt-1223/prets/FILE-LOTS-1224.md ] && sed -i '/^<<<<<<< /d;/^=======$/d;/^>>>>>>> /d' docs/plan-1217/planspiel-direkt-1223/prets/FILE-LOTS-1224.md && git add docs/plan-1217/planspiel-direkt-1223/prets/FILE-LOTS-1224.md && git commit -q --no-edit && continue; [ -n "$u" ] && { echo conflit $u; exit 1; }; sleep 2; done; echo ÉCHEC
