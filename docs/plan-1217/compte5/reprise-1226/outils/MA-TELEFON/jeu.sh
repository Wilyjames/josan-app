cd __SCRATCH__/z56
LISTE=__SCRATCH__/$1.txt npx vitest run --config ../pg.mjs --maxWorkers=${2:-2} --reporter=json --outputFile=../$1.json > ../$1.log 2>&1
python3 ../js.py ../$1.json; grep -m3 "Worker exited" ../$1.log
