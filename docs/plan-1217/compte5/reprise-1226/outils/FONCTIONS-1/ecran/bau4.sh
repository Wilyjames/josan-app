S=/tmp/claude-0/s/690000890703/scratchpad; cd /home/user/josan-app
bau(){ cd $S/basis29 && git checkout -q -f --detach $1 && git clean -qfd src supabase scripts docs; [ -n "$3" ] && git apply $3; echo VITE_VAPID_PUBLIC_KEY=$K > .env.local; node $S/recette/scripts/recette-c4-1223/bauen.mjs $S/basis29 $2 | tail -1; }
K=BEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEE
git diff HEAD > $S/worte.patch; H=$(git rev-parse HEAD)
bau $H $S/dist-neu $S/worte.patch; cd /home/user/josan-app
BANK_TMP=$S/bank-tm KARTE=$S/KARTE-PROD.tsv DIST=$S/dist-neu node $S/team.mjs $S/team
echo FERTIG
