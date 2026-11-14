#!/bin/bash
# porte-rendu COMPLÈTE (b24f3f9799) sur un commit : $1=commit $2=couloir $3=item [options porte…]
c=$1; k=$2; it=$3; shift 3
cd ~/pwt && git checkout -q --detach $c || exit 9
cp ~/ferme/porte-rendu.mjs ~/ferme/porte-rendu.couloirs.json scripts/
AJOUT=""; [ -e scripts/profils-1111/lanceur-sur.sh ] || { mkdir -p scripts/profils-1111; for f in ~/ferme/piege/scripts/profils-1111/*; do b=$(basename $f); [ -e scripts/profils-1111/$b ] || { cp -r $f scripts/profils-1111/; AJOUT="$AJOUT scripts/profils-1111/$b"; }; done; }
. ~/ferme/envbanc.sh; export TZ=Europe/Berlin
env $UNSET $BUILDENV node scripts/porte-rendu.mjs --base e0744362ca --couloir $k --item "$it" --json ~/ferme/porte-$c.json "$@" > ~/ferme/porte-$c.log 2>&1; rc=$?
git checkout -q -- scripts/ 2>/dev/null; rm -rf $AJOUT; git clean -qfd scripts/ >/dev/null 2>&1; rm -f dist -r 2>/dev/null; git checkout -q --detach e0744362ca
echo "porte $it $c rc=$rc"; sed -n '/PORTE DU RENDU/,$p' ~/ferme/porte-$c.log | grep -A3 -E '^\s+(REFUS|NE SAIT)' | cut -c1-330 | head -30; grep VERDICT ~/ferme/porte-$c.log
