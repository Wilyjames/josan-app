# busp.sh "<message>" : commit des changements de docs, pull (merge), push
cd /tmp/claude-0/s/665446396190/scratchpad/bus; git add docs; git commit -qm "$1

Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_01UVC4SrKBNvAzGLGLPqaHRV"
for i in 1 2 3 4; do git fetch -q origin reprise/plan-1217 && git merge -q --no-edit FETCH_HEAD && git push -q origin HEAD:reprise/plan-1217 2>/dev/null && { echo poussé $(git log -1 --format=%h); exit 0; }; sleep $((i*2)); done; git status | head -20
