#!/bin/bash
# auf-den-bus.sh <zweig> <Botschaft-Datei> : legt den Stand eines Zweigs des kleinen Gits auf seite/ des Busses, NUR wenn der Zweig genau den neuesten Stand des Busses schon enthält (Zusammenführen, nie Überschreiben)
S=/tmp/claude-0/s/431028195639/scratchpad; P=docs/plan-1217/planspiel-direkt-1223/seite; Z=$1; M=$2; set -e
git -C $S/bus fetch -q origin reprise/plan-1217; H=$(git -C $S/bus rev-parse --short=11 origin/reprise/plan-1217); B=$(git -C $S/sinn/eins log -20 --format=%s bus | grep -oE '^Bus [0-9a-f]{11}' | head -1 | cut -c5-)
if [ -n "$(git -C $S/bus diff --name-only $B origin/reprise/plan-1217 -- $P)" ]; then echo "NEUER STAND: Der Bus hat seit $B neue Änderungen an seite/ ($H). Erst zusammenführen."; git -C $S/bus log --no-merges --format='  %h %s' $B..origin/reprise/plan-1217 -- $P | cut -c1-140; exit 3; fi
git -C $S/sinn/eins merge-base --is-ancestor bus $Z || { echo "Der Zweig $Z enthält den Stand des Busses nicht"; exit 4; }
cd $S/sinn/bus-seite; [ -z "$(git status --short)" ] || { echo "Mein Ordner des Busses ist nicht sauber"; exit 5; }; git checkout -q --detach origin/reprise/plan-1217   # eigener Ordner (nur seite/), damit $S/bus der anderen unberührt bleibt
T=$(mktemp -d $S/sinn/tmp-auf-XXXX); git -C $S/sinn/eins archive $Z | tar -C $T -xf -; git -C $S/sinn/eins diff --name-status bus $Z > $T.liste; n=0
while IFS=$'\t' read -r a f g; do case $a in D) git rm -q "$P/$f"; echo "weg $f";; R*) git rm -q "$P/$f"; mkdir -p "$(dirname "$P/$g")"; cp "$T/$g" "$P/$g"; git add "$P/$g";; *) mkdir -p "$(dirname "$P/$f")"; cp "$T/$f" "$P/$f"; git add "$P/$f";; esac; n=$((n+1)); done < $T.liste
echo "$n Dateien"; case $T in $S/sinn/tmp-auf-*) rm -rf -- "$T" "$T.liste";; esac
git -c user.name=COMPTE2 -c user.email=compte2@bus commit -q -F "$M"; git push -q origin HEAD:reprise/plan-1217 && echo "auf dem Bus: $(git log -1 --format=%h)" || { echo "ABGEWIESEN: inzwischen neue Commits"; git checkout -q --detach origin/reprise/plan-1217; exit 6; }
