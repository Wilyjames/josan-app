#!/usr/bin/env bash
# Chaîne de bascule depuis un arbre propre (mémoire : deploiement-arbre-propre,
# deploiement-code-sortie, deploiement-regenerer-les-json-de-l-ecran).
# Usage : bash deploy-chain.sh <sha> ; tout est journalisé, chaque code de sortie est lu nu.
set -u
SHA="$1"
REPO=/c/Users/wilfr/josan-app
WT=/c/Users/wilfr/AppData/Local/Temp/josan-deploy-wt
WTW='C:\Users\wilfr\AppData\Local\Temp\josan-deploy-wt'
LOG=/c/Users/wilfr/AppData/Local/Temp/josan-deploy-log   # 01.10 : journal hors de toute session (chaine.txt, vitest.txt, build1.txt, deploy.txt)
mkdir -p "$LOG"
echo "[$(date +%H:%M:%S)] sha=$SHA" > "$LOG/chaine.txt"

cd "$REPO" || exit 90
git config core.hooksPath scripts/githooks
if [ -d "$WT" ]; then git worktree remove --force "$WT" >> "$LOG/chaine.txt" 2>&1 || true; rm -rf "$WT"; fi
git worktree add --detach "$WT" "$SHA" >> "$LOG/chaine.txt" 2>&1 || { echo "WORKTREE=KO" >> "$LOG/chaine.txt"; exit 91; }
cd "$WT" || exit 92
# Le worktree naît en CRLF : le réécrire en LF (six bancs sortaient en SyntaxError).
git -c core.autocrlf=false rm --cached -r -q . && git -c core.autocrlf=false reset --hard -q "$SHA"
file src/lib/storage.js >> "$LOG/chaine.txt"
cmd //c mklink //J "$WTW\\node_modules" "C:\\Users\\wilfr\\josan-app\\node_modules" >> "$LOG/chaine.txt" 2>&1
cp "$REPO/.env" "$WT/.env"
echo "[$(date +%H:%M:%S)] build 1" >> "$LOG/chaine.txt"
npm run build > "$LOG/build1.txt" 2>&1; B1=$?; echo "BUILD1=$B1" >> "$LOG/chaine.txt"
[ "$B1" -ne 0 ] && exit 93
# OHNE_SUITE=1 : exception sur ordre de le propriétaire (02.10, Tutorial lot 3) ; la
# suite est sautee, le journal le dit, et elle se joue APRES le deploiement.
if [ "${OHNE_SUITE:-0}" = "1" ]; then
echo "[$(date +%H:%M:%S)] OHNE_SUITE=1 : suite SAUTEE sur ordre de le propriétaire, a jouer apres" >> "$LOG/chaine.txt"
else
echo "[$(date +%H:%M:%S)] suite" >> "$LOG/chaine.txt"
npx vitest run > "$LOG/vitest.txt" 2>&1; V=$?; echo "VITEST=$V" >> "$LOG/chaine.txt"
grep -E "Test Files|Tests  " "$LOG/vitest.txt" | tail -2 >> "$LOG/chaine.txt"
[ "$V" -ne 0 ] && exit 94
fi
# Les deux JSON de l'écran : comparer summe (régénéré contre commité), ne jamais mettre en ligne un JSON pire.
node -e '
const fs=require("fs"),{execSync}=require("child_process");
for(const f of ["src/diagnose/gate-sweep.json","src/diagnose/seiten-abdeckung.json"]){
  let neu,alt;try{neu=JSON.parse(fs.readFileSync(f,"utf8")).summe;}catch(e){console.log(f,"neu illisible");continue;}
  try{alt=JSON.parse(execSync("git show HEAD:"+f,{encoding:"utf8"})).summe;}catch(e){console.log(f,"alt illisible");continue;}
  const pire=(alt.pass!=null&&neu.pass<alt.pass)||(alt.gruen!=null&&neu.gruen<alt.gruen)||(alt.rot!=null&&neu.rot>alt.rot)||(alt.fail!=null&&neu.fail>alt.fail);
  console.log(f,"ALT",JSON.stringify(alt),"NEU",JSON.stringify(neu),pire?"=> PIRE, on garde le commité":"=> ok");
  if(pire)execSync("git checkout -- "+f);
}' >> "$LOG/chaine.txt" 2>&1
git status --porcelain src/diagnose/*.json >> "$LOG/chaine.txt"
if [ -n "$(git status --porcelain src/diagnose/gate-sweep.json src/diagnose/seiten-abdeckung.json)" ]; then
  git add src/diagnose/gate-sweep.json src/diagnose/seiten-abdeckung.json
  git -c user.name=le propriétaire -c user.email=proprietaire.nya@gmail.com commit -q -m "Diagnose : JSON de l'écran régénérés par la suite du $(date +%d.%m) (bascule)

Co-Authored-By: Claude Fable 5.1 <noreply@anthropic.com>" >> "$LOG/chaine.txt" 2>&1
  git push origin HEAD:v2-socle >> "$LOG/chaine.txt" 2>&1; echo "PUSH_JSON=$?" >> "$LOG/chaine.txt"
fi
if [ "${NUR_TESTS:-0}" = "1" ]; then echo "[$(date +%H:%M:%S)] NUR_TESTS=1 : suite verte, AUCUN deploiement" >> "$LOG/chaine.txt"; exit 0; fi
echo "[$(date +%H:%M:%S)] deploy:beide" >> "$LOG/chaine.txt"
npm run deploy:beide > "$LOG/deploy.txt" 2>&1; D=$?; echo "DEPLOY=$D" >> "$LOG/chaine.txt"
grep -iE "Version ID|Deployed|error|Fehler|verweiger" "$LOG/deploy.txt" | head -12 >> "$LOG/chaine.txt"
ls dist/assets/index-*.js >> "$LOG/chaine.txt" 2>&1
echo "[$(date +%H:%M:%S)] fin, code $D" >> "$LOG/chaine.txt"
exit $D
