#!/usr/bin/env bash
# sg-aus.sh <staging|production> <tag> <clé> [<carte-avant.json> <carte-cible.json>]
# ÉTEINDRE une clé : UN UPDATE `value || '{"<clé>":"aus"}'::jsonb`. Jamais de DELETE, jamais de retrait de clé.
# La clé doit être présente avec une valeur ≠ "aus". cmp AVANT (--apres-aus <clé>) doit être IDENTIQUE, sinon STOP.
# Carte après = carte avant, sauf <clé> = "aus" (rien d'autre). production : carte avant = fichier donné, après = cible, +5.
set -u
monde=$1; tag=$2; K=$3; AV=${4:-}; CI=${5:-}
S=${POSE_DIR:-$HOME/pose}; mkdir -p $S; B=/home/user/bus; W=${WT:-/home/user/wt-dg-t11}; C=$B/travail/M4/controle
SHA=${SHA:-231076b346}
O=$S/sg-$monde-$tag.txt; : > $O; log(){ echo "$*" | tee -a $O; }
[[ "$monde" == staging || "$monde" == production ]] || { log "STOP monde"; exit 2; }
[[ "$K" =~ ^[a-z0-9_]+([:.][a-z0-9_]+)?$ ]] || { log "STOP clé invalide $K"; exit 2; }
[ "$(git -C $W rev-parse --short=10 HEAD)" = $SHA ] && [ -z "$(git -C $W status --porcelain -- src scripts)" ] || { log "STOP worktree ≠ $SHA"; exit 2; }
log "$(date -u +%T)Z $monde $tag : ÉTEINDRE $K"
cd $B
REPO=$W node outils/m4/carte-md5.mjs $monde $S/carte-avant-$monde-$tag.json | tee -a $O
if [ $monde = production ]; then
  cmp -s $S/carte-avant-$monde-$tag.json $AV || { log "STOP carte réelle ≠ $(basename $AV)"; exit 3; }
  log "carte avant = $(basename $AV)"
fi
V=$(node -e 'const a=JSON.parse(require("fs").readFileSync(process.argv[1]));const k=process.argv[2];process.stdout.write(k in a?String(a[k]):"<ABSENTE>")' $S/carte-avant-$monde-$tag.json "$K")
log "valeur avant : $V"
[[ "$V" != "<ABSENTE>" && "$V" != "aus" ]] || { log "STOP clé absente ou déjà aus"; exit 3; }
RA=$(cd $W && timeout 500 node scripts/daten/cmp-paie-nov.mjs $SHA $SHA --monde $monde --monat 2026-11 --apres-aus "$K" 2>&1 | grep -E '^après|VERDICT' | tr '\n' ' ')
log "cmp-paie $monde AVANT $(date -u +%T)Z (--apres-aus) : $RA"
[[ "$RA" == *"VERDICT : IDENTIQUE"* ]] || { log "STOP cmp AVANT non IDENTIQUE : aucun UPDATE"; exit 5; }
J=$(node -e 'process.stdout.write(JSON.stringify({[process.argv[1]]:"aus"}))' "$K")
T=$(date -u +%Y-%m-%dT%H:%M:%SZ); log "POSE $monde $T : $tag ($K : $V → aus)"
(cd $W && node scripts/v10/balayage/sql-mondes.mjs $monde "update public.app_config set value = value || '$J'::jsonb where key='read_from' returning key") >> $O 2>&1
log "UPDATE rc=$?"
AP=$S/carte-apres-$monde-$tag.json; [ $monde = production ] && AP=$C/carte-prod-$tag-plus5.json
REPO=$W node outils/m4/carte-md5.mjs $monde $AP | tee -a $O
R=$(node -e 'const fs=require("fs");const a=JSON.parse(fs.readFileSync(process.argv[1])),b=JSON.parse(fs.readFileSync(process.argv[2]));const k=process.argv[3];const e=[];for(const x of new Set([...Object.keys(a),...Object.keys(b)])){if(x===k){if(b[x]!=="aus")e.push("PAS AUS "+x);continue}if(!(x in b))e.push("RETRAIT "+x);else if(!(x in a))e.push("EN TROP "+x);else if(a[x]!==b[x])e.push("CHANGE "+x)}console.log(e.length?e.join(";"):"EGAL "+Object.keys(b).length)' $S/carte-avant-$monde-$tag.json $AP "$K")
log "carte après = avant sauf $K=aus : $R"
[[ "$R" == EGAL* ]] || { log "STOP carte après inattendue"; exit 4; }
RP=$(cd $W && timeout 500 node scripts/daten/cmp-paie-nov.mjs $SHA $SHA --monde $monde --monat 2026-11 2>&1 | grep -E '^après|VERDICT' | tr '\n' ' ')
log "cmp-paie $monde APRÈS $(date -u +%T)Z (carte réelle) : $RP"
if [ $monde = production ]; then
  R2=$(node -e 'const fs=require("fs");const a=JSON.parse(fs.readFileSync(process.argv[1])),b=JSON.parse(fs.readFileSync(process.argv[2]));const d=[];for(const k of new Set([...Object.keys(a),...Object.keys(b)]))if(a[k]!==b[k])d.push(k);console.log(d.length?"DIFF "+d.join(","):"EGAL "+Object.keys(a).length)' $AP $CI)
  log "carte après = cible $(basename $CI) : $R2"
  [[ "$R2" == EGAL* ]] || { log "STOP carte ≠ cible"; exit 4; }
  w=$(( $(date -u -d "$T +5 min" +%s) - $(date -u +%s) )); [ $w -gt 0 ] && sleep $w
  log "+5 $(date -u +%T)Z cloches : $(cd $W && node scripts/v10/balayage/sql-mondes.mjs production "begin transaction read only; select count(*) filter (where created_at > now()-interval '6 minutes') c6 from public.notifications; rollback;" | tr -d '\n ')"
  (cd $B && REPO=$W node outils/m4/err24.mjs production 0.1 2>&1) | tee -a $O
fi
pgrep -f cmp-paie-nov >/dev/null || rm -rf /tmp/cmp-paie-* 2>/dev/null
log "FIN $monde $tag $(date -u +%T)Z"
