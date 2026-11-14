# build de banc : adresses fausses, jamais la prod
UNSET=$(env | grep -o "^VITE_SUPABASE[A-Z_]*" | sed "s/^/-u /"|tr '\n' ' ')
BUILDENV="VITE_SUPABASE_URL_STAGING=https://bank.supabase.co VITE_SUPABASE_KEY_STAGING=bank VITE_SUPABASE_URL_PRODUKTION=https://bank.supabase.co VITE_SUPABASE_KEY_PRODUKTION=bank"
