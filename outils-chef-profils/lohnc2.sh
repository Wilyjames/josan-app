#!/usr/bin/env bash
set -u
S=/tmp/claude-0/-home-user-josan-app/2fdf25a7-e172-53c0-b1bb-0b93f8cfefb2/scratchpad; W=$S/wt-rejeu
cd $W; git fetch -q origin m1/c-lohn1-1111 a/lot-c-sid-1111 m2/p-lohn-c-1111 coord/train-ecrans-5
echo "c-lohn1 $(git rev-parse --short=10 origin/m1/c-lohn1-1111) lot-c-sid $(git rev-parse --short=10 origin/a/lot-c-sid-1111) train $(git rev-parse --short=10 origin/coord/train-ecrans-5)"
jouer(){ # $1 libellé, puis têtes à fusionner
  L=$1; shift; unset TMPDIR BANK_TMP; git reset -q --hard; git clean -qfd -e node_modules; git checkout -q --detach eadc4e6a19
  for h in "$@"; do git -c user.name=x -c user.email=x@x merge -q --no-edit $h >/dev/null 2>&1 || { U=$(git diff --name-only --diff-filter=U); if [ -n "$U" ] && ! echo "$U" | grep -qv '^docs/'; then git checkout -q --ours -- $U; git add $U; git -c user.name=x -c user.email=x@x commit -qm local --no-edit; echo "$L : conflit docs seul ($U) résolu localement (ours)"; continue; fi; echo "$L : CONFLIT avec $h ($(git diff --name-only --diff-filter=U | tr '\n' ' '))"; git merge --abort; return; }; done
  git checkout -q origin/m2/p-lohn-c-1111 -- scripts/profils-1111/lohn-c-harnais.mjs 2>/dev/null; git checkout -q origin/m2/p-lohn-c-1111 -- scripts/profils-1111/ 2>/dev/null
  TD=$(mktemp -d /tmp/bk-XXXX); export TMPDIR=$TD BANK_TMP=$TD TZ=UTC
  VITE_SUPABASE_URL_STAGING=https://bank.supabase.co VITE_SUPABASE_KEY_STAGING=sb_publishable_bank VITE_MA_SCHLANK=aus npx vite build --outDir $TD/dist >/dev/null 2>&1 || echo "$L BUILD-KO"
  for f in lohn-c-abschluss-freigabe-course lohn-c-klaerung; do
    LOHN_C_DIST=$TD/dist timeout 900 node scripts/profils-1111/$f.rouge.mjs > $TD/o 2>&1; rc=$?
    echo "$L | $f rc=$rc | $(grep -E '^(ROUGE|VERT)|①|②|→' $TD/o | tail -3 | tr '\n' ' ' | cut -c1-260)"
  done; rm -rf "${TD:?}"; unset TMPDIR BANK_TMP; git reset -q --hard
}

jouer "31d + c-lohn1@116d996553 + lot-c-sid@6e3fa0f000" 116d996553 6e3fa0f000
echo FIN
