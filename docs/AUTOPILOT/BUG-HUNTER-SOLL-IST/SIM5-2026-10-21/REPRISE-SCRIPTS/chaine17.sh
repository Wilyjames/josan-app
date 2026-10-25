set -u
cd /home/user/train13
L=/tmp/claude-0/-home-user-josan-app/9884d12f-ff6c-55f1-96ea-71e40ed5f79f/scratchpad/chaine17
mkdir -p $L
# kontrollen au point fixe
P=0
while :; do
  P=$((P+1))
  node scripts/v10/lauf4/kontrollen.mjs > $L/kontrollen-$P.log 2>&1; RC=$?
  echo "kontrollen passage $P rc=$RC"
  git status --porcelain -- docs | grep -q "kontrolle.json" || true
  H=$(git status --porcelain | git hash-object --stdin)
  if [ "${HPREV:-}" = "$H" ]; then echo "POINT FIXE apres $P passages"; break; fi
  HPREV=$H
  [ $P -ge 6 ] && { echo "PAS DE POINT FIXE en 6"; break; }
done
for c in "liens.mjs" "liens.mjs --plan" "liens.mjs --tabellen" "liens.mjs --ancres" "profil-tage.mjs" "joubar.mjs" "ecran/leseplan.mjs"; do
  node scripts/v10/lauf4/$c > $L/$(echo $c | tr ' /' '__').log 2>&1
  echo "$c rc=$?"
done
for c in "leser-anker.mjs --tabelle" "leser-anker.mjs --lots v3 --tabelle" "leser-anker.mjs --lots kontrolle --tabelle" "leser-anker-poser.mjs"; do
  node scripts/v10/lauf4/$c > $L/$(echo $c | tr ' /' '__').log 2>&1
  echo "$c rc=$?"
done
echo "=== PORTES ==="
node scripts/v10/lauf4/liens.mjs --plan --controle; echo "porte1=$?"
node scripts/v10/lauf4/refus-motif-leer.mjs; echo "porte2=$?"
