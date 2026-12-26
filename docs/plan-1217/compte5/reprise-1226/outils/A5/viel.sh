# viel.sh <liste> <arbre> <nom> : 40 fichiers par paquet, deux paquets à la fois
S=/tmp/claude-0/s/687637655732/scratchpad; cd $S/$2; export TZ=Europe/Berlin; mkdir -p $S/g-$3; split -l 40 -d -a 3 $1 $S/g-$3/l-
ls $S/g-$3/l-??? | xargs -P2 -I{} sh -c 'timeout -k 5 1100 npx vitest run --maxWorkers=2 --reporter=json --outputFile={}.json $(cat {}) > {}.log 2>&1; echo "$? {}" >> '$S/g-$3/stand
touch $S/g-$3/fertig
