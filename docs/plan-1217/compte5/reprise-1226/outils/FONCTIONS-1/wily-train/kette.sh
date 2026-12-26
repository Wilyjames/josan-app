#!/bin/bash
# lehrerF finit -> petit lecteur (maître E, comparaison propre) -> étiquettes de F -> élève de F -> petit lecteur avec F
cd "$(dirname "$0")"; while pgrep -f "[l]ehrer3.py" >/dev/null; do sleep 5; done
if grep -q "Runde 2 fragen" ml/lehrerF.log; then touch ml/lehrerF.fertig; else GROSS=e5b FAEDEN=4 v/bin/python lehrer3.py ml/l6.tsv ml/lehrerF.pt 2 ml/lehrerE.pt >> ml/lehrerF.log 2>&1 && touch ml/lehrerF.fertig; fi
cd satz; [ -f ../ml/satz-E.pt ] || ../v/bin/python satz.py ../ml/vielE.tsv ../ml/l5s.tsv lager8k ../ml/satz-E.pt ${TOURS:-2} >> ../ml/satz-E.log 2>&1; [ -f ../ml/satz-E.pt ] && ../v/bin/python ausgeben.py lager8k ../ml/satz-E.pt ../ml/satz-E.bin >> ../ml/satz-E.log 2>&1; cd ..
[ -f ml/lehrerF.fertig ] || exit 1; SAETZE=ml/l6.tsv v/bin/python viel3.py ml/vielF.tsv 9 ml/lehrerF.pt >> ml/vielF.log 2>&1 && echo "vielF FERTIG" > ml/suite-F.out && ./eleve-F.sh
