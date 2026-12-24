cd /home/user/josan-app/.claude/worktrees/oublies; S=/tmp/claude-0/s/648722311948/scratchpad
VITE_SUPABASE_URL_PRODUKTION=https://bank.supabase.co VITE_SUPABASE_KEY_PRODUKTION=bank VITE_SUPABASE_URL_STAGING=https://bank.supabase.co VITE_SUPABASE_KEY_STAGING=bank npx vite build --outDir $S/${1:-dist-n} --emptyOutDir 2>&1 | tail -1
