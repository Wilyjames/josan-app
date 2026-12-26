S=/tmp/claude-0/s/665446396190/scratchpad; cd $S/wm; for f in $(git diff --name-only --diff-filter=U | grep "gen.js\|json$"); do git checkout -q --theirs $f; done; if grep -rln '^<<<<<<< ' $(git diff --name-only --diff-filter=U); then echo OFFEN; exit 1; fi
node scripts/smart-assistent-1223/komplemente.mjs | tail -1; node scripts/zwilling-fichen-index.mjs | tail -1; git add -A src scripts docs supabase; git commit -qm "$1
$(cat $S/com.txt)"; git log --oneline -1
