# $1 arbre
cd $1; export VITE_SUPABASE_URL_PRODUKTION=https://bank.supabase.co VITE_SUPABASE_KEY_PRODUKTION=bank VITE_SUPABASE_URL_STAGING=https://bank.supabase.co VITE_SUPABASE_KEY_STAGING=bank
nice npm run build > /tmp/claude-0/s/241824184706/scratchpad/baue-$(basename $1).log 2>&1; echo "$1 $?"; tail -3 /tmp/claude-0/s/241824184706/scratchpad/baue-$(basename $1).log
