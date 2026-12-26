S=/tmp/claude-0/s/687327223214/scratchpad; cd $S/w27
cp src/__tests__/wily-1224/_lies1225.js $S/_lies.bak; echo 'export const buero = () => BUERO;' >> src/__tests__/wily-1224/_lies1225.js; cp $S/dbg.test.js src/__tests__/wily-1224/dbg.test.js
EIN=$1 AUS=$2 npx vitest run src/__tests__/wily-1224/dbg.test.js > $S/dbg.log 2>&1 || tail -30 $S/dbg.log; cp $S/_lies.bak src/__tests__/wily-1224/_lies1225.js; rm src/__tests__/wily-1224/dbg.test.js
