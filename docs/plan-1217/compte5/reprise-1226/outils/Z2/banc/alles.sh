S=/tmp/claude-0/s/169143086338/scratchpad; cd $S/a1
npx vitest run --maxWorkers=3 src/__tests__/wily src/__tests__/z0-wily src/__tests__/ln- src/__tests__/smart-assistent src/__tests__/s1-fragen src/__tests__/sonstiges-kunde src/lib/assistent src/modules/assistent > $S/breit.log 2>&1; grep -E "FAIL|Tests  |Test Files" $S/breit.log | sort -u | head -30
bash $S/rede.sh Z2 r800n.md a1 | tail -4
