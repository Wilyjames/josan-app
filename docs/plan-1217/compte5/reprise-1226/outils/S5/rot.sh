S=/tmp/claude-0/s/169228805995/scratchpad; cd $S/basis; rm -f $S/rot.fertig
env -u NODE_USE_ENV_PROXY npx vitest run ${@} > $S/rot.log 2>&1; touch $S/rot.fertig
