#!/bin/bash
# kopf.sh <sha> <name> : construit la tête, puis 180 vues, gestes jugés, écrans manquants
SP=/tmp/claude-0/s/053264261257/scratchpad; N=$2; W=$SP/wt-$N; cd /home/user/josan-app; git fetch -q origin; git worktree add -q --no-checkout --detach $W $1 || exit 1; git -C $W sparse-checkout set --no-cone "/*" "!/docs/captures/" "!/docs/plan-1217/**/*.jpg" "!/docs/plan-1217/**/*.png"; git -C $W checkout -q || exit 1
ln -s /home/user/josan-app/node_modules $W/node_modules; cp -r scripts/ma-recette-1223 $W/scripts/; export BANK_TMP=$SP/bank-$N; mkdir -p $BANK_TMP; cd $W
node --input-type=module -e "const b=await import('$W/scripts/planspiel-abnahme-1222/bank.mjs'); b.appBauen({dist:'$BANK_TMP/dist'})" > $SP/bau-$N.log 2>&1; echo "bau $? $(ls $BANK_TMP/dist | wc -l)"
