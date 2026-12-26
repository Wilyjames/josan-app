#!/bin/bash
# usage: seite-bau.sh <dist> : rebâtit la page de $S/seite dans <dist>/planspiel-fassung
S=${S:-/tmp/claude-0/s/909545301215/scratchpad}; W=$S/w-gl; Q=$S/seite/docs/plan-1217/planspiel-direkt-1223; D=$S/$1/planspiel-fassung
set -e; mkdir -p $W/w $W/m; rsync -a --delete --exclude echt $Q/seite/ $W/w/ 2>/dev/null || { rm -rf $W/w; mkdir -p $W/w; cp -r $Q/seite/. $W/w/; }
if [ ! -f $W/w/echt/bau/rest.json ]; then mkdir -p $W/w/echt/bau; node $Q/muster/auspacken.mjs $W/m >/dev/null
node -e 'const f=require("fs"),[m,b]=process.argv.slice(1),l=n=>JSON.parse(f.readFileSync(m+"/"+n+".json")),a=l("d1"),c=l("d2"),d=l("d3");if(!d.profil)d.profil={liste:Object.keys(c.pr.l).map(k=>[k,(c.f.find(x=>x.p.includes(k))||c.f[0]).id])};f.writeFileSync(b+"/haeuser.json",JSON.stringify(a));f.writeFileSync(b+"/rest.json",JSON.stringify(c));for(const k in d)f.writeFileSync(b+"/zusatz-"+k+".json",JSON.stringify(d[k]))' $W/m $W/w/echt/bau; fi
for f in module.json stadt.webp stadt.json logo-gold.png inter-latin.woff2; do [ -f $W/w/$f ] || { [ -f $W/w/maq/$f ] && cp $W/w/maq/$f $W/w/$f; } || cp $S/seite/docs/plan-1217/maquette-1222/echt/$f $W/w/$f; done
sed -i "s#/WERKSTATT/maq/stadt.json#$W/w/stadt.json#" $W/w/bauen.py
rm -rf $W/o; mkdir -p $W/o; cd $W/w; python3 bauen.py fassung.html; python3 bauen-app.py fassung.html $W/o $W/daten.json; python3 direkt-bauen.py $W/o | tail -3
rm -f $D/*; cp $W/o/* $D/; ls $D
