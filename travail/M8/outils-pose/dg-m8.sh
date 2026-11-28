#!/usr/bin/env bash
# dg-m8.sh <staging|production> <tag> <branche> <sha10> <base10> [<carte-avant.json>]
# Deploy d'une pile SANS migration neuve. Garde-fous : tête distante = sha ; aucune migration neuve base..sha ; arbre propre ;
# production : carte avant relue = carte-avant (sinon STOP), deploy, carte INCHANGÉE (sinon STOP), cmp REF→sha (REF défaut 769a921836 ; 1b24 retirée 28.11 : antérieure au lecteur A22 d4e8b4b3c1) + base→sha, +5.
# staging : deploy, cmp-paie staging base→sha. Aucune écriture en base hors du deploy.
set -u
monde=$1; tag=$2; br=$3; sha=$4; base=$5; AV=${6:-}
S=${POSE_DIR:-$HOME/pose}; mkdir -p $S; B=/home/user/bus; C=$B/travail/M4/controle; W=/home/user/wt-dg-$tag; R=${CMP_WT:-/home/user/wt-cmp}
O=$S/dg-$monde-$tag.txt; : > $O; log(){ echo "$*" | tee -a $O; }
[[ $monde == staging || $monde == production ]] || { log "STOP monde"; exit 2; }
log "$(date -u +%T)Z début $monde $tag $br @$sha (base $base)"
cd /home/user/josan-app && git fetch -q origin "+refs/heads/$br:refs/remotes/origin/$br" && [ "$(git rev-parse --short=10 origin/$br)" = $sha ] || { log "STOP tête distante ≠ $sha"; exit 2; }
# migration neuve dans base..sha : admise SEULEMENT si sa version est déjà inscrite dans supabase_migrations.schema_migrations DU MONDE visé
for f in $(git diff --name-only --diff-filter=AM $base $sha -- supabase/migrations); do
  v=$(basename $f | cut -c1-14)
  ok=$(cd ${CMP_WT:-/home/user/wt-cmp} && node scripts/v10/balayage/sql-mondes.mjs $monde "begin transaction read only; select count(*) n from supabase_migrations.schema_migrations where version='$v'; rollback;" 2>&1 | tr -d '\n ' | grep -oE '"n":[0-9]+' | cut -d: -f2)
  [ "$ok" = 1 ] || { log "STOP migration $v pas posée dans $monde"; exit 2; }
  log "migration $v déjà posée dans $monde : admise"
done
[ -d $W ] || git worktree add -q --detach $W $sha
[ "$(git -C $W rev-parse --short=10 HEAD)" = $sha ] && [ -z "$(git -C $W status --porcelain --untracked-files=no)" ] || { log "STOP arbre"; exit 2; }
[ -e $W/node_modules ] || ln -s $R/node_modules $W/node_modules
if [ $monde = production ]; then
  (cd $B && REPO=$R node outils/m4/carte-md5.mjs production $S/carte-avant-dg-$tag.json) | tee -a $O
  cmp -s $S/carte-avant-dg-$tag.json $AV || { log "STOP carte avant ≠ $(basename $AV)"; exit 3; }
fi
# cmp AVANT le deploy : base→sha sur les données réelles du monde ; tout autre verdict qu'IDENTIQUE ARRÊTE (aucun deploy)
RA=$(cd $R && timeout 500 node scripts/daten/cmp-paie-nov.mjs $base $sha --monde $monde --monat 2026-11 2>&1 | grep -E '^après|VERDICT' | tr '\n' ' ')
log "cmp $monde $base→$sha AVANT deploy $(date -u +%T)Z : $RA"
[[ "$RA" == *"VERDICT : IDENTIQUE"* ]] || { log "STOP cmp AVANT non IDENTIQUE : aucun deploy"; exit 5; }
T=$(date -u +%Y-%m-%dT%H:%M:%SZ); log "DEPLOY $monde $T"
cd $W && t0=$(date -u +%T) && if [ $monde = production ]; then npm run -s deploy > $S/deploy-$monde-$tag.log 2>&1; else npm run -s deploy:staging > $S/deploy-$monde-$tag.log 2>&1; fi; rc=$?
log "deploy $monde ${t0}Z → $(date -u +%T)Z code $rc · $(grep -iE 'Version ID|Deployment complete|https://' $S/deploy-$monde-$tag.log | tail -2 | tr '\n' ' ')"
[ $rc = 0 ] || { log "STOP deploy"; exit 6; }
log "bundle : $(grep -oE 'index-[A-Za-z0-9_-]+\.js' $S/deploy-$monde-$tag.log | sort -u | tr '\n' ' ')"
if [ $monde = production ]; then
  (cd $B && REPO=$R node outils/m4/carte-md5.mjs production $C/carte-prod-$tag-$sha-plus5.json) | tee -a $O
  cmp -s $C/carte-prod-$tag-$sha-plus5.json $S/carte-avant-dg-$tag.json && log "carte INCHANGÉE" || { log "STOP carte changée"; exit 4; }
  log "cmp prod ${REF:-769a921836}→$sha : $(cd $R && timeout 500 node scripts/daten/cmp-paie-nov.mjs ${REF:-769a921836} $sha --monde production --monat 2026-11 2>&1 | grep -E '^après|VERDICT' | tr '\n' ' ')"
  log "cmp prod $base→$sha : $(cd $R && timeout 500 node scripts/daten/cmp-paie-nov.mjs $base $sha --monde production --monat 2026-11 2>&1 | grep -E '^après|VERDICT' | tr '\n' ' ')"
  w=$(( $(date -u -d "$T +5 min" +%s) - $(date -u +%s) )); [ $w -gt 0 ] && sleep $w
  log "+5 $(date -u +%T)Z notifications 6 min par typ : $(cd $R && node scripts/v10/balayage/sql-mondes.mjs production "begin transaction read only; select coalesce(typ::text,'?') t, count(*) n from public.notifications where created_at > now()-interval '6 minutes' group by 1; rollback;" | tr -d '\n ')"
  (cd $B && REPO=$R node outils/m4/err24.mjs production 0.1 2>&1) | tee -a $O
else
  log "cmp staging $base→$sha : $(cd $R && timeout 500 node scripts/daten/cmp-paie-nov.mjs $base $sha --monde staging --monat 2026-11 2>&1 | grep -E '^après|VERDICT|champs' | tr '\n' ' ')"
fi
# clones temporaires laissés par cmp-paie (ils ont rempli le disque deux fois) : retirés si aucun cmp ne tourne
pgrep -f cmp-paie-nov >/dev/null || rm -rf /tmp/cmp-paie-* 2>/dev/null
log "FIN $monde $tag $(date -u +%T)Z"
