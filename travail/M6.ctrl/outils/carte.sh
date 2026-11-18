#!/bin/bash
# usage: carte.sh <carte-base.json> <sortie.json> cle1 cle2 ... : base + "cle": "an", triée, même format ; affiche n et sha256
B=$1; O=$2; shift 2
node -e '
const fs=require("fs");const t=fs.readFileSync(process.argv[1],"utf8");const o=JSON.parse(t);for(const k of process.argv.slice(3))o[k]="an";
const k=Object.keys(o).sort();fs.writeFileSync(process.argv[2],"{\n"+k.map(x=>JSON.stringify(x)+": "+JSON.stringify(o[x])).join(",\n")+"\n}"+(t.endsWith("\n")?"\n":""));console.log(k.length)' "$B" "$O" "$@"
sha256sum "$O" | cut -c1-12
