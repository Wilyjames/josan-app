#!/bin/bash
# têtes des branches du groupe 4 (lecture seule) ; marque * ce qui a bougé depuis le dernier appel
export TZ=UTC
R=/home/user/josan-app; D=$(dirname "$0"); N=$D/heads.new; O=$D/heads.old
[ -f $N ] && cp $N $O; : > $N
BR="wagon-4-1-1111 wagon-4-2-1111 wagon-4-3-1111 rev-papierkorb-1111 rev-pflichten-1111 rev-phasec-1111 rev-projekte-1111 rev-pwa-1111 rev-rechte-1111 rev-smart-1111 rev-stammdaten-1111 rev-statistik-1111 rev-todo-1111 rev-tutorial-1111 rev-unterkunft-1111 rev-verlauf-1111 rev-zeitbefund-1111 rev-components-1111 rev-lib-1111 mod-projekte-1111 mod-tutorial-1111 mod-unterkunft-1111 mod-zeitbefund-1111 mod-lib-1111 mod-components-1111 corr-lib-sous-dossiers-1111 corr-verwaltung-1111"
refs=""; for b in $BR; do refs="$refs a/$b"; done
git -C $R fetch -q origin $refs 2>/dev/null || for b in $BR; do git -C $R fetch -q origin a/$b 2>/dev/null; done
for b in $BR; do h=$(git -C $R log -1 --format='%h %cd' --date=format-local:%H:%M origin/a/$b 2>/dev/null); echo "$b ${h:--}" >> $N; done
date -u +%H:%M:%S
if [ -f $O ]; then diff <(cut -d' ' -f1,2 $O) <(cut -d' ' -f1,2 $N) | grep '^>' ; fi
git -C $R merge-base --is-ancestor 1411cd0469 origin/a/wagon-4-1-1111; echo "preuve41=$? (0 = prêt)"
