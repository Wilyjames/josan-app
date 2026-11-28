#!/usr/bin/env bash
# sg-m8.sh <monde staging|production> <tag> <cles "k1,k2,..."> [<carte-avant-attendue.json> <carte-cible.json>]
# UN geste = UN groupe = UN SEUL UPDATE `value || '<json>'::jsonb` sur app_config.read_from. Jamais de DELETE, jamais de retrait.
# staging : carte avant relue, cmp-paie AVANT, UPDATE, carte après = avant + clés (clé par clé), cmp-paie APRÈS.
# production : carte avant relue = carte-avant-attendue (sinon STOP), UPDATE, carte après = cible (sinon STOP), cmp prod REF→sha (REF défaut 769a921836 ; 1b24 retirée 28.11 : antérieure au lecteur A22 d4e8b4b3c1), +5.
set -u
monde=$1; tag=$2; CLES=$3; AV=${4:-}; CI=${5:-}
S=${POSE_DIR:-$HOME/pose}; mkdir -p $S; B=/home/user/bus; W=${WT:-/home/user/wt-pile1900}; C=$B/travail/M4/controle
PROD_SHA=${SHA:-007d46ec30}
O=$S/sg-$monde-$tag.txt; : > $O
log(){ echo "$*" | tee -a $O; }
[[ "$monde" == staging || "$monde" == production ]] || { log "STOP monde"; exit 2; }
[ "$(git -C $W rev-parse --short=10 HEAD)" = $PROD_SHA ] && [ -z "$(git -C $W status --porcelain -- src scripts)" ] || { log "STOP worktree ≠ $PROD_SHA"; exit 2; }
for k in ${CLES//,/ }; do [[ "$k" =~ ^[a-z0-9_]+([:.][a-z0-9_]+)?$ ]] || { log "STOP clé invalide $k"; exit 2; }; done
J=$(node -e 'const o={};for(const k of process.argv[1].split(","))o[k]="an";process.stdout.write(JSON.stringify(o))' "$CLES")
log "$(date -u +%T)Z $monde $tag : clés $J"
cd $B
REPO=$W node outils/m4/carte-md5.mjs $monde $S/carte-avant-$monde-$tag.json | tee -a $O
if [ $monde = production ]; then
  cmp -s $S/carte-avant-$monde-$tag.json $AV || { log "STOP carte prod réelle ≠ $(basename $AV)"; exit 3; }
  log "carte avant = $(basename $AV)"
fi
# aucune des clés ne doit déjà exister
# CHANGE_AUS=1 : une clé présente est admise SEULEMENT si sa valeur est exactement "aus" (passage aus → an, un UPDATE ||, jamais de retrait)
node -e 'const a=JSON.parse(require("fs").readFileSync(process.argv[1]));const ch=process.argv[3]==="1";const x=process.argv[2].split(",").filter(k=>(k in a)&&!(ch&&a[k]==="aus"));if(x.length){console.log("STOP déjà présentes: "+x);process.exit(1)}for(const k of process.argv[2].split(","))if(k in a)console.log("CHANGE admis "+k+" : "+JSON.stringify(a[k])+" → \"an\"")' $S/carte-avant-$monde-$tag.json "$CLES" "${CHANGE_AUS:-0}" | tee -a $O; [ ${PIPESTATUS[0]} -eq 0 ] || { log "STOP clé déjà présente"; exit 3; }
if true; then
  # AVANT (staging ET production) : carte actuelle contre carte actuelle + clés « an » ; tout autre verdict qu'IDENTIQUE ARRÊTE avant l'UPDATE
  RA=$(cd $W && timeout 500 node scripts/daten/cmp-paie-nov.mjs $PROD_SHA $PROD_SHA --monde $monde --monat 2026-11 --apres-an "$CLES" 2>&1 | grep -E '^après|VERDICT' | tr '\n' ' ')
  log "cmp-paie $monde AVANT $(date -u +%T)Z (--apres-an) : $RA"
  [[ "$RA" == *"VERDICT : IDENTIQUE"* ]] || { log "STOP cmp AVANT non IDENTIQUE : aucun UPDATE"; exit 5; }
fi
T=$(date -u +%Y-%m-%dT%H:%M:%SZ); log "POSE $monde $T : $tag"
(cd $W && node scripts/v10/balayage/sql-mondes.mjs $monde "update public.app_config set value = value || '$J'::jsonb where key='read_from' returning key") >> $O 2>&1
log "UPDATE rc=$?"
AP=$S/carte-apres-$monde-$tag.json; [ $monde = production ] && AP=$C/carte-prod-$tag-plus5.json
REPO=$W node outils/m4/carte-md5.mjs $monde $AP | tee -a $O
R=$(node -e 'const fs=require("fs");const a=JSON.parse(fs.readFileSync(process.argv[1])),b=JSON.parse(fs.readFileSync(process.argv[2]));const add=JSON.parse(process.argv[3]);const e=[];for(const k of Object.keys(a)){if(!(k in b))e.push("RETRAIT "+k);else if(a[k]!==b[k]&&!(a[k]==="aus"&&k in add&&b[k]===add[k]))e.push("CHANGE "+k)}for(const k of Object.keys(b))if(!(k in a)&&add[k]!==b[k])e.push("EN TROP "+k);for(const k of Object.keys(add))if(b[k]!==add[k])e.push("MANQUE "+k);console.log(e.length?e.join(";"):"EGAL "+Object.keys(b).length)' $S/carte-avant-$monde-$tag.json $AP "$J")
log "carte après = avant + clés : $R"
[[ "$R" == EGAL* ]] || { log "STOP carte après inattendue"; exit 4; }
if [ $monde = production ]; then
  R2=$(node -e 'const fs=require("fs");const a=JSON.parse(fs.readFileSync(process.argv[1])),b=JSON.parse(fs.readFileSync(process.argv[2]));const d=[];for(const k of new Set([...Object.keys(a),...Object.keys(b)]))if(a[k]!==b[k])d.push(k);console.log(d.length?"DIFF "+d.join(","):"EGAL "+Object.keys(a).length)' $AP $CI)
  log "carte après = cible $(basename $CI) : $R2"
  [[ "$R2" == EGAL* ]] || { log "STOP carte ≠ cible"; exit 4; }
  log "cmp prod ${REF:-769a921836}→$PROD_SHA : $(cd $W && timeout 500 node scripts/daten/cmp-paie-nov.mjs ${REF:-769a921836} $PROD_SHA --monde production --monat 2026-11 2>&1 | grep -E '^après|VERDICT' | tr '\n' ' ')"
  w=$(( $(date -u -d "$T +5 min" +%s) - $(date -u +%s) )); [ $w -gt 0 ] && sleep $w
  log "+5 $(date -u +%T)Z cloches : $(cd $W && node scripts/v10/balayage/sql-mondes.mjs production "begin transaction read only; select count(*) filter (where created_at > now()-interval '6 minutes') c6 from public.notifications; rollback;" | tr -d '\n ')"
  (cd $B && REPO=$W node outils/m4/err24.mjs production 0.1 2>&1) | tee -a $O
else
  RP=$(cd $W && timeout 500 node scripts/daten/cmp-paie-nov.mjs $PROD_SHA $PROD_SHA --monde staging --monat 2026-11 --avant-aus "$CLES" 2>&1 | grep -E '^après|VERDICT' | tr '\n' ' ')
  log "cmp-paie staging APRÈS $(date -u +%T)Z (--avant-aus) : $RP"
  [[ "$RP" == *"VERDICT : IDENTIQUE"* ]] || log "ALERTE cmp APRÈS non IDENTIQUE : retour à \"aus\" à décider"
fi
# clones temporaires laissés par cmp-paie (ils ont rempli le disque deux fois) : retirés si aucun cmp ne tourne
pgrep -f cmp-paie-nov >/dev/null || rm -rf /tmp/cmp-paie-* 2>/dev/null
log "FIN $monde $tag $(date -u +%T)Z"
