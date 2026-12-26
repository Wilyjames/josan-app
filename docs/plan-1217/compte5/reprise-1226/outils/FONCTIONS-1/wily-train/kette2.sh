#!/bin/bash
# après kette.sh (étiquettes de F, élève de F) : petit lecteur avec le maître F, trois tours
cd "$(dirname "$0")"; while pgrep -f "[k]ette.sh" >/dev/null; do sleep 10; done
[ "$(wc -l < ml/vielF.tsv)" -gt 800000 ] || { echo "vielF incomplet"; exit 1; }
cd satz; [ -f ../ml/satz-F.pt ] || ../v/bin/python satz.py ../ml/vielF.tsv ../ml/l6.tsv lager8k ../ml/satz-F.pt 3 >> ../ml/satz-F.log 2>&1; ../v/bin/python ausgeben.py lager8k ../ml/satz-F.pt ../ml/satz-F.bin >> ../ml/satz-F.log 2>&1
